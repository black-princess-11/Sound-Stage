
import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  FaSearch,
  FaMusic,
  FaHeadphones,
  FaTimes,
  FaRedo,
} from "react-icons/fa";
import { MdExplore } from "react-icons/md";
import CommentsSection from "../components/CommentsSection";
import "../css/explore.css";

const API_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

function Explore() {
  const [demos, setDemos] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch demos from backend
  const fetchDemos = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_URL}/api/demos`);

      // Support both array and object API responses
      const demoList = Array.isArray(response.data)
        ? response.data
        : response.data?.demos;

      setDemos(Array.isArray(demoList) ? demoList : []);
    } catch (err) {
      console.error("Explore demos error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load demos. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDemos();
  }, [fetchDemos]);

  // Get available genres
  const genres = useMemo(() => {
    const availableGenres = demos
      .map((demo) =>
        typeof demo.genre === "string" ? demo.genre.trim() : ""
      )
      .filter(Boolean);

    return ["All", ...new Set(availableGenres)];
  }, [demos]);

  // Filter demos using search and selected genre
  const filteredDemos = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return demos.filter((demo) => {
      const artistName =
        demo.artist?.name ||
        demo.artist?.username ||
        (typeof demo.artist === "string" ? demo.artist : "") ||
        "Unknown Artist";

      const title =
        typeof demo.title === "string" ? demo.title : "";

      const genre =
        typeof demo.genre === "string" ? demo.genre : "";

      const description =
        typeof demo.description === "string"
          ? demo.description
          : "";

      const matchesSearch =
        title.toLowerCase().includes(searchText) ||
        artistName.toLowerCase().includes(searchText) ||
        genre.toLowerCase().includes(searchText) ||
        description.toLowerCase().includes(searchText);

      const matchesGenre =
        selectedGenre === "All" || genre === selectedGenre;

      return matchesSearch && matchesGenre;
    });
  }, [demos, search, selectedGenre]);

  // Convert backend file paths into usable URLs
  const getFileUrl = (filePath) => {
    if (!filePath || typeof filePath !== "string") return "";

    if (/^https?:\/\//i.test(filePath)) {
      return filePath;
    }

    return `${API_URL}/${filePath.replace(/^\/+/, "")}`;
  };

  // Clear all filters
  const clearFilters = () => {
    setSearch("");
    setSelectedGenre("All");
  };

  return (
    <main className="explore-page">

      {/* HERO SECTION */}
      <section className="explore-hero">
        <div className="explore-hero-content">
          <span className="explore-label">
            <MdExplore />
            DISCOVER NEW SOUNDS
          </span>

          <h1>
            Explore <span>Music</span>
          </h1>

          <p>
            Discover independent artists, listen to fresh demos,
            and find your next musical inspiration.
          </p>

          <div className="explore-search">
            <FaSearch className="explore-search-icon" />

            <input
              type="search"
              placeholder="Search songs, artists or genres..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search demos"
            />

            {search && (
              <button
                type="button"
                className="explore-clear-search"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <FaTimes />
              </button>
            )}
          </div>

          <div className="explore-hero-note">
            <span>
              <FaMusic /> Independent music
            </span>
            <span>
              <FaHeadphones /> Fresh demos
            </span>
          </div>
        </div>
      </section>

      {/* EXPLORE CONTENT */}
      <section className="explore-content">

        <div className="explore-filter">
          <div className="explore-section-heading">
            <span className="explore-small-label">
              YOUR NEXT FAVOURITE TRACK
            </span>

            <h2>Discover Demos</h2>

            <p>Fresh music from independent creators.</p>
          </div>

          {!loading && !error && (
            <span className="explore-result-count">
              {filteredDemos.length}{" "}
              {filteredDemos.length === 1 ? "demo" : "demos"} found
            </span>
          )}
        </div>

        {/* GENRE FILTERS */}
        {!loading && !error && demos.length > 0 && (
          <div className="explore-genre-wrapper">
            <div className="genre-buttons">
              {genres.map((genre) => (
                <button
                  type="button"
                  key={genre}
                  className={
                    selectedGenre === genre ? "active" : ""
                  }
                  onClick={() => setSelectedGenre(genre)}
                  aria-pressed={selectedGenre === genre}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* LOADING */}
        {loading && (
          <div className="explore-status">
            <div className="explore-spinner"></div>
            <h3>Finding fresh sounds...</h3>
            <p>Please wait while we load the latest demos.</p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="explore-status explore-error">
            <div className="explore-status-icon">
              <FaMusic />
            </div>

            <h3>Something went wrong</h3>
            <p>{error}</p>

            <button type="button" onClick={fetchDemos}>
              <FaRedo /> Try Again
            </button>
          </div>
        )}

        {/* DEMO CARDS */}
        {!loading && !error && filteredDemos.length > 0 && (
          <div className="explore-grid">
            {filteredDemos.map((demo) => {
              const artistName =
                demo.artist?.name ||
                demo.artist?.username ||
                (typeof demo.artist === "string"
                  ? demo.artist
                  : "") ||
                "Unknown Artist";

              return (
                <article
                  className="explore-card"
                  key={demo._id || demo.id || demo.title}
                >
                  {/* COVER */}
                  <div className="explore-cover">
                    {demo.cover ? (
                      <img
                        src={getFileUrl(demo.cover)}
                        alt={`${demo.title || "Demo"} cover`}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="default-cover">
                        <FaMusic />
                        <span>Sound Stage</span>
                      </div>
                    )}

                    <div className="explore-cover-overlay"></div>

                    <span className="explore-genre">
                      {demo.genre || "Independent"}
                    </span>
                  </div>

                  {/* DEMO DETAILS */}
                  <div className="explore-card-body">
                    <div className="explore-card-heading">
                      <h3>{demo.title || "Untitled Demo"}</h3>

                      <p className="explore-artist">
                        <FaHeadphones />
                        <span>{artistName}</span>
                      </p>
                    </div>

                    {demo.description && (
                      <p className="explore-description">
                        {demo.description}
                      </p>
                    )}

                    {/* AUDIO PLAYER */}
                    {demo.audio && (
                      <div className="explore-audio-wrapper">
                        <span className="explore-audio-label">
                          <FaMusic /> Listen to demo
                        </span>

                        <audio
                          className="explore-audio"
                          controls
                          preload="none"
                        >
                          <source
                            src={getFileUrl(demo.audio)}
                            type="audio/mpeg"
                          />
                          Your browser does not support audio playback.
                        </audio>
                      </div>
                    )}
                  </div>

                  {/* COMMENTS */}
                  <div className="explore-comments">
                    <CommentsSection demoId={demo._id} />
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && filteredDemos.length === 0 && (
          <div className="explore-empty">
            <div className="explore-empty-icon">
              <FaMusic />
            </div>

            <h3>
              {demos.length === 0
                ? "No demos uploaded yet"
                : "No demos found"}
            </h3>

            <p>
              {demos.length === 0
                ? "Be the first musician to share a demo with the community!"
                : "Try another search or select a different genre."}
            </p>

            {(search || selectedGenre !== "All") && (
              <button type="button" onClick={clearFilters}>
                Clear Filters
              </button>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

export default Explore;
  