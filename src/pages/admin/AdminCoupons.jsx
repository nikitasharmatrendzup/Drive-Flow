import React, { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import Reveal from '../../components/Reveal';
import './Admin.css';

const EMPTY_COUPON = {
  code: '',
  type: 'percentage',
  discount: '',
  minAmount: 0,
  expiryDate: '2027-12-31',
  usageLimit: '',
  active: true,
};

const AdminCoupons = () => {
  const { coupons, fetchCoupons, createCoupon, updateCoupon, deleteCoupon } = useAdmin();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_COUPON);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        await fetchCoupons();
      } catch (err) {
        if (active) setError(err.message || 'Failed to load coupons.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [fetchCoupons]);

  const openCreateModal = () => {
    setEditingId(null);
    setFormData(EMPTY_COUPON);
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (c) => {
    setEditingId(c._id);
    setFormData({
      code: c.code || '',
      type: c.type || 'percentage',
      discount: c.discount ?? '',
      minAmount: c.minAmount ?? 0,
      expiryDate: c.expiryDate ? new Date(c.expiryDate).toISOString().split('T')[0] : '',
      usageLimit: c.usageLimit ?? '',
      active: Boolean(c.active),
    });
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    const payload = {
      code: formData.code.trim().toUpperCase(),
      type: formData.type,
      discount: Number(formData.discount),
      minAmount: Number(formData.minAmount || 0),
      expiryDate: new Date(`${formData.expiryDate}T23:59:59.000Z`).toISOString(),
      usageLimit:
        formData.usageLimit === '' || formData.usageLimit === null
          ? null
          : Number(formData.usageLimit),
      active: Boolean(formData.active),
    };

    try {
      if (editingId) {
        await updateCoupon(editingId, payload);
        setSuccess('Coupon updated successfully.');
      } else {
        await createCoupon(payload);
        setSuccess('Coupon created successfully.');
      }
      setModalOpen(false);
    } catch (err) {
      setError(err.message || 'Failed to save coupon.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (c) => {
    setError('');
    setSuccess('');
    try {
      await updateCoupon(c._id, { active: !c.active });
      setSuccess(`Coupon ${c.code} is now ${!c.active ? 'Active' : 'Inactive'}.`);
    } catch (err) {
      setError(err.message || 'Failed to update coupon.');
    }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`Delete coupon "${c.code}"?`)) return;
    setError('');
    setSuccess('');
    try {
      await deleteCoupon(c._id);
      setSuccess(`Coupon ${c.code} deleted.`);
    } catch (err) {
      setError(err.message || 'Failed to delete coupon.');
    }
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <h1>Coupon Management</h1>
          <p className="admin-page-subtitle">
            Create percentage or USD discount codes with expiry and usage controls.
          </p>
        </div>

        <button type="button" className="admin-btn" onClick={openCreateModal}>
          <Plus size={16} /> Add Coupon
        </button>
      </div>

      {error && !modalOpen && <div className="admin-alert admin-alert-error">{error}</div>}
      {success && <div className="admin-alert admin-alert-success">{success}</div>}

      {loading ? (
        <div className="loader-page">
          <div className="loader" aria-label="Loading coupons" />
        </div>
      ) : (
        <Reveal className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Type</th>
                <th>Discount</th>
                <th>Min Subtotal (USD)</th>
                <th>Usage</th>
                <th>Expiry</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {coupons.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    No coupons created yet.
                  </td>
                </tr>
              ) : (
                coupons.map((c) => (
                  <tr key={c._id}>
                    <td className="admin-mono">
                      <strong>{c.code}</strong>
                    </td>
                    <td style={{ textTransform: 'capitalize' }}>{c.type}</td>
                    <td className="admin-mono">
                      {c.type === 'percentage'
                        ? `${c.discount}%`
                        : `$${Number(c.discount).toFixed(2)}`}
                    </td>
                    <td className="admin-mono">${Number(c.minAmount || 0).toFixed(2)}</td>
                    <td className="admin-mono">
                      {c.usedCount || 0} / {c.usageLimit ? c.usageLimit : '∞'}
                    </td>
                    <td className="admin-mono">
                      {c.expiryDate ? new Date(c.expiryDate).toLocaleDateString() : '—'}
                    </td>
                    <td>
                      <span className={`status-badge ${c.active ? 'completed' : 'cancelled'}`}>
                        {c.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="action-btn edit"
                          onClick={() => openEditModal(c)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="action-btn"
                          onClick={() => handleToggleActive(c)}
                        >
                          {c.active ? 'Disable' : 'Enable'}
                        </button>
                        <button
                          type="button"
                          className="action-btn delete"
                          onClick={() => handleDelete(c)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Reveal>
      )}

      {modalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="admin-modal admin-modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>{editingId ? 'Edit Coupon' : 'Create Coupon'}</h2>
              <button
                type="button"
                className="action-btn"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={15} />
              </button>
            </div>

            {error && (
              <div className="admin-alert admin-alert-error" style={{ marginBottom: '16px' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="admin-form-grid">
                <div className="form-group">
                  <label htmlFor="coupon-code">Coupon Code *</label>
                  <input
                    id="coupon-code"
                    type="text"
                    required
                    minLength={3}
                    maxLength={30}
                    style={{ textTransform: 'uppercase' }}
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="coupon-type">Type *</label>
                  <select
                    id="coupon-type"
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount ($ USD)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="coupon-discount">
                    Discount ({formData.type === 'percentage' ? '%' : 'USD'}) *
                  </label>
                  <input
                    id="coupon-discount"
                    type="number"
                    min="1"
                    max={formData.type === 'percentage' ? '100' : undefined}
                    step="0.01"
                    required
                    value={formData.discount}
                    onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="coupon-min">Minimum Subtotal (USD)</label>
                  <input
                    id="coupon-min"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.minAmount}
                    onChange={(e) => setFormData({ ...formData, minAmount: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="coupon-expiry">Expiry Date *</label>
                  <input
                    id="coupon-expiry"
                    type="date"
                    required
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="coupon-limit">Usage Limit (Optional)</label>
                  <input
                    id="coupon-limit"
                    type="number"
                    min="1"
                    placeholder="Unlimited"
                    value={formData.usageLimit}
                    onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                  />
                </div>
              </div>

              <div
                className="form-group"
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <input
                  id="coupon-active"
                  type="checkbox"
                  checked={formData.active}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  style={{ width: 'auto' }}
                />
                <label htmlFor="coupon-active" style={{ marginBottom: 0, cursor: 'pointer' }}>
                  Coupon is Active
                </label>
              </div>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="admin-btn" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Coupon'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCoupons;
