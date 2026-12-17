
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  FaComment,
  FaPaperPlane,
  FaEdit,
  FaTrash,
  FaTimes,
} from "react-icons/fa";
import "../css/commentsSection.css";

const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

function CommentsSection({ demoId }) {
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("token");

  let currentUser = {};

  try {
    currentUser = JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    currentUser = {};
  }

  const currentUserId = currentUser._id || currentUser.id;

  const getHeaders = () => ({
    Authorization: `Bearer ${token}`,
  });

  // Fetch comments
  const fetchComments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/api/comments/${demoId}`
      );

      setComments(response.data.comments || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load comments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (demoId) {
      fetchComments();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoId]);

  // Add comment
  const handleAddComment = async (e) => {
    e.preventDefault();

    if (!token) {
      setError("Please log in to add a comment.");
      return;
    }

    if (!text.trim()) {
      setError("Please write a comment first.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setMessage("");

      await axios.post(
        `${API_URL}/api/comments/${demoId}`,
        { text: text.trim() },
        { headers: getHeaders() }
      );

      setText("");
      setMessage("Comment added successfully.");
      await fetchComments();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to add comment."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Start editing
  const startEditing = (comment) => {
    setEditingId(comment._id);
    setEditText(comment.text);
    setError("");
    setMessage("");
  };

  // Update comment
  const handleUpdateComment = async (commentId) => {
    if (!editText.trim()) {
      setError("Comment cannot be empty.");
      return;
    }

    try {
      setError("");
      setMessage("");

      await axios.put(
        `${API_URL}/api/comments/edit/${commentId}`,
        { text: editText.trim() },
        { headers: getHeaders() }
      );

      setEditingId(null);
      setEditText("");
      setMessage("Comment updated successfully.");
      await fetchComments();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update comment."
      );
    }
  };

  // Delete comment
  const handleDeleteComment = async (commentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await axios.delete(
        `${API_URL}/api/comments/delete/${commentId}`,
        { headers: getHeaders() }
      );

      setMessage("Comment deleted successfully.");
      await fetchComments();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete comment."
      );
    }
  };

  return (
    <div className="comments-section">
      <div className="comments-heading">
        <h4>
          <FaComment /> Comments
        </h4>

        <span>{comments.length}</span>
      </div>

      {error && <p className="comments-error">{error}</p>}
      {message && <p className="comments-success">{message}</p>}

      <form className="comment-form" onSubmit={handleAddComment}>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={
            token
              ? "Share your thoughts about this demo..."
              : "Log in to write a comment..."
          }
          maxLength={1000}
          disabled={!token || submitting}
        />

        <div className="comment-form-bottom">
          <small>{text.length}/1000 characters</small>

          <button
            type="submit"
            disabled={!token || submitting || !text.trim()}
          >
            <FaPaperPlane />
            {submitting ? "Posting..." : "Post Comment"}
          </button>
        </div>
      </form>

      <div className="comments-list">
        {loading ? (
          <p className="comments-empty">Loading comments...</p>
        ) : comments.length === 0 ? (
          <p className="comments-empty">
            No comments yet. Be the first to share your thoughts!
          </p>
        ) : (
          comments.map((comment) => {
            const commentUser = comment.user || {};

            const isOwner =
              currentUserId &&
              String(commentUser._id || commentUser.id) ===
                String(currentUserId);

            return (
              <div className="comment-item" key={comment._id}>
                <div className="comment-avatar">
                  {commentUser.profileImage ? (
                    <img
                      src={
                        commentUser.profileImage.startsWith("http")
                          ? commentUser.profileImage
                          : `${API_URL}${commentUser.profileImage}`
                      }
                      alt={commentUser.name || "User"}
                    />
                  ) : (
                    (commentUser.name || "U")
                      .charAt(0)
                      .toUpperCase()
                  )}
                </div>

                <div className="comment-content">
                  <div className="comment-user-info">
                    <strong>
                      {commentUser.name ||
                        commentUser.username ||
                        "Unknown User"}
                    </strong>

                    <small>
                      {new Date(comment.createdAt).toLocaleDateString()}
                    </small>
                  </div>

                  {editingId === comment._id ? (
                    <div className="comment-edit-box">
                      <textarea
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        maxLength={1000}
                      />

                      <div className="comment-edit-actions">
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateComment(comment._id)
                          }
                        >
                          Save
                        </button>

                        <button
                          type="button"
                          className="comment-cancel-btn"
                          onClick={() => {
                            setEditingId(null);
                            setEditText("");
                          }}
                        >
                          <FaTimes /> Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p>{comment.text}</p>
                  )}

                  {isOwner && editingId !== comment._id && (
                    <div className="comment-actions">
                      <button
                        type="button"
                        onClick={() => startEditing(comment)}
                      >
                        <FaEdit /> Edit
                      </button>

                      <button
                        type="button"
                        className="comment-delete-btn"
                        onClick={() =>
                          handleDeleteComment(comment._id)
                        }
                      >
                        <FaTrash /> Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default CommentsSection;
