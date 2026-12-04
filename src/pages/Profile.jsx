import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Shield,
  Save,
  CreditCard,
  Lock,
  ArrowUpRight,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Reveal from '../components/Reveal';
import './Profile.css';

const Profile = () => {
  const { user, updateProfile, changePassword } = useAuth();
  const [prevUser, setPrevUser] = useState(user);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    driverLicense: user?.driverLicense || '',
  });

  if (user !== prevUser) {
    setPrevUser(user);
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        driverLicense: user.driverLicense || '',
      });
    }
  }

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage({ type: '', text: '' });

    try {
      await updateProfile(formData);
      setMessage({ type: 'success', text: 'Profile updated successfully.' });
      setIsEditing(false);
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Failed to update profile.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordMessage({ type: '', text: '' });

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setPasswordMessage({
        type: 'error',
        text: 'New password must be at least 6 characters.',
      });
      return;
    }

    setIsChangingPassword(true);
    try {
      await changePassword(passwordData.currentPassword, passwordData.newPassword);
      setPasswordMessage({ type: 'success', text: 'Password updated successfully.' });
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPasswordMessage({ type: 'error', text: err.message || 'Failed to update password.' });
    } finally {
      setIsChangingPassword(false);
    }
  };

  const memberYear = user?.createdAt
    ? new Date(user.createdAt).getFullYear()
    : new Date().getFullYear();

  return (
    <div className="profile-page">
      <section className="profile-header-band">
        <div className="container profile-header-inner">
          <Reveal>
            <h1 className="heading-lg">
              Account <span className="heading-editorial">Profile</span>
            </h1>
            <p className="profile-header-sub">
              Manage your driver credentials, contact preferences, and account security.
            </p>
          </Reveal>
          <Link to="/bookings" className="btn btn-outline">
            <span>My Bookings</span>
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>

      <section className="profile-body-section">
        <div className="container profile-layout">
          <Reveal className="profile-sidebar">
            <div className="profile-identity">
              <div className="profile-avatar">
                {user?.name?.charAt(0).toUpperCase() || 'D'}
              </div>
              <h2 className="heading-sm profile-name">{user?.name}</h2>
              <p className="profile-email">{user?.email}</p>
            </div>

            <div className="profile-stats">
              <div className="stat-item">
                <span className="tech-text stat-label">Member Since</span>
                <span className="stat-value">{memberYear}</span>
              </div>
              <div className="stat-item">
                <span className="tech-text stat-label">Account Role</span>
                <span className="stat-value stat-role">{user?.role || 'customer'}</span>
              </div>
              <div className="stat-item">
                <span className="tech-text stat-label">Status</span>
                <span
                  className={`badge ${
                    user?.status === 'Inactive' ? 'badge-error' : 'badge-success'
                  }`}
                >
                  {user?.status || 'Active'}
                </span>
              </div>
            </div>
          </Reveal>

          <div className="profile-content">
            <Reveal className="profile-panel">
              <div className="profile-panel-head">
                <div>
                  <h2 className="heading-md">Driver &amp; Contact Information</h2>
                  <p className="profile-panel-sub">
                    Keep your license and contact information current for faster vehicle handover.
                  </p>
                </div>
                {!isEditing && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setIsEditing(true)}
                  >
                    Edit Profile
                  </button>
                )}
              </div>

              {message.text && (
                <div
                  className={`profile-alert ${
                    message.type === 'error' ? 'is-error' : 'is-success'
                  }`}
                  role="status"
                >
                  {message.type === 'error' ? (
                    <AlertCircle size={17} />
                  ) : (
                    <CheckCircle2 size={17} />
                  )}
                  <span>{message.text}</span>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="profile-grid">
                  <div className="form-group">
                    <label className="form-label profile-label" htmlFor="profile-name">
                      <User size={14} /> Full Name
                    </label>
                    <input
                      id="profile-name"
                      type="text"
                      name="name"
                      className="form-input"
                      value={formData.name}
                      onChange={handleChange}
                      disabled={!isEditing}
                      minLength={2}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label profile-label" htmlFor="profile-email">
                      <Mail size={14} /> Email Address
                    </label>
                    <input
                      id="profile-email"
                      type="email"
                      name="email"
                      className="form-input"
                      value={formData.email}
                      onChange={handleChange}
                      disabled={!isEditing}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label profile-label" htmlFor="profile-phone">
                      <Phone size={14} /> Phone Number
                    </label>
                    <input
                      id="profile-phone"
                      type="tel"
                      name="phone"
                      className="form-input"
                      value={formData.phone}
                      onChange={handleChange}
                      disabled={!isEditing}
                      placeholder="Enter phone number"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label profile-label" htmlFor="profile-license">
                      <CreditCard size={14} /> Driver&apos;s License Number
                    </label>
                    <input
                      id="profile-license"
                      type="text"
                      name="driverLicense"
                      className="form-input"
                      value={formData.driverLicense}
                      onChange={handleChange}
                      disabled={!isEditing}
                      placeholder="Optional default license"
                    />
                  </div>
                </div>

                {isEditing && (
                  <div className="profile-form-actions">
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => {
                        setIsEditing(false);
                        setFormData({
                          name: user?.name || '',
                          email: user?.email || '',
                          phone: user?.phone || '',
                          driverLicense: user?.driverLicense || '',
                        });
                      }}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={isSaving}>
                      <Save size={16} />
                      <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
                    </button>
                  </div>
                )}
              </form>
            </Reveal>

            <Reveal delay={0.08} className="profile-panel">
              <div className="profile-panel-head">
                <div>
                  <h2 className="heading-md profile-security-title">
                    <Shield size={20} strokeWidth={1.7} /> Password &amp; Security
                  </h2>
                  <p className="profile-panel-sub">
                    Update your password periodically to keep your DriveFlow account secure.
                  </p>
                </div>
              </div>

              {passwordMessage.text && (
                <div
                  className={`profile-alert ${
                    passwordMessage.type === 'error' ? 'is-error' : 'is-success'
                  }`}
                  role="status"
                >
                  {passwordMessage.type === 'error' ? (
                    <AlertCircle size={17} />
                  ) : (
                    <CheckCircle2 size={17} />
                  )}
                  <span>{passwordMessage.text}</span>
                </div>
              )}

              <form onSubmit={handlePasswordSubmit}>
                <div className="profile-password-grid">
                  <div className="form-group">
                    <label className="form-label profile-label" htmlFor="current-password">
                      <Lock size={14} /> Current Password
                    </label>
                    <input
                      id="current-password"
                      type="password"
                      className="form-input"
                      value={passwordData.currentPassword}
                      onChange={(e) =>
                        setPasswordData((p) => ({ ...p, currentPassword: e.target.value }))
                      }
                      required
                      placeholder="Current password"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label profile-label" htmlFor="new-password">
                      <Lock size={14} /> New Password
                    </label>
                    <input
                      id="new-password"
                      type="password"
                      className="form-input"
                      value={passwordData.newPassword}
                      onChange={(e) =>
                        setPasswordData((p) => ({ ...p, newPassword: e.target.value }))
                      }
                      required
                      minLength={6}
                      placeholder="At least 6 characters"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label profile-label" htmlFor="confirm-new-password">
                      <Lock size={14} /> Confirm Password
                    </label>
                    <input
                      id="confirm-new-password"
                      type="password"
                      className="form-input"
                      value={passwordData.confirmPassword}
                      onChange={(e) =>
                        setPasswordData((p) => ({ ...p, confirmPassword: e.target.value }))
                      }
                      required
                      minLength={6}
                      placeholder="Repeat new password"
                    />
                  </div>
                </div>

                <div className="profile-form-actions">
                  <button
                    type="submit"
                    className="btn btn-outline"
                    disabled={isChangingPassword}
                  >
                    {isChangingPassword ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              </form>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Profile;
