import React from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  Clock,
  Award,
  Users,
  Target,
  Eye,
  CarFront,
  Route,
  ArrowRight,
  CheckCircle2,
  Gauge,
} from 'lucide-react';
import Reveal from '../components/Reveal';
import './About.css';

const VALUES = [
  {
    icon: Shield,
    title: 'Safety First',
    description:
      'Every journey should begin with confidence. Multi-point inspection, vehicle quality, and driver safety remain foundational priorities.',
  },
  {
    icon: Clock,
    title: 'Seamless Scheduling',
    description:
      'Finding, comparing, and reserving your next vehicle takes minutes with transparent USD pricing and direct availability verification.',
  },
  {
    icon: Award,
    title: 'Curated Standards',
    description:
      'A disciplined selection of grand tourers, sedans, SUVs, and electric vehicles tailored to varied road conditions and preferences.',
  },
  {
    icon: Users,
    title: 'Attentive Service',
    description:
      'From initial fleet discovery through pickup and return, the entire experience is structured around clarity and responsiveness.',
  },
];

const About = () => {
  return (
    <div className="about-page">
      {/* Editorial Dark Hero */}
      <section className="about-hero">
        <img
          src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&q=85&w=1800"
          alt="DriveFlow automotive silhouette"
          className="about-hero-bg"
        />
        <div className="about-hero-overlay" />

        <div className="container about-hero-content">
          <Reveal>
            <h1 className="heading-xl about-title">
              More Than Mobility.{' '}
              <span className="heading-editorial">It&apos;s Your Journey.</span>
            </h1>
            <p className="about-subtitle">
              DriveFlow pairs curated automobiles with straightforward reservation clarity—bringing
              refined vehicle choice and effortless online booking together.
            </p>
            <Link to="/vehicles" className="btn btn-secondary about-hero-btn">
              <span>Explore Our Fleet</span>
              <ArrowRight size={17} />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Our Story */}
      <section className="about-mission">
        <div className="container">
          <div className="mission-grid">
            <Reveal className="mission-text">
              <h2 className="heading-lg">
                Your Drive. <span className="heading-editorial">Our Standard.</span>
              </h2>
              <p>
                At DriveFlow, we believe renting a vehicle should match the poise of the drive
                itself. Whether travelling for business, planning an extended coastal trip, or
                stepping behind the wheel for the weekend, selecting the right car should feel
                calm and unhurried.
              </p>
              <p>
                Our platform brings live fleet availability, clear USD daily rates, and direct
                booking together in one minimal interface without hidden steps.
              </p>

              <ul className="mission-highlights">
                <li>
                  <CheckCircle2 size={18} strokeWidth={1.7} />
                  <span>Curated vehicle discovery across six distinct classes</span>
                </li>
                <li>
                  <CheckCircle2 size={18} strokeWidth={1.7} />
                  <span>Live schedule verification and pay-at-pickup clarity</span>
                </li>
                <li>
                  <CheckCircle2 size={18} strokeWidth={1.7} />
                  <span>Vehicles maintained for every itinerary and season</span>
                </li>
              </ul>
            </Reveal>

            <Reveal delay={0.1} className="mission-media">
              <div className="about-image-frame">
                <img
                  src="https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&q=85&w=1200"
                  alt="DriveFlow vehicle in motion"
                  loading="lazy"
                />
              </div>
              <div className="about-image-caption">
                <span className="tech-text">DriveFlow Standard</span>
                <span>Built for the open road.</span>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="about-purpose">
        <div className="container">
          <div className="purpose-grid">
            <Reveal className="purpose-card">
              <div className="purpose-icon">
                <Target size={24} strokeWidth={1.6} />
              </div>
              <h3 className="heading-md">Our Mission</h3>
              <p>
                To simplify vehicle rental through an intuitive digital platform where drivers can
                inspect real specifications, confirm exact dates, and reserve with full confidence.
              </p>
            </Reveal>

            <Reveal delay={0.08} className="purpose-card">
              <div className="purpose-icon">
                <Eye size={24} strokeWidth={1.6} />
              </div>
              <h3 className="heading-md">Our Vision</h3>
              <p>
                To set a modern benchmark for automotive mobility—where thoughtful curation,
                transparent pricing, and reliable service elevate every mile travelled.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="about-values">
        <div className="container">
          <Reveal className="about-section-heading">
            <h2 className="heading-lg">
              Why Choose <span className="heading-editorial">DriveFlow</span>
            </h2>
            <p>The principles guiding every reservation, vehicle inspection, and handover.</p>
          </Reveal>

          <div className="values-grid">
            {VALUES.map((value, index) => {
              const Icon = value.icon;
              return (
                <Reveal key={value.title} delay={index * 0.06} className="value-card">
                  <div className="value-top-row">
                    <span className="tech-text value-index">0{index + 1}</span>
                    <div className="value-icon">
                      <Icon size={22} strokeWidth={1.6} />
                    </div>
                  </div>
                  <h3 className="heading-sm">{value.title}</h3>
                  <p>{value.description}</p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Experience */}
      <section className="about-experience">
        <div className="container">
          <div className="experience-grid">
            <Reveal className="experience-visual">
              <div className="about-image-frame">
                <img
                  src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=85&w=1200"
                  alt="Performance automobile in studio lighting"
                  loading="lazy"
                />
              </div>
              <div className="experience-caption">
                <Gauge size={17} />
                <span className="tech-text">Precision Handover</span>
              </div>
            </Reveal>

            <Reveal delay={0.1} className="experience-text">
              <h2 className="heading-lg">
                Find Your Drive. <span className="heading-editorial">Own the Road.</span>
              </h2>
              <p>
                Every itinerary places different demands on a vehicle. DriveFlow brings economy,
                executive, electric, and performance vehicles under one roof so you choose what fits
                the moment.
              </p>

              <ul className="experience-points">
                <li>
                  <CarFront size={19} strokeWidth={1.6} />
                  <span>Explore six carefully maintained vehicle classes</span>
                </li>
                <li>
                  <Route size={19} strokeWidth={1.6} />
                  <span>Match cabin space, powertrain, and transmission to your route</span>
                </li>
                <li>
                  <CheckCircle2 size={19} strokeWidth={1.6} />
                  <span>Complete availability verification and reservation in minutes</span>
                </li>
              </ul>

              <Link to="/vehicles" className="btn btn-primary">
                <span>Discover Vehicles</span>
                <ArrowRight size={17} />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="about-cta">
        <div className="container about-cta-content">
          <Reveal>
            <h2 className="heading-xl about-cta-title">
              Ready to <span className="heading-editorial">Drive?</span>
            </h2>
            <p className="about-cta-desc">
              Explore live availability across the DriveFlow fleet and lock in your next departure.
            </p>
            <div className="about-cta-actions">
              <Link to="/vehicles" className="btn btn-secondary">
                <span>Explore Fleet</span>
                <ArrowRight size={17} />
              </Link>
              <Link to="/contact" className="btn btn-outline about-cta-secondary">
                <span>Contact Concierge</span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};

export default About;
