import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LockKeyhole, ShieldCheck, ArrowRight } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { authenticate } = useAuth();
  const navigate = useNavigate();
  const update = e => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const data = await api(`/auth/${isRegister ? 'register' : 'login'}`, { method: 'POST', body: JSON.stringify(form) });
      authenticate(data); navigate('/vault');
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <main className="auth-layout"><section className="auth-aside"><div className="aside-content"><div className="brand brand-light"><span className="brand-icon"><LockKeyhole size={19}/></span> vaultly</div><div className="aside-copy"><span className="eyebrow">YOUR DIGITAL SAFE</span><h1>One vault.<br/>Total peace of mind.</h1><p>Your passwords are encrypted on your device before they ever reach the server.</p><div className="trust-line"><ShieldCheck size={17}/> Zero-knowledge encryption architecture</div></div><div className="aside-footer">Private by design. Secure by default.</div></div></section><section className="auth-main"><form className="auth-card" onSubmit={submit}><div className="mobile-brand brand"><span className="brand-icon"><LockKeyhole size={19}/></span> vaultly</div><span className="eyebrow">{isRegister ? 'GET STARTED' : 'WELCOME BACK'}</span><h2>{isRegister ? 'Create your account' : 'Sign in to Vaultly'}</h2><p className="muted">{isRegister ? 'Set up your secure password vault in seconds.' : 'Your secure space is waiting for you.'}</p>{isRegister && <label>Full name<input name="name" value={form.name} onChange={update} placeholder="Alex Morgan" required maxLength="80"/></label>}<label>Email address<input name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" required autoComplete="email"/></label><label>Account password<input name="password" type="password" value={form.password} onChange={update} placeholder="At least 10 characters" required minLength="10" autoComplete={isRegister ? 'new-password' : 'current-password'}/></label>{error && <div className="error-box">{error}</div>}<button className="primary-button full" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'} <ArrowRight size={17}/></button><p className="auth-switch">{isRegister ? 'Already have an account?' : "Don't have an account?"} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create one'}</Link></p><div className="auth-note"><ShieldCheck size={15}/> Your account password is never used to encrypt vault entries.</div></form></section></main>;
}
