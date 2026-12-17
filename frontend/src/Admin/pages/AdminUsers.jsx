
import React, {
  useEffect,
  useState,
  useCallback,
} from "react";

import axios from "axios";

import {
  FaSearch,
  FaUsers,
  FaSync,
  FaBan,
  FaUnlock,
  FaEdit,
  FaTimes,
  FaSave,
  FaTrash,
} from "react-icons/fa";

const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalUsers: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");
  const [message, setMessage] = useState("");

  // EDIT USER STATES
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [editForm, setEditForm] = useState({
    name: "",
    username: "",
    email: "",
    role: "musician",
  });

  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState("");

  // =====================================
  // FETCH USERS
  // =====================================
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await axios.get(
        `${API_URL}/api/admin/users`,
        {
          params: {
            search,
            role,
            page,
            limit: 10,
          },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setUsers(response.data.users || []);

      setPagination(
        response.data.pagination || {
          currentPage: 1,
          totalPages: 1,
          totalUsers: 0,
        }
      );
    } catch (err) {
      console.error("Users fetch error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load users."
      );
    } finally {
      setLoading(false);
    }
  }, [search, role, page]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // =====================================
  // SEARCH
  // =====================================
  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  // =====================================
  // ROLE FILTER
  // =====================================
  const handleRoleChange = (value) => {
    setRole(value);
    setPage(1);
  };

  // =====================================
  // OPEN EDIT MODAL
  // =====================================
  const openEditModal = (user) => {
    setEditingUser(user);

    setEditForm({
      name: user.name || "",
      username: user.username || "",
      email: user.email || "",
      role: user.role || "musician",
    });

    setEditError("");
    setShowEditModal(true);
  };

  // =====================================
  // CLOSE EDIT MODAL
  // =====================================
  const closeEditModal = () => {
    if (editLoading) return;

    setShowEditModal(false);
    setEditingUser(null);
    setEditError("");
  };

  // =====================================
  // EDIT FORM INPUT
  // =====================================
  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =====================================
  // SAVE USER DETAILS
  // =====================================
  const handleUpdateUser = async (e) => {
    e.preventDefault();

    if (!editingUser) return;

    try {
      setEditLoading(true);
      setEditError("");
      setMessage("");

      const token = localStorage.getItem("token");

      const response = await axios.put(
        `${API_URL}/api/admin/users/${editingUser._id}`,
        editForm,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setUsers((previousUsers) =>
        previousUsers.map((user) =>
          user._id === editingUser._id
            ? {
                ...user,
                ...response.data.user,
              }
            : user
        )
      );

      setMessage(
        response.data.message ||
        "User updated successfully."
      );

      setShowEditModal(false);
      setEditingUser(null);
    } catch (err) {
      console.error("Update user error:", err);

      setEditError(
        err.response?.data?.message ||
        "Unable to update user details."
      );
    } finally {
      setEditLoading(false);
    }
  };

  // =====================================
  // BLOCK / UNBLOCK USER
  // =====================================
  const handleBlockToggle = async (user) => {
    const nextStatus = !user.isBlocked;
    const action = nextStatus ? "block" : "unblock";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${user.name}?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(user._id);
      setMessage("");
      setError("");

      const token = localStorage.getItem("token");

      const response = await axios.patch(
        `${API_URL}/api/admin/users/${user._id}/status`,
        {
          isBlocked: nextStatus,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setUsers((previousUsers) =>
        previousUsers.map((item) =>
          item._id === user._id
            ? {
                ...item,
                isBlocked: response.data.user.isBlocked,
              }
            : item
        )
      );

      setMessage(response.data.message);
    } catch (err) {
      console.error("User status update error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to update user status."
      );
    } finally {
      setActionLoading("");
    }
  };

  // =====================================
  // DELETE USER
  // =====================================
  const handleDeleteUser = async (user) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete ${user.name}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setActionLoading(user._id);
      setMessage("");
      setError("");

      const token = localStorage.getItem("token");

      const response = await axios.delete(
        `${API_URL}/api/admin/users/${user._id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setUsers((previousUsers) =>
        previousUsers.filter(
          (item) => item._id !== user._id
        )
      );

      setPagination((previous) => ({
        ...previous,
        totalUsers: Math.max(
          0,
          previous.totalUsers - 1
        ),
      }));

      setMessage(response.data.message);

      // Load previous page if the current page becomes empty.
      if (users.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      } else {
        fetchUsers();
      }
    } catch (err) {
      console.error("Delete user error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to delete user."
      );
    } finally {
      setActionLoading("");
    }
  };

  return (
    <div className="container-fluid p-0">

      {/* PAGE HEADER */}
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
        <div>
          <h2 className="fw-bold mb-1">
            User Management
          </h2>

          <p className="text-muted mb-0">
            View and manage Sound Stage members.
          </p>
        </div>

        <button
          className="btn btn-outline-primary"
          onClick={fetchUsers}
          disabled={loading}
        >
          <FaSync className="me-2" />
          Refresh
        </button>
      </div>

      {/* USER COUNT */}
      <div className="card border-0 shadow-sm rounded-4 mb-4">
        <div className="card-body p-4 d-flex align-items-center gap-3">
          <div
            className="rounded-3 d-flex align-items-center justify-content-center"
            style={{
              width: 52,
              height: 52,
              background: "#7950d820",
              color: "#7950d8",
              fontSize: 23,
            }}
          >
            <FaUsers />
          </div>

          <div>
            <h3 className="fw-bold mb-0">
              {pagination.totalUsers}
            </h3>

            <p className="text-muted mb-0">
              Registered Members
            </p>
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTER */}
      <div className="card border-0 shadow-sm rounded-4 mb-4">
        <div className="card-body p-3">
          <div className="row g-3">
            <div className="col-md-8">
              <div className="input-group">
                <span className="input-group-text bg-white">
                  <FaSearch />
                </span>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Search name, username or email..."
                  value={search}
                  onChange={(e) =>
                    handleSearch(e.target.value)
                  }
                />
              </div>
            </div>

            <div className="col-md-4">
              <select
                className="form-select"
                value={role}
                onChange={(e) =>
                  handleRoleChange(e.target.value)
                }
              >
                <option value="">All Roles</option>
                <option value="musician">Musician</option>
                <option value="producer">Producer</option>
                <option value="artist">Artist</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* USERS TABLE */}
      <div className="card border-0 shadow-sm rounded-4">
        <div className="card-body p-4">

          <h5 className="fw-bold mb-3">
            All Users
          </h5>

          {message && (
            <div className="alert alert-success">
              {message}
            </div>
          )}

          {error && (
            <div className="alert alert-danger">
              {error}

              <button
                className="btn btn-sm btn-outline-danger ms-3"
                onClick={fetchUsers}
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" />

              <p className="text-muted mt-2">
                Loading users...
              </p>
            </div>
          ) : !error && users.length === 0 ? (
            <div className="text-center py-5">
              <FaUsers
                size={35}
                className="text-muted mb-3"
              />

              <p className="text-muted mb-0">
                No users found.
              </p>
            </div>
          ) : !error ? (
            <>
              <div className="table-responsive">
                <table className="table align-middle">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Account Status</th>
                      <th>Joined</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {users.map((user) => (
                      <tr key={user._id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">

                            {user.profileImage ? (
                              <img
                                src={
                                  user.profileImage.startsWith("http")
                                    ? user.profileImage
                                    : `${API_URL}/${user.profileImage.replace(/^\/+/, "")}`
                                }
                                alt={user.name}
                                className="rounded-circle"
                                style={{
                                  width: 40,
                                  height: 40,
                                  objectFit: "cover",
                                }}
                              />
                            ) : (
                              <div
                                className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center fw-bold"
                                style={{
                                  width: 40,
                                  height: 40,
                                }}
                              >
                                {user.name?.charAt(0)?.toUpperCase() || "U"}
                              </div>
                            )}

                            <div>
                              <div className="fw-semibold">
                                {user.name}
                              </div>

                              <small className="text-muted">
                                @{user.username}
                              </small>
                            </div>
                          </div>
                        </td>

                        <td>{user.email}</td>

                        <td>
                          <span className="badge bg-primary-subtle text-primary">
                            {user.role}
                          </span>
                        </td>

                        <td>
                          {user.isBlocked ? (
                            <span className="badge bg-danger">
                              Blocked
                            </span>
                          ) : (
                            <span className="badge bg-success">
                              Active
                            </span>
                          )}
                        </td>

                        <td>
                          {user.createdAt
                            ? new Date(
                                user.createdAt
                              ).toLocaleDateString()
                            : "N/A"}
                        </td>

                        <td>
                          <div className="d-flex flex-wrap gap-2">

                            {/* EDIT */}
                            <button
                              className="btn btn-sm btn-outline-primary"
                              onClick={() =>
                                openEditModal(user)
                              }
                              disabled={actionLoading === user._id}
                            >
                              <FaEdit className="me-1" />
                              Edit
                            </button>

                            {/* BLOCK / UNBLOCK */}
                            <button
                              className={`btn btn-sm ${
                                user.isBlocked
                                  ? "btn-success"
                                  : "btn-outline-danger"
                              }`}
                              onClick={() =>
                                handleBlockToggle(user)
                              }
                              disabled={actionLoading === user._id}
                            >
                              {actionLoading === user._id ? (
                                <span className="spinner-border spinner-border-sm" />
                              ) : user.isBlocked ? (
                                <>
                                  <FaUnlock className="me-1" />
                                  Unblock
                                </>
                              ) : (
                                <>
                                  <FaBan className="me-1" />
                                  Block
                                </>
                              )}
                            </button>

                            {/* DELETE */}
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() =>
                                handleDeleteUser(user)
                              }
                              disabled={actionLoading === user._id}
                            >
                              {actionLoading === user._id ? (
                                <span className="spinner-border spinner-border-sm" />
                              ) : (
                                <>
                                  <FaTrash className="me-1" />
                                  Delete
                                </>
                              )}
                            </button>

                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* PAGINATION */}
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mt-3">

                <small className="text-muted">
                  Page {pagination.currentPage} of{" "}
                  {pagination.totalPages} ·{" "}
                  {pagination.totalUsers} users
                </small>

                <div className="d-flex gap-2">
                  <button
                    className="btn btn-outline-primary btn-sm"
                    disabled={page <= 1 || loading}
                    onClick={() =>
                      setPage((previous) => previous - 1)
                    }
                  >
                    Previous
                  </button>

                  <button
                    className="btn btn-outline-primary btn-sm"
                    disabled={
                      page >= pagination.totalPages || loading
                    }
                    onClick={() =>
                      setPage((previous) => previous + 1)
                    }
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>

      {/* EDIT USER MODAL */}
      {showEditModal && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          style={{
            background: "rgba(0,0,0,0.55)",
          }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 rounded-4 shadow">

              <form onSubmit={handleUpdateUser}>

                <div className="modal-header">
                  <h5 className="modal-title fw-bold">
                    Edit User Details
                  </h5>

                  <button
                    type="button"
                    className="btn-close"
                    onClick={closeEditModal}
                    disabled={editLoading}
                  />
                </div>

                <div className="modal-body p-4">

                  {editError && (
                    <div className="alert alert-danger">
                      {editError}
                    </div>
                  )}

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Full Name
                    </label>

                    <input
                      type="text"
                      name="name"
                      className="form-control"
                      value={editForm.name}
                      onChange={handleEditChange}
                      required
                      maxLength={80}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Username
                    </label>

                    <input
                      type="text"
                      name="username"
                      className="form-control"
                      value={editForm.username}
                      onChange={handleEditChange}
                      required
                      maxLength={30}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Email Address
                    </label>

                    <input
                      type="email"
                      name="email"
                      className="form-control"
                      value={editForm.email}
                      onChange={handleEditChange}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      User Role
                    </label>

                    <select
                      name="role"
                      className="form-select"
                      value={editForm.role}
                      onChange={handleEditChange}
                      required
                    >
                      <option value="musician">
                        Musician
                      </option>
                      <option value="producer">
                        Producer
                      </option>
                      <option value="artist">
                        Artist
                      </option>
                    </select>
                  </div>
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-light"
                    onClick={closeEditModal}
                    disabled={editLoading}
                  >
                    <FaTimes className="me-1" />
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={editLoading}
                  >
                    {editLoading ? (
                      <span className="spinner-border spinner-border-sm me-2" />
                    ) : (
                      <FaSave className="me-2" />
                    )}

                    Save Changes
                  </button>
                </div>

              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminUsers;
