import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, AlertCircle, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';
import Reveal from '../components/Reveal';
import './Auth.css';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);

    try {
      await register(name.trim(), email.trim(), password, phone.trim());
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to create account.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-split">
        <aside className="auth-showcase" aria-hidden="true">
          <img
            src="https://images.unsplash.com/photo-1544829099-b9a0c07fad1a?auto=format&fit=crop&w=1400&q=85"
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
                Join the <span className="heading-editorial">fleet.</span>
              </h2>
              <p className="auth-showcase-desc">
                Create a DriveFlow member profile for streamlined checkout, saved driver details,
                and full booking visibility.
              </p>
              <ul className="auth-showcase-list">
                <li>
                  <ShieldCheck size={16} /> Faster driver verification
                </li>
                <li>
                  <ShieldCheck size={16} /> Promotional coupon support
                </li>
                <li>
                  <ShieldCheck size={16} /> Real-time booking status tracking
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
              <h1 className="heading-md auth-title">Create Account</h1>
              <p className="auth-subtitle">Register to book vehicles and manage your trips.</p>
            </div>

            {error && (
              <div className="auth-error" role="alert">
                <AlertCircle size={17} />
                <span>{error}</span>
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="register-name">
                  Full Name
                </label>
                <input
                  id="register-name"
                  type="text"
                  className="form-input"
                  placeholder="Alex Mercer"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="register-email">
                  Email Address
                </label>
                <input
                  id="register-email"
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
                <label className="form-label" htmlFor="register-phone">
                  Phone Number (Optional)
                </label>
                <input
                  id="register-phone"
                  type="tel"
                  className="form-input"
                  placeholder="+1 (555) 123-4567"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="auth-password-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="register-password">
                    Password
                  </label>
                  <input
                    id="register-password"
                    type="password"
                    className="form-input"
                    placeholder="Min. 6 characters"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="register-confirm-password">
                    Confirm
                  </label>
                  <input
                    id="register-confirm-password"
                    type="password"
                    className="form-input"
                    placeholder="Repeat password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary w-full auth-submit-btn"
                disabled={isLoading}
              >
                <span>{isLoading ? 'Creating Account...' : 'Create Account'}</span>
                <ArrowRight size={17} />
              </button>
            </form>

            <div className="auth-footer">
              <span>Already registered?</span>
              <Link to="/login" state={location.state} className="auth-link">
                Sign in
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
};

export default Register;
