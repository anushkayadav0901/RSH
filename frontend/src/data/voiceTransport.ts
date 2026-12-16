/** Testable transport for the authenticated Functions voice endpoints. */
export async function postVoiceRecording(
  url: string, audio: Blob, token: string, request: typeof fetch = fetch,
): Promise<string> {
  const response = await request(url, {
    method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': audio.type }, body: audio,
  });
  if (!response.ok) throw new Error(`Voice transcription failed (${response.status}).`);
  const data = await response.json() as { text?: string };
  if (!data.text?.trim()) throw new Error('No speech detected. Please try again or type.');
  return data.text.trim();
}

export async function postVoiceText(
  url: string, text: string, token: string, request: typeof fetch = fetch,
): Promise<Blob> {
  const response = await request(url, {
    method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  if (!response.ok) throw new Error(`Voice playback unavailable (${response.status}).`);
  return response.blob();
}

export async function requestMicrophone(mediaDevices: Pick<MediaDevices, 'getUserMedia'> | undefined): Promise<MediaStream> {
  if (!mediaDevices) throw new Error('Microphone recording is unavailable in this browser. Type your request instead.');
  try { return await mediaDevices.getUserMedia({ audio: true }); }
  catch { throw new Error('Microphone permission denied or unavailable. Type your request instead.'); }
}
