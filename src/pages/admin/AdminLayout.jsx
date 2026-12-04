import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Car,
  CalendarDays,
  Users,
  DollarSign,
  Tag,
  Mail,
  LogOut,
  Settings,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import BrandLogo from '../../components/BrandLogo';
import './Admin.css';

const ROUTE_TITLES = {
  '/admin': 'Dashboard Overview',
  '/admin/vehicles': 'Vehicle Management',
  '/admin/bookings': 'Booking Management',
  '/admin/customers': 'Customer Management',
  '/admin/pricing': 'Pricing Management',
  '/admin/coupons': 'Coupon Management',
  '/admin/messages': 'Contact Inbox',
  '/admin/settings': 'Platform Settings',
};

const AdminLayout = () => {
  const { logout, user } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const closeSidebar = () => setSidebarOpen(false);
  const currentSection = ROUTE_TITLES[location.pathname] || 'Admin Console';

  return (
    <div className="admin-layout">
      {sidebarOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Admin sidebar">
        <div className="admin-brand">
          <BrandLogo siteName={settings?.siteName || 'DriveFlow'} variant="light" size="md" />
          <span className="admin-brand-role">Admin Operations</span>
        </div>

        <nav className="admin-nav">
          <NavLink
            to="/admin"
            end
            onClick={closeSidebar}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <LayoutDashboard size={18} /> Dashboard
          </NavLink>
          <NavLink
            to="/admin/vehicles"
            onClick={closeSidebar}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <Car size={18} /> Vehicles
          </NavLink>
          <NavLink
            to="/admin/bookings"
            onClick={closeSidebar}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <CalendarDays size={18} /> Bookings
          </NavLink>
          <NavLink
            to="/admin/customers"
            onClick={closeSidebar}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <Users size={18} /> Customers
          </NavLink>
          <NavLink
            to="/admin/pricing"
            onClick={closeSidebar}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <DollarSign size={18} /> Pricing
          </NavLink>
          <NavLink
            to="/admin/coupons"
            onClick={closeSidebar}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <Tag size={18} /> Coupons
          </NavLink>
          <NavLink
            to="/admin/messages"
            onClick={closeSidebar}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <Mail size={18} /> Messages
          </NavLink>
          <NavLink
            to="/admin/settings"
            onClick={closeSidebar}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <Settings size={18} /> Settings
          </NavLink>

          <div className="admin-nav-divider" />

          <Link to="/" onClick={closeSidebar}>
            <ExternalLink size={18} /> View Storefront
          </Link>
        </nav>

        <div className="admin-logout">
          {user && (
            <div className="admin-sidebar-user">
              <div className="admin-sidebar-user-name">{user.name || 'Administrator'}</div>
              <div className="admin-sidebar-user-email">{user.email}</div>
            </div>
          )}
          <button type="button" onClick={handleLogout}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      <div className="admin-workspace">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-mobile-toggle"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Toggle admin navigation"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <span className="admin-topbar-section">{currentSection}</span>
            {settings?.maintenanceMode && (
              <span className="badge badge-warning">Maintenance Mode</span>
            )}
          </div>

          <div className="admin-topbar-right">
            {user && (
              <div className="admin-user-pill">
                <span className="admin-user-avatar">
                  {(user.name || 'A').charAt(0).toUpperCase()}
                </span>
                <div className="admin-user-meta">
                  <strong>{user.name || 'Admin'}</strong>
                  <span>{user.email}</span>
                </div>
              </div>
            )}

            <button type="button" className="admin-topbar-logout" onClick={handleLogout}>
              <LogOut size={14} />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
