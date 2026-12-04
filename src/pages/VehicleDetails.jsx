import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  Star,
  Trash2,
  Settings2,
  Users,
  Fuel,
  Tag,
  ShieldCheck,
} from 'lucide-react';
import { useVehicle } from '../context/VehicleContext';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import { reviewsApi } from '../api/client';
import VehicleCard from '../components/VehicleCard';
import Reveal from '../components/Reveal';
import './VehicleDetails.css';

const toInputDate = (offsetDays) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

const formatUsd = (amount) => {
  const value = Number(amount || 0);
  return Number.isInteger(value) ? `$${value}` : `$${value.toFixed(2)}`;
};

const VehicleDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { vehicles, fetchVehicleById, refreshVehicles } = useVehicle();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { checkAvailability } = useBooking();

  const [vehicle, setVehicle] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [pageError, setPageError] = useState('');

  const todayStr = useMemo(() => toInputDate(0), []);
  const [pickupDate, setPickupDate] = useState(() => toInputDate(1));
  const [pickupTime, setPickupTime] = useState('10:00');
  const [returnDate, setReturnDate] = useState(() => toInputDate(3));
  const [returnTime, setReturnTime] = useState('10:00');

  const [availability, setAvailability] = useState({
    checked: false,
    loading: false,
    available: null,
    pricing: null,
    error: '',
  });

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState({ type: '', text: '' });

  const loadVehicleAndReviews = useCallback(async () => {
    try {
      let currentVehicle =
        vehicles.find((item) => item.id === id || item.legacyId === id) || null;

      if (!currentVehicle) {
        currentVehicle = await fetchVehicleById(id);
      }

      if (!currentVehicle) {
        setVehicle(null);
        setPageError('This vehicle could not be found in the active fleet.');
        return;
      }

      setVehicle(currentVehicle);
      setPageError('');

      try {
        const reviewsResponse = await reviewsApi.getByVehicle(currentVehicle.id);
        setReviews(reviewsResponse?.reviews || []);
      } catch {
        setReviews([]);
      }
    } catch (err) {
      setPageError(err.message || 'Failed to load vehicle details.');
    } finally {
      setPageLoading(false);
    }
  }, [id, vehicles, fetchVehicleById]);

  const [prevId, setPrevId] = useState(id);
  if (id !== prevId) {
    setPrevId(id);
    setPageLoading(true);
    setPageError('');
    setAvailability({
      checked: false,
      loading: false,
      available: null,
      pricing: null,
      error: '',
    });
  }

  useEffect(() => {
    let active = true;
    const syncDetails = async () => {
      if (active) {
        await loadVehicleAndReviews();
      }
    };
    syncDetails();
    return () => {
      active = false;
    };
  }, [loadVehicleAndReviews]);

  const handleCheckAvailability = async (e) => {
    e.preventDefault();
    if (!vehicle) return;

    if (!pickupDate || !returnDate) {
      setAvailability({
        checked: false,
        loading: false,
        available: null,
        pricing: null,
        error: 'Please select both pickup and return dates.',
      });
      return;
    }

    const pickupDateTime = `${pickupDate}T${pickupTime}:00`;
    const returnDateTime = `${returnDate}T${returnTime}:00`;

    setAvailability((prev) => ({
      ...prev,
      loading: true,
      error: '',
    }));

    try {
      const result = await checkAvailability(vehicle.id, pickupDateTime, returnDateTime);
      setAvailability({
        checked: true,
        loading: false,
        available: Boolean(result?.available),
        pricing: result?.pricing || null,
        error: '',
      });
    } catch (err) {
      setAvailability({
        checked: false,
        loading: false,
        available: null,
        pricing: null,
        error: err.message || 'Unable to verify availability for the selected window.',
      });
    }
  };

  const handleContinueBooking = () => {
    if (!vehicle) return;

    sessionStorage.setItem(
      'pending_booking',
      JSON.stringify({
        vehicleId: vehicle.id,
        pickupDate,
        pickupTime,
        returnDate,
        returnTime,
      })
    );

    const targetPath = `/booking/${vehicle.id}`;
    if (isAuthenticated) {
      navigate(targetPath);
    } else {
      navigate('/login', { state: { from: targetPath } });
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!vehicle) return;

    const trimmedComment = comment.trim();
    if (trimmedComment.length < 5) {
      setReviewFeedback({
        type: 'error',
        text: 'Please share at least 5 characters in your review.',
      });
      return;
    }

    setReviewSubmitting(true);
    setReviewFeedback({ type: '', text: '' });

    try {
      await reviewsApi.create({
        vehicleId: vehicle.id,
        rating: Number(rating),
        comment: trimmedComment,
      });
      setComment('');
      setRating(5);
      setReviewFeedback({
        type: 'success',
        text: 'Your review has been published.',
      });
      await Promise.all([loadVehicleAndReviews(), refreshVehicles()]);
    } catch (err) {
      setReviewFeedback({
        type: 'error',
        text: err.message || 'Unable to submit review.',
      });
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await reviewsApi.remove(reviewId);
      setReviewFeedback({
        type: 'success',
        text: 'Review removed.',
      });
      await Promise.all([loadVehicleAndReviews(), refreshVehicles()]);
    } catch (err) {
      setReviewFeedback({
        type: 'error',
        text: err.message || 'Could not remove review.',
      });
    }
  };

  const relatedVehicles = useMemo(() => {
    if (!vehicle || !vehicles.length) return [];
    const others = vehicles.filter(
      (item) => item.id !== vehicle.id && item.legacyId !== vehicle.legacyId
    );
    const sameCategory = others.filter((item) => item.category === vehicle.category);
    const remaining = others.filter((item) => item.category !== vehicle.category);
    return [...sameCategory, ...remaining].slice(0, 3);
  }, [vehicle, vehicles]);

  const currentUserId = user?._id || user?.id;
  const userHasReviewed = useMemo(() => {
    if (!currentUserId) return false;
    return reviews.some((rev) => (rev.user?._id || rev.user?.id) === currentUserId);
  }, [reviews, currentUserId]);

  if (pageLoading) {
    return (
      <div className="vehicle-details-page">
        <div className="container details-loading-wrap">
          <div className="loader" aria-label="Loading vehicle details" />
        </div>
      </div>
    );
  }

  if (pageError || !vehicle) {
    return (
      <div className="vehicle-details-page">
        <div className="container details-empty-wrap">
          <div className="details-state-box">
            <h1 className="heading-md">Vehicle Unavailable</h1>
            <p>{pageError || 'The requested vehicle is no longer listed in the fleet.'}</p>
            <Link to="/vehicles" className="btn-primary">
              Return to Fleet
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const hasPromo =
    vehicle.promotionalPrice !== null &&
    vehicle.promotionalPrice !== undefined &&
    Number(vehicle.promotionalPrice) > 0 &&
    Number(vehicle.promotionalPrice) < Number(vehicle.pricePerDay);

  const effectiveDailyRate = hasPromo ? vehicle.promotionalPrice : vehicle.pricePerDay;

  const genuineReviewCount =
    reviews.length > 0 ? reviews.length : Number(vehicle.reviewCount || 0);
  const genuineAverageRating =
    reviews.length > 0
      ? Math.round(
          (reviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) / reviews.length) *
            10
        ) / 10
      : Number(vehicle.averageRating || 0);

  const specifications = [
    { label: 'Transmission', value: vehicle.transmission, icon: Settings2 },
    { label: 'Seating', value: `${vehicle.seats} Passengers`, icon: Users },
    { label: 'Powertrain', value: vehicle.fuelType, icon: Fuel },
    { label: 'Class', value: vehicle.category, icon: Tag },
  ];

  return (
    <div className="vehicle-details-page">
      <section className="details-top-band">
        <div className="container">
          <div className="details-breadcrumb">
            <Link to="/vehicles" className="details-back-link">
              <ArrowLeft size={16} />
              <span>Back to Fleet</span>
            </Link>
            <span className="tech-text details-class-tag">{vehicle.category}</span>
          </div>

          <div className="details-header-grid">
            <Reveal className="details-title-col">
              <h1 className="heading-lg">{vehicle.name}</h1>
              {genuineReviewCount > 0 && genuineAverageRating > 0 && (
                <div className="details-rating-summary">
                  <Star size={15} fill="currentColor" aria-hidden="true" />
                  <span className="details-rating-score">{genuineAverageRating.toFixed(1)}</span>
                  <span className="details-rating-count">
                    ({genuineReviewCount}{' '}
                    {genuineReviewCount === 1 ? 'verified review' : 'verified reviews'})
                  </span>
                </div>
              )}
            </Reveal>

            <Reveal delay={0.08} className="details-price-col">
              <span className="tech-text details-rate-label">Daily Rate (USD)</span>
              <div className="details-rate-row">
                {hasPromo && (
                  <span className="details-rate-original">{formatUsd(vehicle.pricePerDay)}</span>
                )}
                <span className="details-rate-current">{formatUsd(effectiveDailyRate)}</span>
                <span className="details-rate-unit">/ day</span>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.12} className="details-hero-gallery">
            <div className="details-hero-frame">
              <img src={vehicle.image} alt={vehicle.name} className="details-hero-image" />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="details-content-section">
        <div className="container details-main-grid">
          <div className="details-info-column">
            <Reveal className="details-section-block">
              <h2 className="heading-md details-block-title">Overview</h2>
              <p className="details-description">{vehicle.description}</p>
            </Reveal>

            <Reveal delay={0.05} className="details-section-block">
              <h2 className="heading-md details-block-title">
                Technical <span className="heading-editorial">Specifications</span>
              </h2>
              <div className="details-specs-grid">
                {specifications.map((spec) => {
                  const Icon = spec.icon;
                  return (
                    <div key={spec.label} className="details-spec-card">
                      <div className="details-spec-head">
                        <Icon size={16} strokeWidth={1.6} aria-hidden="true" />
                        <span className="tech-text details-spec-label">{spec.label}</span>
                      </div>
                      <span className="details-spec-value">{spec.value}</span>
                    </div>
                  );
                })}
              </div>
            </Reveal>

            {Array.isArray(vehicle.features) && vehicle.features.length > 0 && (
              <Reveal delay={0.08} className="details-section-block">
                <h2 className="heading-md details-block-title">Included Equipment</h2>
                <ul className="details-features-grid">
                  {vehicle.features.map((feature, index) => (
                    <li key={`${feature}-${index}`} className="details-feature-item">
                      <CheckCircle2 size={16} strokeWidth={1.75} aria-hidden="true" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}

            <Reveal delay={0.1} className="details-section-block details-reviews-section">
              <div className="details-reviews-header">
                <div>
                  <h2 className="heading-md details-block-title">
                    Driver <span className="heading-editorial">Reviews</span>
                  </h2>
                  {genuineReviewCount > 0 ? (
                    <p className="details-reviews-sub">
                      {genuineAverageRating.toFixed(1)} average across {genuineReviewCount}{' '}
                      {genuineReviewCount === 1 ? 'review' : 'reviews'}
                    </p>
                  ) : (
                    <p className="details-reviews-sub">
                      No driver reviews recorded yet for this vehicle.
                    </p>
                  )}
                </div>
              </div>

              {reviews.length > 0 && (
                <div className="details-reviews-list">
                  {reviews.map((rev) => {
                    const revId = rev._id || rev.id;
                    const authorId = rev.user?._id || rev.user?.id;
                    const canDelete = Boolean(
                      user && (isAdmin || (currentUserId && authorId === currentUserId))
                    );

                    return (
                      <article key={revId} className="details-review-card">
                        <div className="review-card-top">
                          <div>
                            <h3 className="review-author">{rev.user?.name || 'DriveFlow Client'}</h3>
                            <span className="tech-text review-date">
                              {rev.createdAt
                                ? new Date(rev.createdAt).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric',
                                  })
                                : ''}
                            </span>
                          </div>

                          <div className="review-card-actions">
                            <div
                              className="review-stars"
                              aria-label={`${rev.rating} out of 5 stars`}
                            >
                              {[1, 2, 3, 4, 5].map((starIndex) => (
                                <Star
                                  key={starIndex}
                                  size={14}
                                  fill={starIndex <= Number(rev.rating) ? 'currentColor' : 'none'}
                                />
                              ))}
                            </div>
                            {canDelete && (
                              <button
                                type="button"
                                className="review-delete-btn"
                                onClick={() => handleDeleteReview(revId)}
                                aria-label="Delete review"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="review-comment">{rev.comment}</p>
                      </article>
                    );
                  })}
                </div>
              )}

              {reviewFeedback.text && (
                <div
                  className={`details-alert ${
                    reviewFeedback.type === 'error' ? 'is-error' : 'is-success'
                  }`}
                >
                  {reviewFeedback.text}
                </div>
              )}

              {isAuthenticated ? (
                !userHasReviewed && (
                  <form className="details-review-form" onSubmit={handleReviewSubmit}>
                    <h3 className="heading-sm">Leave a Review</h3>
                    <div className="review-rating-picker">
                      <span className="tech-text">Rating</span>
                      <div className="review-star-buttons">
                        {[1, 2, 3, 4, 5].map((value) => (
                          <button
                            key={value}
                            type="button"
                            className={`star-pick-btn ${value <= rating ? 'is-selected' : ''}`}
                            onClick={() => setRating(value)}
                            aria-label={`Rate ${value} stars`}
                          >
                            <Star size={17} fill={value <= rating ? 'currentColor' : 'none'} />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="vehicle-review-comment" className="form-label">
                        Your Experience
                      </label>
                      <textarea
                        id="vehicle-review-comment"
                        className="form-input details-review-textarea"
                        rows={3}
                        placeholder="Share ride quality, handover, and condition feedback..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      className="btn-outline"
                      disabled={reviewSubmitting}
                    >
                      {reviewSubmitting ? 'Publishing...' : 'Publish Review'}
                    </button>
                  </form>
                )
              ) : (
                <div className="details-review-signin">
                  <span>Have you driven this vehicle?</span>
                  <Link
                    to="/login"
                    state={{ from: `/vehicles/${vehicle.id}` }}
                    className="details-signin-link"
                  >
                    Sign in to submit a review
                  </Link>
                </div>
              )}
            </Reveal>
          </div>

          <aside className="details-booking-column" aria-label="Reservation widget">
            <div className="booking-widget-card">
              <div className="widget-price-header">
                <div>
                  <span className="tech-text widget-rate-caption">Daily Rate</span>
                  <div className="widget-rate-display">
                    {hasPromo && (
                      <span className="widget-rate-old">{formatUsd(vehicle.pricePerDay)}</span>
                    )}
                    <span className="widget-rate-value">{formatUsd(effectiveDailyRate)}</span>
                    <span className="widget-rate-unit">USD / day</span>
                  </div>
                </div>
                <span className="badge badge-neutral">Instant Booking</span>
              </div>

              <form className="widget-form" onSubmit={handleCheckAvailability}>
                <div className="widget-datetime-grid">
                  <div className="form-group">
                    <label htmlFor="details-pickup-date" className="form-label">
                      <Calendar size={12} /> Pickup Date
                    </label>
                    <input
                      id="details-pickup-date"
                      type="date"
                      className="form-input"
                      min={todayStr}
                      value={pickupDate}
                      onChange={(e) => {
                        setPickupDate(e.target.value);
                        setAvailability((prev) => ({ ...prev, checked: false }));
                      }}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="details-pickup-time" className="form-label">
                      <Clock size={12} /> Time
                    </label>
                    <input
                      id="details-pickup-time"
                      type="time"
                      className="form-input"
                      value={pickupTime}
                      onChange={(e) => {
                        setPickupTime(e.target.value);
                        setAvailability((prev) => ({ ...prev, checked: false }));
                      }}
                      required
                    />
                  </div>
                </div>

                <div className="widget-datetime-grid">
                  <div className="form-group">
                    <label htmlFor="details-return-date" className="form-label">
                      <Calendar size={12} /> Return Date
                    </label>
                    <input
                      id="details-return-date"
                      type="date"
                      className="form-input"
                      min={pickupDate || todayStr}
                      value={returnDate}
                      onChange={(e) => {
                        setReturnDate(e.target.value);
                        setAvailability((prev) => ({ ...prev, checked: false }));
                      }}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="details-return-time" className="form-label">
                      <Clock size={12} /> Time
                    </label>
                    <input
                      id="details-return-time"
                      type="time"
                      className="form-input"
                      value={returnTime}
                      onChange={(e) => {
                        setReturnTime(e.target.value);
                        setAvailability((prev) => ({ ...prev, checked: false }));
                      }}
                      required
                    />
                  </div>
                </div>

                {availability.error && (
                  <div className="details-alert is-error">{availability.error}</div>
                )}

                {availability.checked && availability.available && (
                  <div className="widget-availability-result is-available">
                    <div className="availability-status-line">
                      <CheckCircle2 size={17} />
                      <span>Available for your selected dates</span>
                    </div>
                    {availability.pricing && (
                      <div className="availability-breakdown">
                        <div className="breakdown-row">
                          <span>
                            {availability.pricing.days}{' '}
                            {availability.pricing.days === 1 ? 'day' : 'days'} &times;{' '}
                            {formatUsd(availability.pricing.dailyRate)}
                          </span>
                          <span>{formatUsd(availability.pricing.subtotal)}</span>
                        </div>
                        <div className="breakdown-row">
                          <span>Estimated Tax ({availability.pricing.taxRate}%)</span>
                          <span>{formatUsd(availability.pricing.taxAmount)}</span>
                        </div>
                        <div className="breakdown-row breakdown-total">
                          <span>Estimated Total</span>
                          <span>{formatUsd(availability.pricing.totalAmount)} USD</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {availability.checked && availability.available === false && (
                  <div className="widget-availability-result is-unavailable">
                    <div className="availability-status-line">
                      <XCircle size={17} />
                      <span>Booked during these dates. Please choose another window.</span>
                    </div>
                  </div>
                )}

                <div className="widget-actions">
                  <button
                    type="submit"
                    className="btn-outline widget-action-btn"
                    disabled={availability.loading}
                  >
                    {availability.loading ? 'Checking Dates...' : 'Check Availability'}
                  </button>

                  <button
                    type="button"
                    className="btn-primary widget-action-btn"
                    onClick={handleContinueBooking}
                    disabled={availability.checked && availability.available === false}
                  >
                    <span>Book This Vehicle</span>
                    <ArrowUpRight size={16} />
                  </button>
                </div>
              </form>

              <div className="widget-guarantee">
                <ShieldCheck size={16} strokeWidth={1.6} aria-hidden="true" />
                <span>Comprehensive cover and transparent USD pricing before confirmation.</span>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {relatedVehicles.length > 0 && (
        <section className="details-related-section">
          <div className="container">
            <Reveal className="related-header">
              <div>
                <h2 className="heading-lg">
                  Related <span className="heading-editorial">Vehicles</span>
                </h2>
                <p className="related-subtitle">
                  Explore comparable machines currently available across the DriveFlow fleet.
                </p>
              </div>
              <Link to="/vehicles" className="btn-outline">
                View Full Fleet
              </Link>
            </Reveal>

            <div className="related-vehicles-grid">
              {relatedVehicles.map((related, idx) => (
                <Reveal key={related.id} delay={idx * 0.08}>
                  <VehicleCard vehicle={related} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default VehicleDetails;
