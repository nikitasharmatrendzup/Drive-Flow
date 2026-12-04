import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useVehicle } from '../../context/VehicleContext';
import Reveal from '../../components/Reveal';
import './Admin.css';

const AdminPricing = () => {
  const { adminVehicles, fetchAdminVehicles, updateVehicle } = useVehicle();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [pricePerDay, setPricePerDay] = useState('');
  const [promotionalPrice, setPromotionalPrice] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        await fetchAdminVehicles();
      } catch (err) {
        if (active) setError(err.message || 'Failed to load vehicle pricing.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [fetchAdminVehicles]);

  const openModal = (vehicle) => {
    setEditingVehicle(vehicle);
    setPricePerDay(vehicle.pricePerDay ?? '');
    setPromotionalPrice(vehicle.promotionalPrice ?? '');
    setError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await updateVehicle(editingVehicle.id, {
        pricePerDay: Number(pricePerDay),
        promotionalPrice:
          promotionalPrice === '' || promotionalPrice === null
            ? null
            : Number(promotionalPrice),
      });
      setSuccess(`Updated USD pricing for ${editingVehicle.name}.`);
      setEditingVehicle(null);
    } catch (err) {
      setError(err.message || 'Failed to update pricing.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <h1>Pricing Management (USD)</h1>
          <p className="admin-page-subtitle">
            Adjust daily USD base rates and promotional pricing across the fleet.
          </p>
        </div>
      </div>

      {error && !editingVehicle && <div className="admin-alert admin-alert-error">{error}</div>}
      {success && <div className="admin-alert admin-alert-success">{success}</div>}

      {loading ? (
        <div className="loader-page">
          <div className="loader" aria-label="Loading vehicle pricing" />
        </div>
      ) : (
        <Reveal className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Category</th>
                <th>Base Price / Day</th>
                <th>Promotional Price</th>
                <th>Effective Rate</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {adminVehicles.map((v) => {
                const hasPromo =
                  v.promotionalPrice !== null &&
                  v.promotionalPrice !== undefined &&
                  Number(v.promotionalPrice) > 0 &&
                  Number(v.promotionalPrice) < Number(v.pricePerDay);
                const effective = hasPromo ? v.promotionalPrice : v.pricePerDay;

                return (
                  <tr key={v.id}>
                    <td>
                      <strong>{v.name}</strong>
                    </td>
                    <td>{v.category}</td>
                    <td className="admin-mono">${Number(v.pricePerDay).toFixed(2)}</td>
                    <td className="admin-mono">
                      {hasPromo ? `$${Number(v.promotionalPrice).toFixed(2)}` : '—'}
                    </td>
                    <td className="admin-mono">
                      <strong>${Number(effective).toFixed(2)} USD</strong>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="action-btn edit"
                        onClick={() => openModal(v)}
                      >
                        Update Price
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Reveal>
      )}

      {editingVehicle && (
        <div className="admin-modal-backdrop" onClick={() => setEditingVehicle(null)}>
          <div className="admin-modal admin-modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>Update Pricing: {editingVehicle.name}</h2>
              <button
                type="button"
                className="action-btn"
                onClick={() => setEditingVehicle(null)}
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

            <form onSubmit={handleSave}>
              <div className="form-group">
                <label htmlFor="pricing-base">Base Price per Day (USD) *</label>
                <input
                  id="pricing-base"
                  type="number"
                  min="1"
                  step="0.01"
                  required
                  value={pricePerDay}
                  onChange={(e) => setPricePerDay(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="pricing-promo">Promotional Price (USD, optional)</label>
                <input
                  id="pricing-promo"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Leave blank to clear promotion"
                  value={promotionalPrice}
                  onChange={(e) => setPromotionalPrice(e.target.value)}
                />
                <small className="text-muted" style={{ display: 'block', marginTop: '6px' }}>
                  Must be lower than the base price to take effect.
                </small>
              </div>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setEditingVehicle(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="admin-btn" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Pricing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPricing;
