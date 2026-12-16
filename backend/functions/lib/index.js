import cors from 'cors';
import { onRequest } from 'firebase-functions/v2/https';
import * as logger from 'firebase-functions/logger';
import admin from 'firebase-admin';
import { z } from 'zod';
import { defineSecret } from 'firebase-functions/params';
admin.initializeApp();
const corsHandler = cors({ origin: true });
const elevenLabsKey = defineSecret('ELEVENLABS_API_KEY');
async function verifiedVoiceUser(req) {
    const match = /^Bearer (.+)$/.exec(req.headers.authorization || '');
    if (!match)
        return false;
    try {
        await admin.auth().verifyIdToken(match[1]);
        return true;
    }
    catch {
        return false;
    }
}
/** ElevenLabs Scribe transcription. Audio is never stored by this function. */
export const voiceTranscribe = onRequest({ region: 'asia-south1', secrets: [elevenLabsKey], maxInstances: 10 }, (req, res) => {
    corsHandler(req, res, async () => {
        if (req.method !== 'POST') {
            res.status(405).end();
            return;
        }
        if (!await verifiedVoiceUser(req)) {
            res.status(401).json({ error: 'Authentication required' });
            return;
        }
        const type = (req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
        const extension = /^audio\/(webm|mp4|mpeg|wav|ogg)$/.exec(type)?.[1];
        if (!extension || !req.rawBody?.length || req.rawBody.length > 5_000_000) {
            res.status(400).json({ error: 'Send an audio recording under 5 MB' });
            return;
        }
        const key = elevenLabsKey.value();
        if (!key) {
            res.status(503).json({ error: 'Voice service not configured' });
            return;
        }
        try {
            const form = new FormData();
            form.append('file', new Blob([new Uint8Array(req.rawBody)], { type }), `voice.${extension === 'mpeg' ? 'mp3' : extension === 'mp4' ? 'm4a' : extension}`);
            form.append('model_id', 'scribe_v2');
            const upstream = await fetch('https://api.elevenlabs.io/v1/speech-to-text', {
                method: 'POST', headers: { 'xi-api-key': key }, body: form,
            });
            if (!upstream.ok) {
                logger.error('ElevenLabs STT failed', { status: upstream.status });
                res.status(502).json({ error: 'Voice transcription unavailable' });
                return;
            }
            const data = await upstream.json();
            res.json({ text: (data.text || '').slice(0, 2000) });
        }
        catch (error) {
            logger.error('Voice transcription error', error);
            res.status(502).json({ error: 'Voice transcription unavailable' });
        }
    });
});
/** Short spoken guidance; credentials and medical records stay server-side. */
export const voiceSpeak = onRequest({ region: 'asia-south1', secrets: [elevenLabsKey], maxInstances: 10 }, (req, res) => {
    corsHandler(req, res, async () => {
        if (req.method !== 'POST') {
            res.status(405).end();
            return;
        }
        if (!await verifiedVoiceUser(req)) {
            res.status(401).json({ error: 'Authentication required' });
            return;
        }
        const parsed = z.object({ text: z.string().trim().min(1).max(700) }).safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: 'Invalid speech text' });
            return;
        }
        const key = elevenLabsKey.value();
        const voiceId = process.env.ELEVENLABS_VOICE_ID;
        if (!key || !voiceId) {
            res.status(503).json({ error: 'Voice service not configured' });
            return;
        }
        try {
            const upstream = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`, {
                method: 'POST',
                headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: parsed.data.text, model_id: 'eleven_multilingual_v2' }),
            });
            if (!upstream.ok) {
                logger.error('ElevenLabs TTS failed', { status: upstream.status });
                res.status(502).json({ error: 'Voice playback unavailable' });
                return;
            }
            res.set('Content-Type', 'audio/mpeg');
            res.set('Cache-Control', 'no-store');
            res.send(Buffer.from(await upstream.arrayBuffer()));
        }
        catch (error) {
            logger.error('Voice playback error', error);
            res.status(502).json({ error: 'Voice playback unavailable' });
        }
    });
});
// -------------------------
// Assistant (server-side AI)
// -------------------------
const AssistantRequest = z.object({
    mode: z.enum(['book', 'meds', 'triage', 'sos']).default('triage'),
    message: z.string().min(1),
    context: z
        .object({
        specialty: z.string().optional(),
        location: z.object({ lat: z.number(), lon: z.number() }).optional(),
    })
        .optional(),
});
export const assistant = onRequest({ region: 'asia-south1' }, (req, res) => {
    corsHandler(req, res, async () => {
        try {
            if (req.method !== 'POST') {
                res.status(405).json({ error: 'Method not allowed' });
                return;
            }
            const parsed = AssistantRequest.safeParse(req.body);
            if (!parsed.success) {
                res.status(400).json({ error: 'Invalid request', details: parsed.error.flatten() });
                return;
            }
            const { mode, message, context } = parsed.data;
            const geminiKey = process.env.GEMINI_API_KEY;
            // If no key configured, return a deterministic, safe response (so UI works in demo mode).
            if (!geminiKey) {
                res.json({
                    reply: demoAssistantReply(mode, message),
                    source: 'demo',
                });
                return;
            }
            const prompt = buildAssistantPrompt(mode, message, context);
            const reply = await callGemini(prompt, geminiKey);
            res.json({ reply, source: 'gemini' });
        }
        catch (err) {
            logger.error('assistant error', err);
            res.status(500).json({ error: 'Internal error', message: String(err?.message || err) });
        }
    });
});
// -------------------------
// Google Places proxy (server-side)
// -------------------------
//
// Why: Some browser setups / API key restrictions cause PlacesServiceStatus
// REQUEST_DENIED / API errors. This endpoint uses a **server key** so the app
// can still fetch real nearby hospitals.
//
// Set `MAPS_API_KEY` in Functions environment (do not commit):
//  - Local emulator: set it via your shell before starting emulator
//  - Deployed: use Firebase/Google secret manager or env vars
const NearbyHospitalsRequest = z.object({
    lat: z.coerce.number(),
    lon: z.coerce.number(),
    radiusKm: z.coerce.number().min(1).max(50).default(8),
});
export const nearbyHospitals = onRequest({ region: 'asia-south1' }, (req, res) => {
    corsHandler(req, res, async () => {
        try {
            if (req.method !== 'GET') {
                res.status(405).json({ error: 'Method not allowed' });
                return;
            }
            const parsed = NearbyHospitalsRequest.safeParse(req.query);
            if (!parsed.success) {
                res.status(400).json({ error: 'Invalid request', details: parsed.error.flatten() });
                return;
            }
            const key = process.env.MAPS_API_KEY;
            if (!key) {
                res.status(500).json({ error: 'Missing MAPS_API_KEY on server' });
                return;
            }
            const { lat, lon, radiusKm } = parsed.data;
            // Places Nearby Search (classic Web Service)
            const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json` +
                `?location=${encodeURIComponent(`${lat},${lon}`)}` +
                `&radius=${encodeURIComponent(String(Math.round(radiusKm * 1000)))}` +
                `&type=hospital` +
                `&key=${encodeURIComponent(key)}`;
            const r = await fetch(url);
            const data = await r.json();
            if (!r.ok || data?.status === 'REQUEST_DENIED') {
                logger.warn('nearbyHospitals denied', { http: r.status, status: data?.status, error: data?.error_message });
                res.status(502).json({ error: 'Places request denied', status: data?.status, message: data?.error_message });
                return;
            }
            const results = (data?.results ?? []).map((p) => ({
                id: p.place_id,
                name: p.name,
                address: p.vicinity || p.formatted_address || '',
                rating: typeof p.rating === 'number' ? p.rating : undefined,
                reviewsCount: typeof p.user_ratings_total === 'number' ? p.user_ratings_total : undefined,
                location: p.geometry?.location ? { lat: p.geometry.location.lat, lon: p.geometry.location.lng } : undefined,
                openingHours: p.opening_hours?.open_now ? 'Open now' : undefined,
                photoUrl: p.photos?.[0]?.photo_reference
                    ? `https://maps.googleapis.com/maps/api/place/photo?maxwidth=600&photoreference=${encodeURIComponent(p.photos[0].photo_reference)}&key=${encodeURIComponent(key)}`
                    : undefined,
            }));
            res.json({ status: data?.status, results });
        }
        catch (err) {
            logger.error('nearbyHospitals error', err);
            res.status(500).json({ error: 'Internal error', message: String(err?.message || err) });
        }
    });
});
function demoAssistantReply(mode, message) {
    if (mode === 'book')
        return `Demo booking assistant: I understood “${message}”. Next I’ll ask: specialty, hospital, date/time.`;
    if (mode === 'meds')
        return `Demo medicine assistant: I understood “${message}”. In production I’ll fetch OpenFDA then summarize safely.`;
    if (mode === 'sos')
        return `Demo SOS coach: If this is an emergency, call your local emergency number. I can guide first-aid steps next.`;
    return `Demo triage: I understood “${message}”. If severe symptoms (chest pain, breathing trouble, heavy bleeding), use SOS immediately.`;
}
function buildAssistantPrompt(mode, message, context) {
    const base = 'You are Kaya, the warm, caring health companion inside the ResQMed app. Be kind, calm and reassuring, use simple language, and keep replies short. You are NOT a doctor: never diagnose or prescribe, give general information only, and always encourage seeing a qualified doctor. If the user mentions emergency symptoms (chest pain, trouble breathing, heavy bleeding, stroke signs, unconsciousness, suicidal thoughts), tell them to use the SOS button or call 112/108 immediately.';
    const modeGuidance = mode === 'book'
        ? 'Goal: help the user book an appointment. Ask for missing details (specialty, doctor/hospital preference, date/time, reason). Output a JSON block at end with extracted fields.'
        : mode === 'meds'
            ? 'Goal: explain medicine info in simple terms. Include: use, how to take, side effects, warnings, when to see a doctor. No prescriptions.'
            : mode === 'sos'
                ? 'Goal: guide user during SOS. Provide step-by-step first aid checklist and calm instructions. Encourage sharing location and calling emergency number.'
                : 'Goal: symptom triage. Do not diagnose; recommend appropriate specialty or SOS. Ask 1-2 key questions only.';
    return [
        base,
        modeGuidance,
        context?.location ? `User location lat=${context.location.lat}, lon=${context.location.lon}` : '',
        context?.specialty ? `Preferred specialty: ${context.specialty}` : '',
        `User: ${message}`,
    ]
        .filter(Boolean)
        .join('\n\n');
}
async function callGemini(prompt, apiKey) {
    const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    const r = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.3, maxOutputTokens: 800 },
        }),
    });
    if (!r.ok) {
        const txt = await r.text();
        throw new Error(`Gemini error ${r.status}: ${txt}`);
    }
    const data = await r.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response.';
}
