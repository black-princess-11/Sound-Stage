
import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";

const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

function AdminDemos() {
  const [demos, setDemos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalDemos: 0,
  });

  const [selectedDemo, setSelectedDemo] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchDemos = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        setError("Admin session expired. Please log in again.");
        return;
      }

      const response = await axios.get(`${API_URL}/api/admin/demos`, {
        params: { search, page, limit: 10 },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data.success) {
        setDemos(response.data.demos || []);
        setPagination(
          response.data.pagination || {
            currentPage: 1,
            totalPages: 1,
            totalDemos: 0,
          }
        );
      } else {
        setError(response.data.message || "Unable to load demos.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    fetchDemos();
  }, [fetchDemos]);

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleDelete = async (demo) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${demo.title}" and its associated comments and uploaded files?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(demo._id);
      const token = localStorage.getItem("token");

      const response = await axios.delete(
        `${API_URL}/api/admin/demos/${demo._id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setSelectedDemo(null);
        await fetchDemos();
        alert("Demo deleted successfully.");
      } else {
        alert(response.data.message || "Unable to delete demo.");
      }
    } catch (err) {
      alert(
        err.response?.data?.message || "Demo deletion failed."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="container-fluid py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Music Demo Management</h2>
          <p className="text-muted mb-0">
            View and manage music demos uploaded by users.
          </p>
        </div>

        <div className="badge bg-primary fs-6 p-3">
          Total Demos: {pagination.totalDemos}
        </div>
      </div>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <label className="form-label fw-semibold">
            Search Music Demos
          </label>
          <input
            type="text"
            className="form-control"
            placeholder="Search by title, genre, or artist..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" />
          <p className="mt-2">Loading music demos...</p>
        </div>
      ) : demos.length === 0 ? (
        <div className="card border-0 shadow-sm">
          <div className="card-body text-center py-5">
            <h5>No music demos found</h5>
            <p className="text-muted mb-0">
              Uploaded demos will appear here.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="table-responsive card border-0 shadow-sm">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Demo</th>
                  <th>Artist</th>
                  <th>Genre</th>
                  <th>Uploaded</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {demos.map((demo) => (
                  <tr key={demo._id}>
                    <td>
                      <div className="fw-semibold">
                        {demo.title}
                      </div>
                      <small className="text-muted">
                        ID: {demo._id}
                      </small>
                    </td>

                    <td>
                      <div>{demo.artist?.name || "Unknown"}</div>
                      <small className="text-muted">
                        @{demo.artist?.username || "unknown"}
                      </small>
                    </td>

                    <td>
                      <span className="badge bg-info text-dark">
                        {demo.genre || "Uncategorized"}
                      </span>
                    </td>

                    <td>{formatDate(demo.createdAt)}</td>

                    <td>
                      <div className="d-flex gap-2">
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => setSelectedDemo(demo)}
                        >
                          View
                        </button>

                        <button
                          className="btn btn-sm btn-outline-danger"
                          disabled={deletingId === demo._id}
                          onClick={() => handleDelete(demo)}
                        >
                          {deletingId === demo._id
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

      {selectedDemo && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ background: "rgba(0,0,0,0.55)" }}
          onClick={() => setSelectedDemo(null)}
        >
          <div
            className="modal-dialog modal-lg modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {selectedDemo.title}
                </h5>
                <button
                  className="btn-close"
                  onClick={() => setSelectedDemo(null)}
                />
              </div>

              <div className="modal-body">
                <p>
                  <strong>Artist:</strong>{" "}
                  {selectedDemo.artist?.name || "Unknown"}
                </p>
                <p>
                  <strong>Genre:</strong>{" "}
                  {selectedDemo.genre || "N/A"}
                </p>
                <p>
                  <strong>Description:</strong>{" "}
                  {selectedDemo.description || "No description"}
                </p>
                <p>
                  <strong>Uploaded:</strong>{" "}
                  {formatDate(selectedDemo.createdAt)}
                </p>

                {selectedDemo.cover && (
                  <img
                    src={`${API_URL}${selectedDemo.cover}`}
                    alt={selectedDemo.title}
                    className="img-fluid rounded mb-3"
                    style={{ maxHeight: "220px" }}
                  />
                )}

                {selectedDemo.audio && (
                  <audio
                    controls
                    className="w-100"
                    src={`${API_URL}${selectedDemo.audio}`}
                  />
                )}
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setSelectedDemo(null)}
                >
                  Close
                </button>

                <button
                  className="btn btn-danger"
                  disabled={deletingId === selectedDemo._id}
                  onClick={() => handleDelete(selectedDemo)}
                >
                  Delete Demo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDemos;
