
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "../css/collaborators.css";

const API_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const Collaborators = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_URL}/api/users`);

      const data =
        response.data?.users ||
        response.data?.data?.users ||
        response.data?.data ||
        response.data;

      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Collaborators loading error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load creators. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const roles = ["All", "Musician", "Producer", "Artist"];

  const getName = (user) =>
    user.name || user.username || "Sound Stage Creator";

  const getRole = (user) =>
    (user.role || "Musician").toLowerCase();

  const getImageUrl = (image) => {
    if (!image || typeof image !== "string") return "";
    if (/^https?:\/\//i.test(image)) return image;
    return `${API_URL}/${image.replace(/^\/+/, "")}`;
  };

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const name = getName(user).toLowerCase();
      const username = (user.username || "").toLowerCase();
      const bio = (user.bio || "").toLowerCase();
      const role = getRole(user);
      const genres = Array.isArray(user.genres)
        ? user.genres.join(" ").toLowerCase()
        : "";

      const query = search.trim().toLowerCase();

      const matchesSearch =
        name.includes(query) ||
        username.includes(query) ||
        bio.includes(query) ||
        genres.includes(query);

      const matchesRole =
        selectedRole === "All" ||
        role === selectedRole.toLowerCase();

      return matchesSearch && matchesRole;
    });
  }, [users, search, selectedRole]);

  const formatRole = (role) =>
    role.charAt(0).toUpperCase() + role.slice(1);

  return (
    <main className="public-collaborators">

      {/* HERO */}
      <section className="collaborators-hero">
        <div className="container">
          <span className="collaborators-eyebrow">
            MEET THE CREATIVE COMMUNITY
          </span>

          <h1>
            Find Your People.
            <br />
            <span>Create Something Great.</span>
          </h1>

          <p>
            Discover talented musicians, producers and artists.
            Connect with creative people who can help bring your
            next musical idea to life.
          </p>

          <a href="#creator-directory" className="collaborators-hero-btn">
            Discover Creators
          </a>
        </div>
      </section>

      {/* INTRO */}
      <section className="collaborators-intro section-padding">
        <div className="container text-center">
          <span className="collaborators-label">CREATIVE CONNECTIONS</span>
          <h2>Talent Comes Together Here</h2>
          <p>
            Every creator brings a different sound, skill and perspective.
            Find people who complement your creativity and start building
            something together.
          </p>
        </div>
      </section>

      {/* DIRECTORY */}
      <section
        className="collaborators-directory section-padding"
        id="creator-directory"
      >
        <div className="container">

          <div className="collaborators-heading">
            <div>
              <span className="collaborators-label">CREATOR DIRECTORY</span>
              <h2>Discover Our Creators</h2>
              <p>Find the right creative partner for your next project.</p>
            </div>

            <div className="collaborators-total">
              <strong>{users.length}</strong>
              <span>Creators</span>
            </div>
          </div>

          {/* SEARCH */}
          <div className="collaborators-search-area">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, username, bio or genre..."
              aria-label="Search creators"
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

          {/* ROLE FILTER */}
          <div className="collaborators-filters">
            <span>Filter by role</span>

            <div className="collaborators-filter-list">
              {roles.map((role) => (
                <button
                  key={role}
                  type="button"
                  className={
                    selectedRole === role ? "active" : ""
                  }
                  onClick={() => setSelectedRole(role)}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* CREATOR RESULTS */}
          <div className="collaborators-results-heading">
            <h3>
              {selectedRole === "All"
                ? "All Creators"
                : `${selectedRole}s`}
            </h3>
            <span>
              {filteredUsers.length} found
            </span>
          </div>

          {loading ? (
            <div className="collaborators-state">
              <div className="collaborators-loader"></div>
              <p>Finding creative people...</p>
            </div>
          ) : error ? (
            <div className="collaborators-state">
              <h3>Unable to load creators</h3>
              <p>{error}</p>
              <button type="button" onClick={fetchUsers}>
                Try Again
              </button>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="collaborators-state">
              <h3>No Creators Found</h3>
              <p>
                Try another search or select a different role.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedRole("All");
                }}
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="row g-4">
              {filteredUsers.map((user) => {
                const imageUrl = getImageUrl(
                  user.profileImage || user.avatar || user.image
                );

                const name = getName(user);
                const role = getRole(user);
                const genres = Array.isArray(user.genres)
                  ? user.genres
                  : [];

                return (
                  <div
                    className="col-sm-6 col-lg-4"
                    key={user._id || user.id || user.username}
                  >
                    <article className="collaborator-card">

                      <div className="collaborator-card-top">
                        <div className="collaborator-avatar">
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={name}
                              loading="lazy"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <span>
                              {(name.charAt(0) || "C").toUpperCase()}
                            </span>
                          )}
                        </div>

                        <span className="collaborator-role">
                          {formatRole(role)}
                        </span>
                      </div>

                      <div className="collaborator-details">
                        <h3>{name}</h3>

                        {user.username && (
                          <span className="collaborator-username">
                            @{user.username}
                          </span>
                        )}

                        <p className="collaborator-bio">
                          {user.bio ||
                            "A creative member of the Sound Stage community."}
                        </p>

                        {genres.length > 0 && (
                          <div className="collaborator-genres">
                            {genres.slice(0, 4).map((genre, index) => (
                              <span key={`${genre}-${index}`}>
                                {genre}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="collaborator-card-footer">
                        <span>Ready to create</span>
                        <a href="/register">Join to connect</a>
                      </div>

                    </article>
                  </div>
                );
              })}
            </div>
          )}

        </div>
      </section>

      {/* CTA */}
      <section className="collaborators-cta">
        <div className="container text-center">
          <span className="collaborators-label">
            YOUR CREATIVE JOURNEY
          </span>
          <h2>Your Next Collaborator Could Be Here.</h2>
          <p>
            Join Sound Stage, showcase your talent and connect
            with creators who share your passion for music.
          </p>
          <a href="/register" className="collaborators-cta-btn">
            Become a Member
          </a>
        </div>
      </section>

    </main>
  );
};

export default Collaborators;
