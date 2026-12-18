
import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "../css/projects.css";

const API_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const Projects = () => {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");

  const [loading, setLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  const [creating, setCreating] = useState(false);
  const [inviting, setInviting] = useState(false);

  const [newProject, setNewProject] = useState({
    title: "",
    genre: "",
    description: "",
  });

  const [selectedUser, setSelectedUser] = useState("");

  const token = localStorage.getItem("token");
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

  const authHeaders = {
    Authorization: `Bearer ${token}`,
  };

  const getId = (value) => {
    if (!value) return "";
    if (typeof value === "object") {
      return String(value._id || value.id || "");
    }
    return String(value);
  };

  const getImageUrl = (image) => {
    if (!image || typeof image !== "string") return "";
    if (/^https?:\/\//i.test(image)) return image;
    return `${API_URL}/${image.replace(/^\/+/, "")}`;
  };

  const getOwnerName = (owner) => {
    if (!owner) return "Sound Stage Member";
    if (typeof owner === "string") return "Sound Stage Member";

    return owner.name || owner.username || "Sound Stage Member";
  };

  const getMembers = (project) => {
    if (!Array.isArray(project.members)) return [];
    return project.members;
  };

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_URL}/api/projects`);

      const data =
        response.data?.projects ||
        response.data?.data?.projects ||
        response.data?.data ||
        response.data;

      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Projects loading error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load projects. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const genres = useMemo(() => {
    const availableGenres = projects
      .map((project) => project.genre)
      .filter((genre) => typeof genre === "string" && genre.trim());

    return ["All", ...new Set(availableGenres)];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const title = (project.title || "").toLowerCase();
      const description = (project.description || "").toLowerCase();
      const genre = (project.genre || "").toLowerCase();
      const owner = getOwnerName(project.owner).toLowerCase();
      const query = search.trim().toLowerCase();

      const matchesSearch =
        title.includes(query) ||
        description.includes(query) ||
        genre.includes(query) ||
        owner.includes(query);

      const matchesGenre =
        selectedGenre === "All" ||
        genre === selectedGenre.toLowerCase();

      return matchesSearch && matchesGenre;
    });
  }, [projects, search, selectedGenre]);

  const getProjectImage = (project) => {
    if (project.coverImage || project.image) {
      return getImageUrl(project.coverImage || project.image);
    }

    return "";
  };

  const openCreateModal = () => {
    if (!token) {
      navigate("/login");
      return;
    }

    setMessage("");
    setNewProject({ title: "", genre: "", description: "" });
    setShowCreateModal(true);
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();

    if (!token) {
      navigate("/login");
      return;
    }

    if (!newProject.title.trim() || !newProject.genre.trim()) {
      setMessage("Please enter a project title and genre.");
      return;
    }

    try {
      setCreating(true);
      setMessage("");

      await axios.post(
        `${API_URL}/api/projects`,
        {
          title: newProject.title.trim(),
          genre: newProject.genre.trim(),
          description: newProject.description.trim(),
        },
        { headers: authHeaders }
      );

      setShowCreateModal(false);
      setMessage("Your project has been created successfully.");

      await fetchProjects();
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
        "Unable to create project. Please try again."
      );
    } finally {
      setCreating(false);
    }
  };

  const openInviteModal = async (project) => {
    if (!token) {
      navigate("/login");
      return;
    }

    setSelectedProject(project);
    setSelectedUser("");
    setMessage("");
    setShowInviteModal(true);

    try {
      setUsersLoading(true);

      const response = await axios.get(`${API_URL}/api/users`, {
        headers: authHeaders,
      });

      const data =
        response.data?.users ||
        response.data?.data?.users ||
        response.data?.data ||
        response.data;

      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
        "Unable to load users for invitations."
      );
    } finally {
      setUsersLoading(false);
    }
  };

  const getAvailableUsers = () => {
    if (!selectedProject) return [];

    const ownerId = getId(selectedProject.owner);
    const memberIds = getMembers(selectedProject).map((member) =>
      getId(member.user || member)
    );

    return users.filter((user) => {
      const userId = getId(user);
      return (
        userId &&
        userId !== ownerId &&
        userId !== getId(currentUser) &&
        !memberIds.includes(userId)
      );
    });
  };

  const handleInvite = async (e) => {
    e.preventDefault();

    if (!token) {
      navigate("/login");
      return;
    }

    if (!selectedUser || !selectedProject) {
      setMessage("Please select a creator.");
      return;
    }

    try {
      setInviting(true);
      setMessage("");

      await axios.post(
        `${API_URL}/api/projects/${getId(selectedProject)}/invite`,
        { userId: selectedUser },
        { headers: authHeaders }
      );

      setMessage("Invitation sent successfully.");
      setShowInviteModal(false);
      await fetchProjects();
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
        "Unable to send invitation."
      );
    } finally {
      setInviting(false);
    }
  };

  const isOwner = (project) => {
    return getId(project.owner) === getId(currentUser);
  };

  const formatDate = (date) => {
    if (!date) return "Recently created";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Recently created";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <main className="public-projects">

      {/* HERO */}
      <section className="projects-hero">
        <div className="container">
          <span className="projects-eyebrow">
            IDEAS BECOME MUSIC
          </span>

          <h1>
            Explore Projects.
            <br />
            <span>Create Together.</span>
          </h1>

          <p>
            Discover creative collaborations, meet passionate musicians
            and become part of projects that bring new sounds to life.
          </p>

          <div className="projects-hero-actions">
            <a href="#project-directory" className="projects-hero-btn">
              Explore Projects
            </a>

            <button
              type="button"
              className="projects-hero-outline"
              onClick={openCreateModal}
            >
              Start a Project
            </button>
          </div>
        </div>
      </section>

      {/* INTRO */}
      <section className="projects-intro section-padding">
        <div className="container text-center">
          <span className="projects-label">CREATIVE COLLABORATION</span>
          <h2>Make Something Worth Listening To</h2>
          <p>
            From recording original songs to producing new sounds,
            discover projects where your musical skills can make a difference.
          </p>
        </div>
      </section>

      {/* PROJECT DIRECTORY */}
      <section
        className="projects-directory section-padding"
        id="project-directory"
      >
        <div className="container">

          <div className="projects-heading">
            <div>
              <span className="projects-label">COMMUNITY PROJECTS</span>
              <h2>Discover Projects</h2>
              <p>Explore opportunities created by the Sound Stage community.</p>
            </div>

            <button
              type="button"
              className="projects-create-btn"
              onClick={openCreateModal}
            >
              Create Project
            </button>
          </div>

          {/* SEARCH */}
          <div className="projects-search-area">
            <input
              type="search"
              placeholder="Search projects, creators or genres..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search projects"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
              >
                Clear
              </button>
            )}
          </div>

          {/* FILTERS */}
          <div className="projects-filter-area">
            <span>Filter by genre</span>

            <div className="projects-filter-list">
              {genres.map((genre) => (
                <button
                  type="button"
                  key={genre}
                  className={selectedGenre === genre ? "active" : ""}
                  onClick={() => setSelectedGenre(genre)}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>

          {/* STATUS */}
          {message && (
            <div className="projects-notice" role="status">
              {message}
              <button
                type="button"
                onClick={() => setMessage("")}
                aria-label="Dismiss message"
              >
                ×
              </button>
            </div>
          )}

          <div className="projects-results-heading">
            <h3>
              {selectedGenre === "All"
                ? "All Projects"
                : `${selectedGenre} Projects`}
            </h3>
            <span>{filteredProjects.length} projects</span>
          </div>

          {loading ? (
            <div className="projects-state">
              <div className="projects-loader"></div>
              <p>Loading creative projects...</p>
            </div>
          ) : error ? (
            <div className="projects-state">
              <h3>Unable to load projects</h3>
              <p>{error}</p>
              <button type="button" onClick={fetchProjects}>
                Try Again
              </button>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="projects-state">
              <h3>No Projects Found</h3>
              <p>
                Try a different search or create the first project.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedGenre("All");
                }}
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="row g-4">
              {filteredProjects.map((project) => {
                const image = getProjectImage(project);
                const members = getMembers(project);

                return (
                  <div
                    className="col-md-6 col-lg-4"
                    key={getId(project) || project.title}
                  >
                    <article className="public-project-card">

                      <div className="public-project-cover">
                        {image ? (
                          <img
                            src={image}
                            alt={project.title || "Project cover"}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <div className="public-project-placeholder">
                            SOUND STAGE
                          </div>
                        )}

                        <span>
                          {project.genre || "Music Project"}
                        </span>
                      </div>

                      <div className="public-project-content">
                        <div className="public-project-meta">
                          <span>
                            {project.status || "Open for collaboration"}
                          </span>
                          <span>{formatDate(project.createdAt)}</span>
                        </div>

                        <h3>{project.title || "Untitled Project"}</h3>

                        <p>
                          {project.description ||
                            "A new creative collaboration is taking shape."}
                        </p>

                        <div className="public-project-info">
                          <div>
                            <small>PROJECT OWNER</small>
                            <strong>{getOwnerName(project.owner)}</strong>
                          </div>

                          <div>
                            <small>COLLABORATORS</small>
                            <strong>{members.length}</strong>
                          </div>
                        </div>

                        {isOwner(project) && token && (
                          <button
                            type="button"
                            className="public-project-invite"
                            onClick={() => openInviteModal(project)}
                          >
                            Invite Collaborators
                          </button>
                        )}
                      </div>

                    </article>
                  </div>
                );
              })}
            </div>
          )}

        </div>
      </section>

      {/* HOW PROJECTS WORK */}
      <section className="projects-how section-padding">
        <div className="container">
          <div className="text-center projects-how-heading">
            <span className="projects-label">HOW IT WORKS</span>
            <h2>From Idea to Collaboration</h2>
          </div>

          <div className="row g-4">
            <div className="col-md-4">
              <div className="projects-step">
                <span>01</span>
                <h3>Discover</h3>
                <p>Find creative projects that match your interests and skills.</p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="projects-step">
                <span>02</span>
                <h3>Connect</h3>
                <p>Meet project owners and connect with other creators.</p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="projects-step">
                <span>03</span>
                <h3>Create</h3>
                <p>Bring your ideas together and work towards your musical goals.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="projects-cta">
        <div className="container text-center">
          <span className="projects-label">YOUR IDEA MATTERS</span>
          <h2>Have a Project in Mind?</h2>
          <p>
            Start your project, invite talented creators and make
            something amazing together.
          </p>

          <button
            type="button"
            onClick={openCreateModal}
          >
            Start Your Project
          </button>
        </div>
      </section>

      {/* CREATE PROJECT MODAL */}
      {showCreateModal && (
        <div
          className="projects-modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !creating) {
              setShowCreateModal(false);
            }
          }}
        >
          <div
            className="projects-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-project-title"
          >
            <button
              type="button"
              className="projects-modal-close"
              onClick={() => setShowCreateModal(false)}
              disabled={creating}
              aria-label="Close"
            >
              ×
            </button>

            <span className="projects-label">NEW COLLABORATION</span>
            <h2 id="create-project-title">Create a Project</h2>
            <p>Tell the community about your next musical idea.</p>

            <form onSubmit={handleCreateProject}>
              <label>Project Title *</label>
              <input
                type="text"
                required
                maxLength={100}
                placeholder="Enter project title"
                value={newProject.title}
                onChange={(e) =>
                  setNewProject({
                    ...newProject,
                    title: e.target.value,
                  })
                }
              />

              <label>Genre *</label>
              <input
                type="text"
                required
                placeholder="e.g. Indie Pop, Rock, Bollywood"
                value={newProject.genre}
                onChange={(e) =>
                  setNewProject({
                    ...newProject,
                    genre: e.target.value,
                  })
                }
              />

              <label>Description</label>
              <textarea
                rows="4"
                maxLength={1000}
                placeholder="Describe your project and the collaborators you need..."
                value={newProject.description}
                onChange={(e) =>
                  setNewProject({
                    ...newProject,
                    description: e.target.value,
                  })
                }
              />

              <button type="submit" disabled={creating}>
                {creating ? "Creating..." : "Create Project"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* INVITE MODAL */}
      {showInviteModal && selectedProject && (
        <div
          className="projects-modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !inviting) {
              setShowInviteModal(false);
            }
          }}
        >
          <div
            className="projects-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="invite-project-title"
          >
            <button
              type="button"
              className="projects-modal-close"
              onClick={() => setShowInviteModal(false)}
              disabled={inviting}
              aria-label="Close"
            >
              ×
            </button>

            <span className="projects-label">GROW YOUR TEAM</span>
            <h2 id="invite-project-title">Invite Collaborators</h2>
            <p>
              Select a creator to invite to {selectedProject.title}.
            </p>

            {usersLoading ? (
              <div className="projects-state">
                <div className="projects-loader"></div>
                <p>Loading creators...</p>
              </div>
            ) : (
              <form onSubmit={handleInvite}>
                <label>Select Creator</label>

                <select
                  value={selectedUser}
                  onChange={(e) => setSelectedUser(e.target.value)}
                  required
                >
                  <option value="">Choose a creator</option>
                  {getAvailableUsers().map((user) => (
                    <option
                      key={getId(user)}
                      value={getId(user)}
                    >
                      {user.name || user.username || "Creator"}
                    </option>
                  ))}
                </select>

                {getAvailableUsers().length === 0 && (
                  <p className="projects-form-hint">
                    No available creators to invite right now.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={inviting || !selectedUser}
                >
                  {inviting ? "Sending..." : "Send Invitation"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

    </main>
  );
};

export default Projects;
