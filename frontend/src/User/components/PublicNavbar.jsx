
import React, { useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import "../css/publicNavbar.css";

const PublicNavbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={`public-navbar ${scrolled ? "navbar-scrolled" : ""}`}>
      <div className="public-nav-container">

        <Link to="/" className="public-brand" onClick={closeMenu}>
          <span className="brand-symbol">S</span>
          <span>Sound<span>Stage</span></span>
        </Link>

        <button
          className={`public-menu-toggle ${menuOpen ? "active" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <nav className={`public-nav-links ${menuOpen ? "open" : ""}`}>
          <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
          <NavLink to="/explore" onClick={closeMenu}>Explore Music</NavLink>
          <NavLink to="/collaborators" onClick={closeMenu}>Creators</NavLink>
          <NavLink to="/projects" onClick={closeMenu}>Projects</NavLink>
          <NavLink to="/about" onClick={closeMenu}>About</NavLink>
          <NavLink to="/contact" onClick={closeMenu}>Contact</NavLink>

          <div className="public-mobile-auth">
            <Link to="/login" className="public-login-btn" onClick={closeMenu}>
              Login
            </Link>
            <Link to="/register" className="public-register-btn" onClick={closeMenu}>
              Join Now
            </Link>
          </div>
        </nav>

        <div className="public-nav-actions">
          <Link to="/login" className="public-login-btn">
            Login
          </Link>
          <Link to="/register" className="public-register-btn">
            Join Now
          </Link>
        </div>

      </div>
    </header>
  );
};

export default PublicNavbar;
