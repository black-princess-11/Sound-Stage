
import React from "react";
import { Link } from "react-router-dom";
import "../css/about.css";

const About = () => {
  const values = [
    {
      number: "01",
      title: "Creative Freedom",
      description:
        "Every musician has a unique sound. We create a space where artists can express their ideas without limits.",
    },
    {
      number: "02",
      title: "Collaboration First",
      description:
        "Great music happens when talented people come together. Find musicians, producers, and creative partners.",
    },
    {
      number: "03",
      title: "Independent Growth",
      description:
        "We believe independent artists deserve opportunities to share their work, build connections, and grow.",
    },
  ];

  const steps = [
    {
      number: "01",
      title: "Share your sound",
      description:
        "Upload your music demos and let the community discover your creativity.",
    },
    {
      number: "02",
      title: "Find your people",
      description:
        "Explore musicians, producers, and artists who share your musical interests.",
    },
    {
      number: "03",
      title: "Create together",
      description:
        "Start projects, send invitations, exchange ideas, and bring your music to life.",
    },
  ];

  return (
    <main className="about-page">
      {/* Hero Section */}
      <section className="about-hero">
        <div className="about-hero-overlay"></div>

        <div className="container about-hero-content">
          <span className="about-eyebrow">ABOUT SOUND STAGE</span>

          <h1>
            Music brings us together.
            <span> Collaboration makes us stronger.</span>
          </h1>

          <p>
            A creative space for independent musicians to share their sound,
            discover talent, and build something meaningful together.
          </p>

          <div className="about-hero-actions">
            <Link to="/register" className="about-primary-btn">
              Join Our Community
            </Link>

            <Link to="/explore" className="about-outline-btn">
              Explore Music
            </Link>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="about-intro section-padding">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <div className="about-intro-image">
                <img
                  src="https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=1100&q=85"
                  alt="Musicians performing together on stage"
                />

                <div className="about-image-caption">
                  <span>One community.</span>
                  <strong>Unlimited possibilities.</strong>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <span className="about-eyebrow">OUR STORY</span>

              <h2 className="about-section-title">
                Built for people who live and breathe music.
              </h2>

              <p className="about-description">
                Sound Stage is an independent music collaboration platform
                designed to connect creative people. Whether you are a
                vocalist, instrumentalist, songwriter, or producer, your
                creativity deserves a place to be heard.
              </p>

              <p className="about-description">
                We bring music discovery, artist connections, project
                collaboration, and creative conversations into one community.
                Our goal is to make it easier for independent artists to turn
                individual ideas into shared musical experiences.
              </p>

              <Link to="/collaborators" className="about-text-link">
                Meet the community <span>→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="about-mission section-padding">
        <div className="container">
          <div className="about-mission-content">
            <span className="about-eyebrow">OUR MISSION</span>

            <h2>
              Every great song starts with an idea.
              <span> Every great collaboration starts with a connection.</span>
            </h2>

            <p>
              Our mission is to help independent musicians discover each
              other, exchange creativity, and build meaningful music projects
              without boundaries.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="about-values section-padding">
        <div className="container">
          <div className="about-heading-center">
            <span className="about-eyebrow">WHAT WE BELIEVE</span>
            <h2 className="about-section-title">
              The values behind our sound.
            </h2>
            <p className="about-description">
              We are building more than a platform. We are building a creative
              community where every contribution matters.
            </p>
          </div>

          <div className="row g-4 mt-3">
            {values.map((value) => (
              <div className="col-md-4" key={value.number}>
                <article className="about-value-card">
                  <span className="about-card-number">{value.number}</span>
                  <h3>{value.title}</h3>
                  <p>{value.description}</p>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Collaboration Process */}
      <section className="about-process section-padding">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-5">
              <span className="about-eyebrow">HOW IT WORKS</span>

              <h2 className="about-section-title">
                From your first demo to your next big collaboration.
              </h2>

              <p className="about-description">
                Getting started is simple. Bring your creativity, discover
                people, and start making music together.
              </p>

              <Link to="/register" className="about-primary-btn">
                Get Started
              </Link>
            </div>

            <div className="col-lg-7">
              <div className="about-steps">
                {steps.map((step) => (
                  <div className="about-step" key={step.number}>
                    <div className="about-step-number">{step.number}</div>

                    <div>
                      <h3>{step.title}</h3>
                      <p>{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Image Banner */}
      <section className="about-image-banner">
        <div className="about-image-banner-overlay"></div>

        <div className="container about-image-banner-content">
          <span className="about-eyebrow">YOUR SOUND MATTERS</span>

          <h2>
            Your next musical connection could change everything.
          </h2>

          <Link to="/collaborators" className="about-primary-btn">
            Discover Collaborators
          </Link>
        </div>
      </section>

      {/* Final CTA */}
      <section className="about-final-cta section-padding">
        <div className="container">
          <div className="about-cta-card">
            <span className="about-eyebrow">BE PART OF THE COMMUNITY</span>

            <h2>Ready to make something unforgettable?</h2>

            <p>
              Share your music, connect with creative minds, and take your
              next step as an independent artist.
            </p>

            <div className="about-hero-actions">
              <Link to="/register" className="about-primary-btn">
                Create Your Account
              </Link>

              <Link to="/projects" className="about-outline-btn">
                Explore Projects
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default About;
