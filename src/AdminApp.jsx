import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase.js';
import AdminDashboard from './AdminDashboard.jsx';

async function isOwner(userId) {
  const { data, error } = await supabase.from('admin_users').select('user_id').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

export default function AdminApp() {
  const [session, setSession] = useState(null);
  const [owner, setOwner] = useState(false);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!supabase) { setLoading(false); return undefined; }
    const syncSession = async (nextSession) => {
      setSession(nextSession);
      setOwner(nextSession ? await isOwner(nextSession.user.id) : false);
      setLoading(false);
    };
    supabase.auth.getSession().then(({ data }) => syncSession(data.session)).catch(() => setLoading(false));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => { syncSession(nextSession).catch(() => setOwner(false)); });
    return () => listener.subscription.unsubscribe();
  }, []);

  const signIn = async (event) => {
    event.preventDefault();
    setMessage('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMessage(error.message);
  };

  if (!supabase) return <main className="admin-page"><section className="admin-card"><p className="section-label">Configuration needed</p><h1 className="section-title">Admin unavailable</h1><p>Add the Supabase URL and publishable key to the local `.env.local` file, then restart the development server.</p></section></main>;
  if (loading) return <main className="admin-page"><p role="status">Checking secure session…</p></main>;
  if (!session) return <main className="admin-page"><form className="admin-card form" onSubmit={signIn}><p className="section-label">Owner access</p><h1 className="section-title">Sign in</h1><p>Use the owner email and password created in Supabase Authentication.</p><div className="form-group"><label className="form-label" htmlFor="admin-email">Email</label><input className="form-input" id="admin-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></div><div className="form-group"><label className="form-label" htmlFor="admin-password">Password</label><input className="form-input" id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></div>{message && <p className="admin-error" role="alert">{message}</p>}<button className="form-submit" type="submit">Sign in</button><a href="/">Back to portfolio</a></form></main>;
  if (!owner) return <main className="admin-page"><section className="admin-card"><p className="section-label">Access denied</p><h1 className="section-title">Not an owner</h1><p>{session.user.email} is signed in, but it is not registered as an owner. Add its UUID to `public.admin_users` from the Supabase SQL Editor, then refresh this page.</p><button className="form-submit" type="button" onClick={() => supabase.auth.signOut()}>Sign out</button></section></main>;
  return <AdminDashboard onSignOut={() => supabase.auth.signOut()} />;
}
