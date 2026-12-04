import React from 'react';
import { Link } from 'react-router-dom';
import Reveal from '../components/Reveal';
import './Terms.css';

const Cancellation = () => {
  return (
    <div className="policy-page">
      <section className="policy-header-band">
        <div className="container policy-container">
          <Reveal>
            <div className="policy-nav-pills" aria-label="Legal documents">
              <Link to="/terms" className="policy-pill">
                Terms &amp; Conditions
              </Link>
              <Link to="/privacy" className="policy-pill">
                Privacy Policy
              </Link>
              <Link to="/cancellation" className="policy-pill is-active">
                Cancellation Policy
              </Link>
            </div>
            <h1 className="heading-lg policy-title">
              Cancellation <span className="heading-editorial">Policy</span>
            </h1>
            <p className="tech-text policy-date">Last Updated: September 2026</p>
          </Reveal>
        </div>
      </section>

      <section className="policy-body-section">
        <div className="container policy-container">
          <Reveal className="policy-content">
            <section>
              <h2>1. Free Cancellation</h2>
              <p>
                We understand that plans change. You can cancel your reservation free of charge up
                to 48 hours before your scheduled pick-up time. Any paid balance is refunded to your
                original payment method.
              </p>
            </section>

            <section>
              <h2>2. Late Cancellations</h2>
              <p>
                If you cancel your reservation less than 48 hours before your scheduled pick-up
                time, a late cancellation fee equivalent to one day&apos;s rental rate in USD will
                be deducted from your refund.
              </p>
            </section>

            <section>
              <h2>3. No-Shows</h2>
              <p>
                If you fail to pick up your vehicle at the scheduled time and have not canceled the
                reservation, this will be considered a &ldquo;No-Show&rdquo;. No refunds will be
                issued for No-Shows.
              </p>
            </section>

            <section>
              <h2>4. Early Returns</h2>
              <p>
                If you return the vehicle earlier than your scheduled drop-off date, we do not
                provide refunds for the unused days. The vehicle remains available to you for the
                duration of the contracted period.
              </p>
            </section>

            <section>
              <h2>5. How to Cancel</h2>
              <p>
                You can cancel your reservation by signing into your account and navigating to{' '}
                <Link to="/bookings" className="policy-inline-link">
                  My Reservations
                </Link>
                , or by contacting our customer support team directly at least 48 hours before your
                pick-up time.
              </p>
            </section>
          </Reveal>
        </div>
      </section>
    </div>
  );
};

export default Cancellation;
