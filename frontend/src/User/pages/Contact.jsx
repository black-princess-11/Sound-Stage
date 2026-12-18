
import React, { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "../css/contact.css";

const API_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const initialForm = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const Contact = () => {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({
    type: "",
    message: "",
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (feedback.message) {
      setFeedback({ type: "", message: "" });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const payload = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      subject: form.subject.trim(),
      message: form.message.trim(),
    };

    if (
      !payload.name ||
      !payload.email ||
      !payload.subject ||
      !payload.message
    ) {
      setFeedback({
        type: "error",
        message: "Please complete all fields before submitting.",
      });
      return;
    }

    setLoading(true);
    setFeedback({ type: "", message: "" });

    try {
      const response = await axios.post(
        `${API_URL}/api/contact`,
        payload
      );

      setFeedback({
        type: "success",
        message:
          response.data?.message ||
          "Your message has been submitted successfully.",
      });

      setForm(initialForm);
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message ||
          "We couldn't send your message. Please try again later.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="contact-page">
      {/* Hero */}
      <section className="contact-hero">
        <div className="contact-hero-overlay"></div>

        <div className="container contact-hero-content">
          <span className="contact-eyebrow">LET'S CONNECT</span>

          <h1>
            Have something
            <span> on your mind?</span>
          </h1>

          <p>
            Questions, ideas, feedback, or collaboration opportunities?
            We'd love to hear from you.
          </p>

          <a href="#contact-form" className="contact-hero-btn">
            Send a Message
          </a>
        </div>
      </section>

      {/* Contact Section */}
      <section className="contact-main section-padding">
        <div className="container">
          <div className="row g-5">
            {/* Information */}
            <div className="col-lg-5">
              <div className="contact-info">
                <span className="contact-eyebrow">GET IN TOUCH</span>

                <h2>Let's make something meaningful together.</h2>

                <p className="contact-info-description">
                  Sound Stage is built around music, creativity, and
                  collaboration. Reach out if you have a question about
                  the platform or want to share an idea with us.
                </p>

                <div className="contact-info-item">
                  <div className="contact-info-number">01</div>
                  <div>
                    <h3>Platform Support</h3>
                    <p>
                      Need help using Sound Stage? Send us your question
                      through the contact form.
                    </p>
                  </div>
                </div>

                <div className="contact-info-item">
                  <div className="contact-info-number">02</div>
                  <div>
                    <h3>Share Your Feedback</h3>
                    <p>
                      Tell us what is working, what could improve, and
                      what you'd love to see next.
                    </p>
                  </div>
                </div>

                <div className="contact-info-item">
                  <div className="contact-info-number">03</div>
                  <div>
                    <h3>Collaboration Ideas</h3>
                    <p>
                      Have an idea that could bring independent musicians
                      closer together? We'd love to hear it.
                    </p>
                  </div>
                </div>

                <div className="contact-community-card">
                  <span>MAKE MUSIC. BUILD CONNECTIONS.</span>
                  <h3>Your next creative connection starts here.</h3>
                  <Link to="/collaborators">
                    Explore our community <span>→</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="col-lg-7" id="contact-form">
              <div className="contact-form-card">
                <div className="contact-form-heading">
                  <span className="contact-eyebrow">SEND A MESSAGE</span>
                  <h2>We'd love to hear from you.</h2>
                  <p>
                    Fill in the details below and send us your message.
                  </p>
                </div>

                {feedback.message && (
                  <div
                    className={`contact-feedback contact-feedback-${feedback.type}`}
                    role="status"
                  >
                    {feedback.message}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label htmlFor="contact-name">
                        Your Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Enter your name"
                        maxLength={80}
                        autoComplete="name"
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="contact-email">
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="you@example.com"
                        maxLength={150}
                        autoComplete="email"
                        required
                      />
                    </div>

                    <div className="col-12">
                      <label htmlFor="contact-subject">
                        Subject
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        name="subject"
                        value={form.subject}
                        onChange={handleChange}
                        placeholder="What is this about?"
                        maxLength={120}
                        required
                      />
                    </div>

                    <div className="col-12">
                      <label htmlFor="contact-message">
                        Your Message
                      </label>
                      <textarea
                        id="contact-message"
                        name="message"
                        value={form.message}
                        onChange={handleChange}
                        placeholder="Write your message here..."
                        rows="6"
                        maxLength={3000}
                        required
                      ></textarea>

                      <div className="contact-character-count">
                        {form.message.length}/3000
                      </div>
                    </div>

                    <div className="col-12">
                      <button
                        type="submit"
                        className="contact-submit-btn"
                        disabled={loading}
                      >
                        {loading ? "Sending Message..." : "Send Message"}
                        {!loading && <span>→</span>}
                      </button>
                    </div>
                  </div>
                </form>

                <p className="contact-privacy-note">
                  Please don't include passwords or other sensitive
                  account information in your message.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="contact-bottom section-padding">
        <div className="container">
          <div className="contact-bottom-content">
            <span className="contact-eyebrow">KEEP THE MUSIC GOING</span>
            <h2>Not part of Sound Stage yet?</h2>
            <p>
              Join independent artists and discover new creative
              possibilities.
            </p>

            <Link to="/register" className="contact-bottom-btn">
              Join Sound Stage
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Contact;
