import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Check,
  ChevronRight,
  ChevronLeft,
  AlertCircle,
  Tag,
  X,
  Calendar,
  Clock,
  ShieldCheck,
  ArrowUpRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import { useVehicle } from '../context/VehicleContext';
import { useSettings } from '../context/SettingsContext';
import { couponsApi } from '../api/client';
import { differenceInMilliseconds, parseISO } from 'date-fns';
import Reveal from '../components/Reveal';
import './BookingFlow.css';

const STEPS = {
  DATES: 1,
  DETAILS: 2,
  REVIEW: 3,
  CONFIRMATION: 4,
};

const STEP_ITEMS = [
  { id: STEPS.DATES, code: '01', label: 'Dates & Time' },
  { id: STEPS.DETAILS, code: '02', label: 'Driver Details' },
  { id: STEPS.REVIEW, code: '03', label: 'Review & Coupon' },
  { id: STEPS.CONFIRMATION, code: '04', label: 'Confirmed' },
];

const formatUsd = (value) => `$${Number(value || 0).toFixed(2)}`;

const StepIndicator = ({ currentStep }) => (
  <nav className="booking-steps" aria-label="Booking progress">
    {STEP_ITEMS.map((step) => {
      const isCompleted = currentStep > step.id;
      const isActive = currentStep === step.id;
      return (
        <div
          key={step.id}
          className={`step-indicator ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}
          aria-current={isActive ? 'step' : undefined}
        >
          <div className="step-circle">
            {isCompleted ? <Check size={14} strokeWidth={2.4} /> : step.code}
          </div>
          <span className="step-label">{step.label}</span>
        </div>
      );
    })}
  </nav>
);

const BookingFlow = () => {
  const { vehicles, fetchVehicleById } = useVehicle();
  const { vehicleId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { settings } = useSettings();
  const { checkAvailability, createBooking } = useBooking();
  const shouldReduceMotion = useReducedMotion();

  const [vehicle, setVehicle] = useState(null);
  const [prevVehicleId, setPrevVehicleId] = useState(vehicleId);
  const [loadFailed, setLoadFailed] = useState(false);

  const [currentStep, setCurrentStep] = useState(STEPS.DATES);
  const [isCheckingDates, setIsCheckingDates] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  // Coupon state
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  // Form State
  const [bookingData, setBookingData] = useState({
    pickupDate: '',
    pickupTime: '10:00',
    returnDate: '',
    returnTime: '10:00',
    driverName: user?.name || '',
    driverEmail: user?.email || '',
    driverPhone: user?.phone || '',
    driverLicense: user?.driverLicense || '',
    specialRequests: '',
  });

  if (vehicleId !== prevVehicleId) {
    setPrevVehicleId(vehicleId);
    setVehicle(null);
    setLoadFailed(false);
    setCurrentStep(STEPS.DATES);
    setError('');
    setConfirmedBooking(null);
    setAppliedCoupon(null);
    setCouponError('');
  }

  useEffect(() => {
    let active = true;

    const resolveSelectedVehicle = async () => {
      try {
        const localFound = vehicles.find(
          (v) => v.id === vehicleId || v.legacyId === vehicleId
        );
        const resolved = localFound || (await fetchVehicleById(vehicleId));
        if (!active) return;

        if (!resolved) {
          setLoadFailed(true);
          navigate('/vehicles', { replace: true });
          return;
        }

        setVehicle(resolved);

        const pendingRaw = sessionStorage.getItem('pending_booking');
        if (pendingRaw) {
          try {
            const pending = JSON.parse(pendingRaw);
            if (pending.vehicleId === resolved.id || pending.vehicleId === vehicleId) {
              setBookingData((prev) => ({
                ...prev,
                pickupDate: pending.pickupDate || prev.pickupDate,
                pickupTime: pending.pickupTime || prev.pickupTime,
                returnDate: pending.returnDate || prev.returnDate,
                returnTime: pending.returnTime || prev.returnTime,
              }));
              if (pending.pickupDate && pending.returnDate) {
                setCurrentStep(STEPS.DETAILS);
              }
            }
          } catch {
            // Ignore malformed sessionStorage draft
          }
        }
      } catch {
        if (active) {
          setLoadFailed(true);
          navigate('/vehicles', { replace: true });
        }
      }
    };

    resolveSelectedVehicle();
    return () => {
      active = false;
    };
  }, [vehicleId, vehicles, fetchVehicleById, navigate]);

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  const pricing = useMemo(() => {
    if (!vehicle) {
      return {
        days: 0,
        dailyRate: 0,
        subtotal: 0,
        discountAmount: 0,
        taxRate: Number(settings?.taxRate ?? 10),
        taxAmount: 0,
        totalAmount: 0,
      };
    }

    const hasPromo =
      vehicle.promotionalPrice !== null &&
      vehicle.promotionalPrice !== undefined &&
      Number(vehicle.promotionalPrice) > 0 &&
      Number(vehicle.promotionalPrice) < Number(vehicle.pricePerDay);

    const dailyRate = Number(hasPromo ? vehicle.promotionalPrice : vehicle.pricePerDay);
    const taxRate = Number(settings?.taxRate ?? 10);

    if (!bookingData.pickupDate || !bookingData.returnDate) {
      return {
        days: 0,
        dailyRate,
        subtotal: 0,
        discountAmount: 0,
        taxRate,
        taxAmount: 0,
        totalAmount: 0,
      };
    }

    const start = parseISO(`${bookingData.pickupDate}T${bookingData.pickupTime}:00`);
    const end = parseISO(`${bookingData.returnDate}T${bookingData.returnTime}:00`);
    const msDiff = differenceInMilliseconds(end, start);

    if (Number.isNaN(msDiff) || msDiff <= 0) {
      return {
        days: 0,
        dailyRate,
        subtotal: 0,
        discountAmount: 0,
        taxRate,
        taxAmount: 0,
        totalAmount: 0,
      };
    }

    const days = Math.max(1, Math.ceil(msDiff / (1000 * 60 * 60 * 24)));
    const subtotal = Math.round(dailyRate * days * 100) / 100;
    const discountAmount = appliedCoupon ? Number(appliedCoupon.discountAmount || 0) : 0;
    const taxable = Math.max(0, subtotal - discountAmount);
    const taxAmount = Math.round(((taxable * taxRate) / 100) * 100) / 100;
    const totalAmount = Math.round((taxable + taxAmount) * 100) / 100;

    return { days, dailyRate, subtotal, discountAmount, taxRate, taxAmount, totalAmount };
  }, [vehicle, settings, bookingData.pickupDate, bookingData.pickupTime, bookingData.returnDate, bookingData.returnTime, appliedCoupon]);

  if (!vehicle && !loadFailed) {
    return (
      <div className="booking-flow-page">
        <div className="loader-page">
          <div className="loader" aria-label="Loading booking details" />
        </div>
      </div>
    );
  }

  if (!vehicle) {
    return null;
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setBookingData((prev) => ({ ...prev, [name]: value }));
    if (['pickupDate', 'pickupTime', 'returnDate', 'returnTime'].includes(name)) {
      setAppliedCoupon(null);
      setCouponError('');
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCouponError('');
    setValidatingCoupon(true);
    try {
      const res = await couponsApi.validate({
        code: couponInput.trim(),
        subtotal: pricing.subtotal,
      });
      setAppliedCoupon({
        code: res.coupon.code,
        discountAmount: res.discountAmount,
      });
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err.message || 'Invalid coupon code.');
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponError('');
  };

  const validateDatesStep = async () => {
    setError('');
    if (!bookingData.pickupDate || !bookingData.returnDate) {
      setError('Please select both pickup and return dates.');
      return false;
    }

    const pickupDateTime = `${bookingData.pickupDate}T${bookingData.pickupTime}:00`;
    const returnDateTime = `${bookingData.returnDate}T${bookingData.returnTime}:00`;

    setIsCheckingDates(true);
    try {
      const res = await checkAvailability(vehicle.id, pickupDateTime, returnDateTime);
      if (!res.available) {
        setError('This vehicle is not available for those dates. Please adjust your window.');
        return false;
      }
      return true;
    } catch (err) {
      setError(err.message || 'Please check your selected pickup and return dates.');
      return false;
    } finally {
      setIsCheckingDates(false);
    }
  };

  const validateDetailsStep = () => {
    setError('');
    if (
      !bookingData.driverName.trim() ||
      !bookingData.driverEmail.trim() ||
      !bookingData.driverPhone.trim() ||
      !bookingData.driverLicense.trim()
    ) {
      setError('Please complete all required driver fields before reviewing.');
      return false;
    }
    return true;
  };

  const nextStep = async () => {
    if (currentStep === STEPS.DATES) {
      const ok = await validateDatesStep();
      if (!ok) return;
    }
    if (currentStep === STEPS.DETAILS && !validateDetailsStep()) return;

    setError('');
    setCurrentStep((prev) => prev + 1);
  };

  const prevStep = () => {
    setError('');
    setCurrentStep((prev) => prev - 1);
  };

  const submitBooking = async () => {
    setError('');
    setIsSubmitting(true);

    try {
      const pickupDateTime = new Date(
        `${bookingData.pickupDate}T${bookingData.pickupTime}:00`
      ).toISOString();
      const returnDateTime = new Date(
        `${bookingData.returnDate}T${bookingData.returnTime}:00`
      ).toISOString();

      const newBooking = await createBooking({
        vehicleId: vehicle.id,
        pickupDate: pickupDateTime,
        returnDate: returnDateTime,
        couponCode: appliedCoupon ? appliedCoupon.code : undefined,
        customerDetails: {
          name: bookingData.driverName.trim(),
          email: bookingData.driverEmail.trim(),
          phone: bookingData.driverPhone.trim(),
          license: bookingData.driverLicense.trim(),
          specialRequests: bookingData.specialRequests.trim(),
        },
      });

      setConfirmedBooking(newBooking);
      sessionStorage.removeItem('pending_booking');
      setCurrentStep(STEPS.CONFIRMATION);
    } catch (err) {
      setError(err.message || 'An error occurred while creating your booking.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const stepAnimation = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -8 },
        transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
      };

  return (
    <div className="booking-flow-page">
      <section className="booking-header-band">
        <div className="container booking-shell">
          {currentStep < STEPS.CONFIRMATION && (
            <Reveal className="booking-page-heading">
              <div>
                <Link to={`/vehicles/${vehicle.id}`} className="booking-back-link">
                  <ChevronLeft size={15} />
                  <span>Back to {vehicle.name}</span>
                </Link>
                <h1 className="heading-lg">
                  Reserve Your <span className="heading-editorial">Drive</span>
                </h1>
              </div>
              <p className="booking-header-note">
                Pay at pickup &bull; Transparent USD breakdown &bull; Instant confirmation
              </p>
            </Reveal>
          )}

          <StepIndicator currentStep={currentStep} />
        </div>
      </section>

      <section className="booking-main-section">
        <div className="container booking-shell">
          {error && (
            <div className="booking-error-banner" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {currentStep < STEPS.CONFIRMATION ? (
            <div className="booking-grid">
              <div className="booking-card">
                <AnimatePresence mode="wait">
                  {currentStep === STEPS.DATES && (
                    <motion.div key="step-dates" {...stepAnimation}>
                      <div className="step-panel-header">
                        <span className="tech-text step-code">Step 01</span>
                        <h2 className="heading-md">Select Pickup &amp; Return Schedule</h2>
                        <p className="step-sub">
                          Choose your pickup and return window to verify live fleet availability.
                        </p>
                      </div>

                      <div className="schedule-grid">
                        <div className="schedule-box">
                          <h3 className="schedule-box-title">
                            <Calendar size={16} /> Pickup Window
                          </h3>
                          <div className="form-group">
                            <label className="form-label" htmlFor="booking-pickup-date">
                              Pickup Date
                            </label>
                            <input
                              id="booking-pickup-date"
                              type="date"
                              name="pickupDate"
                              className="form-input"
                              min={todayStr}
                              value={bookingData.pickupDate}
                              onChange={handleInputChange}
                            />
                          </div>
                          <div className="form-group mb-0">
                            <label className="form-label" htmlFor="booking-pickup-time">
                              <Clock size={12} /> Pickup Time
                            </label>
                            <input
                              id="booking-pickup-time"
                              type="time"
                              name="pickupTime"
                              className="form-input"
                              value={bookingData.pickupTime}
                              onChange={handleInputChange}
                            />
                          </div>
                        </div>

                        <div className="schedule-box">
                          <h3 className="schedule-box-title">
                            <Calendar size={16} /> Return Window
                          </h3>
                          <div className="form-group">
                            <label className="form-label" htmlFor="booking-return-date">
                              Return Date
                            </label>
                            <input
                              id="booking-return-date"
                              type="date"
                              name="returnDate"
                              className="form-input"
                              min={bookingData.pickupDate || todayStr}
                              value={bookingData.returnDate}
                              onChange={handleInputChange}
                            />
                          </div>
                          <div className="form-group mb-0">
                            <label className="form-label" htmlFor="booking-return-time">
                              <Clock size={12} /> Return Time
                            </label>
                            <input
                              id="booking-return-time"
                              type="time"
                              name="returnTime"
                              className="form-input"
                              value={bookingData.returnTime}
                              onChange={handleInputChange}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="step-footer-actions is-end">
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={nextStep}
                          disabled={isCheckingDates}
                        >
                          {isCheckingDates ? 'Verifying Availability...' : 'Continue to Driver Details'}
                          <ChevronRight size={17} />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {currentStep === STEPS.DETAILS && (
                    <motion.div key="step-details" {...stepAnimation}>
                      <div className="step-panel-header">
                        <span className="tech-text step-code">Step 02</span>
                        <h2 className="heading-md">Primary Driver Details</h2>
                        <p className="step-sub">
                          Details must match the valid license and payment card presented at pickup.
                        </p>
                      </div>

                      <div className="driver-form-grid">
                        <div className="form-group">
                          <label className="form-label" htmlFor="driver-name">
                            Full Name *
                          </label>
                          <input
                            id="driver-name"
                            type="text"
                            name="driverName"
                            className="form-input"
                            value={bookingData.driverName}
                            onChange={handleInputChange}
                            placeholder="Alex Mercer"
                          />
                        </div>

                        <div className="form-group">
                          <label className="form-label" htmlFor="driver-email">
                            Email Address *
                          </label>
                          <input
                            id="driver-email"
                            type="email"
                            name="driverEmail"
                            className="form-input"
                            value={bookingData.driverEmail}
                            onChange={handleInputChange}
                            placeholder="name@example.com"
                          />
                        </div>

                        <div className="form-group">
                          <label className="form-label" htmlFor="driver-phone">
                            Phone Number *
                          </label>
                          <input
                            id="driver-phone"
                            type="tel"
                            name="driverPhone"
                            className="form-input"
                            value={bookingData.driverPhone}
                            onChange={handleInputChange}
                            placeholder="+1 (555) 123-4567"
                          />
                        </div>

                        <div className="form-group">
                          <label className="form-label" htmlFor="driver-license">
                            Driver&apos;s License Number *
                          </label>
                          <input
                            id="driver-license"
                            type="text"
                            name="driverLicense"
                            className="form-input"
                            value={bookingData.driverLicense}
                            onChange={handleInputChange}
                            placeholder="DL-00000000"
                          />
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label" htmlFor="special-requests">
                          Special Requests (Optional)
                        </label>
                        <textarea
                          id="special-requests"
                          name="specialRequests"
                          className="form-input"
                          rows={3}
                          value={bookingData.specialRequests}
                          onChange={handleInputChange}
                          placeholder="Flight arrival timing, delivery instructions, or child seat notes..."
                        />
                      </div>

                      <div className="step-footer-actions">
                        <button type="button" className="btn btn-outline" onClick={prevStep}>
                          <ChevronLeft size={16} /> Back
                        </button>
                        <button type="button" className="btn btn-primary" onClick={nextStep}>
                          Review Reservation <ChevronRight size={17} />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {currentStep === STEPS.REVIEW && (
                    <motion.div key="step-review" {...stepAnimation}>
                      <div className="step-panel-header">
                        <span className="tech-text step-code">Step 03</span>
                        <h2 className="heading-md">Review &amp; Confirm Reservation</h2>
                        <p className="step-sub">
                          Verify your itinerary, apply any valid promotional code, and confirm.
                        </p>
                      </div>

                      <div className="review-blocks">
                        <div className="review-info-panel">
                          <h3 className="tech-text review-panel-title">Driver Summary</h3>
                          <dl className="review-dl">
                            <div>
                              <dt>Name</dt>
                              <dd>{bookingData.driverName}</dd>
                            </div>
                            <div>
                              <dt>Email</dt>
                              <dd>{bookingData.driverEmail}</dd>
                            </div>
                            <div>
                              <dt>Phone</dt>
                              <dd>{bookingData.driverPhone}</dd>
                            </div>
                            <div>
                              <dt>License</dt>
                              <dd>{bookingData.driverLicense}</dd>
                            </div>
                            <div>
                              <dt>Payment</dt>
                              <dd>Pay at Pickup (USD)</dd>
                            </div>
                            {bookingData.specialRequests && (
                              <div>
                                <dt>Notes</dt>
                                <dd>{bookingData.specialRequests}</dd>
                              </div>
                            )}
                          </dl>
                        </div>

                        <div className="review-coupon-panel">
                          <label htmlFor="coupon-code-input" className="form-label">
                            <Tag size={13} /> Promo / Coupon Code
                          </label>
                          {appliedCoupon ? (
                            <div className="coupon-applied-box">
                              <span>
                                <strong>{appliedCoupon.code}</strong> applied (&minus;
                                {formatUsd(appliedCoupon.discountAmount)})
                              </span>
                              <button
                                type="button"
                                className="coupon-remove-btn"
                                onClick={handleRemoveCoupon}
                                aria-label="Remove coupon"
                              >
                                <X size={15} />
                              </button>
                            </div>
                          ) : (
                            <div className="coupon-input-row">
                              <input
                                id="coupon-code-input"
                                type="text"
                                className="form-input coupon-code-field"
                                placeholder="ENTER CODE (E.G. WELCOME10)"
                                value={couponInput}
                                onChange={(e) => setCouponInput(e.target.value)}
                              />
                              <button
                                type="button"
                                className="btn btn-outline"
                                onClick={handleApplyCoupon}
                                disabled={validatingCoupon || !couponInput.trim()}
                              >
                                {validatingCoupon ? 'Applying...' : 'Apply'}
                              </button>
                            </div>
                          )}
                          {couponError && <p className="coupon-error-text">{couponError}</p>}
                        </div>
                      </div>

                      {settings.maintenanceMode && (
                        <div className="booking-error-banner" role="status">
                          <AlertCircle size={18} />
                          <span>
                            Bookings are temporarily paused while the platform is in maintenance
                            mode.
                          </span>
                        </div>
                      )}

                      <div className="step-footer-actions">
                        <button
                          type="button"
                          className="btn btn-outline"
                          onClick={prevStep}
                          disabled={isSubmitting}
                        >
                          <ChevronLeft size={16} /> Back
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={submitBooking}
                          disabled={isSubmitting || settings.maintenanceMode}
                        >
                          {isSubmitting ? 'Confirming Reservation...' : 'Confirm Booking'}
                          <Check size={17} />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <aside className="booking-summary-sidebar" aria-label="Booking summary">
                <div className="booking-summary-card">
                  <div className="summary-vehicle-head">
                    <img
                      src={vehicle.image}
                      alt={vehicle.name}
                      className="summary-vehicle-thumb"
                    />
                    <div>
                      <span className="tech-text summary-vehicle-category">{vehicle.category}</span>
                      <h3 className="summary-vehicle-name">{vehicle.name}</h3>
                      <p className="summary-vehicle-specs">
                        {vehicle.transmission} &bull; {vehicle.seats} Seats &bull; {vehicle.fuelType}
                      </p>
                    </div>
                  </div>

                  <div className="summary-rows">
                    <div className="summary-row">
                      <span className="summary-key">Pickup</span>
                      <span className="summary-val">
                        {bookingData.pickupDate
                          ? `${bookingData.pickupDate} · ${bookingData.pickupTime}`
                          : 'Select date'}
                      </span>
                    </div>
                    <div className="summary-row">
                      <span className="summary-key">Return</span>
                      <span className="summary-val">
                        {bookingData.returnDate
                          ? `${bookingData.returnDate} · ${bookingData.returnTime}`
                          : 'Select date'}
                      </span>
                    </div>
                    <div className="summary-row">
                      <span className="summary-key">
                        Daily Rate ({pricing.days} {pricing.days === 1 ? 'day' : 'days'})
                      </span>
                      <span className="summary-val">{formatUsd(pricing.dailyRate)} / day</span>
                    </div>
                    <div className="summary-row">
                      <span className="summary-key">Subtotal</span>
                      <span className="summary-val">{formatUsd(pricing.subtotal)}</span>
                    </div>
                    {pricing.discountAmount > 0 && (
                      <div className="summary-row is-discount">
                        <span>Discount ({appliedCoupon?.code})</span>
                        <span>&minus;{formatUsd(pricing.discountAmount)}</span>
                      </div>
                    )}
                    <div className="summary-row">
                      <span className="summary-key">Tax ({pricing.taxRate}%)</span>
                      <span className="summary-val">{formatUsd(pricing.taxAmount)}</span>
                    </div>
                  </div>

                  <div className="summary-total">
                    <span>Total Amount (USD)</span>
                    <strong>{formatUsd(pricing.totalAmount)}</strong>
                  </div>

                  <div className="summary-assurance">
                    <ShieldCheck size={16} strokeWidth={1.6} />
                    <span>Free cancellation up to 48 hours before scheduled pickup.</span>
                  </div>
                </div>
              </aside>
            </div>
          ) : (
            confirmedBooking && (
              <motion.div className="confirmation-card" {...stepAnimation}>
                <div className="confirmation-icon">
                  <Check size={32} strokeWidth={2.2} />
                </div>
                <span className="tech-text confirmation-tag">Reservation Confirmed</span>
                <h1 className="heading-lg">
                  Your {vehicle.name} is <span className="heading-editorial">Reserved</span>
                </h1>

                <div className="confirmation-ref-box">
                  <span className="tech-text">Booking Reference</span>
                  <div className="reference-id">
                    {confirmedBooking.referenceId || confirmedBooking.id}
                  </div>
                </div>

                <p className="confirmation-copy">
                  Confirmation recorded for <strong>{confirmedBooking.customerDetails?.email}</strong>.
                  Total due at pickup:{' '}
                  <strong>{formatUsd(confirmedBooking.totalAmount)} USD</strong>.
                </p>

                <div className="confirmation-actions">
                  <Link to="/bookings" className="btn btn-primary">
                    View My Bookings <ArrowUpRight size={16} />
                  </Link>
                  <Link to="/vehicles" className="btn btn-outline">
                    Browse More Vehicles
                  </Link>
                </div>
              </motion.div>
            )
          )}
        </div>
      </section>
    </div>
  );
};

export default BookingFlow;
