
import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";

const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

function AdminComments() {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedComment, setSelectedComment] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalComments: 0,
  });

  const fetchComments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        setError("Admin session expired. Please log in again.");
        return;
      }

      const response = await axios.get(
        `${API_URL}/api/admin/comments`,
        {
          params: {
            search,
            page,
            limit: 10,
          },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setComments(response.data.comments || []);
        setPagination(
          response.data.pagination || {
            currentPage: 1,
            totalPages: 1,
            totalComments: 0,
          }
        );
      } else {
        setError(response.data.message || "Unable to load comments.");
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
    fetchComments();
  }, [fetchComments]);

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleDelete = async (comment) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this comment?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(comment._id);

      const token = localStorage.getItem("token");

      const response = await axios.delete(
        `${API_URL}/api/admin/comments/${comment._id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setSelectedComment(null);
        await fetchComments();
        alert("Comment deleted successfully.");
      } else {
        alert(response.data.message || "Unable to delete comment.");
      }
    } catch (err) {
      alert(
        err.response?.data?.message || "Comment deletion failed."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleString();
  };

  return (
    <div className="container-fluid py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Comment Management</h2>
          <p className="text-muted mb-0">
            Review and manage comments posted on music demos.
          </p>
        </div>

        <span className="badge bg-primary fs-6 p-3">
          Total Comments: {pagination.totalComments}
        </span>
      </div>

      {/* Search */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <label className="form-label fw-semibold">
            Search Comments
          </label>

          <input
            type="text"
            className="form-control"
            placeholder="Search comment, demo title, or username..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" />
          <p className="mt-2">Loading comments...</p>
        </div>
      ) : comments.length === 0 ? (
        <div className="card border-0 shadow-sm">
          <div className="card-body text-center py-5">
            <h5>No comments found</h5>
            <p className="text-muted mb-0">
              User comments will appear here.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="table-responsive card border-0 shadow-sm">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Comment</th>
                  <th>User</th>
                  <th>Music Demo</th>
                  <th>Posted</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {comments.map((comment) => (
                  <tr key={comment._id}>
                    <td style={{ minWidth: "220px", maxWidth: "350px" }}>
                      <div className="text-truncate">
                        {comment.text}
                      </div>
                    </td>

                    <td>
                      <div>{comment.user?.name || "Unknown"}</div>
                      <small className="text-muted">
                        @{comment.user?.username || "unknown"}
                      </small>
                    </td>

                    <td>
                      {comment.demo?.title || "Deleted Demo"}
                    </td>

                    <td>{formatDate(comment.createdAt)}</td>

                    <td>
                      <div className="d-flex gap-2">
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => setSelectedComment(comment)}
                        >
                          View
                        </button>

                        <button
                          className="btn btn-sm btn-outline-danger"
                          disabled={deletingId === comment._id}
                          onClick={() => handleDelete(comment)}
                        >
                          {deletingId === comment._id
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

      {/* Comment Details Modal */}
      {selectedComment && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ background: "rgba(0,0,0,0.55)" }}
          onClick={() => setSelectedComment(null)}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Comment Details</h5>

                <button
                  className="btn-close"
                  onClick={() => setSelectedComment(null)}
                />
              </div>

              <div className="modal-body">
                <p>
                  <strong>Comment:</strong>
                </p>

                <div className="bg-light rounded p-3 mb-3">
                  {selectedComment.text}
                </div>

                <p>
                  <strong>User:</strong>{" "}
                  {selectedComment.user?.name || "Unknown"}
                </p>

                <p>
                  <strong>Username:</strong>{" "}
                  @{selectedComment.user?.username || "unknown"}
                </p>

                <p>
                  <strong>Demo:</strong>{" "}
                  {selectedComment.demo?.title || "Deleted Demo"}
                </p>

                <p>
                  <strong>Posted:</strong>{" "}
                  {formatDate(selectedComment.createdAt)}
                </p>
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setSelectedComment(null)}
                >
                  Close
                </button>

                <button
                  className="btn btn-danger"
                  disabled={deletingId === selectedComment._id}
                  onClick={() => handleDelete(selectedComment)}
                >
                  Delete Comment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminComments;
