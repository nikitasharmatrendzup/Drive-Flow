import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import BrandLogo from '../../components/BrandLogo';
import Reveal from '../../components/Reveal';
import './Admin.css';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { adminLogin, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [isAuthenticated, isAdmin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await adminLogin(email.trim(), password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid admin credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="admin-login-container">
      <Reveal className="admin-login-card">
        <div className="admin-login-head">
          <BrandLogo variant="dark" size="md" />
          <div>
            <h1 className="heading-md">Admin Portal</h1>
            <p className="admin-login-sub">
              Sign in with authorized administrator credentials to manage fleet operations.
            </p>
          </div>
        </div>

        {error && (
          <div className="admin-alert admin-alert-error" style={{ marginBottom: '18px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="admin-email">Administrator Email</label>
            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@driveflow.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              autoComplete="current-password"
              required
            />
          </div>

          <button type="submit" className="admin-btn admin-btn-full" disabled={isLoading}>
            <ShieldCheck size={16} />
            <span>{isLoading ? 'Verifying Credentials...' : 'Sign In to Admin'}</span>
            <ArrowRight size={15} />
          </button>
        </form>

        <div className="admin-login-footer">
          <Link to="/">Return to DriveFlow Storefront</Link>
        </div>
      </Reveal>
    </div>
  );
};

export default AdminLogin;
