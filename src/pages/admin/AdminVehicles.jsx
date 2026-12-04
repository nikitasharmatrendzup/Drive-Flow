import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { useVehicle, VEHICLE_CATEGORIES } from '../../context/VehicleContext';
import Reveal from '../../components/Reveal';
import './Admin.css';

const EMPTY_VEHICLE = {
  name: '',
  category: 'Sedan',
  pricePerDay: '',
  promotionalPrice: '',
  image: '',
  transmission: 'Automatic',
  seats: 5,
  fuelType: 'Gasoline',
  description: '',
  features: '',
  isActive: true,
};

const AdminVehicles = () => {
  const { adminVehicles, fetchAdminVehicles, addVehicle, updateVehicle, deleteVehicle } =
    useVehicle();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_VEHICLE);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        await fetchAdminVehicles();
      } catch (err) {
        if (active) setError(err.message || 'Failed to load vehicles.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [fetchAdminVehicles]);

  const filteredVehicles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return adminVehicles.filter((v) => {
      if (categoryFilter && v.category !== categoryFilter) return false;
      if (q) {
        const hay = `${v.name || ''} ${v.category || ''} ${v.transmission || ''} ${v.fuelType || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [adminVehicles, search, categoryFilter]);

  const openCreateModal = () => {
    setEditingId(null);
    setFormData(EMPTY_VEHICLE);
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (v) => {
    setEditingId(v.id);
    setFormData({
      name: v.name || '',
      category: v.category || 'Sedan',
      pricePerDay: v.pricePerDay ?? '',
      promotionalPrice: v.promotionalPrice ?? '',
      image: v.image || '',
      transmission: v.transmission || 'Automatic',
      seats: v.seats ?? 5,
      fuelType: v.fuelType || 'Gasoline',
      description: v.description || '',
      features: Array.isArray(v.features) ? v.features.join(', ') : '',
      isActive: v.isActive !== false,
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
      name: formData.name.trim(),
      category: formData.category,
      pricePerDay: Number(formData.pricePerDay),
      promotionalPrice:
        formData.promotionalPrice === '' || formData.promotionalPrice === null
          ? null
          : Number(formData.promotionalPrice),
      image: formData.image.trim(),
      transmission: formData.transmission,
      seats: Number(formData.seats),
      fuelType: formData.fuelType.trim(),
      description: formData.description.trim(),
      features: formData.features
        .split(',')
        .map((f) => f.trim())
        .filter(Boolean),
      isActive: Boolean(formData.isActive),
    };

    try {
      if (editingId) {
        await updateVehicle(editingId, payload);
        setSuccess('Vehicle updated successfully.');
      } else {
        await addVehicle(payload);
        setSuccess('Vehicle added successfully.');
      }
      setModalOpen(false);
    } catch (err) {
      setError(err.message || 'Failed to save vehicle.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (v) => {
    if (!window.confirm(`Delete or archive "${v.name}"?`)) return;
    setError('');
    setSuccess('');
    try {
      const res = await deleteVehicle(v.id);
      setSuccess(res.message || 'Vehicle removed.');
    } catch (err) {
      setError(err.message || 'Failed to delete vehicle.');
    }
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <h1>Vehicle Management</h1>
          <p className="admin-page-subtitle">
            Manage active fleet inventory, specifications, and daily USD rates.
          </p>
        </div>

        <div className="admin-header-controls">
          <div className="admin-search-wrap">
            <Search size={15} className="admin-search-icon" aria-hidden="true" />
            <input
              type="text"
              className="admin-search-input"
              placeholder="Search model or fuel..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="admin-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter vehicles by category"
          >
            <option value="">All Categories</option>
            {VEHICLE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <button type="button" className="admin-btn" onClick={openCreateModal}>
            <Plus size={16} /> Add Vehicle
          </button>
        </div>
      </div>

      {error && !modalOpen && <div className="admin-alert admin-alert-error">{error}</div>}
      {success && <div className="admin-alert admin-alert-success">{success}</div>}

      {loading ? (
        <div className="loader-page">
          <div className="loader" aria-label="Loading vehicles" />
        </div>
      ) : (
        <Reveal className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Vehicle</th>
                <th>Category</th>
                <th>Specs</th>
                <th>Price / Day (USD)</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredVehicles.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    No matching vehicles found.
                  </td>
                </tr>
              ) : (
                filteredVehicles.map((v) => (
                  <tr key={v.id}>
                    <td>
                      <img src={v.image} alt={v.name} className="admin-table-thumb" />
                    </td>
                    <td>
                      <strong>{v.name}</strong>
                    </td>
                    <td>{v.category}</td>
                    <td className="admin-mono">
                      {v.transmission} · {v.seats} Seats
                    </td>
                    <td className="admin-mono">
                      <strong>${Number(v.pricePerDay).toFixed(2)}</strong>
                      {v.promotionalPrice ? (
                        <span
                          className="text-muted"
                          style={{ fontSize: '0.78rem', marginLeft: '6px' }}
                        >
                          (Promo: ${Number(v.promotionalPrice).toFixed(2)})
                        </span>
                      ) : null}
                    </td>
                    <td>
                      <span className={`status-badge ${v.isActive ? 'completed' : 'cancelled'}`}>
                        {v.isActive ? 'Active' : 'Archived'}
                      </span>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="action-btn edit"
                          onClick={() => openEditModal(v)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="action-btn delete"
                          onClick={() => handleDelete(v)}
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
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>{editingId ? 'Edit Vehicle' : 'Add New Vehicle'}</h2>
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
                  <label htmlFor="veh-name">Vehicle Name *</label>
                  <input
                    id="veh-name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="veh-category">Category *</label>
                  <select
                    id="veh-category"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {VEHICLE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="veh-price">Price / Day (USD) *</label>
                  <input
                    id="veh-price"
                    type="number"
                    min="1"
                    step="0.01"
                    required
                    value={formData.pricePerDay}
                    onChange={(e) => setFormData({ ...formData, pricePerDay: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="veh-promo">Promotional Price (USD, optional)</label>
                  <input
                    id="veh-promo"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Leave blank if none"
                    value={formData.promotionalPrice}
                    onChange={(e) =>
                      setFormData({ ...formData, promotionalPrice: e.target.value })
                    }
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="veh-transmission">Transmission *</label>
                  <select
                    id="veh-transmission"
                    value={formData.transmission}
                    onChange={(e) => setFormData({ ...formData, transmission: e.target.value })}
                  >
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="veh-seats">Seats *</label>
                  <input
                    id="veh-seats"
                    type="number"
                    min="1"
                    max="15"
                    required
                    value={formData.seats}
                    onChange={(e) => setFormData({ ...formData, seats: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="veh-fuel">Fuel Type *</label>
                  <input
                    id="veh-fuel"
                    type="text"
                    required
                    placeholder="Gasoline, Electric, Hybrid..."
                    value={formData.fuelType}
                    onChange={(e) => setFormData({ ...formData, fuelType: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="veh-image">Image URL *</label>
                  <input
                    id="veh-image"
                    type="url"
                    required
                    placeholder="https://..."
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="veh-features">Features (comma separated)</label>
                <input
                  id="veh-features"
                  type="text"
                  placeholder="Bluetooth, Backup Camera, Navigation"
                  value={formData.features}
                  onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="veh-description">Description *</label>
                <textarea
                  id="veh-description"
                  rows="3"
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              {editingId && (
                <div
                  className="form-group"
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <input
                    id="vehicle-active"
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    style={{ width: 'auto' }}
                  />
                  <label htmlFor="vehicle-active" style={{ marginBottom: 0, cursor: 'pointer' }}>
                    Active in Fleet
                  </label>
                </div>
              )}

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="admin-btn" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminVehicles;
