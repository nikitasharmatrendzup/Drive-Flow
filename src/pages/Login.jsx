import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, AlertCircle, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';
import Reveal from '../components/Reveal';
import './Auth.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-split">
        <aside className="auth-showcase" aria-hidden="true">
          <img
            src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1400&q=85"
            alt=""
            className="auth-showcase-bg"
          />
          <div className="auth-showcase-overlay" />
          <div className="auth-showcase-inner">
            <Link to="/" className="auth-brand-link" tabIndex={-1}>
              <BrandLogo variant="light" size="lg" />
            </Link>

            <div className="auth-showcase-copy">
              <h2 className="heading-lg auth-showcase-title">
                Every mile, <span className="heading-editorial">considered.</span>
              </h2>
              <p className="auth-showcase-desc">
                Access your active reservations, manage driver details, and reserve vehicles across
                the fleet in seconds.
              </p>
              <ul className="auth-showcase-list">
                <li>
                  <ShieldCheck size={16} /> Transparent USD daily pricing
                </li>
                <li>
                  <ShieldCheck size={16} /> Pay-at-pickup convenience
                </li>
                <li>
                  <ShieldCheck size={16} /> Direct reservation management
                </li>
              </ul>
            </div>
          </div>
        </aside>

        <div className="auth-panel">
          <Reveal className="auth-card">
            <div className="auth-header">
              <div className="auth-mobile-brand">
                <BrandLogo variant="dark" size="md" />
              </div>
              <h1 className="heading-md auth-title">Sign In</h1>
              <p className="auth-subtitle">
                Enter your credentials to access your DriveFlow account.
              </p>
            </div>

            {error && (
              <div className="auth-error" role="alert">
                <AlertCircle size={17} />
                <span>{error}</span>
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="login-email">
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  className="form-input"
                  placeholder="name@example.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <div className="auth-label-row">
                  <label className="form-label mb-0" htmlFor="login-password">
                    Password
                  </label>
                  <Link to="/contact" className="auth-help-link">
                    Need assistance?
                  </Link>
                </div>
                <input
                  id="login-password"
                  type="password"
                  className="form-input"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary w-full auth-submit-btn"
                disabled={isLoading}
              >
                <span>{isLoading ? 'Signing In...' : 'Sign In'}</span>
                <ArrowRight size={17} />
              </button>
            </form>

            <div className="auth-footer">
              <span>New to DriveFlow?</span>
              <Link to="/register" state={location.state} className="auth-link">
                Create an account
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
};

export default Login;
