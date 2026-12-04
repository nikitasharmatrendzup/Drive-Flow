import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useVehicle } from '../context/VehicleContext';
import {
  Menu,
  X,
  User,
  History,
  LogOut,
  ChevronDown,
  LayoutDashboard,
  CarFront,
  ArrowUpRight,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import './Navbar.css';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { settings } = useSettings();
  const { vehicles = [] } = useVehicle();
  const prefersReducedMotion = useReducedMotion();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isFleetMenuOpen, setIsFleetMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const userMenuRef = useRef(null);
  const fleetMenuRef = useRef(null);

  const location = useLocation();
  const navigate = useNavigate();

  const isHomePage = location.pathname === '/';
  const isTransparentHero = isHomePage && !isScrolled && !isMobileMenuOpen;

  const categories = useMemo(
    () => [...new Set(vehicles.map((vehicle) => vehicle.category).filter(Boolean))].sort(),
    [vehicles]
  );

  const dashboardPath = isAdmin ? '/admin' : '/bookings';

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
      if (fleetMenuRef.current && !fleetMenuRef.current.contains(event.target)) {
        setIsFleetMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsUserMenuOpen(false);
        setIsFleetMenuOpen(false);
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const closeMenus = () => {
    setIsMobileMenuOpen(false);
    setIsUserMenuOpen(false);
    setIsFleetMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    closeMenus();
    navigate('/');
  };

  const handleServicesClick = (e) => {
    closeMenus();
    if (location.pathname === '/') {
      const target = document.getElementById('services');
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        window.history.replaceState(null, '', '/#services');
      }
    }
  };

  const isServicesActive = location.pathname === '/' && location.hash === '#services';
  const isHomeActive = location.pathname === '/' && location.hash !== '#services';

  const dropdownMotion = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: 6 },
        transition: { duration: 0.18, ease: [0.22, 1, 0.36, 1] },
      };

  const mobileMenuMotion = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: -12 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -12 },
        transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
      };

  const navbarClasses = [
    'navbar',
    isHomePage ? 'navbar--hero-overlay' : 'navbar--sticky',
    isTransparentHero ? 'navbar--transparent' : 'navbar--solid',
  ].join(' ');

  return (
    <header className={navbarClasses}>
      <div className="container navbar-container">
        {/* Brand */}
        <Link
          to="/"
          className="navbar-logo"
          aria-label={settings?.siteName || 'DriveFlow'}
          onClick={closeMenus}
        >
          <BrandLogo
            siteName={settings?.siteName}
            variant={isTransparentHero ? 'light' : 'dark'}
            size="md"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="navbar-links" aria-label="Primary Navigation">
          <Link
            to="/"
            className={`navbar-link ${isHomeActive ? 'active' : ''}`}
            onClick={closeMenus}
          >
            Home
          </Link>

          <NavLink
            to="/about"
            className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
            onClick={closeMenus}
          >
            About
          </NavLink>

          <div className="fleet-dropdown" ref={fleetMenuRef}>
            <div className="fleet-nav-group">
              <NavLink
                to="/vehicles"
                className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
                onClick={closeMenus}
              >
                Fleet
              </NavLink>
              <button
                type="button"
                className="fleet-caret-btn"
                aria-label="Filter fleet by category"
                aria-expanded={isFleetMenuOpen}
                onClick={() => setIsFleetMenuOpen((prev) => !prev)}
              >
                <ChevronDown
                  size={14}
                  className={isFleetMenuOpen ? 'dropdown-chevron rotated' : 'dropdown-chevron'}
                />
              </button>
            </div>

            <AnimatePresence>
              {isFleetMenuOpen && (
                <motion.div className="fleet-dropdown-menu" {...dropdownMotion}>
                  <Link to="/vehicles" className="fleet-dropdown-item" onClick={closeMenus}>
                    <CarFront size={15} />
                    <span>All Vehicles</span>
                  </Link>
                  {categories.map((category) => (
                    <Link
                      key={category}
                      to={`/vehicles?category=${encodeURIComponent(category)}`}
                      className="fleet-dropdown-item"
                      onClick={closeMenus}
                    >
                      <span className="category-dot" />
                      <span>{category}</span>
                    </Link>
                  ))}
                  {categories.length === 0 && (
                    <span className="fleet-dropdown-empty">Loading categories...</span>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            to="/#services"
            className={`navbar-link ${isServicesActive ? 'active' : ''}`}
            onClick={handleServicesClick}
          >
            Services
          </Link>

          <NavLink
            to="/contact"
            className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
            onClick={closeMenus}
          >
            Contact
          </NavLink>
        </nav>

        {/* Desktop Actions */}
        <div className="navbar-actions">
          {isAuthenticated ? (
            <>
              <Link
                to={dashboardPath}
                className="navbar-dashboard-btn"
                title={isAdmin ? 'Admin Dashboard' : 'My Bookings'}
                aria-label={isAdmin ? 'Admin Dashboard' : 'My Bookings'}
              >
                <LayoutDashboard size={17} />
              </Link>

              <div className="user-menu-container" ref={userMenuRef}>
                <button
                  type="button"
                  className="user-menu-btn"
                  onClick={() => setIsUserMenuOpen((prev) => !prev)}
                  aria-expanded={isUserMenuOpen}
                >
                  <span className="user-avatar-chip">
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                  </span>
                  <span className="user-name-label">{user?.name}</span>
                  <ChevronDown
                    size={14}
                    className={isUserMenuOpen ? 'dropdown-chevron rotated' : 'dropdown-chevron'}
                  />
                </button>

                <AnimatePresence>
                  {isUserMenuOpen && (
                    <motion.div className="user-menu-dropdown" {...dropdownMotion}>
                      <div className="user-menu-heading">
                        <span className="user-menu-name">{user?.name}</span>
                        <span className="user-menu-role">
                          {isAdmin ? 'Administrator' : 'Member'}
                        </span>
                      </div>

                      <Link to="/profile" className="user-menu-item" onClick={closeMenus}>
                        <User size={15} />
                        <span>Profile</span>
                      </Link>

                      <Link to="/bookings" className="user-menu-item" onClick={closeMenus}>
                        <History size={15} />
                        <span>My Bookings</span>
                      </Link>

                      {isAdmin && (
                        <Link to="/admin" className="user-menu-item" onClick={closeMenus}>
                          <LayoutDashboard size={15} />
                          <span>Admin Dashboard</span>
                        </Link>
                      )}

                      <button type="button" className="user-menu-item logout" onClick={handleLogout}>
                        <LogOut size={15} />
                        <span>Logout</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <div className="navbar-auth-links">
              <Link to="/login" className="navbar-text-action" onClick={closeMenus}>
                Log in
              </Link>
              <span className="navbar-auth-divider" aria-hidden="true">/</span>
              <Link to="/register" className="navbar-text-action" onClick={closeMenus}>
                Register
              </Link>
            </div>
          )}

          <Link to="/vehicles" className="navbar-book-btn" onClick={closeMenus}>
            <span>Book Now</span>
            <ArrowUpRight size={15} />
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          className="navbar-mobile-toggle"
          aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isMobileMenuOpen}
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
        >
          {isMobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div className="mobile-menu" {...mobileMenuMotion}>
            <div className="mobile-links-list">
              <Link
                to="/"
                className={`mobile-link ${isHomeActive ? 'active' : ''}`}
                onClick={closeMenus}
              >
                Home
              </Link>

              <NavLink
                to="/about"
                className={({ isActive }) => `mobile-link ${isActive ? 'active' : ''}`}
                onClick={closeMenus}
              >
                About
              </NavLink>

              <div className="mobile-fleet-group">
                <div className="mobile-fleet-row">
                  <NavLink
                    to="/vehicles"
                    className={({ isActive }) => `mobile-link mobile-fleet-link ${isActive ? 'active' : ''}`}
                    onClick={closeMenus}
                  >
                    Fleet
                  </NavLink>
                  <button
                    type="button"
                    className="mobile-fleet-toggle"
                    aria-label="Toggle fleet categories"
                    aria-expanded={isFleetMenuOpen}
                    onClick={() => setIsFleetMenuOpen((prev) => !prev)}
                  >
                    <ChevronDown
                      size={18}
                      className={isFleetMenuOpen ? 'dropdown-chevron rotated' : 'dropdown-chevron'}
                    />
                  </button>
                </div>

                <AnimatePresence>
                  {isFleetMenuOpen && (
                    <motion.div className="mobile-fleet-options" {...dropdownMotion}>
                      <Link to="/vehicles" className="mobile-fleet-option" onClick={closeMenus}>
                        All Vehicles
                      </Link>
                      {categories.map((category) => (
                        <Link
                          key={category}
                          to={`/vehicles?category=${encodeURIComponent(category)}`}
                          className="mobile-fleet-option"
                          onClick={closeMenus}
                        >
                          {category}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Link
                to="/#services"
                className={`mobile-link ${isServicesActive ? 'active' : ''}`}
                onClick={handleServicesClick}
              >
                Services
              </Link>

              <NavLink
                to="/contact"
                className={({ isActive }) => `mobile-link ${isActive ? 'active' : ''}`}
                onClick={closeMenus}
              >
                Contact
              </NavLink>
            </div>

            <div className="mobile-actions">
              <Link to="/vehicles" className="btn btn-primary w-full" onClick={closeMenus}>
                Book Now <ArrowUpRight size={16} />
              </Link>

              {isAuthenticated ? (
                <>
                  <div className="mobile-user-info">
                    <span className="user-avatar-chip">
                      {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </span>
                    <div>
                      <strong>{user?.name}</strong>
                      <span>{isAdmin ? 'Administrator' : 'Member'}</span>
                    </div>
                  </div>

                  <div className="mobile-auth-grid">
                    <Link to={dashboardPath} className="btn btn-outline" onClick={closeMenus}>
                      <LayoutDashboard size={16} />
                      <span>{isAdmin ? 'Admin' : 'Bookings'}</span>
                    </Link>
                    <Link to="/profile" className="btn btn-outline" onClick={closeMenus}>
                      <User size={16} />
                      <span>Profile</span>
                    </Link>
                  </div>

                  <button
                    type="button"
                    className="btn btn-outline mobile-logout-btn w-full"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <div className="mobile-auth-grid">
                  <Link to="/login" className="btn btn-outline" onClick={closeMenus}>
                    Log in
                  </Link>
                  <Link to="/register" className="btn btn-outline" onClick={closeMenus}>
                    Register
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
