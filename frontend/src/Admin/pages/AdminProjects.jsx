
import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";

const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

function AdminProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [selectedProject, setSelectedProject] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalProjects: 0,
  });

  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        setError("Admin session expired. Please log in again.");
        return;
      }

      const response = await axios.get(
        `${API_URL}/api/admin/projects`,
        {
          params: {
            search,
            status,
            page,
            limit: 10,
          },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setProjects(response.data.projects || []);
        setPagination(
          response.data.pagination || {
            currentPage: 1,
            totalPages: 1,
            totalProjects: 0,
          }
        );
      } else {
        setError(response.data.message || "Unable to load projects.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleDelete = async (project) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${project.title}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(project._id);

      const token = localStorage.getItem("token");

      const response = await axios.delete(
        `${API_URL}/api/admin/projects/${project._id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setSelectedProject(null);
        await fetchProjects();
        alert("Project deleted successfully.");
      } else {
        alert(response.data.message || "Unable to delete project.");
      }
    } catch (err) {
      alert(
        err.response?.data?.message || "Project deletion failed."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString();
  };

  const getStatusClass = (value) => {
    switch (value) {
      case "open":
        return "bg-success";
      case "in-progress":
        return "bg-warning text-dark";
      case "completed":
        return "bg-primary";
      default:
        return "bg-secondary";
    }
  };

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatus = (value) => {
    setStatus(value);
    setPage(1);
  };

  return (
    <div className="container-fluid py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Project Management</h2>
          <p className="text-muted mb-0">
            Monitor and manage collaboration projects.
          </p>
        </div>

        <span className="badge bg-primary fs-6 p-3">
          Total Projects: {pagination.totalProjects}
        </span>
      </div>

      {/* Search and Filter */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-8">
              <label className="form-label fw-semibold">
                Search Projects
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="Search title, genre, or owner..."
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>

            <div className="col-md-4">
              <label className="form-label fw-semibold">
                Filter by Status
              </label>
              <select
                className="form-select"
                value={status}
                onChange={(e) => handleStatus(e.target.value)}
              >
                <option value="">All Statuses</option>
                <option value="open">Open</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" />
          <p className="mt-2">Loading projects...</p>
        </div>
      ) : projects.length === 0 ? (
        <div className="card border-0 shadow-sm">
          <div className="card-body text-center py-5">
            <h5>No projects found</h5>
            <p className="text-muted mb-0">
              Projects created by users will appear here.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="table-responsive card border-0 shadow-sm">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Project</th>
                  <th>Owner</th>
                  <th>Genre</th>
                  <th>Members</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {projects.map((project) => (
                  <tr key={project._id}>
                    <td>
                      <div className="fw-semibold">{project.title}</div>
                      <small className="text-muted">
                        ID: {project._id}
                      </small>
                    </td>

                    <td>
                      {project.owner?.name || "Unknown"}
                    </td>

                    <td>{project.genre || "N/A"}</td>

                    <td>{project.members?.length || 0}</td>

                    <td>
                      <span
                        className={`badge ${getStatusClass(project.status)}`}
                      >
                        {project.status || "Unknown"}
                      </span>
                    </td>

                    <td>{formatDate(project.createdAt)}</td>

                    <td>
                      <div className="d-flex gap-2">
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => setSelectedProject(project)}
                        >
                          View
                        </button>

                        <button
                          className="btn btn-sm btn-outline-danger"
                          disabled={deletingId === project._id}
                          onClick={() => handleDelete(project)}
                        >
                          {deletingId === project._id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="d-flex justify-content-between align-items-center mt-3">
            <span className="text-muted">
              Page {pagination.currentPage} of{" "}
              {pagination.totalPages}
            </span>

            <div className="d-flex gap-2">
              <button
                className="btn btn-outline-secondary btn-sm"
                disabled={page <= 1}
                onClick={() => setPage((prev) => prev - 1)}
              >
                Previous
              </button>

              <button
                className="btn btn-outline-primary btn-sm"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((prev) => prev + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      {/* Project Details Modal */}
      {selectedProject && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ background: "rgba(0,0,0,0.55)" }}
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="modal-dialog modal-lg modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {selectedProject.title}
                </h5>

                <button
                  className="btn-close"
                  onClick={() => setSelectedProject(null)}
                />
              </div>

              <div className="modal-body">
                <p>
                  <strong>Description:</strong>{" "}
                  {selectedProject.description || "No description"}
                </p>

                <p>
                  <strong>Owner:</strong>{" "}
                  {selectedProject.owner?.name || "Unknown"}
                </p>

                <p>
                  <strong>Genre:</strong> {selectedProject.genre}
                </p>

                <p>
                  <strong>Status:</strong> {selectedProject.status}
                </p>

                <p>
                  <strong>Created:</strong>{" "}
                  {formatDate(selectedProject.createdAt)}
                </p>

                <hr />

                <h6 className="fw-bold">Project Members</h6>

                {selectedProject.members?.length > 0 ? (
                  <ul className="list-group mb-3">
                    {selectedProject.members.map((member, index) => (
                      <li
                        key={member._id || index}
                        className="list-group-item d-flex justify-content-between"
                      >
                        <span>
                          {member.user?.name || "Unknown"}
                        </span>
                        <span className="badge bg-secondary">
                          {member.role}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted">No members yet.</p>
                )}

                <h6 className="fw-bold">Invitations</h6>

                {selectedProject.invitations?.length > 0 ? (
                  <ul className="list-group">
                    {selectedProject.invitations.map((invitation, index) => (
                      <li
                        key={invitation._id || index}
                        className="list-group-item d-flex justify-content-between"
                      >
                        <span>
                          {invitation.user?.name || "Unknown"}
                        </span>
                        <span className="badge bg-info text-dark">
                          {invitation.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted">No invitations.</p>
                )}
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setSelectedProject(null)}
                >
                  Close
                </button>

                <button
                  className="btn btn-danger"
                  disabled={deletingId === selectedProject._id}
                  onClick={() => handleDelete(selectedProject)}
                >
                  Delete Project
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminProjects;
