
import React, { useEffect, useState } from "react";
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
} from "react-icons/fa";
import "../css/projects.css";

const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [sendingInvite, setSendingInvite] = useState(false);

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

  // Safely read the logged-in user
  let currentUser = null;

  try {
    currentUser = JSON.parse(localStorage.getItem("user") || "null");
  } catch (error) {
    currentUser = null;
  }

  const currentUserId = currentUser?._id || currentUser?.id;

  // Fetch all projects
  const fetchProjects = async () => {
    try {
      setLoading(true);

      const response = await axios.get(`${API_URL}/api/projects`);

      const projectList = Array.isArray(response.data)
        ? response.data
        : response.data.projects || [];

      setProjects(projectList);
    } catch (error) {
      console.error("Fetch projects error:", error);
      showMessage("Unable to load projects.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Show notification
  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);

    window.clearTimeout(window.projectMessageTimer);

    window.projectMessageTimer = window.setTimeout(() => {
      setMessage("");
      setMessageType("");
    }, 4000);
  };

  // Handle form changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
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

      showMessage(
        response.data.message || "Project created successfully!",
        "success"
      );

      setFormData({
        title: "",
        genre: "",
        description: "",
      });

      setShowCreateModal(false);
      await fetchProjects();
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

  // Fetch musicians for invitation
  const fetchUsers = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/users`);

      const userList = Array.isArray(response.data)
        ? response.data
        : response.data.users || [];

      setUsers(userList);
    } catch (error) {
      console.error("Fetch users error:", error);
      showMessage("Unable to load musicians.", "error");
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

    await fetchUsers();
  };

  // Send invitation
  const handleSendInvitation = async () => {
    if (!selectedUser) {
      showMessage("Please select a musician.", "error");
      return;
    }

    if (!selectedProject) return;

    try {
      setSendingInvite(true);

      const response = await axios.post(
        `${API_URL}/api/projects/${selectedProject._id}/invite`,
        {
          userId: selectedUser,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      showMessage(
        response.data.message || "Invitation sent successfully!",
        "success"
      );

      setSelectedProject(null);
      setSelectedUser("");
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
  const filteredProjects = projects.filter((project) => {
    const search = searchTerm.toLowerCase();

    return (
      project.title?.toLowerCase().includes(search) ||
      project.genre?.toLowerCase().includes(search) ||
      project.description?.toLowerCase().includes(search) ||
      project.owner?.name?.toLowerCase().includes(search) ||
      project.owner?.username?.toLowerCase().includes(search)
    );
  });

  // Check project ownership
  const isProjectOwner = (project) => {
    const ownerId =
      project.owner?._id ||
      project.owner?.id ||
      project.owner;

    return (
      currentUserId &&
      ownerId &&
      String(ownerId) === String(currentUserId)
    );
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "Recently";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <main className="projects-page">
      {/* Background effects */}
      <div className="projects-bg-glow projects-glow-one"></div>
      <div className="projects-bg-glow projects-glow-two"></div>

      {/* Header */}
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
          className="create-project-btn"
          onClick={() => setShowCreateModal(true)}
        >
          <FaPlus /> Create Project
        </button>
      </section>

      {/* Notification */}
      {message && (
        <div className={`projects-alert ${messageType}`}>
          {messageType === "success" ? (
            <FaCheckCircle />
          ) : (
            <FaExclamationCircle />
          )}
          <span>{message}</span>

          <button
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

      {/* Statistics */}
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
            <h3>
              {projects.reduce(
                (total, project) =>
                  total + (project.members?.length || 0),
                0
              )}
            </h3>
            <p>Collaborators</p>
          </div>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon">
            <FaMusic />
          </div>
          <div>
            <h3>
              {
                projects.filter(
                  (project) => project.status === "open"
                ).length
              }
            </h3>
            <p>Open Projects</p>
          </div>
        </div>
      </section>

      {/* Search */}
      <section className="projects-toolbar">
        <div className="projects-search">
          <FaSearch />
          <input
            type="text"
            placeholder="Search projects, genres or creators..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm("")}>
              <FaTimes />
            </button>
          )}
        </div>

        <span className="projects-result-count">
          {filteredProjects.length} Projects Found
        </span>
      </section>

      {/* Project list */}
      <section className="projects-content">
        <div className="projects-section-title">
          <div>
            <span className="projects-eyebrow">EXPLORE THE COMMUNITY</span>
            <h2>Discover Projects</h2>
          </div>
        </div>

        {loading ? (
          <div className="projects-loading">
            <div className="projects-spinner"></div>
            <p>Loading amazing projects...</p>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="projects-empty">
            <div className="projects-empty-icon">
              <FaMusic />
            </div>

            <h3>No projects found</h3>

            <p>
              {searchTerm
                ? "Try searching with another keyword."
                : "Be the first to create a music collaboration project!"}
            </p>

            {!searchTerm && (
              <button
                className="create-project-btn"
                onClick={() => setShowCreateModal(true)}
              >
                <FaPlus /> Create First Project
              </button>
            )}
          </div>
        ) : (
          <div className="projects-grid">
            {filteredProjects.map((project, index) => (
              <article
                className="project-card"
                key={project._id}
                style={{ animationDelay: `${index * 0.08}s` }}
              >
                <div className="project-card-top">
                  <div className="project-card-icon">
                    <FaMusic />
                  </div>

                  <span
                    className={`project-status ${project.status || "open"}`}
                  >
                    {project.status || "open"}
                  </span>
                </div>

                <span className="project-genre">
                  {project.genre}
                </span>

                <h3>{project.title}</h3>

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
                      {project.members?.length || 0} Members
                    </span>
                  </div>

                  <div>
                    <FaCalendarAlt />
                    <span>{formatDate(project.createdAt)}</span>
                  </div>
                </div>

                {isProjectOwner(project) && (
                  <button
                    className="invite-collaborators-btn"
                    onClick={() => openInviteModal(project)}
                  >
                    <FaUsers /> Invite Collaborators
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Create Project Modal */}
      {showCreateModal && (
        <div
          className="project-modal-overlay"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="project-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="project-modal-close"
              onClick={() => setShowCreateModal(false)}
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
              <label>Project Title *</label>
              <input
                type="text"
                name="title"
                placeholder="e.g. Dreamy Indie Album"
                value={formData.title}
                onChange={handleChange}
                required
              />

              <label>Music Genre *</label>
              <select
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

              <label>Project Description</label>
              <textarea
                name="description"
                placeholder="Tell musicians about your idea, goals and the collaborators you need..."
                rows="4"
                value={formData.description}
                onChange={handleChange}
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

      {/* Invite Collaborators Modal */}
      {selectedProject && (
        <div
          className="project-modal-overlay"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="project-modal invite-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="project-modal-close"
              onClick={() => setSelectedProject(null)}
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

            <label>Select Musician</label>

            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
            >
              <option value="">Choose a musician</option>

              {users
                .filter((user) => {
                  const userId = String(user._id || user.id);
                  const ownerId = String(
                    selectedProject.owner?._id ||
                      selectedProject.owner?.id ||
                      selectedProject.owner
                  );

                  const alreadyMember = selectedProject.members?.some(
                    (member) =>
                      String(member.user?._id || member.user) === userId
                  );

                  return userId !== ownerId && !alreadyMember;
                })
                .map((user) => (
                  <option key={user._id || user.id} value={user._id || user.id}>
                    {user.name} (@{user.username}) - {user.role}
                  </option>
                ))}
            </select>

            <button
              className="publish-project-btn"
              onClick={handleSendInvitation}
              disabled={sendingInvite || !selectedUser}
            >
              <FaPaperPlane />
              {sendingInvite ? "Sending Invitation..." : "Send Invitation"}
            </button>
          </div>
        </div>
      )}
    </main>
  );
};

export default Projects;
