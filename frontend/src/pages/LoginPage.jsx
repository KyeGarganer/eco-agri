// src/pages/LoginPage.jsx
// Handles both login and registration in a tabbed interface.
// On success, stores credentials in AuthContext and redirects by role.

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';
import '../style/loginPage.css';

const LoginPage = () => {
  const [tab, setTab] = useState('login'); // 'login' | 'register'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Login form state
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });

  // Register form state
  const [regForm, setRegForm] = useState({ full_name: '', email: '', password: '', confirm: '' });

  const { login } = useAuth();
  const navigate = useNavigate();

  // ── Login submit ──────────────────────────────────────────────────────────
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authAPI.login(loginForm);
      login(res.data.user, res.data.token);
      toast.success(`Welcome back, ${res.data.user.full_name}!`);
      navigate(res.data.user.role === 'admin' ? '/admin/dashboard' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ── Register submit ───────────────────────────────────────────────────────
  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (regForm.password !== regForm.confirm) {
      return setError('Passwords do not match.');
    }
    setLoading(true);
    try {
      await authAPI.register({
        full_name: regForm.full_name,
        email: regForm.email,
        password: regForm.password,
      });
      toast.success('Account created! Please log in.');
      setTab('login');
      setRegForm({ full_name: '', email: '', password: '', confirm: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Left panel — branding */}
      <div className="login-panel-left">
        <div className="login-brand">
          <div className="login-logo">🌱</div>
          <h1>Eco-Agri Academy</h1>
          <p>Learn sustainable farming practices through interactive lessons and quizzes.</p>
        </div>
        <ul className="login-features">
          <li>🌾 Curated agricultural lessons</li>
          <li>📝 Interactive quizzes</li>
          <li>📊 Track your progress</li>
          <li>🌍 Eco-friendly farming techniques</li>
        </ul>
      </div>

      {/* Right panel — form */}
      <div className="login-panel-right">
        <div className="login-form-box">
          <div className="login-tabs">
            <button
              className={`login-tab ${tab === 'login' ? 'active' : ''}`}
              onClick={() => { setTab('login'); setError(''); }}
            >Sign In</button>
            <button
              className={`login-tab ${tab === 'register' ? 'active' : ''}`}
              onClick={() => { setTab('register'); setError(''); }}
            >Register</button>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          {/* ── Login Form ── */}
          {tab === 'login' && (
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email" className="form-control"
                  placeholder="you@example.com"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password" className="form-control"
                  placeholder="••••••••"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>
          )}

          {/* ── Register Form ── */}
          {tab === 'register' && (
            <form onSubmit={handleRegister}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text" className="form-control"
                  placeholder="Juan dela Cruz"
                  value={regForm.full_name}
                  onChange={(e) => setRegForm({ ...regForm, full_name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email" className="form-control"
                  placeholder="you@example.com"
                  value={regForm.email}
                  onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password" className="form-control"
                  placeholder="Min. 6 characters"
                  value={regForm.password}
                  onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                  minLength={6} required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm Password</label>
                <input
                  type="password" className="form-control"
                  placeholder="Repeat your password"
                  value={regForm.confirm}
                  onChange={(e) => setRegForm({ ...regForm, confirm: e.target.value })}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
                {loading ? 'Creating account…' : 'Create Account'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
