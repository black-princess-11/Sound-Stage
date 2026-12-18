
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "../css/home.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

// =====================================
// MUSIC SVG ICONS
// =====================================

const MusicIcon = ({ type = "note", className = "" }) => {
  const icons = {
    note: <path d="M9 18V5l12-2v13M9 18a3 3 0 1 1-3-3c1.66 0 3 1.34 3 3Zm12-2a3 3 0 1 1-3-3c1.66 0 3 1.34 3 3Z" />,
    headphones: (
      <>
        <path d="M3 14v-3a9 9 0 0 1 18 0v3" />
        <rect x="2" y="13" width="5" height="8" rx="2" />
        <rect x="17" y="13" width="5" height="8" rx="2" />
      </>
    ),
    microphone: (
      <>
        <rect x="9" y="2" width="6" height="12" rx="3" />
        <path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8" />
      </>
    ),
    vinyl: (
      <>
        <circle cx="12" cy="12" r="10" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1" />
      </>
    ),
    project: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M3 9h18M9 4v5M15 4v5" />
      </>
    ),
    message: (
      <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
    ),
    envelope: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
    play: <path d="m8 5 12 7-12 7V5Z" />,
    users: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 5v1" />
      </>
    ),
    sparkle: (
      <>
        <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" />
        <path d="m19 14 1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2Z" />
      </>
    ),
  };

  return (
    <svg
      className={`music-icon-svg ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[type] || icons.note}
    </svg>
  );
};

// =====================================
// HELPER FUNCTIONS
// =====================================

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};

const getList = (data, key) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.data?.[key])) return data.data[key];
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

const getId = (value) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  return String(value._id || value.id || "");
};

const getName = (value) => {
  if (!value) return "";
  if (typeof value === "string") return value;

  return (
    value.name ||
    value.username ||
    value.fullName ||
    value.title ||
    ""
  );
};

const getFileUrl = (file) => {
  if (!file) return "";

  if (typeof file === "object") {
    file = file.url || file.path || file.filename || "";
  }

  if (!file) return "";
  if (file.startsWith("http") || file.startsWith("data:")) return file;

  return `${API_URL}/${file.replace(/^\/+/, "")}`;
};

const getDate = (date) => {
  if (!date) return "Recently";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Recently";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getOwner = (item) =>
  item?.user ||
  item?.uploadedBy ||
  item?.createdBy ||
  item?.owner ||
  item?.artist ||
  null;

const isOwnedByUser = (item, user) => {
  const owner = getOwner(item);

  if (!owner || !user) return false;

  const ownerId = getId(owner);
  const userId = getId(user);

  if (ownerId && userId) return ownerId === userId;

  const ownerName = getName(owner).toLowerCase();
  const userName = getName(user).toLowerCase();

  return Boolean(ownerName && userName && ownerName === userName);
};

const getProjectMembers = (project) =>
  Array.isArray(project?.members) ? project.members : [];

// =====================================
// DASHBOARD COMPONENT
// =====================================

const Home = () => {
  const [user] = useState(getStoredUser);

  const [demos, setDemos] = useState([]);
  const [projects, setProjects] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [conversations, setConversations] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const authHeaders = useMemo(
    () => ({
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    [token]
  );

  // =====================================
  // FETCH DASHBOARD DATA
  // =====================================

  const fetchDashboardData = useCallback(async () => {
    if (!token) {
      setError("Please log in to view your dashboard.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    const requests = [
      axios.get(`${API_URL}/api/demos`, authHeaders),
      axios.get(`${API_URL}/api/projects`, authHeaders),
      axios.get(`${API_URL}/api/projects/invitations`, authHeaders),
      axios.get(`${API_URL}/api/messages/conversations`, authHeaders),
    ];

    const results = await Promise.allSettled(requests);

    if (results[0].status === "fulfilled") {
      setDemos(getList(results[0].value.data, "demos"));
    }

    if (results[1].status === "fulfilled") {
      setProjects(getList(results[1].value.data, "projects"));
    }

    if (results[2].status === "fulfilled") {
      setInvitations(getList(results[2].value.data, "invitations"));
    }

    if (results[3].status === "fulfilled") {
      setConversations(getList(results[3].value.data, "conversations"));
    }

    const allFailed = results.every(
      (result) => result.status === "rejected"
    );

    if (allFailed) {
      setError(
        "Unable to load dashboard information. Please check your connection and try again."
      );
    }

    setLoading(false);
  }, [token, authHeaders]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // =====================================
  // FILTER USER DATA
  // =====================================

  const myDemos = useMemo(
    () => demos.filter((demo) => isOwnedByUser(demo, user)),
    [demos, user]
  );

  const myProjects = useMemo(
    () =>
      projects.filter((project) => {
        if (isOwnedByUser(project, user)) return true;

        const userId = getId(user);

        return getProjectMembers(project).some(
          (member) => getId(member) === userId
        );
      }),
    [projects, user]
  );

  const pendingInvitations = useMemo(
    () =>
      invitations.filter(
        (invitation) =>
          String(invitation.status || "pending").toLowerCase() === "pending"
      ),
    [invitations]
  );

  const recentDemos = useMemo(
    () =>
      [...myDemos]
        .sort(
          (a, b) =>
            new Date(b.createdAt || b.updatedAt || 0) -
            new Date(a.createdAt || a.updatedAt || 0)
        )
        .slice(0, 3),
    [myDemos]
  );

  const recentProjects = useMemo(
    () =>
      [...myProjects]
        .sort(
          (a, b) =>
            new Date(b.createdAt || b.updatedAt || 0) -
            new Date(a.createdAt || a.updatedAt || 0)
        )
        .slice(0, 3),
    [myProjects]
  );

  // =====================================
  // USER DETAILS
  // =====================================

  const userName =
    user?.name ||
    user?.username ||
    user?.fullName ||
    "Music Creator";

  const profileImage = getFileUrl(
    user?.profileImage || user?.avatar || user?.image
  );

  const firstName = userName.split(" ")[0];

  // =====================================
  // LOADING SCREEN
  // =====================================

  if (loading) {
    return (
      <main className="dashboard-page">
        <div className="container dashboard-loading">
          <div className="dashboard-loader">
            <MusicIcon type="note" />
          </div>
          <h3>Preparing your music space...</h3>
          <p>Loading your Sound Stage dashboard.</p>
          <div className="loading-equalizer" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>
      </main>
    );
  }

  // =====================================
  // DASHBOARD UI
  // =====================================

  return (
    <main className="dashboard-page">
      <div className="container-fluid dashboard-container">

        {/* WELCOME SECTION */}
        <section className="dashboard-welcome">
          <div className="welcome-content">
            <span className="dashboard-eyebrow">
              <MusicIcon type="headphones" />
              YOUR CREATIVE SPACE
            </span>

            <h1>
              Welcome back,
              <span> {firstName}!</span>
            </h1>

            <p>
              Your music journey continues here. Upload your latest sounds,
              discover talented musicians, build creative connections and
              turn your musical ideas into something extraordinary.
            </p>

            <div className="welcome-feature-points">
              <span>
                <MusicIcon type="note" />
                Share your sound
              </span>
              <span>
                <MusicIcon type="users" />
                Meet collaborators
              </span>
              <span>
                <MusicIcon type="vinyl" />
                Create together
              </span>
            </div>

            <div className="welcome-actions">
              <Link to="/upload-demo" className="dashboard-primary-btn">
                <MusicIcon type="microphone" />
                Upload New Demo
                <span className="button-arrow">→</span>
              </Link>

              <Link to="/user/explore" className="dashboard-secondary-btn">
                <MusicIcon type="play" />
                Explore Music
              </Link>
            </div>
          </div>

          {/* REAL STUDIO IMAGE */}
          <div className="welcome-visual">
            <img
              src="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1000&q=85"
              alt="Professional music recording studio with mixing equipment"
            />

            <div className="welcome-visual-shade" />

            <div className="welcome-visual-overlay">
              <div className="visual-music-icon">
                <MusicIcon type="headphones" />
              </div>
              <div>
                <strong>Make Some Noise</strong>
                <span>Your next hit starts here.</span>
              </div>
            </div>

            <div className="visual-floating-note note-one">
              <MusicIcon type="note" />
            </div>
            <div className="visual-floating-note note-two">
              <MusicIcon type="vinyl" />
            </div>
          </div>

          {/* USER PROFILE */}
          <div className="welcome-profile">
            {profileImage ? (
              <img src={profileImage} alt={userName} />
            ) : (
              <div className="profile-placeholder">
                {userName.charAt(0).toUpperCase()}
              </div>
            )}

            <div>
              <strong>{userName}</strong>
              <span>{user?.role || "Music Creator"}</span>
              <Link to="/profile">View Profile →</Link>
            </div>
          </div>
        </section>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="dashboard-error">
            <p>{error}</p>
            <button onClick={fetchDashboardData}>Try Again</button>
          </div>
        )}

        {/* STATISTICS - BOOTSTRAP GRID */}
        <section className="dashboard-stats row g-4">
          <div className="col-6 col-lg-3">
            <article className="stat-card h-100">
              <div className="stat-card-top">
                <span className="stat-number">{myDemos.length}</span>
                <span className="stat-symbol">
                  <MusicIcon type="note" />
                </span>
              </div>
              <h3>My Demos</h3>
              <p>Your uploaded music tracks</p>
              <div className="stat-progress">
                <span style={{ width: myDemos.length ? "75%" : "12%" }} />
              </div>
            </article>
          </div>

          <div className="col-6 col-lg-3">
            <article className="stat-card h-100">
              <div className="stat-card-top">
                <span className="stat-number">{myProjects.length}</span>
                <span className="stat-symbol">
                  <MusicIcon type="project" />
                </span>
              </div>
              <h3>My Projects</h3>
              <p>Projects you participate in</p>
              <div className="stat-progress progress-pink">
                <span style={{ width: myProjects.length ? "65%" : "12%" }} />
              </div>
            </article>
          </div>

          <div className="col-6 col-lg-3">
            <article className="stat-card h-100">
              <div className="stat-card-top">
                <span className="stat-number">
                  {pendingInvitations.length}
                </span>
                <span className="stat-symbol">
                  <MusicIcon type="envelope" />
                </span>
              </div>
              <h3>Invitations</h3>
              <p>Pending project invitations</p>
              <div className="stat-progress progress-orange">
                <span
                  style={{
                    width: pendingInvitations.length ? "55%" : "12%",
                  }}
                />
              </div>
            </article>
          </div>

          <div className="col-6 col-lg-3">
            <article className="stat-card h-100">
              <div className="stat-card-top">
                <span className="stat-number">{conversations.length}</span>
                <span className="stat-symbol">
                  <MusicIcon type="message" />
                </span>
              </div>
              <h3>Conversations</h3>
              <p>Your music connections</p>
              <div className="stat-progress progress-green">
                <span
                  style={{ width: conversations.length ? "80%" : "12%" }}
                />
              </div>
            </article>
          </div>
        </section>

        {/* QUICK ACTIONS */}
        <section className="dashboard-quick-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-eyebrow">KEEP CREATING</span>
              <h2>Make your next move</h2>
              <p>Everything you need to keep your music journey moving.</p>
            </div>
          </div>

          <div className="row g-4 quick-actions-bootstrap">
            <div className="col-12 col-sm-6 col-xl-3">
              <Link to="/upload-demo" className="quick-action-card">
                <span className="quick-action-number">01 / CREATE</span>
                <span className="quick-action-icon">
                  <MusicIcon type="microphone" />
                </span>
                <h3>Upload a Demo</h3>
                <p>Share your latest music with the Sound Stage community.</p>
                <span className="quick-action-arrow">↗</span>
              </Link>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <Link
                to="/user/collaborators"
                className="quick-action-card"
              >
                <span className="quick-action-number">02 / CONNECT</span>
                <span className="quick-action-icon">
                  <MusicIcon type="users" />
                </span>
                <h3>Find Collaborators</h3>
                <p>Meet musicians who share your creative vision.</p>
                <span className="quick-action-arrow">↗</span>
              </Link>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <Link to="/user/projects" className="quick-action-card">
                <span className="quick-action-number">03 / COLLABORATE</span>
                <span className="quick-action-icon">
                  <MusicIcon type="vinyl" />
                </span>
                <h3>Explore Projects</h3>
                <p>Discover projects and create something together.</p>
                <span className="quick-action-arrow">↗</span>
              </Link>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <Link to="/messages" className="quick-action-card">
                <span className="quick-action-number">04 / CHAT</span>
                <span className="quick-action-icon">
                  <MusicIcon type="message" />
                </span>
                <h3>Messages</h3>
                <p>Stay connected with your music community.</p>
                <span className="quick-action-arrow">↗</span>
              </Link>
            </div>
          </div>
        </section>

        {/* CREATIVE STUDIO IMAGE STRIP */}
        <section className="studio-inspiration">
          <div className="studio-inspiration-image">
            <img
              src="https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=1000&q=85"
              alt="Musicians performing together on stage"
              loading="lazy"
            />
          </div>
          <div className="studio-inspiration-content">
            <span className="dashboard-eyebrow">INSPIRE. CREATE. REPEAT.</span>
            <h2>Your sound deserves to be heard.</h2>
            <p>
              Every great track begins with an idea. Bring your creativity,
              find your people and build something worth listening to.
            </p>
            <Link to="/user/collaborators" className="inspiration-link">
              Start collaborating <span>→</span>
            </Link>
          </div>
          <div className="studio-inspiration-icon">
            <MusicIcon type="headphones" />
          </div>
        </section>

        {/* RECENT DEMOS */}
        <section className="dashboard-content-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-eyebrow">YOUR MUSIC LIBRARY</span>
              <h2>Recent demos</h2>
              <p>Listen back to the music you've been working on.</p>
            </div>

            <Link to="/user/explore" className="dashboard-view-link">
              Explore demos →
            </Link>
          </div>

          {recentDemos.length > 0 ? (
            <div className="row g-4">
              {recentDemos.map((demo) => {
                const cover = getFileUrl(
                  demo.coverImage || demo.cover || demo.image
                );

                const audio = getFileUrl(
                  demo.audioUrl || demo.audio || demo.audioFile
                );

                return (
                  <div
                    className="col-12 col-md-6 col-xl-4"
                    key={getId(demo) || demo._id || demo.title}
                  >
                    <article className="dashboard-demo-card h-100">
                      <div className="dashboard-demo-cover">
                        {cover ? (
                          <img
                            src={cover}
                            alt={demo.title || "Demo cover"}
                            loading="lazy"
                          />
                        ) : (
                          <img
                            src="https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=800&q=80"
                            alt="Music recording microphone"
                            loading="lazy"
                          />
                        )}
                        <span className="demo-cover-label">
                          <MusicIcon type="note" /> YOUR TRACK
                        </span>
                      </div>

                      <div className="dashboard-demo-info">
                        <span className="demo-genre">
                          {demo.genre || "Music"}
                        </span>

                        <h3>{demo.title || "Untitled Demo"}</h3>

                        <p>
                          <span>Added</span> {getDate(demo.createdAt || demo.updatedAt)}
                        </p>

                        {audio ? (
                          <audio controls preload="none">
                            <source src={audio} />
                            Your browser does not support audio playback.
                          </audio>
                        ) : (
                          <span className="audio-unavailable">
                            Audio preview unavailable
                          </span>
                        )}
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="dashboard-empty">
              <span className="empty-music-icon">
                <MusicIcon type="vinyl" />
              </span>
              <h3>Your music journey starts here</h3>
              <p>
                You haven't uploaded any demos yet. Share your first track
                with the Sound Stage community and let people hear your sound.
              </p>
              <Link to="/upload-demo" className="dashboard-primary-btn">
                <MusicIcon type="microphone" />
                Upload Your First Demo →
              </Link>
            </div>
          )}
        </section>

        {/* RECENT PROJECTS */}
        <section className="dashboard-content-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-eyebrow">WORKING TOGETHER</span>
              <h2>My projects</h2>
              <p>Keep track of the creative work you're part of.</p>
            </div>

            <Link to="/user/projects" className="dashboard-view-link">
              View all projects →
            </Link>
          </div>

          {recentProjects.length > 0 ? (
            <div className="row g-4">
              {recentProjects.map((project) => (
                <div
                  className="col-12 col-md-6 col-xl-4"
                  key={getId(project) || project.title}
                >
                  <article className="dashboard-project-card h-100">
                    <div className="project-card-top">
                      <span className="project-category">
                        {project.genre || "Music Project"}
                      </span>

                      <span className="project-status">
                        {project.status || "Active"}
                      </span>
                    </div>

                    <div className="project-card-icon">
                      <MusicIcon type="project" />
                    </div>

                    <h3>{project.title || "Untitled Project"}</h3>

                    <p>
                      {project.description ||
                        "A creative music collaboration project. Connect with musicians and bring your ideas to life."}
                    </p>

                    <div className="project-card-footer">
                      <span>
                        <MusicIcon type="users" />
                        {getProjectMembers(project).length} members
                      </span>
                      <span>{getDate(project.createdAt)}</span>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          ) : (
            <div className="dashboard-empty">
              <span className="empty-music-icon">
                <MusicIcon type="project" />
              </span>
              <h3>No projects yet</h3>
              <p>
                Find musicians, explore creative ideas and start your first
                collaboration project.
              </p>
              <Link to="/user/projects" className="dashboard-primary-btn">
                Explore Projects →
              </Link>
            </div>
          )}
        </section>

        {/* INVITATIONS */}
        <section className="dashboard-invitation-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-eyebrow">NEW OPPORTUNITIES</span>
              <h2>Project invitations</h2>
              <p>People are inviting you to create music together.</p>
            </div>

            <Link to="/invitations" className="dashboard-view-link">
              View invitations →
            </Link>
          </div>

          {pendingInvitations.length > 0 ? (
            <div className="dashboard-invitation-list">
              {pendingInvitations.slice(0, 3).map((invitation, index) => {
                const project =
                  invitation.project || invitation.projectId || {};

                return (
                  <article
                    className="dashboard-invitation-card"
                    key={
                      getId(invitation) || `${getId(project)}-${index}`
                    }
                  >
                    <div className="invitation-symbol">
                      <MusicIcon type="envelope" />
                    </div>

                    <div className="invitation-details">
                      <h3>
                        {project.title ||
                          invitation.projectTitle ||
                          "New Project Invitation"}
                      </h3>

                      <p>
                        Invited by{" "}
                        {getName(
                          invitation.sender ||
                            invitation.invitedBy ||
                            invitation.from
                        ) || "A Sound Stage member"}
                      </p>
                    </div>

                    <Link to="/invitations" className="invitation-action">
                      View invitation →
                    </Link>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="dashboard-empty compact-empty">
              <h3>You're all caught up!</h3>
              <p>You don't have any pending project invitations.</p>
            </div>
          )}
        </section>

        {/* BOTTOM CTA */}
        <section className="dashboard-bottom-cta">
          <div className="cta-music-decoration">
            <MusicIcon type="vinyl" />
          </div>

          <div>
            <span className="dashboard-eyebrow">
              YOUR NEXT CREATIVE CHAPTER
            </span>

            <h2>
              Great music happens <span>together.</span>
            </h2>

            <p>
              Find your next collaborator, share your ideas and turn your
              musical vision into something unforgettable.
            </p>
          </div>

          <Link
            to="/user/collaborators"
            className="dashboard-primary-btn"
          >
            <MusicIcon type="users" />
            Find Your People →
          </Link>
        </section>

      </div>
    </main>
  );
};

export default Home;
