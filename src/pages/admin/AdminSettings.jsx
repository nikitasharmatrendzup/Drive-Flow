import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import Reveal from '../../components/Reveal';
import './Admin.css';

const AdminSettings = () => {
  const { user, updateProfile, changePassword } = useAuth();
  const { settings, updateSettings } = useSettings();

  const [prevSettings, setPrevSettings] = useState(settings);
  const [prevUser, setPrevUser] = useState(user);

  const [generalSettings, setGeneralSettings] = useState({
    siteName: settings.siteName || 'DriveFlow',
    taxRate: settings.taxRate ?? 10,
    maintenanceMode: Boolean(settings.maintenanceMode),
  });

  const [profileSettings, setProfileSettings] = useState({
    name: user?.name || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
  });

  if (settings !== prevSettings) {
    setPrevSettings(settings);
    setGeneralSettings({
      siteName: settings.siteName || 'DriveFlow',
      taxRate: settings.taxRate ?? 10,
      maintenanceMode: Boolean(settings.maintenanceMode),
    });
  }

  if (user !== prevUser) {
    setPrevUser(user);
    if (user) {
      setProfileSettings((prev) => ({
        ...prev,
        name: user.name || '',
        email: user.email || '',
      }));
    }
  }

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [savingGeneral, setSavingGeneral] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const handleGeneralSave = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSavingGeneral(true);
    try {
      await updateSettings({
        siteName: generalSettings.siteName.trim(),
        taxRate: Number(generalSettings.taxRate),
        maintenanceMode: Boolean(generalSettings.maintenanceMode),
      });
      setMessage('Platform settings saved successfully.');
    } catch (err) {
      setError(err.message || 'Failed to update platform settings.');
    } finally {
      setSavingGeneral(false);
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSavingProfile(true);
    try {
      await updateProfile({ name: profileSettings.name.trim() });

      if (profileSettings.newPassword) {
        if (!profileSettings.currentPassword) {
          throw new Error('Current password is required to set a new password.');
        }
        await changePassword(profileSettings.currentPassword, profileSettings.newPassword);
      }

      setProfileSettings((prev) => ({ ...prev, currentPassword: '', newPassword: '' }));
      setMessage('Admin profile updated successfully.');
    } catch (err) {
      setError(err.message || 'Failed to update admin profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p className="admin-page-subtitle">
            Configure administrator profile security, platform tax rate, and maintenance mode.
          </p>
        </div>
      </div>

      {message && <div className="admin-alert admin-alert-success">{message}</div>}
      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      <div className="settings-grid">
        <Reveal className="settings-card">
          <h2>Admin Profile</h2>
          <form onSubmit={handleProfileSave}>
            <div className="form-group">
              <label htmlFor="admin-profile-name">Name</label>
              <input
                id="admin-profile-name"
                type="text"
                value={profileSettings.name}
                onChange={(e) =>
                  setProfileSettings({ ...profileSettings, name: e.target.value })
                }
                minLength={2}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="admin-profile-email">Email</label>
              <input
                id="admin-profile-email"
                type="email"
                value={profileSettings.email}
                disabled
                style={{ backgroundColor: 'var(--color-off-white)', color: 'var(--color-grey-mid)' }}
              />
              <small className="text-muted" style={{ display: 'block', marginTop: '6px' }}>
                Admin email cannot be changed here.
              </small>
            </div>

            <div className="form-group">
              <label htmlFor="admin-current-pw">
                Current Password (required if changing password)
              </label>
              <input
                id="admin-current-pw"
                type="password"
                placeholder="Enter current password"
                value={profileSettings.currentPassword}
                onChange={(e) =>
                  setProfileSettings({ ...profileSettings, currentPassword: e.target.value })
                }
              />
            </div>

            <div className="form-group">
              <label htmlFor="admin-new-pw">New Password</label>
              <input
                id="admin-new-pw"
                type="password"
                placeholder="Leave blank to keep current"
                minLength={6}
                value={profileSettings.newPassword}
                onChange={(e) =>
                  setProfileSettings({ ...profileSettings, newPassword: e.target.value })
                }
              />
            </div>

            <button type="submit" className="admin-btn admin-btn-full" disabled={savingProfile}>
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </Reveal>

        <Reveal delay={0.08} className="settings-card">
          <h2>Platform Settings</h2>
          <form onSubmit={handleGeneralSave}>
            <div className="form-group">
              <label htmlFor="platform-site-name">Site Name</label>
              <input
                id="platform-site-name"
                type="text"
                value={generalSettings.siteName}
                onChange={(e) =>
                  setGeneralSettings({ ...generalSettings, siteName: e.target.value })
                }
                required
              />
            </div>

            <div className="admin-form-grid">
              <div className="form-group">
                <label htmlFor="platform-currency">Currency</label>
                <input
                  id="platform-currency"
                  type="text"
                  value="USD ($)"
                  disabled
                  style={{ backgroundColor: 'var(--color-off-white)', color: 'var(--color-grey-mid)' }}
                />
              </div>

              <div className="form-group">
                <label htmlFor="platform-tax">Tax Rate (%)</label>
                <input
                  id="platform-tax"
                  type="number"
                  value={generalSettings.taxRate}
                  onChange={(e) =>
                    setGeneralSettings({ ...generalSettings, taxRate: e.target.value })
                  }
                  min="0"
                  max="100"
                  step="0.1"
                  required
                />
              </div>
            </div>

            <div
              className="form-group"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginTop: '8px',
                marginBottom: '22px',
                padding: '12px 14px',
                backgroundColor: 'var(--color-off-white)',
                border: '1px solid var(--border-color)',
              }}
            >
              <input
                type="checkbox"
                id="maintenance"
                checked={generalSettings.maintenanceMode}
                onChange={(e) =>
                  setGeneralSettings({
                    ...generalSettings,
                    maintenanceMode: e.target.checked,
                  })
                }
                style={{ width: 'auto' }}
              />
              <label htmlFor="maintenance" style={{ marginBottom: 0, cursor: 'pointer' }}>
                Enable Maintenance Mode (pauses new customer bookings)
              </label>
            </div>

            <button type="submit" className="admin-btn admin-btn-full" disabled={savingGeneral}>
              {savingGeneral ? 'Saving...' : 'Save Settings'}
            </button>
          </form>
        </Reveal>
      </div>
    </div>
  );
};

export default AdminSettings;
