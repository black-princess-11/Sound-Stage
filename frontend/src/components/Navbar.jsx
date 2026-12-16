
import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  FaMusic,
  FaHome,
  FaCompass,
  FaUsers,
  FaFolderOpen,
  FaEnvelope,
  FaUserCircle,
  FaSignOutAlt,
  FaPlus,
  FaBars,
  FaTimes,
} from "react-icons/fa";

import "../css/navbar.css";

const Navbar = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  // Authentication state
  const isLoggedIn = Boolean(localStorage.getItem("token"));

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setMenuOpen(false);
    navigate("/login");
  };

  const closeMenu = () => setMenuOpen(false);

  const navLinks = [
    { name: "Home", path: "/home", icon: <FaHome /> },
    { name: "Explore", path: "/explore", icon: <FaCompass /> },
    {
      name: "Collaborators",
      path: "/collaborators",
      icon: <FaUsers />,
    },
    { name: "Projects", path: "/projects", icon: <FaFolderOpen /> },
    { name: "Messages", path: "/messages", icon: <FaEnvelope /> },
  ];

  return (
    <nav className="ss-navbar navbar navbar-expand-lg">
      <div className="container">

        {/* Logo */}
        <Link to="/" className="ss-brand" onClick={closeMenu}>
          <span className="brand-icon">
            <FaMusic />
          </span>

          <span>
            Sound<span className="brand-highlight">Stage</span>
          </span>
        </Link>

        {/* Mobile Toggle */}
        <button
          className="ss-mobile-toggle"
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>

        {/* Navigation */}
        <div className={`ss-nav-content ${menuOpen ? "show" : ""}`}>

          <ul className="navbar-nav ss-nav-links mx-auto">
            {navLinks.map((link) => (
              <li className="nav-item" key={link.path}>
                <NavLink
                  to={link.path}
                  end={link.path === "/"}
                  className={({ isActive }) =>
                    `ss-nav-link ${isActive ? "active" : ""}`
                  }
                  onClick={closeMenu}
                >
                  <span className="nav-icon">{link.icon}</span>
                  {link.name}
                </NavLink>
              </li>
            ))}
          </ul>

          {/* Authentication Buttons */}
          <div className="ss-nav-actions">

            {isLoggedIn ? (
              <>
                <Link
                  to="/upload-demo"
                  className="ss-upload-btn"
                  onClick={closeMenu}
                >
                  <FaPlus /> Upload Demo
                </Link>

                <Link
                  to="/profile"
                  className="ss-profile-btn"
                  onClick={closeMenu}
                  aria-label="Profile"
                >
                  <FaUserCircle />
                  <span>Profile</span>
                </Link>

                <button
                  className="ss-logout-btn"
                  onClick={handleLogout}
                >
                  <FaSignOutAlt />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="ss-login-btn"
                  onClick={closeMenu}
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="ss-register-btn"
                  onClick={closeMenu}
                >
                  Get Started
                </Link>
              </>
            )}

          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
