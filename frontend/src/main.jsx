import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { api } from './api';
import Dashboard from './Dashboard';
import Home from './Home';
import ProfileCard from './ProfileCard';
import './styles.css';

function Auth({ mode, onLogin }) {
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const signup = mode === 'register';
  const submit = async (e) => {
    e.preventDefault();
    try {
      const data = await api(`/auth/${mode}`, 'POST', Object.fromEntries(new FormData(e.target)));
      localStorage.setItem('token', data.token);
      onLogin(true);
      navigate('/dashboard');
    } catch (err) { setError(err.message); }
  };
  return (
    <form className="panel auth" onSubmit={submit}>
      <h1>{signup ? 'Create account' : 'Log in'}</h1>
      {signup && <label>Name<input name="name" required /></label>}
      <label>Email<input name="email" type="email" required /></label>
      <label>Password<input name="password" type="password" minLength={8} required /></label>
      <button>{signup ? 'Create account' : 'Log in'}</button>
      <p role="alert">{error}</p>
      <Link to={signup ? '/login' : '/register'}>{signup ? 'I already have an account' : 'Create an account'}</Link>
    </form>
  );
}

function PublicCard() {
  const { slug } = useParams();
  const [card, setCard] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api(`/public/${slug}`).then(setCard).catch((e) => setError(e.message)); }, [slug]);
  return <main className="preview">{card ? <ProfileCard card={card} /> : <p>{error || 'Loading card'}</p>}</main>;
}

function App() {
  const [authed, setAuthed] = useState(!!localStorage.getItem('token'));
  const logout = () => { localStorage.clear(); setAuthed(false); };
  return (
    <BrowserRouter>
      <header>
        <Link to="/"><b>CardForge</b></Link>
        {authed
          ? <span><Link to="/dashboard">My cards</Link> <button onClick={logout}>Log out</button></span>
          : <Link to="/login">Log in</Link>}
      </header>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Auth key="l" mode="login" onLogin={setAuthed} />} />
        <Route path="/register" element={<Auth key="r" mode="register" onLogin={setAuthed} />} />
        <Route path="/dashboard" element={authed ? <Dashboard /> : <Navigate to="/register" />} />
        <Route path="/c/:slug" element={<PublicCard />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

createRoot(document.getElementById('root')).render(<App />);
