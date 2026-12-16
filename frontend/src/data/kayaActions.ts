import { kayaIntent } from './kayaIntent';
import { generateSlots, getDepartment, SHOWCASE_DOCTORS, SHOWCASE_HOSPITAL } from './hospitals';
import { listAppointments } from './appointments';
import { listRecords } from './records';
import { getActiveSosForUser } from './sos';
import { getHelmetStatus } from './helmet';
import { getUserProfile } from './user';
import type { AuthUser } from '../auth/AuthProvider';

export type KayaCard = { title: string; detail: string; links: { label: string; to: string }[] };
export type KayaContext = { doctors: string[]; expires: number };
export type KayaAction = { text: string; cards?: KayaCard[] };
type Intent = NonNullable<ReturnType<typeof kayaIntent>>;

export async function runKayaAction(intent: Intent, user: AuthUser | null, context: KayaContext): Promise<KayaAction> {
  if (!user) return { text: 'Please sign in to use Kaya’s app actions.' };
  const link = (title: string, detail: string, label: string, to: string): KayaCard => ({
    title, detail, links: [{ label, to }],
  });
  switch (intent.tool) {
    case 'doctors':
    case 'availability': {
      if (!user.isDemo && import.meta.env.VITE_KAYA_SHOWCASE_DOCTORS !== 'true') {
        return { text: 'Kaya does not have a configured doctor schedule. Open Care for the existing discovery options.', cards: [link('Care', 'Browse available care options', 'Open Care', '/app/care')] };
      }
      let doctors = SHOWCASE_DOCTORS;
      if (intent.tool === 'doctors') {
        context.doctors = [];
        if (intent.hospitalRequested) return { text: 'Kaya cannot verify your preferred hospital. The demo directory only includes Arogya Medicare.' };
        doctors = doctors.filter(doctor => !intent.department || doctor.department === intent.department).slice(0, 5);
        context.doctors = doctors.map(doctor => doctor.id);
        context.expires = Date.now() + 5 * 60_000;
      } else {
        const index = intent.index ?? (context.doctors.length === 1 ? 0 : -1);
        const id = context.expires > Date.now() ? context.doctors[index] : undefined;
        if (!id) return { text: 'Which doctor do you mean? Search again or select a doctor from a result card.' };
        doctors = doctors.filter(doctor => doctor.id === id);
      }
      if (!doctors.length) return { text: 'No matching doctors were found in the demo directory.' };
      const minute = intent.tool === 'availability' ? intent.minuteOfDay : undefined;
      const slots = generateSlots().filter(slot =>
        (!intent.tomorrow || slot.dateLabel === 'Tomorrow') &&
        (minute === undefined || slot.start.getHours() * 60 + slot.start.getMinutes() === minute),
      ).slice(0, 3);
      return {
        text: slots.length ? 'Here are matching demo options. Select a time or open booking to review more slots.' : 'No matching demo slots are available.',
        cards: doctors.map(doctor => {
          const query = new URLSearchParams({ doctor: doctor.id, dept: doctor.department, hospital: SHOWCASE_HOSPITAL.id });
          const booking = '/app/care/book?' + query;
          return {
            title: doctor.name,
            detail: getDepartment(doctor.department).name + ' · ' + SHOWCASE_HOSPITAL.name + ' · Synthetic demo',
            links: [
              { label: 'Profile and booking', to: booking },
              ...slots.map(slot => ({ label: slot.dateLabel + ' ' + slot.label, to: booking + '&slot=' + encodeURIComponent(slot.key) })),
            ],
          };
        }),
      };
    }
    case 'appointments': {
      const next = (await listAppointments(user.uid)).filter(item => item.status === 'scheduled' && +item.startAt > Date.now())
        .sort((a, b) => +a.startAt - +b.startAt)[0];
      return next
        ? { text: 'I found your next appointment. The details are in the card.', cards: [link(next.doctorName || 'Appointment', [new Date(next.startAt).toLocaleString(), next.hospitalName, next.status].filter(Boolean).join(' · '), 'View appointments', '/app/appointments')] }
        : { text: 'You have no scheduled upcoming appointments.' };
    }
    case 'vault': {
      const count = (await listRecords(user.uid)).length;
      return { text: 'Your Health Vault is ready to open.', cards: [link('Health Vault', count + ' records', 'Open Health Vault', '/app/vault')] };
    }
    case 'medicalId': {
      const profile = await getUserProfile(user.uid);
      return { text: 'Open your Medical ID to view the details privately.', cards: [link('My Medical ID', profile ? 'Profile available' : 'Profile setup needed', 'Open Medical ID', '/app/medical-id')] };
    }
    case 'helmet': {
      const helmet = await getHelmetStatus(user.uid);
      const ping = helmet?.lastPingAt;
      const state = !helmet ? 'Not paired' : !helmet.connected ? 'Disconnected' : !ping || Date.now() - +ping > 60_000 ? 'Telemetry stale' : 'Connected';
      const detail = [state, ping ? 'Last sync ' + ping.toLocaleString() : '', user.isDemo ? 'Simulated demo' : ''].filter(Boolean).join(' · ');
      return { text: 'Helmet status is shown on the card.', cards: [link('Smart Helmet', detail, 'Open dashboard', '/app')] };
    }
    case 'emergencyStatus': {
      const incident = await getActiveSosForUser(user.uid);
      return { text: incident ? 'An SOS is already in progress.' : 'No active SOS was found.', cards: incident ? [link('Emergency SOS', incident.status, 'View SOS', '/app/sos')] : [] };
    }
    case 'hospitals':
      return { text: 'Open hospital discovery to search using the app’s location controls.', cards: [link('Hospital discovery', 'Find nearby care', 'Find hospitals', '/app/care/hospitals')] };
  }
}
