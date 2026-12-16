
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  FaSearch,
  FaMusic,
  FaUser,
  FaGuitar,
  FaMicrophone,
} from "react-icons/fa";
import { MdGroups } from "react-icons/md";
import "../css/collaborators.css";

const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

function Collaborators() {
  const [musicians, setMusicians] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMusicians();
  }, []);

  const fetchMusicians = async () => {
    try {
      setLoading(true);

      const response = await axios.get(`${API_URL}/api/users`);

      setMusicians(response.data.users || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load musicians. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    "All",
    "musician",
    "producer",
    "artist",
  ];

  const filteredMusicians = musicians.filter((person) => {
    const name = person.name || "";
    const username = person.username || "";
    const bio = person.bio || "";

    const matchesSearch =
      name.toLowerCase().includes(search.toLowerCase()) ||
      username.toLowerCase().includes(search.toLowerCase()) ||
      bio.toLowerCase().includes(search.toLowerCase());

    const matchesRole =
      selectedRole === "All" ||
      person.role === selectedRole;

    return matchesSearch && matchesRole;
  });

  const getImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("http")) return image;

    return `${API_URL}${image.startsWith("/") ? "" : "/"}${image}`;
  };

  const getInitial = (name) => {
    return name?.charAt(0)?.toUpperCase() || "M";
  };

  return (
    <section className="collaborators-page">

      {/* Hero Section */}
      <div className="collab-hero">
        <span className="collab-label">
          <MdGroups /> CREATIVE CONNECTIONS
        </span>

        <h1>
          Find Your <span>Music Tribe</span>
        </h1>

        <p>
          Great music happens when creative minds come together.
          Discover musicians, producers and artists to create
          something extraordinary.
        </p>

        <div className="collab-search">
          <FaSearch />

          <input
            type="text"
            placeholder="Search musicians, usernames..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="collab-container">

        <div className="collab-heading">
          <div>
            <h2>Discover Creators</h2>
            <p>Meet talented people in the Sound Stage community.</p>
          </div>

          <div className="collab-count">
            <FaUser />
            {filteredMusicians.length} Creators
          </div>
        </div>

        {/* Role Filters */}
        <div className="collab-filters">
          {roles.map((role) => (
            <button
              key={role}
              className={
                selectedRole === role ? "active" : ""
              }
              onClick={() => setSelectedRole(role)}
            >
              {role === "All"
                ? "All Creators"
                : role.charAt(0).toUpperCase() + role.slice(1)}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div className="collab-status">
            <div className="collab-spinner"></div>
            <p>Finding creative musicians...</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="collab-status">
            <p>{error}</p>
            <button onClick={fetchMusicians}>Try Again</button>
          </div>
        )}

        {/* Musician Cards */}
        {!loading && !error && filteredMusicians.length > 0 && (
          <div className="collab-grid">
            {filteredMusicians.map((person) => (
              <article
                className="collab-card"
                key={person._id}
              >
                <div className="collab-card-top">
                  <div className="collab-avatar">
                    {person.profileImage ? (
                      <img
                        src={getImageUrl(person.profileImage)}
                        alt={person.name}
                      />
                    ) : (
                      <span>{getInitial(person.name)}</span>
                    )}
                  </div>

                  <span className="collab-role">
                    {person.role || "musician"}
                  </span>
                </div>

                <div className="collab-card-info">
                  <h3>{person.name}</h3>
                  <span className="collab-username">
                    @{person.username}
                  </span>

                  <p className="collab-bio">
                    {person.bio || "Music lover and creative collaborator."}
                  </p>

                  <div className="collab-genres">
                    {(person.genres || []).length > 0 ? (
                      person.genres.map((genre) => (
                        <span key={genre}>{genre}</span>
                      ))
                    ) : (
                      <span>Music</span>
                    )}
                  </div>
                </div>

                <div className="collab-card-footer">
                  <span>
                    {person.role === "producer" ? (
                      <FaGuitar />
                    ) : person.role === "artist" ? (
                      <FaMicrophone />
                    ) : (
                      <FaMusic />
                    )}
                    Sound Stage Creator
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredMusicians.length === 0 && (
          <div className="collab-empty">
            <FaMusic />
            <h3>No creators found</h3>
            <p>
              Try another name, username or creator category.
            </p>
          </div>
        )}

      </div>
    </section>
  );
}

export default Collaborators;
