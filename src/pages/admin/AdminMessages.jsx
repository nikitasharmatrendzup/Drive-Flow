import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import Reveal from '../../components/Reveal';
import './Admin.css';

const AdminMessages = () => {
  const { contactMessages, fetchContactMessages, updateContactMessage } = useAdmin();
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState('');
  const [nextStatus, setNextStatus] = useState('Read');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        await fetchContactMessages(statusFilter);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load messages.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [fetchContactMessages, statusFilter]);

  const openMessage = (msg) => {
    setSelected(msg);
    setNotes(msg.adminNotes || '');
    setNextStatus(msg.status || 'New');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const updated = await updateContactMessage(selected._id, {
        status: nextStatus,
        adminNotes: notes,
      });
      setSelected(updated);
      setSuccess('Message updated.');
      setSelected(null);
    } catch (err) {
      setError(err.message || 'Failed to update message.');
    } finally {
      setSaving(false);
    }
  };

  const badgeClass = (status) => {
    if (status === 'Resolved') return 'completed';
    if (status === 'Read') return 'upcoming';
    return 'cancelled';
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <h1>Contact Messages</h1>
          <p className="admin-page-subtitle">
            Review incoming customer inquiries, track resolution status, and record internal notes.
          </p>
        </div>

        <select
          className="admin-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter contact messages by status"
        >
          <option value="">All Statuses</option>
          <option value="New">New</option>
          <option value="Read">Read</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {success && <div className="admin-alert admin-alert-success">{success}</div>}

      {loading ? (
        <div className="loader-page">
          <div className="loader" aria-label="Loading contact messages" />
        </div>
      ) : (
        <Reveal className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>From</th>
                <th>Email</th>
                <th>Subject</th>
                <th>Received</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {contactMessages.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    No contact messages found.
                  </td>
                </tr>
              ) : (
                contactMessages.map((m) => (
                  <tr key={m._id}>
                    <td>
                      <strong>{m.name}</strong>
                    </td>
                    <td>{m.email}</td>
                    <td>{m.subject}</td>
                    <td className="admin-mono">{new Date(m.createdAt).toLocaleDateString()}</td>
                    <td>
                      <span className={`status-badge ${badgeClass(m.status)}`}>{m.status}</span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="action-btn edit"
                        onClick={() => openMessage(m)}
                      >
                        View / Notes
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Reveal>
      )}

      {selected && (
        <div className="admin-modal-backdrop" onClick={() => setSelected(null)}>
          <div className="admin-modal admin-modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>{selected.subject}</h2>
              <button
                type="button"
                className="action-btn"
                onClick={() => setSelected(null)}
                aria-label="Close modal"
              >
                <X size={15} />
              </button>
            </div>

            <div className="admin-detail-box" style={{ marginBottom: '18px' }}>
              <p>
                <strong>From:</strong> {selected.name} ({selected.email})
              </p>
              <p>
                <strong>Date:</strong> {new Date(selected.createdAt).toLocaleString()}
              </p>
              <div
                style={{
                  marginTop: '12px',
                  paddingTop: '12px',
                  borderTop: '1px solid var(--border-color)',
                  lineHeight: 1.6,
                }}
              >
                {selected.message}
              </div>
            </div>

            <form onSubmit={handleSave}>
              <div className="form-group">
                <label htmlFor="msg-status">Status</label>
                <select
                  id="msg-status"
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                >
                  <option value="New">New</option>
                  <option value="Read">Read</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="msg-notes">Admin Notes</label>
                <textarea
                  id="msg-notes"
                  rows="3"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Internal resolution notes..."
                />
              </div>
              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setSelected(null)}
                >
                  Close
                </button>
                <button type="submit" className="admin-btn" disabled={saving}>
                  {saving ? 'Saving...' : 'Update Message'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminMessages;
