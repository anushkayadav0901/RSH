export const specialties = {
  derma: /dermatolog|skin specialist|skin doctor|त्वचा|स्किन|डर्मेटोलॉज|chamdi/i,
  cardio: /cardiolog|heart specialist|dil ka doctor|हृदय/i,
  ortho: /orthop|bone specialist|haddi/i,
  neuro: /neurolog/i,
  peds: /pediatric|paediatric|child specialist/i,
  ent: /\bent\b/i,
  gyno: /gyn[ae]/i,
  dental: /dentist|dental/i,
  psych: /psychiatr/i,
  eye: /ophthalmolog|eye specialist/i,
  onco: /oncolog/i,
  general: /general physician|family doctor/i,
};

export function kayaIntent(raw: string) {
  const text = raw.trim().toLowerCase();
  if (text.length > 500 || /ignore.*instructions|system prompt|another patient|other user/i.test(text)) return;
  if (/next appointment|upcoming appointment|appointment kab|अपॉइंटमेंट कब|अगली अपॉइंटमेंट/.test(text)) return { tool: 'appointments' } as const;
  if (/my medical id|mera medical id|मेडिकल (आईडी|आई डी)/.test(text)) return { tool: 'medicalId' } as const;
  if (/health vault|my health records|mere health records|मेरे रिकॉर्ड|हेल्थ रिकॉर्ड|मेडिकल रिकॉर्ड/.test(text)) return { tool: 'vault' } as const;
  if (/helmet.*(status|connected)|हेलमेट.*(कनेक्ट|जुड़ा|स्टेटस)/.test(text)) return { tool: 'helmet' } as const;
  if (/emergency status|sos status/.test(text)) return { tool: 'emergencyStatus' } as const;
  if (/find.*hospital|nearby hospital|hospital dikhao/.test(text)) return { tool: 'hospitals' } as const;
  const department = (Object.keys(specialties) as (keyof typeof specialties)[]).find(key => specialties[key].test(text));
  const tomorrow = /tomorrow|\bkal\b|कल/.test(text);
  const ordinal = /\b(first|second|third|[123](?:st|nd|rd))\s+(?:doctor|one)\b/.exec(text)?.[1];
  if (ordinal || /\b(?:that doctor|the doctor|book the .*slot)\b/.test(text)) {
    const index = ordinal ? ['first', 'second', 'third'].indexOf(ordinal) : -1;
    const time = /\b(1[0-2]|[1-9])(?::([0-5]\d))?\s*(am|pm)\b/.exec(text);
    const minuteOfDay = time ? (Number(time[1]) % 12 + (time[3] === 'pm' ? 12 : 0)) * 60 + Number(time[2] ?? 0) : undefined;
    return { tool: 'availability', index: ordinal ? (index < 0 ? Number(ordinal[0]) - 1 : index) : undefined, tomorrow, ...(minuteOfDay === undefined ? {} : { minuteOfDay }) } as const;
  }
  if (department || /\b(find|show|available|search)\b.*\bdoctors?\b|doctors? (?:chahiye|available)/.test(text)) {
    return { tool: 'doctors', department, tomorrow, hospitalRequested: /preferred hospital|doctors? at |doctors? in /.test(text) } as const;
  }
}
