
import React, { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import "../css/navbar.css";

const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user")) || null;
  } catch {
    return null;
  }
};

const Navbar = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState(getStoredUser);
  const [imageFailed, setImageFailed] = useState(false);

  const token = localStorage.getItem("token");
  const isLoggedIn = Boolean(token && user);

  useEffect(() => {
    const updateUser = () => {
      setUser(getStoredUser());
      setImageFailed(false);
    };

    window.addEventListener("profileUpdated", updateUser);
    window.addEventListener("storage", updateUser);

    return () => {
      window.removeEventListener("profileUpdated", updateUser);
      window.removeEventListener("storage", updateUser);
    };
  }, []);

  const profileImage = user?.profileImage
    ? user.profileImage.startsWith("http")
      ? user.profileImage
      : `${API_URL}${user.profileImage}`
    : "";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setMenuOpen(false);

    navigate("/login");
  };

  const closeMenu = () => setMenuOpen(false);

  const navLinks = [
    { name: "Home", path: "/home" },
    { name: "Explore", path: "/explore" },
    { name: "Collaborators", path: "/collaborators" },
    { name: "Projects", path: "/projects" },
    { name: "Messages", path: "/messages" },
    { name: "Invitations", path: "/invitations" },
  ];

  return (
    <nav className="ss-navbar">
      <div className="ss-navbar-container">

        {/* BRAND */}
        <Link
          to="/home"
          className="ss-brand"
          onClick={closeMenu}
        >
          <span className="brand-main">Sound</span>
          <span className="brand-highlight">Stage</span>
          <span className="brand-dot"></span>
        </Link>

        {/* MOBILE MENU BUTTON */}
        <button
          className={`ss-mobile-toggle ${
            menuOpen ? "menu-active" : ""
          }`}
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* NAVIGATION */}
        <div className={`ss-nav-content ${menuOpen ? "show" : ""}`}>

          <ul className="ss-nav-links">
            {navLinks.map((link, index) => (
              <li
                key={link.path}
                style={{ "--link-index": index }}
              >
                <NavLink
                  to={link.path}
                  className={({ isActive }) =>
                    `ss-nav-link ${isActive ? "active" : ""}`
                  }
                  onClick={closeMenu}
                >
                  {link.name}
                </NavLink>
              </li>
            ))}
          </ul>

          {/* ACTION BUTTONS */}
          <div className="ss-nav-actions">

            {/* DAY / NIGHT TOGGLE */}
            <button
              type="button"
              className="ss-theme-toggle"
              onClick={toggleTheme}
              aria-label={`Switch to ${
                theme === "light" ? "dark" : "light"
              } mode`}
              title={`Switch to ${
                theme === "light" ? "dark" : "light"
              } mode`}
            >
              <span
                className={`ss-theme-icon ${
                  theme === "dark" ? "dark-mode" : ""
                }`}
              >
                {theme === "light" ? "☀" : "☾"}
              </span>
            </button>

            {isLoggedIn ? (
              <>
                <Link
                  to="/upload-demo"
                  className="ss-upload-btn"
                  onClick={closeMenu}
                >
                  <span>Upload Demo</span>
                </Link>

                <Link
                  to="/profile"
                  className="ss-profile-btn"
                  onClick={closeMenu}
                  aria-label="Open profile"
                  title="Profile"
                >
                  {profileImage && !imageFailed ? (
                    <img
                      src={profileImage}
                      alt="Profile"
                      className="ss-navbar-avatar"
                      onError={() => setImageFailed(true)}
                    />
                  ) : (
                    <span className="ss-navbar-avatar-placeholder"></span>
                  )}
                </Link>

                <button
                  className="ss-logout-btn"
                  onClick={handleLogout}
                >
                  Logout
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
