import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Search,
  ShieldCheck,
  Clock,
  KeyRound,
  ArrowRight,
  ArrowUpRight,
  CarFront,
  Sparkles,
  Zap,
  Star,
  Calendar,
  Settings,
  Users,
  Fuel,
} from 'lucide-react';
import VehicleCard from '../components/VehicleCard';
import Reveal from '../components/Reveal';
import { useVehicle } from '../context/VehicleContext';
import { reviewsApi } from '../api/client';
import './Home.css';

const SERVICE_ITEMS = [
  {
    icon: CarFront,
    title: 'Daily & Weekend Drives',
    description:
      'Flexible short-term reservations tailored for city travel, client meetings, and coastal getaways.',
  },
  {
    icon: Sparkles,
    title: 'Executive & Touring Fleet',
    description:
      'Refined sedans and grand tourers maintained to exacting mechanical and cabin presentation standards.',
  },
  {
    icon: Zap,
    title: 'Electric & Hybrid Lineup',
    description:
      'Quiet, instant-torque electric models prepared at high state-of-charge for effortless range.',
  },
  {
    icon: KeyRound,
    title: 'Pay at Pickup Simplicity',
    description:
      'Lock in transparent USD rates online with eligible promo codes and settle directly at vehicle handover.',
  },
];

const ADVANTAGES = [
  {
    icon: ShieldCheck,
    title: 'Multi-Point Inspection',
    description:
      'Every vehicle undergoes thorough safety, tire, and cabin detailing checks prior to your scheduled pickup.',
  },
  {
    icon: Clock,
    title: '24/7 Concierge Support',
    description:
      'Round-the-clock assistance for schedule adjustments, extension requests, or roadside support.',
  },
  {
    icon: Calendar,
    title: 'Live Date Availability',
    description:
      'Real-time reservation conflict checking ensures the exact vehicle you select is reserved for your dates.',
  },
];

const BOOKING_STEPS = [
  {
    number: '01',
    title: 'Choose Dates & Category',
    description:
      'Filter live fleet availability by pickup date, vehicle class, transmission, and seating capacity.',
  },
  {
    number: '02',
    title: 'Review USD Pricing',
    description:
      'Verify exact dates, enter driver details, apply valid promo codes, and review full itemized USD totals.',
  },
  {
    number: '03',
    title: 'Collect & Drive',
    description:
      'Receive an instant booking reference and present your license at pickup to collect your keys.',
  },
];

const Home = () => {
  const { vehicles, categories, loading } = useVehicle();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const [searchCategory, setSearchCategory] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [genuineReviews, setGenuineReviews] = useState([]);

  const featuredVehicles = vehicles.slice(0, 4);
  const showcaseVehicle = vehicles.length > 0 ? vehicles[0] : null;

  useEffect(() => {
    let active = true;
    const loadGenuineReviews = async () => {
      if (vehicles.length === 0) return;
      try {
        const sample = vehicles.slice(0, 4);
        const results = await Promise.all(
          sample.map((v) =>
            reviewsApi
              .getByVehicle(v.id)
              .then((res) =>
                (res.reviews || []).map((r) => ({ ...r, vehicleName: v.name }))
              )
              .catch(() => [])
          )
        );
        if (active) {
          setGenuineReviews(results.flat().slice(0, 3));
        }
      } catch {
        if (active) setGenuineReviews([]);
      }
    };

    loadGenuineReviews();
    return () => {
      active = false;
    };
  }, [vehicles]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchCategory) params.append('category', searchCategory);
    if (pickupDate) params.append('date', pickupDate);

    navigate({
      pathname: '/vehicles',
      search: params.toString(),
    });
  };

  const scrollToBookingSearch = () => {
    const el = document.getElementById('booking-search');
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    } else {
      navigate('/vehicles');
    }
  };

  const heroMotionProps = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 24 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
      };

  return (
    <div className="home-page">
      {/* 1. Cinematic Editorial Hero */}
      <section className="home-hero">
        <div className="home-hero-media" aria-hidden="true">
          <img
            src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1920&q=85"
            alt=""
            className="home-hero-image"
          />
          <div className="home-hero-scrim"></div>
        </div>

        <div className="container home-hero-container">
          <motion.div className="home-hero-content" {...heroMotionProps}>
            <h1 className="heading-xl home-hero-title">
              DRIVE BEYOND <span className="heading-editorial">ORDINARY.</span>
            </h1>
            <p className="home-hero-desc">
              Curated electric, luxury, and performance vehicles prepared for effortless dispatch. Transparent USD rates and pay-at-pickup reservations without friction.
            </p>
            <div className="home-hero-actions">
              <Link to="/vehicles" className="btn btn-secondary">
                <span>Explore Fleet</span>
                <ArrowRight size={17} />
              </Link>
              <button type="button" className="btn home-hero-ghost-btn" onClick={scrollToBookingSearch}>
                <span>Book Your Ride</span>
                <ArrowUpRight size={17} />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Vehicle Search & Booking Bar */}
      <section id="booking-search" className="home-search-section">
        <div className="container">
          <Reveal>
            <div className="home-search-card">
              <div className="home-search-intro">
                <h2 className="heading-md mb-1">Reserve Your Vehicle</h2>
                <p className="text-muted text-sm mb-0">
                  Check live fleet availability by category and pickup date.
                </p>
              </div>
              <form onSubmit={handleSearch} className="home-search-form">
                <div className="home-search-grid">
                  <div className="form-group mb-0">
                    <label className="form-label" htmlFor="hero-category">Category</label>
                    <select
                      id="hero-category"
                      className="form-input"
                      value={searchCategory}
                      onChange={(e) => setSearchCategory(e.target.value)}
                    >
                      <option value="">All Categories</option>
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group mb-0">
                    <label className="form-label" htmlFor="hero-date">Pickup Date</label>
                    <input
                      id="hero-date"
                      type="date"
                      className="form-input"
                      value={pickupDate}
                      onChange={(e) => setPickupDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>

                  <button type="submit" className="btn btn-primary home-search-btn">
                    <Search size={17} />
                    <span>Find Vehicles</span>
                  </button>
                </div>
              </form>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. Featured Vehicle Collection */}
      <section className="section-block home-section-offwhite">
        <div className="container">
          <Reveal>
            <div className="home-section-header-split">
              <div>
                <h2 className="heading-lg home-section-title">Featured Vehicles</h2>
                <p className="home-section-desc">
                  Explore our active lineup, maintained for comfort, dynamics, and reliability.
                </p>
              </div>
              <Link to="/vehicles" className="btn btn-outline">
                <span>View Full Fleet</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </Reveal>

          <div className="home-fleet-grid">
            {loading && featuredVehicles.length === 0 ? (
              <div className="col-span-full flex-center" style={{ minHeight: '220px' }}>
                <div className="loader"></div>
              </div>
            ) : featuredVehicles.length === 0 ? (
              <div className="col-span-full home-empty-box">
                <p className="text-muted mb-4">Vehicles are currently loading or unavailable.</p>
                <Link to="/vehicles" className="btn btn-outline">Browse Fleet</Link>
              </div>
            ) : (
              featuredVehicles.map((vehicle, index) => (
                <Reveal key={vehicle.id} delay={index * 0.06}>
                  <VehicleCard vehicle={vehicle} />
                </Reveal>
              ))
            )}
          </div>
        </div>
      </section>

      {/* 4. About DriveFlow Editorial Section */}
      <section className="section-block home-section-white">
        <div className="container">
          <div className="home-editorial-split">
            <Reveal className="home-editorial-media">
              <img
                src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1400&q=85"
                alt="DriveFlow automotive craftsmanship"
                loading="lazy"
              />
            </Reveal>

            <Reveal delay={0.08} className="home-editorial-copy">
              <h2 className="heading-lg home-section-title">
                Engineered for <span className="heading-editorial">Seamless</span> Travel
              </h2>
              <p className="home-body-text">
                DriveFlow pairs an elevated selection of modern automobiles with straightforward online reservations. Whether you need an executive sedan for business or an electric fastback for the weekend, every booking is backed by live availability and clear USD pricing.
              </p>
              <div className="home-action-row">
                <Link to="/about" className="btn btn-outline">
                  <span>About DriveFlow</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 5. Rental Services (#services) */}
      <section id="services" className="section-block home-section-black">
        <div className="container">
          <Reveal>
            <div className="home-section-header-center">
              <h2 className="heading-lg home-title-inverse">Tailored Rental Services</h2>
              <p className="home-desc-inverse">
                Flexible rental options designed around executive travel, electric mobility, and weekend escapes.
              </p>
            </div>
          </Reveal>

          <div className="home-services-grid">
            {SERVICE_ITEMS.map((service, idx) => {
              const Icon = service.icon;
              return (
                <Reveal key={service.title} delay={idx * 0.06}>
                  <div className="home-service-card">
                    <div className="home-service-icon">
                      <Icon size={22} />
                    </div>
                    <h3 className="heading-sm home-service-title">{service.title}</h3>
                    <p className="home-service-desc">{service.description}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Why Choose DriveFlow */}
      <section className="section-block home-section-offwhite">
        <div className="container">
          <Reveal>
            <div className="home-section-header-center">
              <h2 className="heading-lg home-section-title">The DriveFlow Standard</h2>
              <p className="home-section-desc">
                Consistent fleet preparation, verified vehicle availability, and transparent terms from booking to return.
              </p>
            </div>
          </Reveal>

          <div className="home-three-col-grid">
            {ADVANTAGES.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={idx * 0.06}>
                  <div className="home-feature-card">
                    <div className="home-feature-icon">
                      <Icon size={22} />
                    </div>
                    <h3 className="heading-sm mb-3">{item.title}</h3>
                    <p className="text-muted mb-0" style={{ lineHeight: 1.7 }}>{item.description}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Dynamic Premium Vehicle Showcase (Real Fleet Vehicle) */}
      {showcaseVehicle && (
        <section className="section-block home-section-white">
          <div className="container">
            <div className="home-showcase-card">
              <Reveal className="home-showcase-copy">
                <h2 className="heading-lg home-section-title">
                  {showcaseVehicle.name}
                </h2>
                <p className="home-body-text">
                  {showcaseVehicle.description}
                </p>

                <div className="home-showcase-specs">
                  <div className="showcase-spec">
                    <Settings size={15} />
                    <span>{showcaseVehicle.transmission}</span>
                  </div>
                  <div className="showcase-spec">
                    <Users size={15} />
                    <span>{showcaseVehicle.seats} Seats</span>
                  </div>
                  <div className="showcase-spec">
                    <Fuel size={15} />
                    <span>{showcaseVehicle.fuelType}</span>
                  </div>
                  <div className="showcase-spec showcase-spec-price">
                    <span>
                      ${showcaseVehicle.promotionalPrice || showcaseVehicle.pricePerDay}/day USD
                    </span>
                  </div>
                </div>

                <div className="home-action-row">
                  <Link to={`/booking/${showcaseVehicle.id}`} className="btn btn-primary">
                    <span>Book This Vehicle</span>
                    <ArrowRight size={16} />
                  </Link>
                  <Link to={`/vehicles/${showcaseVehicle.id}`} className="btn btn-outline">
                    <span>Full Specifications</span>
                  </Link>
                </div>
              </Reveal>

              <Reveal delay={0.08} className="home-showcase-media">
                <img
                  src={showcaseVehicle.image}
                  alt={showcaseVehicle.name}
                  loading="lazy"
                />
              </Reveal>
            </div>
          </div>
        </section>
      )}

      {/* 8. Simple Booking Process */}
      <section className="section-block home-section-offwhite">
        <div className="container">
          <Reveal>
            <div className="home-section-header-center">
              <h2 className="heading-lg home-section-title">How Reservations Work</h2>
              <p className="home-section-desc">
                Reserve your vehicle online in three straightforward steps.
              </p>
            </div>
          </Reveal>

          <div className="home-three-col-grid">
            {BOOKING_STEPS.map((step, idx) => (
              <Reveal key={step.number} delay={idx * 0.06}>
                <div className="home-step-card">
                  <span className="home-step-number">{step.number}</span>
                  <h3 className="heading-sm mb-3">{step.title}</h3>
                  <p className="text-muted mb-0" style={{ lineHeight: 1.7 }}>{step.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Customer Testimonials (Rendered only when genuine reviews exist in DB) */}
      {genuineReviews.length > 0 && (
        <section className="section-block home-section-white">
          <div className="container">
            <Reveal>
              <div className="home-section-header-center">
                <h2 className="heading-lg home-section-title">Verified Driver Reviews</h2>
                <p className="home-section-desc">
                  Feedback shared by verified DriveFlow customers.
                </p>
              </div>
            </Reveal>

            <div className="home-three-col-grid">
              {genuineReviews.map((review, idx) => (
                <Reveal key={review._id} delay={idx * 0.06}>
                  <div className="home-review-card">
                    <div className="home-review-rating">
                      <Star size={14} fill="currentColor" />
                      <span>{review.rating} / 5</span>
                    </div>
                    <p className="home-review-comment">&ldquo;{review.comment}&rdquo;</p>
                    <div className="home-review-author">
                      <strong>{review.user?.name || 'Verified Driver'}</strong>
                      <span>{review.vehicleName}</span>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 10. Final Editorial CTA */}
      <section className="home-cta-section">
        <div className="container">
          <Reveal>
            <div className="home-cta-box">
              <h2 className="heading-lg home-title-inverse mb-4">
                Ready for Your Next <span className="heading-editorial">Departure?</span>
              </h2>
              <p className="home-desc-inverse mb-8">
                Browse live availability across our full vehicle collection and confirm your booking in minutes.
              </p>
              <div className="home-cta-actions">
                <Link to="/vehicles" className="btn btn-secondary">
                  <span>Explore Fleet</span>
                  <ArrowRight size={17} />
                </Link>
                <Link to="/contact" className="btn home-hero-ghost-btn">
                  <span>Contact Concierge</span>
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};

export default Home;
