
import React from "react";
import { Link } from "react-router-dom";
import "../css/publicFooter.css";

const PublicFooter = () => {
  return (
    <footer className="public-footer">

      <div className="footer-main">

        <div className="footer-about">
          <Link to="/" className="footer-brand">
            <span className="footer-brand-symbol">S</span>
            Sound<span>Stage</span>
          </Link>

          <p>
            A creative space for independent musicians, producers and artists.
            Share your sound, discover new talent and create music together.
          </p>

          <div className="footer-social-links">
            <a href="https://www.instagram.com/" target="_blank" rel="noreferrer">
              Instagram
            </a>
            <a href="https://www.youtube.com/" target="_blank" rel="noreferrer">
              YouTube
            </a>
            <a href="https://www.facebook.com/" target="_blank" rel="noreferrer">
              Facebook
            </a>
          </div>
        </div>

        <div className="footer-links">
          <h3>Explore</h3>
          <Link to="/">Home</Link>
          <Link to="/explore">Explore Music</Link>
          <Link to="/collaborators">Find Creators</Link>
          <Link to="/projects">Music Projects</Link>
        </div>

        <div className="footer-links">
          <h3>Company</h3>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact Us</Link>
          <Link to="/register">Join Community</Link>
        </div>

        <div className="footer-links">
          <h3>Your Account</h3>
          <Link to="/login">Login</Link>
          <Link to="/register">Create Account</Link>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Sound Stage. All rights reserved.</p>
        <p>Made for people who create music together.</p>
      </div>

    </footer>
  );
};

export default PublicFooter;
