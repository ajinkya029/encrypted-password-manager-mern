import { LockKeyhole, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
export default function Topbar({ locked, onLock }) {
  const { user, logout } = useAuth();
  return <header className="topbar"><a className="brand" href="/"><span className="brand-icon"><LockKeyhole size={19}/></span> vaultly</a><div className="top-actions"><span className="secure-pill"><ShieldCheck size={14}/> Encrypted vault</span>{user && <span className="user-name">{user.name}</span>}{!locked && <button className="icon-button" title="Lock vault" onClick={onLock}><LockKeyhole size={17}/></button>}<button className="icon-button" title="Sign out" onClick={logout}><LogOut size={17}/></button></div></header>;
}
