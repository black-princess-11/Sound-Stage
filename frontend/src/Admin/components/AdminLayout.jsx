
import React from "react";
import {
  Navigate,
  Outlet,
  NavLink,
  useNavigate,
} from "react-router-dom";
import "../css/admin.css";
import {
  FaMusic,
  FaHome,
  FaUsers,
  FaHeadphones,
  FaFolderOpen,
  FaComments,
  FaSignOutAlt,
  FaBars,
} from "react-icons/fa";

const AdminLayout = () => {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  let user = {};

  try {
    user = JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    user = {};
  }

  // Only logged-in admins can access the Admin Dashboard
  if (!token || user.role !== "admin") {
    return <Navigate to="/login" replace />;
  }

  // Admin Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const adminLinks = [
    {
      title: "Dashboard",
      path: "/admin/dashboard",
      icon: <FaHome />,
    },
    {
      title: "Users",
      path: "/admin/users",
      icon: <FaUsers />,
    },
    {
      title: "Music Demos",
      path: "/admin/demos",
      icon: <FaHeadphones />,
    },
    {
      title: "Projects",
      path: "/admin/projects",
      icon: <FaFolderOpen />,
    },
    {
      title: "Comments",
      path: "/admin/comments",
      icon: <FaComments />,
    },
  ];

  return (
    <div className="admin-layout d-flex">

      {/* Sidebar */}
      <aside className="admin-sidebar">

        <div className="admin-brand">
          <div className="admin-brand-icon">
            <FaMusic />
          </div>

          <div>
            <h4>Sound Stage</h4>
            <span>ADMIN PANEL</span>
          </div>
        </div>

        <div className="admin-sidebar-heading">
          MAIN MENU
        </div>

        <nav className="admin-nav">
          {adminLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                `admin-nav-link ${isActive ? "active" : ""}`
              }
            >
              <span className="admin-nav-icon">
                {link.icon}
              </span>

              <span>{link.title}</span>
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-profile">
            <div className="admin-avatar">
              {user.name?.charAt(0)?.toUpperCase() || "A"}
            </div>

            <div className="admin-profile-info">
              <strong>{user.name || "Administrator"}</strong>
              <span>Super Admin</span>
            </div>
          </div>

          <button
            className="admin-logout-btn"
            onClick={handleLogout}
          >
            <FaSignOutAlt />
            Logout
          </button>
        </div>

      </aside>

      {/* Main Area */}
      <div className="admin-main">

        {/* Mobile Sidebar */}
        <div
          className="offcanvas offcanvas-start"
          tabIndex="-1"
          id="adminMobileSidebar"
          aria-labelledby="adminMobileSidebarLabel"
        >
          <div className="offcanvas-header">
            <h5
              className="offcanvas-title"
              id="adminMobileSidebarLabel"
            >
              Sound Stage Admin
            </h5>

            <button
              type="button"
              className="btn-close"
              data-bs-dismiss="offcanvas"
              aria-label="Close"
            />
          </div>

          <div className="offcanvas-body">
            <nav className="admin-nav">
              {adminLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  data-bs-dismiss="offcanvas"
                  className={({ isActive }) =>
                    `admin-nav-link ${isActive ? "active" : ""}`
                  }
                >
                  <span className="admin-nav-icon">
                    {link.icon}
                  </span>
                  <span>{link.title}</span>
                </NavLink>
              ))}
            </nav>

            <button
              className="admin-logout-btn mt-4"
              onClick={handleLogout}
            >
              <FaSignOutAlt />
              Logout
            </button>
          </div>
        </div>

        {/* Topbar */}
        <header className="admin-topbar">

          <button
            className="admin-mobile-menu"
            type="button"
            data-bs-toggle="offcanvas"
            data-bs-target="#adminMobileSidebar"
            aria-controls="adminMobileSidebar"
          >
            <FaBars />
          </button>

          <div>
            <h5>Admin Dashboard</h5>
            <span>Manage your music community</span>
          </div>

          <div className="admin-topbar-right">
            <span className="admin-status-dot"></span>
            <span>Administrator</span>
          </div>

        </header>

        {/* Page Content */}
        <main className="admin-content">
          <Outlet />
        </main>

      </div>
    </div>
  );
};

export default AdminLayout;
