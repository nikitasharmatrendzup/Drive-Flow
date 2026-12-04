import React from 'react';
import { Link } from 'react-router-dom';
import { Share2, Globe, MessageCircle, Mail, Phone, MapPin } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import BrandLogo from './BrandLogo';
import './Footer.css';

const Footer = () => {
  const { settings } = useSettings();
  const siteName = settings?.siteName || 'DriveFlow';

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="footer-logo" aria-label={siteName}>
              <BrandLogo siteName={siteName} variant="light" size="lg" />
            </Link>
            <p className="footer-desc">
              Curated performance, electric, and grand-touring rentals. Transparent USD pricing, pay-at-pickup convenience, and attentive concierge support.
            </p>
            <div className="footer-socials">
              <Link to="/about" className="footer-social-btn" aria-label="About DriveFlow">
                <Share2 size={17} />
              </Link>
              <Link to="/vehicles" className="footer-social-btn" aria-label="Browse Fleet">
                <Globe size={17} />
              </Link>
              <Link to="/contact" className="footer-social-btn" aria-label="Contact Support">
                <MessageCircle size={17} />
              </Link>
            </div>
          </div>

          <div>
            <h4 className="footer-title">Navigation</h4>
            <div className="footer-links">
              <Link to="/" className="footer-link">Home</Link>
              <Link to="/about" className="footer-link">About</Link>
              <Link to="/vehicles" className="footer-link">Fleet</Link>
              <Link to="/#services" className="footer-link">Services</Link>
              <Link to="/contact" className="footer-link">Contact</Link>
              <Link to="/admin/login" className="footer-link">Admin Portal</Link>
            </div>
          </div>

          <div>
            <h4 className="footer-title">Legal</h4>
            <div className="footer-links">
              <Link to="/terms" className="footer-link">Terms &amp; Conditions</Link>
              <Link to="/privacy" className="footer-link">Privacy Policy</Link>
              <Link to="/cancellation" className="footer-link">Cancellation Policy</Link>
            </div>
          </div>

          <div>
            <h4 className="footer-title">Contact</h4>
            <div className="footer-links">
              <div className="footer-contact-item">
                <MapPin size={16} />
                <span>123 Mobility Way, CA 90210</span>
              </div>
              <div className="footer-contact-item">
                <Phone size={16} />
                <span>+1 (800) 555-0198</span>
              </div>
              <div className="footer-contact-item">
                <Mail size={16} />
                <span>support@driveflow.com</span>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} {siteName}. All rights reserved.</p>
          <p className="footer-meta">USD Pricing • Pay at Pickup • 24/7 Concierge</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
