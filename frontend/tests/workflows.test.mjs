import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyVoiceCommand } from '../src/data/voiceCommands.ts';
import { detectCrash } from '../src/features/sos/crashRules.ts';
import { postVoiceRecording, postVoiceText, requestMicrophone } from '../src/data/voiceTransport.ts';

const normal = { lat: 0, lon: 0, speedKmh: 40, accelerationG: 0.2, orientation: 'normal', vibration: 10 };

test('normal movement and isolated vibration do not raise crash', () => {
  assert.equal(detectCrash(normal, { ...normal, speedKmh: 38 }).crashed, false);
  assert.equal(detectCrash(normal, { ...normal, vibration: 75 }).crashed, false);
});

test('sudden stop with impact and tilt is a critical crash', () => {
  const result = detectCrash(normal, { ...normal, speedKmh: 0, accelerationG: 4.2, orientation: 'flipped', vibration: 95 });
  assert.equal(result.crashed, true);
  assert.equal(result.severity, 'critical');
});

test('voice commands route to actual application workflows', () => {
  assert.equal(classifyVoiceCommand('SOS, send help'), 'sos');
  assert.equal(classifyVoiceCommand('मदद चाहिए'), 'sos');
  assert.equal(classifyVoiceCommand('Find nearby hospital'), 'hospitals');
  assert.equal(classifyVoiceCommand('Book an appointment'), 'appointments');
  assert.equal(classifyVoiceCommand('Show my medical record'), 'vault');
  assert.equal(classifyVoiceCommand('What is this medicine for?'), 'chat');
});

test('negative emergency phrase does not initiate SOS', () => {
  assert.equal(classifyVoiceCommand('No SOS, false alarm'), 'chat');
});

test('transcription sends bearer token and recording to the server', async () => {
  const audio = new Blob(['synthetic audio'], { type: 'audio/webm' });
  let observed;
  const result = await postVoiceRecording('/voiceTranscribe', audio, 'test-token', async (url, options) => {
    observed = { url, options };
    return new Response(JSON.stringify({ text: '  find nearby hospital  ' }), { status: 200 });
  });
  assert.equal(result, 'find nearby hospital');
  assert.equal(observed.options.headers.Authorization, 'Bearer test-token');
  assert.equal(observed.options.body, audio);
});

test('ElevenLabs proxy error leaves voice request failed for manual fallback', async () => {
  await assert.rejects(postVoiceRecording('/voiceTranscribe', new Blob(['x'], { type: 'audio/webm' }), 'token',
    async () => new Response('', { status: 502 })), /502/);
  await assert.rejects(postVoiceText('/voiceSpeak', 'help', 'token',
    async () => new Response('', { status: 503 })), /503/);
});

test('network failure propagates to the UI fallback', async () => {
  await assert.rejects(postVoiceRecording('/voiceTranscribe', new Blob(['x'], { type: 'audio/webm' }), 'token',
    async () => { throw new TypeError('network offline'); }), /network offline/);
});

test('microphone permission denial becomes an actionable message', async () => {
  await assert.rejects(requestMicrophone({ getUserMedia: async () => { throw new Error('NotAllowedError'); } }),
    /Microphone permission denied/);
  await assert.rejects(requestMicrophone(undefined), /unavailable/);
});
