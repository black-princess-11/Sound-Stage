
import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  FaPlus,
  FaMusic,
  FaSearch,
  FaUsers,
  FaFolderOpen,
  FaTimes,
  FaUser,
  FaPaperPlane,
  FaCalendarAlt,
  FaCheckCircle,
  FaExclamationCircle,
  FaRedo,
} from "react-icons/fa";
import "../css/projects.css";

const API_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

// Project images based on music genre
const projectImages = {
  indie: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=900&q=85",
  rock: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=900&q=85",
  pop: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=900&q=85",
  electronic: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=900&q=85",
  "hip hop": "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=900&q=85",
  jazz: "https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=900&q=85",
  classical: "https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=900&q=85",
  acoustic: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=900&q=85",
  folk: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=900&q=85",
  "r&b": "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=900&q=85",
  other: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=900&q=85",
};

const getProjectImage = (genre) => {
  const key = (genre || "other").toLowerCase();
  return projectImages[key] || projectImages.other;
};

// Safely get the ID of an owner/member
const getUserId = (user) => {
  if (!user) return "";
  if (typeof user === "string") return user;
  return String(user._id || user.id || "");
};

// Get current user from localStorage
const getCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [sendingInvite, setSendingInvite] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedUser, setSelectedUser] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    genre: "",
    description: "",
  });

  const token = localStorage.getItem("token");
  const currentUser = getCurrentUser();
  const currentUserId = getUserId(currentUser);

  // Show notification
  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  // Fetch projects
  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);

      const response = await axios.get(`${API_URL}/api/projects`);

      const projectList = Array.isArray(response.data)
        ? response.data
        : response.data?.projects;

      setProjects(Array.isArray(projectList) ? projectList : []);
      setMessage("");
      setMessageType("");
    } catch (error) {
      console.error("Fetch projects error:", error);

      setProjects([]);

      showMessage(
        error.response?.data?.message || "Unable to load projects.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Create project
  const handleCreateProject = async (e) => {
    e.preventDefault();

    if (!token) {
      showMessage("Please login before creating a project.", "error");
      return;
    }

    if (!formData.title.trim() || !formData.genre.trim()) {
      showMessage("Project title and genre are required.", "error");
      return;
    }

    try {
      setCreating(true);

      const response = await axios.post(
        `${API_URL}/api/projects`,
        {
          title: formData.title.trim(),
          genre: formData.genre.trim(),
          description: formData.description.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setFormData({
        title: "",
        genre: "",
        description: "",
      });

      setShowCreateModal(false);

      await fetchProjects();

      showMessage(
        response.data?.message || "Project created successfully!",
        "success"
      );
    } catch (error) {
      console.error("Create project error:", error);

      showMessage(
        error.response?.data?.message || "Unable to create project.",
        "error"
      );
    } finally {
      setCreating(false);
    }
  };

  // Fetch users for invitations
  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);

      const response = await axios.get(`${API_URL}/api/users`);

      const userList = Array.isArray(response.data)
        ? response.data
        : response.data?.users;

      const validUsers = Array.isArray(userList) ? userList : [];

      setUsers(validUsers);

      return validUsers;
    } catch (error) {
      console.error("Fetch users error:", error);

      showMessage(
        error.response?.data?.message || "Unable to load musicians.",
        "error"
      );

      return [];
    } finally {
      setLoadingUsers(false);
    }
  };

  // Open invitation modal
  const openInviteModal = async (project) => {
    if (!token) {
      showMessage("Please login to invite collaborators.", "error");
      return;
    }

    setSelectedProject(project);
    setSelectedUser("");
    setUsers([]);

    await fetchUsers();
  };

  // Close invitation modal
  const closeInviteModal = () => {
    if (sendingInvite) return;

    setSelectedProject(null);
    setSelectedUser("");
  };

  // Send invitation
  const handleSendInvitation = async () => {
    if (!token) {
      showMessage("Please login to send invitations.", "error");
      return;
    }

    if (!selectedProject || !selectedUser) {
      showMessage("Please select a musician.", "error");
      return;
    }

    try {
      setSendingInvite(true);

      const response = await axios.post(
        `${API_URL}/api/projects/${selectedProject._id}/invite`,
        { userId: selectedUser },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSelectedProject(null);
      setSelectedUser("");

      showMessage(
        response.data?.message || "Invitation sent successfully!",
        "success"
      );

      await fetchProjects();
    } catch (error) {
      console.error("Send invitation error:", error);

      showMessage(
        error.response?.data?.message || "Unable to send invitation.",
        "error"
      );
    } finally {
      setSendingInvite(false);
    }
  };

  // Search projects
  const filteredProjects = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return projects.filter((project) => {
      const title = project.title || "";
      const genre = project.genre || "";
      const description = project.description || "";

      const ownerName =
        project.owner?.name ||
        project.owner?.username ||
        "";

      return (
        title.toLowerCase().includes(search) ||
        genre.toLowerCase().includes(search) ||
        description.toLowerCase().includes(search) ||
        ownerName.toLowerCase().includes(search)
      );
    });
  }, [projects, searchTerm]);

  // Check project owner
  const isProjectOwner = (project) => {
    const ownerId = getUserId(project.owner);

    return (
      currentUserId &&
      ownerId &&
      ownerId === currentUserId
    );
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "Recently";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Recently";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Find users who can be invited
  const availableUsers = useMemo(() => {
    if (!selectedProject) return [];

    const ownerId = getUserId(selectedProject.owner);

    const members = Array.isArray(selectedProject.members)
      ? selectedProject.members
      : [];

    const memberIds = members.map((member) =>
      getUserId(member.user || member)
    );

    return users.filter((user) => {
      const userId = getUserId(user);

      return (
        userId &&
        userId !== ownerId &&
        !memberIds.includes(userId) &&
        userId !== currentUserId
      );
    });
  }, [selectedProject, users, currentUserId]);

  // Statistics
  const totalCollaborators = projects.reduce(
    (total, project) => {
      const members = Array.isArray(project.members)
        ? project.members.length
        : 0;

      return total + members;
    },
    0
  );

  const openProjects = projects.filter(
    (project) => (project.status || "open").toLowerCase() === "open"
  ).length;

  return (
    <main className="projects-page">
      <div className="projects-bg-glow projects-glow-one"></div>
      <div className="projects-bg-glow projects-glow-two"></div>

      {/* NOTIFICATION */}
      {message && (
        <div
          className={`projects-alert ${messageType}`}
          role="alert"
        >
          {messageType === "success" ? (
            <FaCheckCircle />
          ) : (
            <FaExclamationCircle />
          )}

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

      {/* HEADER */}
      <section className="projects-header">
        <div className="projects-heading-content">
          <span className="projects-eyebrow">
            <FaMusic /> CREATE SOMETHING AMAZING
          </span>

          <h1>
            Music <span>Projects</span>
          </h1>

          <p>
            Discover creative projects, connect with musicians,
            and bring your musical ideas to life.
          </p>
        </div>

        <button
          type="button"
          className="create-project-btn"
          onClick={() => {
            if (!token) {
              showMessage(
                "Please login before creating a project.",
                "error"
              );
              return;
            }

            setShowCreateModal(true);
          }}
        >
          <FaPlus /> Create Project
        </button>
      </section>

      {/* STATISTICS */}
      <section className="projects-stats">
        <div className="project-stat-card">
          <div className="project-stat-icon">
            <FaFolderOpen />
          </div>

          <div>
            <h3>{projects.length}</h3>
            <p>Total Projects</p>
          </div>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon">
            <FaUsers />
          </div>

          <div>
            <h3>{totalCollaborators}</h3>
            <p>Collaborators</p>
          </div>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon">
            <FaMusic />
          </div>

          <div>
            <h3>{openProjects}</h3>
            <p>Open Projects</p>
          </div>
        </div>
      </section>

      {/* SEARCH */}
      <section className="projects-toolbar">
        <div className="projects-search">
          <FaSearch />

          <input
            type="search"
            placeholder="Search projects, genres or creators..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search projects"
          />

          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              aria-label="Clear search"
            >
              <FaTimes />
            </button>
          )}
        </div>

        {!loading && (
          <span className="projects-result-count">
            {filteredProjects.length} Projects Found
          </span>
        )}
      </section>

      {/* PROJECT LIST */}
      <section className="projects-content">
        <div className="projects-section-title">
          <div>
            <span className="projects-eyebrow">
              EXPLORE THE COMMUNITY
            </span>

            <h2>Discover Projects</h2>
          </div>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="projects-loading">
            <div className="projects-spinner"></div>
            <p>Loading amazing projects...</p>
          </div>
        ) : filteredProjects.length === 0 ? (
          /* EMPTY STATE */
          <div className="projects-empty">
            <div className="projects-empty-icon">
              <FaMusic />
            </div>

            <h3>
              {projects.length === 0
                ? "No projects available yet"
                : "No projects found"}
            </h3>

            <p>
              {searchTerm
                ? "Try searching with another keyword."
                : "Be the first to create a music collaboration project!"}
            </p>

            {searchTerm ? (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
              >
                Clear Search
              </button>
            ) : (
              <button
                type="button"
                className="create-project-btn"
                onClick={() => {
                  if (!token) {
                    showMessage(
                      "Please login before creating a project.",
                      "error"
                    );
                    return;
                  }

                  setShowCreateModal(true);
                }}
              >
                <FaPlus /> Create First Project
              </button>
            )}
          </div>
        ) : (
          /* PROJECT CARDS */
          <div className="projects-grid">
            {filteredProjects.map((project, index) => (
              <article
                className="project-card"
                key={project._id || project.id || index}
                style={{ animationDelay: `${index * 0.08}s` }}
              >
                <div className="project-card-image">
                  <img
                    src={getProjectImage(project.genre)}
                    alt={`${project.genre || "Music"} project`}
                    loading="lazy"
                  />

                  <span
                    className={`project-status ${
                      (project.status || "open").toLowerCase()
                    }`}
                  >
                    {project.status || "open"}
                  </span>

                  <div className="project-image-overlay">
                    <FaMusic />
                    <span>{project.genre || "Music"}</span>
                  </div>
                </div>

                <div className="project-card-body">
                  <div className="project-card-top">
                    <div className="project-card-icon">
                      <FaMusic />
                    </div>
                  </div>

                  <span className="project-genre">
                    {project.genre || "Music"}
                  </span>

                  <h3>{project.title || "Untitled Project"}</h3>

                  <p className="project-description">
                    {project.description ||
                      "A new music collaboration project. Join and create something amazing."}
                  </p>

                  <div className="project-owner">
                    <div className="project-owner-avatar">
                      <FaUser />
                    </div>

                    <div>
                      <span>Created by</span>

                      <strong>
                        {project.owner?.name ||
                          project.owner?.username ||
                          "Sound Stage Member"}
                      </strong>
                    </div>
                  </div>

                  <div className="project-card-footer">
                    <div>
                      <FaUsers />
                      <span>
                        {Array.isArray(project.members)
                          ? project.members.length
                          : 0} Members
                      </span>
                    </div>

                    <div>
                      <FaCalendarAlt />
                      <span>{formatDate(project.createdAt)}</span>
                    </div>
                  </div>

                  {isProjectOwner(project) && (
                    <button
                      type="button"
                      className="invite-collaborators-btn"
                      onClick={() => openInviteModal(project)}
                    >
                      <FaUsers /> Invite Collaborators
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* CREATE PROJECT MODAL */}
      {showCreateModal && (
        <div
          className="project-modal-overlay"
          onClick={() => {
            if (!creating) setShowCreateModal(false);
          }}
        >
          <div
            className="project-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="project-modal-close"
              onClick={() => setShowCreateModal(false)}
              disabled={creating}
              aria-label="Close modal"
            >
              <FaTimes />
            </button>

            <div className="project-modal-icon">
              <FaMusic />
            </div>

            <span className="projects-eyebrow">START CREATING</span>

            <h2>Create New Project</h2>

            <p className="project-modal-subtitle">
              Share your idea and find the perfect collaborators.
            </p>

            <form onSubmit={handleCreateProject}>
              <label htmlFor="project-title">Project Title *</label>

              <input
                id="project-title"
                type="text"
                name="title"
                placeholder="e.g. Dreamy Indie Album"
                value={formData.title}
                onChange={handleChange}
                maxLength={100}
                required
              />

              <label htmlFor="project-genre">Music Genre *</label>

              <select
                id="project-genre"
                name="genre"
                value={formData.genre}
                onChange={handleChange}
                required
              >
                <option value="">Select a genre</option>
                <option value="Indie">Indie</option>
                <option value="Rock">Rock</option>
                <option value="Pop">Pop</option>
                <option value="Electronic">Electronic</option>
                <option value="Hip Hop">Hip Hop</option>
                <option value="Jazz">Jazz</option>
                <option value="Classical">Classical</option>
                <option value="Acoustic">Acoustic</option>
                <option value="Folk">Folk</option>
                <option value="R&B">R&B</option>
                <option value="Other">Other</option>
              </select>

              <label htmlFor="project-description">
                Project Description
              </label>

              <textarea
                id="project-description"
                name="description"
                placeholder="Tell musicians about your idea, goals and the collaborators you need..."
                rows="4"
                value={formData.description}
                onChange={handleChange}
                maxLength={1000}
              />

              <button
                type="submit"
                className="publish-project-btn"
                disabled={creating}
              >
                <FaPlus />
                {creating ? "Creating Project..." : "Publish Project"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* INVITE COLLABORATORS MODAL */}
      {selectedProject && (
        <div
          className="project-modal-overlay"
          onClick={closeInviteModal}
        >
          <div
            className="project-modal invite-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="project-modal-close"
              onClick={closeInviteModal}
              disabled={sendingInvite}
              aria-label="Close modal"
            >
              <FaTimes />
            </button>

            <div className="project-modal-icon">
              <FaUsers />
            </div>

            <span className="projects-eyebrow">BUILD YOUR TEAM</span>

            <h2>Invite Collaborators</h2>

            <p className="project-modal-subtitle">
              Invite a musician to join{" "}
              <strong>{selectedProject.title}</strong>.
            </p>

            <label htmlFor="invite-user">Select Musician</label>

            {loadingUsers ? (
              <p>Loading musicians...</p>
            ) : (
              <select
                id="invite-user"
                value={selectedUser}
                onChange={(e) => setSelectedUser(e.target.value)}
              >
                <option value="">Choose a musician</option>

                {availableUsers.map((user) => (
                  <option
                    key={getUserId(user)}
                    value={getUserId(user)}
                  >
                    {user.name || "Creator"}
                    {user.username ? ` (@${user.username})` : ""}
                    {user.role ? ` - ${user.role}` : ""}
                  </option>
                ))}
              </select>
            )}

            {!loadingUsers && availableUsers.length === 0 && (
              <p className="project-no-users">
                No available musicians to invite right now.
              </p>
            )}

            <button
              type="button"
              className="publish-project-btn"
              onClick={handleSendInvitation}
              disabled={
                sendingInvite ||
                loadingUsers ||
                !selectedUser
              }
            >
              <FaPaperPlane />

              {sendingInvite
                ? "Sending Invitation..."
                : "Send Invitation"}
            </button>
          </div>
        </div>
      )}
    </main>
  );
};

export default Projects;
