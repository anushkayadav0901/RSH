import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { useAuth } from '../../auth/AuthProvider';
import { db } from '../../firebase/client';
import { isDemoMode } from '../../app/env';
import { completeAppointment, listenAppointmentsForDoctor, seedDemoAppointments, type Appointment } from '../../data/appointments';
import { SHOWCASE_HOSPITAL } from '../../data/hospitals';

export const DoctorPortalPage = () => {
  const { user } = useAuth();
  const [doctorId, setDoctorId] = useState<string | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selected, setSelected] = useState<Appointment | null>(null);
  const [diagnosis, setDiagnosis] = useState('');
  const [prescription, setPrescription] = useState('');
  const [advice, setAdvice] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isDemoMode) {
      seedDemoAppointments(SHOWCASE_HOSPITAL.id, SHOWCASE_HOSPITAL.name);
      setDoctorId('doc-cardio-1');
      return;
    }
    if (!user) return;
    getDoc(doc(db, 'users', user.uid)).then((snapshot) => {
      const id = snapshot.data()?.doctorId;
      setDoctorId(typeof id === 'string' ? id : null);
    }).catch(() => setDoctorId(null));
  }, [user?.uid]);

  useEffect(() => {
    if (!doctorId) return;
    return listenAppointmentsForDoctor(doctorId, setAppointments);
  }, [doctorId]);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!selected) return;
    setBusy(true); setError('');
    try {
      await completeAppointment(selected.id, { diagnosis, prescription, advice });
      setSelected(null);
    } catch { setError('Could not save this consultation. Please retry.'); }
    finally { setBusy(false); }
  };

  return <main className="min-h-dvh bg-[#0a0b0f] p-4 text-white">
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center justify-between">
        <div><h1 className="text-2xl font-black">Doctor consultations</h1><p className="text-sm text-white/50">Aarogya Raksha</p></div>
        <Link to="/app" className="rounded-xl bg-white/10 px-4 py-2 text-sm">Back to app</Link>
      </div>
      {isDemoMode && <p className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">Synthetic demonstration appointments. No real patient data or alerts.</p>}
      {!doctorId && <p className="rounded-xl bg-white/5 p-4 text-sm">No doctor ID is provisioned for this account. Ask an administrator to assign one.</p>}
      <div className="space-y-3">
        {appointments.filter((item) => item.status === 'scheduled').map((item) =>
          <article key={item.id} className="rounded-2xl border border-white/10 bg-[#13141a] p-4">
            <div className="font-bold">{item.patientName || 'Patient'} · {item.startAt.toLocaleString()}</div>
            <p className="mt-1 text-sm text-white/60">{item.reason}</p>
            <button onClick={() => { setSelected(item); setDiagnosis(''); setPrescription(''); setAdvice(''); }} className="mt-3 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold">Complete consultation</button>
          </article>)}
        {doctorId && appointments.every((item) => item.status !== 'scheduled') && <p className="rounded-xl bg-white/5 p-4 text-sm text-white/60">No upcoming consultations.</p>}
      </div>
      {selected && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
        <form onSubmit={save} className="w-full max-w-lg space-y-3 rounded-2xl bg-[#1b1c22] p-5">
          <h2 className="text-lg font-bold">Consultation summary</h2>
          <p className="text-xs text-white/50">Visible to this patient after saving. Enter only clinically reviewed information.</p>
          <label className="block text-sm">Diagnosis<textarea required value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} className="mt-1 w-full rounded-lg bg-white/10 p-2" /></label>
          <label className="block text-sm">Prescription<textarea required value={prescription} onChange={(e) => setPrescription(e.target.value)} className="mt-1 w-full rounded-lg bg-white/10 p-2" /></label>
          <label className="block text-sm">Advice<textarea value={advice} onChange={(e) => setAdvice(e.target.value)} className="mt-1 w-full rounded-lg bg-white/10 p-2" /></label>
          {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
          <div className="flex gap-2"><button disabled={busy} type="submit" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold disabled:opacity-50">Save summary</button><button type="button" onClick={() => setSelected(null)} className="rounded-lg bg-white/10 px-4 py-2 text-sm">Cancel</button></div>
        </form>
      </div>}
    </div>
  </main>;
};
