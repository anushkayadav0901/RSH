import { auth } from '../firebase/client';
import { functionsOrigin } from '../app/env';
import { postVoiceRecording, postVoiceText } from './voiceTransport';

async function token(): Promise<string> {
  if (!auth.currentUser) throw new Error('Sign in to use ElevenLabs voice.');
  return auth.currentUser.getIdToken();
}

function endpoint(name: string): string {
  if (!functionsOrigin) throw new Error('Voice service is not configured.');
  return `${functionsOrigin.replace(/\/$/, '')}/${name}`;
}

export async function transcribeVoice(blob: Blob): Promise<string> {
  return postVoiceRecording(endpoint('voiceTranscribe'), blob, await token());
}

export async function synthesizeVoice(text: string): Promise<Blob> {
  return postVoiceText(endpoint('voiceSpeak'), text, await token());
}
