
import React, { useEffect, useState } from "react";
import axios from "axios";

import {
  FaUsers,
  FaMusic,
  FaFolderOpen,
  FaEnvelopeOpenText,
  FaArrowUp,
  FaHeadphones,
} from "react-icons/fa";

const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalDemos: 0,
    totalProjects: 0,
    pendingInvitations: 0,
  });

  const [recentUsers, setRecentUsers] = useState([]);
  const [recentDemos, setRecentDemos] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await axios.get(
        `${API_URL}/api/admin/dashboard-stats`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setStats(response.data.stats);
      setRecentUsers(response.data.recentUsers || []);
      setRecentDemos(response.data.recentDemos || []);
    } catch (err) {
      console.error("Dashboard error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: "Total Musicians",
      value: stats.totalUsers,
      icon: <FaUsers />,
      color: "#7950d8",
    },
    {
      title: "Uploaded Demos",
      value: stats.totalDemos,
      icon: <FaMusic />,
      color: "#ec6b8c",
    },
    {
      title: "Active Projects",
      value: stats.totalProjects,
      icon: <FaFolderOpen />,
      color: "#329dba",
    },
    {
      title: "Pending Invitations",
      value: stats.pendingInvitations,
      icon: <FaEnvelopeOpenText />,
      color: "#e9a23b",
    },
  ];

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" />
        <p className="text-muted mt-3">
          Loading dashboard...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger">
        {error}
        <button
          className="btn btn-sm btn-outline-danger ms-3"
          onClick={fetchDashboardData}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="container-fluid p-0">

      {/* Welcome */}
      <div className="mb-4">
        <h2 className="fw-bold">
          Welcome to Sound Stage 🎵
        </h2>
        <p className="text-muted">
          Here's what's happening in your music community.
        </p>
      </div>

      {/* Statistics */}
      <div className="row g-4 mb-4">
        {statCards.map((item, index) => (
          <div
            className="col-12 col-sm-6 col-xl-3"
            key={index}
          >
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body p-4">

                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center"
                    style={{
                      width: "48px",
                      height: "48px",
                      background: `${item.color}20`,
                      color: item.color,
                      fontSize: "21px",
                    }}
                  >
                    {item.icon}
                  </div>

                  <span className="text-success small">
                    <FaArrowUp />
                    Live data
                  </span>
                </div>

                <h3 className="fw-bold mb-1">
                  {item.value}
                </h3>

                <p className="text-muted mb-0">
                  {item.title}
                </p>

              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Music Banner */}
      <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4">
        <div className="row g-0 align-items-center">

          <div className="col-lg-7">
            <div className="p-4 p-lg-5">
              <span className="badge bg-primary-subtle text-primary mb-3">
                SOUND STAGE ADMIN
              </span>

              <h3 className="fw-bold">
                Build a stronger music community.
              </h3>

              <p className="text-muted">
                Discover talented artists, monitor music uploads,
                and help independent musicians collaborate and grow.
              </p>

              <div className="d-flex align-items-center gap-2 text-primary fw-semibold">
                <FaHeadphones />
                Where independent music connects.
              </div>
            </div>
          </div>

          <div className="col-lg-5">
            <img
              src="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=1000"
              alt="Music recording studio"
              className="w-100"
              style={{
                height: "260px",
                objectFit: "cover",
              }}
            />
          </div>

        </div>
      </div>

      {/* Recent Users */}
      <div className="card border-0 shadow-sm rounded-4 mb-4">
        <div className="card-body p-4">

          <h5 className="fw-bold mb-3">
            Recently Registered Users
          </h5>

          {recentUsers.length === 0 ? (
            <p className="text-muted mb-0">
              No registered users found.
            </p>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                  </tr>
                </thead>

                <tbody>
                  {recentUsers.map((user) => (
                    <tr key={user._id}>
                      <td>{user.name}</td>
                      <td>@{user.username}</td>
                      <td>{user.email}</td>
                      <td>
                        <span className="badge bg-primary-subtle text-primary">
                          {user.role}
                        </span>
                      </td>
                      <td>
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>
      </div>

      {/* Recent Demos */}
      <div className="card border-0 shadow-sm rounded-4">
        <div className="card-body p-4">

          <h5 className="fw-bold mb-3">
            Recently Uploaded Music Demos
          </h5>

          {recentDemos.length === 0 ? (
            <p className="text-muted mb-0">
              No music demos uploaded yet.
            </p>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>Demo</th>
                    <th>Artist</th>
                    <th>Genre</th>
                    <th>Uploaded</th>
                  </tr>
                </thead>

                <tbody>
                  {recentDemos.map((demo) => (
                    <tr key={demo._id}>
                      <td>{demo.title}</td>
                      <td>
                        {demo.artist?.name || "Unknown Artist"}
                      </td>
                      <td>{demo.genre}</td>
                      <td>
                        {new Date(demo.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;
