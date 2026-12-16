import { useEffect, useState, type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { useAuth } from './AuthProvider';
import { db } from '../firebase/client';
import { isDemoMode } from '../app/env';

export function RequireRole({ roles, children }: { roles: string[]; children: ReactNode }) {
  const { user, ready } = useAuth();
  const [allowed, setAllowed] = useState<boolean | null>(null);
  useEffect(() => {
    if (!user || isDemoMode) return;
    let active = true;
    setAllowed(null);
    getDoc(doc(db, 'users', user.uid))
      .then((snapshot) => { if (active) setAllowed(roles.includes(String(snapshot.data()?.role))); })
      .catch(() => { if (active) setAllowed(false); });
    return () => { active = false; };
  }, [user?.uid, roles.join(',')]);
  if (!ready) return <div className="p-8 text-center">Checking access…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (isDemoMode) return <>{children}</>;
  if (allowed === null) return <div className="p-8 text-center">Checking access…</div>;
  if (!allowed) return <div className="p-8 text-center">This portal requires an authorised staff account.</div>;
  return <>{children}</>;
}
