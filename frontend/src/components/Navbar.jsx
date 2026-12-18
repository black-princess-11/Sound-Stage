
import React, { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import "../css/navbar.css";

const API_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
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

  const isLoggedIn = Boolean(
    localStorage.getItem("token") && user
  );

  // Update user information after profile changes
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

  // Profile image
  const profileImage = user?.profileImage
    ? user.profileImage.startsWith("http")
      ? user.profileImage
      : `${API_URL}${user.profileImage.startsWith("/") ? "" : "/"}${user.profileImage}`
    : "";

  const closeMenu = () => {
    setMenuOpen(false);
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setImageFailed(false);
    closeMenu();

    window.dispatchEvent(new Event("authChanged"));

    navigate("/login", { replace: true });
  };

  // Logged-in user navigation
  const userLinks = [
    { name: "Dashboard", path: "/home", end: true },
    { name: "Explore Demos", path: "/user/explore" },
    { name: "Collaborators", path: "/user/collaborators" },
    { name: "Projects", path: "/user/projects" },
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
          className={`ss-mobile-toggle ${menuOpen ? "menu-active" : ""}`}
          type="button"
          onClick={() => setMenuOpen((previous) => !previous)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          aria-controls="ss-user-navigation"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* NAVIGATION CONTENT */}
        <div
          id="ss-user-navigation"
          className={`ss-nav-content ${menuOpen ? "show" : ""}`}
        >

          {/* USER LINKS */}
          <ul className="ss-nav-links">
            {userLinks.map((link, index) => (
              <li
                key={link.path}
                style={{ "--link-index": index }}
              >
                <NavLink
                  to={link.path}
                  end={link.end}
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

            {/* UPLOAD DEMO */}
            <Link
              to="/upload-demo"
              className="ss-upload-btn"
              onClick={closeMenu}
            >
              Upload Demo
            </Link>

            {/* PROFILE */}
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
                  alt="User profile"
                  className="ss-navbar-avatar"
                  onError={() => setImageFailed(true)}
                />
              ) : (
                <span className="ss-navbar-avatar-placeholder">
                  {user?.name?.charAt(0)?.toUpperCase() || "U"}
                </span>
              )}
            </Link>

            {/* LOGOUT */}
            <button
              type="button"
              className="ss-logout-btn"
              onClick={handleLogout}
            >
              Logout
            </button>

          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
