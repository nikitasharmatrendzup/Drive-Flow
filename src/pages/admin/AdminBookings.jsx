import React, { useEffect, useState, useMemo } from 'react';
import { Search, X } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import Reveal from '../../components/Reveal';
import './Admin.css';

const AdminBookings = () => {
  const { adminBookings, fetchAdminBookings, updateBookingStatus } = useAdmin();
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        await fetchAdminBookings(statusFilter);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load bookings.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [fetchAdminBookings, statusFilter]);

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return adminBookings;
    return adminBookings.filter((b) => {
      const ref = (b.referenceId || b.id || '').toLowerCase();
      const customer = (b.user?.name || b.customerDetails?.name || '').toLowerCase();
      const vehicle = (b.vehicle?.name || '').toLowerCase();
      return ref.includes(q) || customer.includes(q) || vehicle.includes(q);
    });
  }, [adminBookings, search]);

  const handleStatusChange = async (bookingId, newStatus) => {
    setUpdatingId(bookingId);
    setError('');
    setSuccess('');
    try {
      const updated = await updateBookingStatus(bookingId, newStatus);
      if (selectedBooking && selectedBooking.id === bookingId) {
        setSelectedBooking(updated);
      }
      setSuccess(`Booking status updated to ${newStatus}.`);
    } catch (err) {
      setError(err.message || 'Failed to update booking status.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <h1>Booking Management</h1>
          <p className="admin-page-subtitle">
            Inspect driver reservations, rental schedules, USD totals, and booking statuses.
          </p>
        </div>

        <div className="admin-header-controls">
          <div className="admin-search-wrap">
            <Search size={15} className="admin-search-icon" aria-hidden="true" />
            <input
              type="text"
              className="admin-search-input"
              placeholder="Search reference, driver, vehicle..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="admin-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter bookings by status"
          >
            <option value="">All Statuses</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {success && <div className="admin-alert admin-alert-success">{success}</div>}

      {loading ? (
        <div className="loader-page">
          <div className="loader" aria-label="Loading bookings" />
        </div>
      ) : (
        <Reveal className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Customer</th>
                <th>Vehicle</th>
                <th>Pickup</th>
                <th>Return</th>
                <th>Amount (USD)</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    No bookings found.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((b) => (
                  <tr key={b.id}>
                    <td className="admin-mono">{b.referenceId || b.id}</td>
                    <td>{b.user?.name || b.customerDetails?.name || 'Customer'}</td>
                    <td>{b.vehicle?.name || b.vehicleId}</td>
                    <td className="admin-mono">
                      {new Date(b.pickupDate).toLocaleDateString()}
                    </td>
                    <td className="admin-mono">
                      {new Date(b.returnDate).toLocaleDateString()}
                    </td>
                    <td className="admin-mono">
                      <strong>${Number(b.totalAmount).toFixed(2)}</strong>
                    </td>
                    <td>
                      <span className={`status-badge ${b.status?.toLowerCase()}`}>
                        {b.status}
                      </span>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="action-btn edit"
                          onClick={() => setSelectedBooking(b)}
                        >
                          View
                        </button>
                        <select
                          className="admin-select-sm"
                          value={b.status}
                          disabled={updatingId === b.id}
                          onChange={(e) => handleStatusChange(b.id, e.target.value)}
                          aria-label={`Change status for ${b.referenceId || b.id}`}
                        >
                          <option value="Upcoming">Upcoming</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Reveal>
      )}

      {selectedBooking && (
        <div className="admin-modal-backdrop" onClick={() => setSelectedBooking(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>Booking {selectedBooking.referenceId || selectedBooking.id}</h2>
              <button
                type="button"
                className="action-btn"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close modal"
              >
                <X size={15} />
              </button>
            </div>

            <div className="admin-detail-grid">
              <div className="admin-detail-box">
                <h4>Vehicle &amp; Schedule</h4>
                <p>
                  <strong>Vehicle:</strong>{' '}
                  {selectedBooking.vehicle?.name || selectedBooking.vehicleId}
                </p>
                <p>
                  <strong>Pickup:</strong> {new Date(selectedBooking.pickupDate).toLocaleString()}
                </p>
                <p>
                  <strong>Return:</strong> {new Date(selectedBooking.returnDate).toLocaleString()}
                </p>
                <p>
                  <strong>Duration:</strong> {selectedBooking.days} day(s)
                </p>
                <p>
                  <strong>Status:</strong>{' '}
                  <span className={`status-badge ${selectedBooking.status?.toLowerCase()}`}>
                    {selectedBooking.status}
                  </span>
                </p>
              </div>

              <div className="admin-detail-box">
                <h4>Driver Details</h4>
                <p>
                  <strong>Name:</strong> {selectedBooking.customerDetails?.name}
                </p>
                <p>
                  <strong>Email:</strong> {selectedBooking.customerDetails?.email}
                </p>
                <p>
                  <strong>Phone:</strong> {selectedBooking.customerDetails?.phone}
                </p>
                <p>
                  <strong>License:</strong> {selectedBooking.customerDetails?.license}
                </p>
                {selectedBooking.customerDetails?.specialRequests && (
                  <p>
                    <strong>Requests:</strong> {selectedBooking.customerDetails.specialRequests}
                  </p>
                )}
              </div>
            </div>

            <div className="admin-detail-box" style={{ marginTop: '16px' }}>
              <h4>Pricing Breakdown (USD)</h4>
              <p>
                <strong>Daily Rate:</strong> ${Number(selectedBooking.dailyRate || 0).toFixed(2)}
              </p>
              <p>
                <strong>Subtotal:</strong> ${Number(selectedBooking.subtotal || 0).toFixed(2)}
              </p>
              {selectedBooking.discountAmount > 0 && (
                <p>
                  <strong>Discount ({selectedBooking.couponCode}):</strong> &minus;$
                  {Number(selectedBooking.discountAmount).toFixed(2)}
                </p>
              )}
              <p>
                <strong>Tax ({selectedBooking.taxRate ?? 10}%):</strong> $
                {Number(selectedBooking.taxAmount || 0).toFixed(2)}
              </p>
              <p style={{ fontSize: '1.05rem', marginTop: '8px', marginBottom: 0 }}>
                <strong>Total:</strong> ${Number(selectedBooking.totalAmount || 0).toFixed(2)} USD (
                {selectedBooking.paymentMethod || 'Pay at Pickup'})
              </p>
            </div>

            <div className="admin-modal-actions">
              <button
                type="button"
                className="admin-btn"
                onClick={() => setSelectedBooking(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBookings;
