import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import VaultPage from './pages/VaultPage';
import ProtectedRoute from './components/ProtectedRoute';
import './styles.css';
function Home() { const { token } = useAuth(); return <Navigate to={token ? '/vault' : '/login'} replace/>; }
export default function App() {
  return <BrowserRouter><AuthProvider><Routes><Route path="/" element={<Home/>}/><Route path="/login" element={<AuthPage mode="login"/>}/><Route path="/register" element={<AuthPage mode="register"/>}/><Route path="/vault" element={<ProtectedRoute><VaultPage/></ProtectedRoute>}/><Route path="*" element={<Home/>}/></Routes></AuthProvider></BrowserRouter>;
}
