
import React, { useEffect, useState } from "react";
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

const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

const Invitations = () => {
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const token = localStorage.getItem("token");

  const fetchInvitations = async () => {
    try {
      setLoading(true);

      const response = await axios.get(
        `${API_URL}/api/projects/invitations`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setInvitations(response.data.invitations || []);
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Unable to load invitations. Please login again."
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvitations();
  }, []);

  const respondToInvitation = async (invitation, status) => {
    try {
      setProcessingId(invitation._id);
      setMessage("");

      await axios.put(
        `${API_URL}/api/projects/${invitation.project._id}/invitations/${invitation._id}`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setInvitations((previous) =>
        previous.map((item) =>
          item._id === invitation._id
            ? { ...item, status }
            : item
        )
      );

      setMessage(
        status === "accepted"
          ? "You successfully joined the project!"
          : "Invitation rejected."
      );
      setMessageType("success");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Could not update invitation."
      );
      setMessageType("error");
    } finally {
      setProcessingId(null);
    }
  };

  const pendingCount = invitations.filter(
    (item) => item.status === "pending"
  ).length;

  return (
    <main className="invitations-page">
      <section className="invitations-hero">
        <div>
          <span className="invitations-eyebrow">
            <FaEnvelopeOpenText /> COLLABORATION REQUESTS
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

      <section className="invitations-content">
        <div className="invitations-heading">
          <div>
            <span className="invitations-small-label">
              YOUR CONNECTIONS
            </span>
            <h2>Project Invitations</h2>
            <p>Review your incoming collaboration requests.</p>
          </div>

          <div className="invitation-counter">
            <FaClock />
            <span>{pendingCount} Pending</span>
          </div>
        </div>

        {message && (
          <div className={`invitation-alert ${messageType}`}>
            {message}
            <button onClick={() => setMessage("")}>
              <FaTimes />
            </button>
          </div>
        )}

        {loading ? (
          <div className="invitation-loading">
            <div className="invitation-spinner"></div>
            <p>Loading your invitations...</p>
          </div>
        ) : invitations.length === 0 ? (
          <div className="invitation-empty">
            <div className="invitation-empty-icon">
              <FaEnvelopeOpenText />
            </div>
            <h3>No Invitations Yet</h3>
            <p>
              When someone invites you to collaborate on a music
              project, it will appear here.
            </p>
          </div>
        ) : (
          <div className="invitations-list">
            {invitations.map((invitation) => {
              const project = invitation.project;
              const inviter = invitation.invitedBy;

              return (
                <article
                  className="invitation-card"
                  key={invitation._id}
                >
                  <div className="invitation-card-icon">
                    <FaMusic />
                  </div>

                  <div className="invitation-details">
                    <span className="invitation-genre">
                      {project.genre}
                    </span>

                    <h3>{project.title}</h3>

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
                          {inviter?.name ||
                            inviter?.username ||
                            "Sound Stage Member"}
                        </strong>
                      </span>
                    </div>

                    <small className="invitation-date">
                      {new Date(
                        invitation.createdAt
                      ).toLocaleDateString()}
                    </small>
                  </div>

                  <div className="invitation-actions">
                    {invitation.status === "pending" ? (
                      <>
                        <button
                          className="accept-invitation"
                          disabled={processingId === invitation._id}
                          onClick={() =>
                            respondToInvitation(
                              invitation,
                              "accepted"
                            )
                          }
                        >
                          <FaCheck />
                          {processingId === invitation._id
                            ? "Please wait..."
                            : "Accept"}
                        </button>

                        <button
                          className="reject-invitation"
                          disabled={processingId === invitation._id}
                          onClick={() =>
                            respondToInvitation(
                              invitation,
                              "rejected"
                            )
                          }
                        >
                          <FaTimes /> Reject
                        </button>
                      </>
                    ) : (
                      <span
                        className={`invitation-status ${invitation.status}`}
                      >
                        <FaCheck />
                        {invitation.status}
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
