
import React from "react";
import { Link } from "react-router-dom";
import {
  FaInstagram,
  FaYoutube,
  FaFacebookF,
  FaSpotify,
  FaMusic,
  FaArrowUp,
} from "react-icons/fa";
import "../css/footer.css";

const Footer = () => {
  return (
    <footer className="sound-footer">
      <div className="footer-glow"></div>

      <div className="container">
        <div className="row gy-5">

          {/* Brand */}
          <div className="col-lg-4 col-md-6">
            <Link to="/" className="footer-brand">
              <span className="footer-logo">
                <FaMusic />
              </span>
              Sound<span>Stage</span>
            </Link>

            <p className="footer-description">
              Where independent artists meet, collaborate,
              create and bring their musical ideas to life.
            </p>

            <div className="footer-socials">
              <a href="https://instagram.com" aria-label="Instagram">
                <FaInstagram />
              </a>
              <a href="https://youtube.com" aria-label="YouTube">
                <FaYoutube />
              </a>
              <a href="https://facebook.com" aria-label="Facebook">
                <FaFacebookF />
              </a>
              <a href="https://spotify.com" aria-label="Spotify">
                <FaSpotify />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="col-lg-2 col-md-6">
            <h5 className="footer-heading">Explore</h5>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/explore">Explore Music</Link></li>
              <li><Link to="/collaborators">Artists</Link></li>
              <li><Link to="/projects">Projects</Link></li>
            </ul>
          </div>

          {/* Community */}
          <div className="col-lg-3 col-md-6">
            <h5 className="footer-heading">Community</h5>
            <ul className="footer-links">
              <li><Link to="/upload-demo">Upload Demo</Link></li>
              <li><Link to="/messages">Messages</Link></li>
              <li><Link to="/register">Join Sound Stage</Link></li>
              <li><Link to="/login">Sign In</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="col-lg-3 col-md-6">
            <h5 className="footer-heading">Stay Connected</h5>
            <p className="footer-contact-text">
              Have an idea, a demo or a collaboration in mind?
              Let's make music together.
            </p>
            <a href="mailto:hello@soundstage.com" className="footer-email">
              hello@soundstage.com
            </a>
          </div>

        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} Sound Stage.
            All rights reserved.
          </p>

          <a href="#top" className="back-to-top">
            Back to top <FaArrowUp />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
