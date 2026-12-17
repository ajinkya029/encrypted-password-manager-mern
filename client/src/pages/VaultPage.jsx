import { useEffect, useMemo, useState } from 'react';
import { KeyRound, Plus, Search, ShieldCheck, LockKeyhole, Eye, EyeOff, Copy, Pencil, Trash2, ExternalLink, Sparkles, X, Check, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { deriveVaultKey, encryptPayload, decryptPayload } from '../lib/crypto';
import Topbar from '../components/Topbar';

const emptyForm = { title: '', username: '', password: '', url: '', notes: '' };
function generatePassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*_-+=?';
  const bytes = crypto.getRandomValues(new Uint8Array(20));
  return Array.from(bytes, b => chars[b % chars.length]).join('');
}

export default function VaultPage() {
  const { token, user, logout } = useAuth();
  const [key, setKey] = useState(null);
  const [master, setMaster] = useState('');
  const [items, setItems] = useState([]);
  const [records, setRecords] = useState({});
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [showPasswords, setShowPasswords] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  async function unlock(e) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const derived = await deriveVaultKey(master, user.kdfSalt);
      const { items: encrypted } = await api('/vault', { token });
      const decrypted = {};
      for (const item of encrypted) {
        try { decrypted[item._id] = await decryptPayload(item, derived); }
        catch { throw new Error('Unable to unlock vault. Check your master password.'); }
      }
      setKey(derived); setItems(encrypted); setRecords(decrypted); setMaster('');
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  function lockVault() { setKey(null); setRecords({}); setItems([]); setShowPasswords({}); setShowForm(false); setEditing(null); setForm(emptyForm); }
  async function refresh() {
    const { items: encrypted } = await api('/vault', { token });
    const decrypted = {};
    for (const item of encrypted) decrypted[item._id] = await decryptPayload(item, key);
    setItems(encrypted); setRecords(decrypted);
  }
  async function save(e) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const { password, ...metadata } = form;
      const encrypted = await encryptPayload({ ...metadata, password }, key);
      const payload = { title: form.title, username: form.username, url: form.url, notes: '', ...encrypted };
      if (editing) await api(`/vault/${editing}`, { token, method: 'PUT', body: JSON.stringify(payload) });
      else await api('/vault', { token, method: 'POST', body: JSON.stringify(payload) });
      await refresh(); setShowForm(false); setEditing(null); setForm(emptyForm); setNotice(editing ? 'Credential updated.' : 'Credential saved.');
      setTimeout(() => setNotice(''), 2600);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  function openEdit(id) { setEditing(id); setForm(records[id]); setShowForm(true); setError(''); }
  async function remove(id) {
    if (!confirm('Delete this credential permanently?')) return;
    try { await api(`/vault/${id}`, { token, method: 'DELETE' }); await refresh(); }
    catch (err) { setError(err.message); }
  }
  async function copy(value) {
    try { await navigator.clipboard.writeText(value); setNotice('Copied to clipboard.'); setTimeout(() => setNotice(''), 1800); }
    catch { setError('Clipboard access unavailable.'); }
  }
  const filtered = useMemo(() => items.filter(i => {
    const r = records[i._id] || {};
    return [r.title, r.username, r.url].join(' ').toLowerCase().includes(search.toLowerCase());
  }), [items, records]);

  if (!key) return <><Topbar locked onLock={() => {}}/><main className="unlock-wrap"><div className="unlock-card"><div className="unlock-icon"><LockKeyhole size={25}/></div><span className="eyebrow">VAULT LOCKED</span><h1>Unlock your vault</h1><p className="muted">Welcome back, {user?.name}. Enter your master password to decrypt your saved credentials on this device.</p><form onSubmit={unlock}><label>Master password<input autoFocus type="password" value={master} onChange={e => setMaster(e.target.value)} placeholder="Enter your master password" required autoComplete="off"/></label>{error && <div className="error-box">{error}</div>}<button className="primary-button full" disabled={busy}>{busy ? 'Unlocking…' : 'Unlock vault'} <LockKeyhole size={16}/></button></form><div className="security-callout"><ShieldCheck size={17}/><span>Your master password never leaves this device. If you forget it, your vault cannot be recovered.</span></div><button className="text-button" onClick={logout}><LogOut size={15}/> Sign out</button></div></main></>;
  return <><Topbar locked={false} onLock={lockVault}/><main className="dashboard"><div className="welcome-row"><div><span className="eyebrow">YOUR PRIVATE SPACE</span><h1>Your vault</h1><p className="muted">Everything important, protected in one place.</p></div><button className="primary-button" onClick={() => { setEditing(null); setForm(emptyForm); setError(''); setShowForm(true); }}><Plus size={18}/> Add password</button></div><div className="stats-grid"><div className="stat-card"><div className="stat-icon purple"><KeyRound size={19}/></div><div><span className="stat-label">SAVED LOGINS</span><strong>{items.length}</strong></div></div><div className="stat-card"><div className="stat-icon green"><ShieldCheck size={19}/></div><div><span className="stat-label">VAULT STATUS</span><strong className="status-text">Protected</strong></div></div><div className="stat-card"><div className="stat-icon blue"><LockKeyhole size={19}/></div><div><span className="stat-label">ENCRYPTION</span><strong className="status-text">AES-256-GCM</strong></div></div></div><div className="vault-toolbar"><div><h2>All credentials <span className="count">{items.length}</span></h2><p className="muted">Your encrypted login details</p></div><div className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search vault…"/></div></div>{error && <div className="error-box">{error}</div>}{notice && <div className="notice-box"><Check size={16}/>{notice}</div>}{filtered.length ? <div className="vault-grid">{filtered.map(item => { const r = records[item._id] || {}; return <article className="credential-card" key={item._id}><div className="credential-head"><div className="site-avatar">{(r.title || '?').slice(0,1).toUpperCase()}</div><div className="credential-title"><h3>{r.title}</h3><p>{r.url || 'No website added'}</p></div><button className="more-button" onClick={() => openEdit(item._id)} title="Edit"><Pencil size={16}/></button></div><div className="credential-field"><span>USERNAME</span><div><strong>{r.username || '—'}</strong><button className="mini-icon" onClick={() => copy(r.username || '')}><Copy size={14}/></button></div></div><div className="credential-field"><span>PASSWORD</span><div><strong className="password-value">{showPasswords[item._id] ? r.password : '••••••••••••'}</strong><button className="mini-icon" onClick={() => setShowPasswords(s => ({ ...s, [item._id]: !s[item._id] }))}>{showPasswords[item._id] ? <EyeOff size={14}/> : <Eye size={14}/>}</button><button className="mini-icon" onClick={() => copy(r.password || '')}><Copy size={14}/></button></div></div><div className="credential-actions">{r.url && <a href={r.url} target="_blank" rel="noreferrer">Open website <ExternalLink size={13}/></a>}<button className="delete-button" onClick={() => remove(item._id)}><Trash2 size={14}/> Delete</button></div></article>; })}</div> : <div className="empty-state"><div className="empty-icon"><KeyRound size={25}/></div><h3>{search ? 'No matching credentials' : 'Your vault is ready'}</h3><p>{search ? 'Try another search term.' : 'Add your first login to keep it safe and organized.'}</p>{!search && <button className="primary-button" onClick={() => setShowForm(true)}><Plus size={17}/> Add your first password</button>}</div>}<div className="bottom-security"><ShieldCheck size={16}/> Your vault is decrypted locally. The server only stores encrypted credential data.</div></main>{showForm && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowForm(false); }}><form className="modal-card" onSubmit={save}><div className="modal-heading"><div><span className="eyebrow">{editing ? 'UPDATE ENTRY' : 'NEW ENTRY'}</span><h2>{editing ? 'Edit credential' : 'Add a password'}</h2></div><button type="button" className="icon-button" onClick={() => setShowForm(false)}><X size={19}/></button></div><label>Title<input required maxLength="120" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. GitHub"/></label><label>Username or email<input value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} placeholder="you@example.com"/></label><label>Password<div className="password-input-row"><input required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Enter password"/><button type="button" className="generator-button" onClick={() => setForm({ ...form, password: generatePassword() })}><Sparkles size={14}/> Generate</button></div></label><label>Website URL<input type="url" value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} placeholder="https://example.com"/></label><label>Notes<textarea rows="3" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Optional notes"/></label>{error && <div className="error-box">{error}</div>}<div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? 'Saving…' : 'Save credential'} <Check size={16}/></button></div><p className="modal-footnote"><LockKeyhole size={13}/> Encrypted on your device before saving.</p></form></div>}</>;
}
