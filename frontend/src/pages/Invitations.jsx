
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  FaMusic,
  FaCheck,
  FaTimes,
  FaEnvelopeOpenText,
  FaUser,
  FaClock,
} from "react-icons/fa";
import "../css/invitations.css";

const API_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const Invitations = () => {
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const token = localStorage.getItem("token");

  // Display notification
  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  // Fetch invitations
  const fetchInvitations = useCallback(async () => {
    if (!token) {
      showMessage("Please login to view your invitations.", "error");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const response = await axios.get(
        `${API_URL}/api/projects/invitations`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const invitationData =
        response.data?.invitations ||
        response.data?.data?.invitations ||
        [];

      setInvitations(
        Array.isArray(invitationData) ? invitationData : []
      );
    } catch (error) {
      console.error("Fetch invitations error:", error);

      showMessage(
        error.response?.data?.message ||
          "Unable to load invitations. Please try again.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchInvitations();
  }, [fetchInvitations]);

  // Accept or reject invitation
  const respondToInvitation = async (invitation, status) => {
    const invitationId = invitation?._id;
    const projectId =
      invitation?.project?._id || invitation?.project;

    if (!invitationId || !projectId) {
      showMessage(
        "Invitation information is incomplete. Please refresh the page.",
        "error"
      );
      return;
    }

    if (!token) {
      showMessage("Please login again to continue.", "error");
      return;
    }

    try {
      setProcessingId(invitationId);
      setMessage("");

      await axios.put(
        `${API_URL}/api/projects/${projectId}/invitations/${invitationId}`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setInvitations((previous) =>
        previous.map((item) =>
          item._id === invitationId
            ? { ...item, status }
            : item
        )
      );

      showMessage(
        status === "accepted"
          ? "You successfully joined the project!"
          : "Invitation rejected.",
        "success"
      );
    } catch (error) {
      console.error("Respond to invitation error:", error);

      showMessage(
        error.response?.data?.message ||
          "Could not update invitation. Please try again.",
        "error"
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Pending invitation count
  const pendingCount = invitations.filter(
    (item) => item.status === "pending"
  ).length;

  // Date formatting
  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <main className="invitations-page">

      {/* HERO */}
      <section className="invitations-hero">
        <div>
          <span className="invitations-eyebrow">
            <FaEnvelopeOpenText />
            COLLABORATION REQUESTS
          </span>

          <h1>
            Your Music
            <span> Invitations.</span>
          </h1>

          <p>
            Great music starts with great connections.
            Manage your collaboration invitations here.
          </p>
        </div>

        <div className="invitation-hero-icon">
          <FaEnvelopeOpenText />
        </div>
      </section>

      {/* INVITATIONS CONTENT */}
      <section className="invitations-content">

        <div className="invitations-heading">
          <div>
            <span className="invitations-small-label">
              YOUR CONNECTIONS
            </span>

            <h2>Project Invitations</h2>

            <p>
              Review your incoming collaboration requests.
            </p>
          </div>

          <div className="invitation-counter">
            <FaClock />
            <span>{pendingCount} Pending</span>
          </div>
        </div>

        {/* NOTIFICATION */}
        {message && (
          <div
            className={`invitation-alert ${messageType}`}
            role="alert"
          >
            <span>{message}</span>

            <button
              type="button"
              onClick={() => {
                setMessage("");
                setMessageType("");
              }}
              aria-label="Close notification"
            >
              <FaTimes />
            </button>
          </div>
        )}

        {/* LOADING */}
        {loading ? (
          <div className="invitation-loading">
            <div className="invitation-spinner"></div>
            <p>Loading your invitations...</p>
          </div>

        ) : invitations.length === 0 ? (

          /* EMPTY STATE */
          <div className="invitation-empty">
            <div className="invitation-empty-icon">
              <FaEnvelopeOpenText />
            </div>

            <h3>No Invitations Yet</h3>

            <p>
              When someone invites you to collaborate on a music
              project, it will appear here.
            </p>

            <button
              type="button"
              className="invitation-refresh-btn"
              onClick={fetchInvitations}
            >
              Refresh Invitations
            </button>
          </div>

        ) : (

          /* INVITATION LIST */
          <div className="invitations-list">
            {invitations.map((invitation) => {
              const project =
                typeof invitation.project === "object"
                  ? invitation.project
                  : {};

              const inviter =
                typeof invitation.invitedBy === "object"
                  ? invitation.invitedBy
                  : {};

              const invitationId = invitation._id;
              const isProcessing =
                processingId === invitationId;

              const status = invitation.status || "pending";

              return (
                <article
                  className="invitation-card"
                  key={invitationId}
                >
                  <div className="invitation-card-icon">
                    <FaMusic />
                  </div>

                  <div className="invitation-details">

                    <span className="invitation-genre">
                      {project.genre || "Music Collaboration"}
                    </span>

                    <h3>
                      {project.title || "Untitled Project"}
                    </h3>

                    <p>
                      {project.description ||
                        "Join this creative music collaboration."}
                    </p>

                    <div className="invitation-sender">
                      <span className="invitation-avatar">
                        <FaUser />
                      </span>

                      <span>
                        Invited by{" "}
                        <strong>
                          {inviter.name ||
                            inviter.username ||
                            "Sound Stage Member"}
                        </strong>
                      </span>
                    </div>

                    <small className="invitation-date">
                      {formatDate(invitation.createdAt)}
                    </small>
                  </div>

                  {/* ACTIONS */}
                  <div className="invitation-actions">

                    {status === "pending" ? (
                      <>
                        <button
                          type="button"
                          className="accept-invitation"
                          disabled={isProcessing}
                          onClick={() =>
                            respondToInvitation(
                              invitation,
                              "accepted"
                            )
                          }
                        >
                          <FaCheck />

                          {isProcessing
                            ? "Please wait..."
                            : "Accept"}
                        </button>

                        <button
                          type="button"
                          className="reject-invitation"
                          disabled={isProcessing}
                          onClick={() =>
                            respondToInvitation(
                              invitation,
                              "rejected"
                            )
                          }
                        >
                          <FaTimes />
                          Reject
                        </button>
                      </>
                    ) : (
                      <span
                        className={`invitation-status ${status}`}
                      >
                        {status === "accepted" ? (
                          <FaCheck />
                        ) : (
                          <FaTimes />
                        )}

                        {status.charAt(0).toUpperCase() +
                          status.slice(1)}
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
};

export default Invitations;
