export type VoiceAction = 'sos' | 'hospitals' | 'appointments' | 'vault' | 'help' | 'chat';

/** Route only explicit commands; symptom descriptions remain in Kaya's chat. */
export function classifyVoiceCommand(value: string): VoiceAction {
  const text = value.toLocaleLowerCase().trim();
  if (/\b(no|not|don't|cancel|false alarm)\b/.test(text) && /\b(sos|emergency|help|alert)\b/.test(text)) return 'chat';
  if (/नहीं|\b(?:nahi|nahin)\b/u.test(text)) return 'chat';
  if (/\b(sos|emergency|call for help|send help|bachao|madad|help me now)\b|आपातकाल|मदद (भेजो|चाहिए)|इमरजेंसी हेल्प चाहिए/i.test(text)) return 'sos';
  if (/\b(nearby|nearest|find|show)\b.*\b(hospital|clinic)\b|नजदीकी अस्पताल/i.test(text)) return 'hospitals';
  if (/\b(book|show|open|my)\b.*\b(appointment|doctor)\b|अपॉइंटमेंट/i.test(text)) return 'appointments';
  if (/\b(open|show|my)\b.*\b(vault|record)\b|मेडिकल रिकॉर्ड/i.test(text)) return 'vault';
  if (/\b(first aid|how to help|help others)\b|प्राथमिक उपचार/i.test(text)) return 'help';
  return 'chat';
}
