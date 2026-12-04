import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ArrowRight, ArrowUpRight, AlertCircle, Tag } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { format, parseISO } from 'date-fns';
import Reveal from '../components/Reveal';
import './Bookings.css';

const StatusBadge = ({ status }) => {
  switch (status) {
    case 'Upcoming':
      return <span className="badge badge-warning">Upcoming</span>;
    case 'Completed':
      return <span className="badge badge-success">Completed</span>;
    case 'Cancelled':
      return <span className="badge badge-error">Cancelled</span>;
    default:
      return <span className="badge badge-neutral">{status}</span>;
  }
};

const Bookings = () => {
  const {
    loading,
    getUpcomingBookings,
    getCompletedBookings,
    getCancelledBookings,
    cancelBooking,
  } = useBooking();

  const [activeTab, setActiveTab] = useState('upcoming');
  const [isCancelling, setIsCancelling] = useState(null);
  const [error, setError] = useState('');

  const upcomingBookings = getUpcomingBookings();
  const completedBookings = getCompletedBookings();
  const cancelledBookings = getCancelledBookings();

  let displayedBookings = upcomingBookings;
  if (activeTab === 'completed') displayedBookings = completedBookings;
  if (activeTab === 'cancelled') displayedBookings = cancelledBookings;

  const handleCancel = async (bookingId) => {
    if (
      window.confirm(
        'Are you sure you want to cancel this booking? This action cannot be undone.'
      )
    ) {
      setIsCancelling(bookingId);
      setError('');
      try {
        await cancelBooking(bookingId);
      } catch (err) {
        setError(err.message || 'Failed to cancel booking.');
      } finally {
        setIsCancelling(null);
      }
    }
  };

  const formatDate = (dateString) => {
    try {
      return format(parseISO(dateString), 'MMM dd, yyyy · hh:mm a');
    } catch {
      return dateString;
    }
  };

  return (
    <div className="bookings-page">
      <section className="bookings-header-band">
        <div className="container bookings-header-inner">
          <Reveal>
            <h1 className="heading-lg">
              My <span className="heading-editorial">Reservations</span>
            </h1>
            <p className="bookings-header-sub">
              Review pickup schedules, rental totals in USD, and active booking statuses.
            </p>
          </Reveal>
          <Link to="/vehicles" className="btn btn-primary">
            <span>New Reservation</span>
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>

      <section className="bookings-body-section">
        <div className="container">
          {error && (
            <div className="bookings-error-banner" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <div className="bookings-tabs" role="tablist" aria-label="Booking categories">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'upcoming'}
              className={`booking-tab ${activeTab === 'upcoming' ? 'active' : ''}`}
              onClick={() => setActiveTab('upcoming')}
            >
              Upcoming <span className="tab-count">{upcomingBookings.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'completed'}
              className={`booking-tab ${activeTab === 'completed' ? 'active' : ''}`}
              onClick={() => setActiveTab('completed')}
            >
              Completed <span className="tab-count">{completedBookings.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'cancelled'}
              className={`booking-tab ${activeTab === 'cancelled' ? 'active' : ''}`}
              onClick={() => setActiveTab('cancelled')}
            >
              Cancelled <span className="tab-count">{cancelledBookings.length}</span>
            </button>
          </div>

          {loading ? (
            <div className="loader-page">
              <div className="loader" aria-label="Loading reservations" />
            </div>
          ) : displayedBookings.length === 0 ? (
            <div className="bookings-empty-card">
              <div className="bookings-empty-icon">
                <Calendar size={28} strokeWidth={1.5} />
              </div>
              <h2 className="heading-md">No {activeTab} bookings</h2>
              <p>
                You do not have any {activeTab} vehicle reservations at the moment.
              </p>
              <Link to="/vehicles" className="btn btn-primary">
                Browse Fleet
              </Link>
            </div>
          ) : (
            <div className="booking-list">
              {displayedBookings.map((booking, index) => {
                const vehicle =
                  typeof booking.vehicle === 'object' && booking.vehicle !== null
                    ? booking.vehicle
                    : {};
                const vehicleLinkId = vehicle.id || vehicle._id || booking.vehicleId;

                return (
                  <Reveal key={booking.id} delay={Math.min(index * 0.05, 0.2)}>
                    <article className="booking-item-card">
                      {vehicle.image && (
                        <div className="booking-media-wrap">
                          <img
                            src={vehicle.image}
                            alt={vehicle.name || 'Vehicle'}
                            className="booking-vehicle-image"
                          />
                        </div>
                      )}

                      <div className="booking-details">
                        <div className="booking-header">
                          <div>
                            <span className="tech-text booking-category-line">
                              {vehicle.category || 'Rental'}
                              {vehicle.transmission ? ` · ${vehicle.transmission}` : ''}
                            </span>
                            <h2 className="heading-sm booking-vehicle-title">
                              {vehicle.name || 'Reserved Vehicle'}
                            </h2>
                          </div>
                          <StatusBadge status={booking.status} />
                        </div>

                        <div className="booking-dates">
                          <div className="date-box">
                            <span className="tech-text date-label">Pickup</span>
                            <span className="date-value">{formatDate(booking.pickupDate)}</span>
                          </div>

                          <div className="date-arrow" aria-hidden="true">
                            <ArrowRight size={17} />
                          </div>

                          <div className="date-box">
                            <span className="tech-text date-label">Return</span>
                            <span className="date-value">{formatDate(booking.returnDate)}</span>
                          </div>
                        </div>

                        <div className="booking-meta-row">
                          <span className="booking-id">
                            Ref: {booking.referenceId || booking.id}
                          </span>
                          <span className="booking-total-usd">
                            Total: ${Number(booking.totalAmount || 0).toFixed(2)} USD
                          </span>
                          {booking.couponCode && (
                            <span className="badge badge-success booking-coupon-tag">
                              <Tag size={11} /> {booking.couponCode}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="booking-actions">
                        {vehicleLinkId && (
                          <Link
                            to={`/vehicles/${vehicleLinkId}`}
                            className="btn btn-outline booking-action-btn"
                          >
                            View Vehicle
                          </Link>
                        )}

                        {booking.status === 'Upcoming' && (
                          <button
                            type="button"
                            className="btn btn-ghost booking-cancel-btn"
                            onClick={() => handleCancel(booking.id)}
                            disabled={isCancelling === booking.id}
                          >
                            {isCancelling === booking.id ? 'Cancelling...' : 'Cancel Booking'}
                          </button>
                        )}
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Bookings;
