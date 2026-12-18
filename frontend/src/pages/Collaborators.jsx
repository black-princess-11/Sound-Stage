
import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  FaSearch,
  FaMusic,
  FaUser,
  FaGuitar,
  FaMicrophone,
  FaTimes,
  FaRedo,
} from "react-icons/fa";
import { MdGroups } from "react-icons/md";
import "../css/collaborators.css";

const API_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

function Collaborators() {
  const [musicians, setMusicians] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch community members
  const fetchMusicians = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_URL}/api/users`);

      const userList = Array.isArray(response.data)
        ? response.data
        : response.data?.users;

      setMusicians(Array.isArray(userList) ? userList : []);
    } catch (err) {
      console.error("Collaborators error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load musicians. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMusicians();
  }, [fetchMusicians]);

  const roles = ["All", "musician", "producer", "artist"];

  // Search and filter creators
  const filteredMusicians = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return musicians.filter((person) => {
      const name = person.name || "";
      const username = person.username || "";
      const bio = person.bio || "";
      const role = person.role || "musician";

      const genres = Array.isArray(person.genres)
        ? person.genres.join(" ")
        : "";

      const matchesSearch =
        name.toLowerCase().includes(searchText) ||
        username.toLowerCase().includes(searchText) ||
        bio.toLowerCase().includes(searchText) ||
        genres.toLowerCase().includes(searchText);

      const matchesRole =
        selectedRole === "All" ||
        role.toLowerCase() === selectedRole.toLowerCase();

      return matchesSearch && matchesRole;
    });
  }, [musicians, search, selectedRole]);

  // Convert profile image paths into URLs
  const getImageUrl = (image) => {
    if (!image || typeof image !== "string") return "";

    if (/^https?:\/\//i.test(image)) {
      return image;
    }

    return `${API_URL}/${image.replace(/^\/+/, "")}`;
  };

  // Get creator initials
  const getInitial = (name) => {
    return (
      name
        ?.trim()
        ?.charAt(0)
        ?.toUpperCase() || "M"
    );
  };

  // Clear search and role filters
  const clearFilters = () => {
    setSearch("");
    setSelectedRole("All");
  };

  return (
    <section className="collaborators-page">

      {/* HERO SECTION */}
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
            type="search"
            placeholder="Search musicians, usernames or genres..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search creators"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <FaTimes />
            </button>
          )}
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="collab-container">

        <div className="collab-heading">
          <div>
            <h2>Discover Creators</h2>
            <p>
              Meet talented people in the Sound Stage community.
            </p>
          </div>

          {!loading && !error && (
            <div className="collab-count">
              <FaUser />
              {filteredMusicians.length}{" "}
              {filteredMusicians.length === 1
                ? "Creator"
                : "Creators"}
            </div>
          )}
        </div>

        {/* ROLE FILTERS */}
        {!loading && !error && musicians.length > 0 && (
          <div className="collab-filters">
            {roles.map((role) => (
              <button
                type="button"
                key={role}
                className={
                  selectedRole === role ? "active" : ""
                }
                onClick={() => setSelectedRole(role)}
                aria-pressed={selectedRole === role}
              >
                {role === "All"
                  ? "All Creators"
                  : role.charAt(0).toUpperCase() + role.slice(1)}
              </button>
            ))}
          </div>
        )}

        {/* LOADING */}
        {loading && (
          <div className="collab-status">
            <div className="collab-spinner"></div>
            <p>Finding creative musicians...</p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="collab-status">
            <p>{error}</p>

            <button type="button" onClick={fetchMusicians}>
              <FaRedo /> Try Again
            </button>
          </div>
        )}

        {/* CREATOR CARDS */}
        {!loading && !error && filteredMusicians.length > 0 && (
          <div className="collab-grid">
            {filteredMusicians.map((person) => {
              const name = person.name || "Sound Stage Creator";
              const role = person.role || "musician";

              const genres = Array.isArray(person.genres)
                ? person.genres.filter(Boolean)
                : [];

              return (
                <article
                  className="collab-card"
                  key={person._id || person.username}
                >
                  <div className="collab-card-top">
                    <div className="collab-avatar">
                      {person.profileImage ? (
                        <img
                          src={getImageUrl(person.profileImage)}
                          alt={`${name} profile`}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <span>{getInitial(name)}</span>
                      )}
                    </div>

                    <span className="collab-role">
                      {role}
                    </span>
                  </div>

                  <div className="collab-card-info">
                    <h3>{name}</h3>

                    {person.username && (
                      <span className="collab-username">
                        @{person.username}
                      </span>
                    )}

                    <p className="collab-bio">
                      {person.bio ||
                        "Music lover and creative collaborator."}
                    </p>

                    <div className="collab-genres">
                      {genres.length > 0 ? (
                        genres.map((genre, index) => (
                          <span key={`${genre}-${index}`}>
                            {genre}
                          </span>
                        ))
                      ) : (
                        <span>Music</span>
                      )}
                    </div>
                  </div>

                  <div className="collab-card-footer">
                    <span>
                      {role.toLowerCase() === "producer" ? (
                        <FaGuitar />
                      ) : role.toLowerCase() === "artist" ? (
                        <FaMicrophone />
                      ) : (
                        <FaMusic />
                      )}
                      Sound Stage Creator
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && filteredMusicians.length === 0 && (
          <div className="collab-empty">
            <FaMusic />

            <h3>
              {musicians.length === 0
                ? "No creators available yet"
                : "No creators found"}
            </h3>

            <p>
              {musicians.length === 0
                ? "Be among the first creators to join Sound Stage."
                : "Try another name, username, genre or creator category."}
            </p>

            {(search || selectedRole !== "All") && (
              <button type="button" onClick={clearFilters}>
                Clear Filters
              </button>
            )}
          </div>
        )}

      </div>
    </section>
  );
}

export default Collaborators;
