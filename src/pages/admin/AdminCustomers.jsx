import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import Reveal from '../../components/Reveal';
import './Admin.css';

const AdminCustomers = () => {
  const { customers, fetchCustomers, updateCustomerStatus } = useAdmin();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        await fetchCustomers({ search: search.trim(), status: statusFilter });
      } catch (err) {
        if (active) setError(err.message || 'Failed to load customers.');
      } finally {
        if (active) setLoading(false);
      }
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [fetchCustomers, search, statusFilter]);

  const handleToggleStatus = async (customer) => {
    const nextStatus = customer.status === 'Active' ? 'Inactive' : 'Active';
    setUpdatingId(customer._id);
    setError('');
    setSuccess('');
    try {
      await updateCustomerStatus(customer._id, nextStatus);
      setSuccess(`${customer.name} is now ${nextStatus}.`);
    } catch (err) {
      setError(err.message || 'Failed to update customer status.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <h1>Customer Management</h1>
          <p className="admin-page-subtitle">
            View registered DriveFlow customers and manage account access status.
          </p>
        </div>

        <div className="admin-header-controls">
          <div className="admin-search-wrap">
            <Search size={15} className="admin-search-icon" aria-hidden="true" />
            <input
              type="text"
              className="admin-search-input"
              placeholder="Search name, email, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="admin-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter customers by status"
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {success && <div className="admin-alert admin-alert-success">{success}</div>}

      {loading ? (
        <div className="loader-page">
          <div className="loader" aria-label="Loading customers" />
        </div>
      ) : (
        <Reveal className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Joined</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    No customers found.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c._id}>
                    <td>
                      <strong>{c.name}</strong>
                    </td>
                    <td>{c.email}</td>
                    <td className="admin-mono">{c.phone || '—'}</td>
                    <td className="admin-mono">
                      {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td>
                      <span
                        className={`status-badge ${
                          c.status === 'Active' ? 'completed' : 'cancelled'
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`action-btn ${c.status === 'Active' ? 'delete' : 'edit'}`}
                        disabled={updatingId === c._id}
                        onClick={() => handleToggleStatus(c)}
                      >
                        {c.status === 'Active' ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Reveal>
      )}
    </div>
  );
};

export default AdminCustomers;
