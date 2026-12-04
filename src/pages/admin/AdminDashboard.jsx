import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Car,
  CalendarDays,
  Users,
  DollarSign,
  Mail,
  ArrowUpRight,
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import Reveal from '../../components/Reveal';
import './Admin.css';

const AdminDashboard = () => {
  const { stats, fetchStats } = useAdmin();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        await fetchStats();
      } catch (err) {
        if (active) setError(err.message || 'Failed to load dashboard statistics.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [fetchStats]);

  if (loading) {
    return (
      <div className="admin-page">
        <div className="page-header">
          <div>
            <h1>Dashboard Overview</h1>
            <p className="admin-page-subtitle">Loading live operational metrics...</p>
          </div>
        </div>
        <div className="loader-page">
          <div className="loader" aria-label="Loading dashboard metrics" />
        </div>
      </div>
    );
  }

  const totalBookings = Number(stats?.totalBookings ?? 0);
  const upcomingCount = Number(stats?.upcomingBookings ?? 0);
  const completedCount = Number(stats?.completedBookings ?? 0);
  const cancelledCount = Number(stats?.cancelledBookings ?? 0);

  const pct = (count) => {
    if (!totalBookings) return 0;
    return Math.round((count / totalBookings) * 100);
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <h1>Dashboard Overview</h1>
          <p className="admin-page-subtitle">
            Real-time snapshot of fleet capacity, reservations, customers, and USD revenue.
          </p>
        </div>
        <div className="admin-header-controls">
          <Link to="/admin/vehicles" className="btn btn-outline">
            Manage Fleet
          </Link>
          <Link to="/admin/bookings" className="admin-btn">
            View All Bookings <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      <div className="dashboard-stats">
        <Reveal className="stat-card">
          <div className="stat-card-top">
            <h3>Active Vehicles</h3>
            <Car size={17} strokeWidth={1.6} />
          </div>
          <div className="stat-card-value">{stats?.totalVehicles ?? 0}</div>
          <Link to="/admin/vehicles" className="stat-card-link">
            Open Fleet <ArrowUpRight size={13} />
          </Link>
        </Reveal>

        <Reveal delay={0.04} className="stat-card">
          <div className="stat-card-top">
            <h3>Total Bookings</h3>
            <CalendarDays size={17} strokeWidth={1.6} />
          </div>
          <div className="stat-card-value">{totalBookings}</div>
          <span className="stat-card-foot">
            {upcomingCount} Upcoming · {completedCount} Completed
          </span>
        </Reveal>

        <Reveal delay={0.08} className="stat-card">
          <div className="stat-card-top">
            <h3>Total Customers</h3>
            <Users size={17} strokeWidth={1.6} />
          </div>
          <div className="stat-card-value">{stats?.totalCustomers ?? 0}</div>
          <Link to="/admin/customers" className="stat-card-link">
            View Directory <ArrowUpRight size={13} />
          </Link>
        </Reveal>

        <Reveal delay={0.12} className="stat-card">
          <div className="stat-card-top">
            <h3>Revenue ({stats?.currency || 'USD'})</h3>
            <DollarSign size={17} strokeWidth={1.6} />
          </div>
          <div className="stat-card-value">${Number(stats?.totalRevenue ?? 0).toFixed(2)}</div>
          <span className="stat-card-foot">Upcoming &amp; completed reservations</span>
        </Reveal>

        <Reveal delay={0.16} className="stat-card">
          <div className="stat-card-top">
            <h3>Unread Messages</h3>
            <Mail size={17} strokeWidth={1.6} />
          </div>
          <div className="stat-card-value">{stats?.unreadMessages ?? 0}</div>
          <Link to="/admin/messages" className="stat-card-link">
            Open Inbox <ArrowUpRight size={13} />
          </Link>
        </Reveal>
      </div>

      <Reveal delay={0.18} className="admin-analytics-panel">
        <div className="admin-panel-header">
          <h2>Booking Status Overview</h2>
          <span className="tech-text text-muted">{totalBookings} Total Recorded</span>
        </div>

        <div className="status-overview-grid">
          <div className="status-metric-box">
            <div className="status-metric-head">
              <span className="status-badge upcoming">Upcoming</span>
              <span className="tech-text text-muted">{pct(upcomingCount)}%</span>
            </div>
            <div className="status-metric-count">{upcomingCount}</div>
            <div className="status-bar-track">
              <div className="status-bar-fill" style={{ width: `${pct(upcomingCount)}%` }} />
            </div>
          </div>

          <div className="status-metric-box">
            <div className="status-metric-head">
              <span className="status-badge completed">Completed</span>
              <span className="tech-text text-muted">{pct(completedCount)}%</span>
            </div>
            <div className="status-metric-count">{completedCount}</div>
            <div className="status-bar-track">
              <div className="status-bar-fill" style={{ width: `${pct(completedCount)}%` }} />
            </div>
          </div>

          <div className="status-metric-box">
            <div className="status-metric-head">
              <span className="status-badge cancelled">Cancelled</span>
              <span className="tech-text text-muted">{pct(cancelledCount)}%</span>
            </div>
            <div className="status-metric-count">{cancelledCount}</div>
            <div className="status-bar-track">
              <div className="status-bar-fill" style={{ width: `${pct(cancelledCount)}%` }} />
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal delay={0.22}>
        <div className="admin-panel-header" style={{ marginBottom: '14px' }}>
          <h2>Recent Bookings</h2>
          <Link to="/admin/bookings" className="stat-card-link">
            Manage All <ArrowUpRight size={13} />
          </Link>
        </div>

        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Customer</th>
                <th>Vehicle</th>
                <th>Pickup Date</th>
                <th>Amount (USD)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {(stats?.recentBookings || []).length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    No bookings recorded yet.
                  </td>
                </tr>
              ) : (
                stats.recentBookings.map((b) => (
                  <tr key={b._id}>
                    <td className="admin-mono">{b.referenceId || b._id}</td>
                    <td>{b.user?.name || b.customerDetails?.name || 'Customer'}</td>
                    <td>{b.vehicle?.name || 'Vehicle'}</td>
                    <td className="admin-mono">
                      {new Date(b.pickupDate).toLocaleDateString()}
                    </td>
                    <td className="admin-mono">
                      <strong>${Number(b.totalAmount || 0).toFixed(2)}</strong>
                    </td>
                    <td>
                      <span className={`status-badge ${b.status?.toLowerCase()}`}>
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Reveal>
    </div>
  );
};

export default AdminDashboard;
