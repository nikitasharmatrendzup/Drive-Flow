import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, AlertCircle, CheckCircle2 } from 'lucide-react';
import { contactApi } from '../api/client';
import Reveal from '../components/Reveal';
import './Contact.css';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await contactApi.submit(formData);
      setIsSubmitted(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
      setTimeout(() => setIsSubmitted(false), 6000);
    } catch (err) {
      setError(err.message || 'Failed to send message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="contact-page">
      <section className="contact-hero">
        <div className="container">
          <Reveal className="contact-hero-copy">
            <h1 className="heading-lg">
              Get in <span className="heading-editorial">Touch</span>
            </h1>
            <p className="contact-subtitle">
              Questions about fleet availability, corporate charters, or an existing reservation?
              Our concierge desk is ready to assist.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="contact-content">
        <div className="container">
          <div className="contact-grid">
            <Reveal className="contact-info">
              <h2 className="heading-md">Concierge Details</h2>
              <p className="info-desc">
                Submit an inquiry using the form and a DriveFlow specialist will respond within 24
                hours.
              </p>

              <div className="info-items">
                <div className="info-item">
                  <div className="info-icon">
                    <MapPin size={20} strokeWidth={1.6} />
                  </div>
                  <div>
                    <span className="tech-text info-label">Location</span>
                    <p className="info-value">
                      123 Mobility Way, Suite 100
                      <br />
                      Beverly Hills, CA 90210
                    </p>
                  </div>
                </div>

                <div className="info-item">
                  <div className="info-icon">
                    <Phone size={20} strokeWidth={1.6} />
                  </div>
                  <div>
                    <span className="tech-text info-label">Telephone</span>
                    <p className="info-value">
                      +1 (800) 555-0198
                      <br />
                      Mon–Fri 8am–8pm PST
                    </p>
                  </div>
                </div>

                <div className="info-item">
                  <div className="info-icon">
                    <Mail size={20} strokeWidth={1.6} />
                  </div>
                  <div>
                    <span className="tech-text info-label">Electronic Mail</span>
                    <p className="info-value">
                      support@driveflow.com
                      <br />
                      info@driveflow.com
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.08} className="contact-form-container">
              {isSubmitted ? (
                <div className="success-message" role="status">
                  <div className="success-icon">
                    <CheckCircle2 size={28} strokeWidth={1.8} />
                  </div>
                  <h2 className="heading-md">Inquiry Received</h2>
                  <p>
                    Thank you for contacting DriveFlow. Your message has been recorded and our team
                    will reply shortly.
                  </p>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setIsSubmitted(false)}
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form className="contact-form" onSubmit={handleSubmit}>
                  <h2 className="heading-sm contact-form-title">Send a Direct Inquiry</h2>

                  {error && (
                    <div className="contact-error-banner" role="alert">
                      <AlertCircle size={17} />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="contact-form-row">
                    <div className="form-group">
                      <label className="form-label" htmlFor="contact-name">
                        Full Name
                      </label>
                      <input
                        type="text"
                        id="contact-name"
                        name="name"
                        className="form-input"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        minLength={2}
                        placeholder="Alex Mercer"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="contact-email">
                        Email Address
                      </label>
                      <input
                        type="email"
                        id="contact-email"
                        name="email"
                        className="form-input"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        placeholder="name@example.com"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="contact-subject">
                      Subject
                    </label>
                    <input
                      type="text"
                      id="contact-subject"
                      name="subject"
                      className="form-input"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                      minLength={2}
                      placeholder="Reservation inquiry or fleet question"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="contact-message">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      className="form-input contact-textarea"
                      rows={5}
                      value={formData.message}
                      onChange={handleChange}
                      required
                      minLength={5}
                      placeholder="Share your travel dates, preferred vehicle, or question..."
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary w-full contact-submit-btn"
                    disabled={isSubmitting}
                  >
                    <Send size={16} />
                    <span>{isSubmitting ? 'Sending Inquiry...' : 'Send Message'}</span>
                  </button>
                </form>
              )}
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
