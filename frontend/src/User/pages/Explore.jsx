
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "../css/explore.css";

const API_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const Explore = () => {
  const [demos, setDemos] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getFileUrl = (file) => {
    if (!file || typeof file !== "string") return "";
    if (/^https?:\/\//i.test(file)) return file;
    return `${API_URL}/${file.replace(/^\/+/, "")}`;
  };

  const getArtistName = (demo) => {
    if (typeof demo.artist === "string") return demo.artist;

    return (
      demo.artist?.name ||
      demo.user?.name ||
      demo.uploadedBy?.name ||
      demo.artistName ||
      "Independent Artist"
    );
  };

  const getArtistUsername = (demo) => {
    if (typeof demo.artist === "object" && demo.artist) {
      return demo.artist.username || "";
    }

    return demo.user?.username || demo.uploadedBy?.username || "";
  };

  const getAudioUrl = (demo) => {
    return getFileUrl(
      demo.audio ||
      demo.audioUrl ||
      demo.audioFile ||
      demo.audioPath
    );
  };

  const getCoverUrl = (demo) => {
    return getFileUrl(
      demo.coverImage ||
      demo.cover ||
      demo.coverUrl ||
      demo.image
    );
  };

  const fetchDemos = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_URL}/api/demos`);

      const data = response.data?.demos ||
        response.data?.data?.demos ||
        response.data?.data ||
        response.data;

      setDemos(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Explore demos error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load music demos. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDemos();
  }, []);

  const genres = useMemo(() => {
    const allGenres = demos
      .map((demo) => demo.genre)
      .filter((genre) => typeof genre === "string" && genre.trim());

    return ["All", ...new Set(allGenres)];
  }, [demos]);

  const filteredDemos = useMemo(() => {
    return demos.filter((demo) => {
      const title = (demo.title || "").toLowerCase();
      const artist = getArtistName(demo).toLowerCase();
      const username = getArtistUsername(demo).toLowerCase();
      const genre = (demo.genre || "").toLowerCase();
      const query = search.trim().toLowerCase();

      const matchesSearch =
        title.includes(query) ||
        artist.includes(query) ||
        username.includes(query) ||
        genre.includes(query);

      const matchesGenre =
        selectedGenre === "All" ||
        genre === selectedGenre.toLowerCase();

      return matchesSearch && matchesGenre;
    });
  }, [demos, search, selectedGenre]);

  return (
    <main className="public-explore">

      {/* PAGE HERO */}
      <section className="explore-hero">
        <div className="container">
          <span className="explore-eyebrow">DISCOVER THE SOUND</span>

          <h1>
            Explore Music.
            <br />
            <span>Discover Creativity.</span>
          </h1>

          <p>
            Discover original demos, fresh musical ideas and talented
            independent artists from the Sound Stage community.
          </p>

          <a href="#explore-library" className="explore-hero-btn">
            Explore Music Library
          </a>
        </div>
      </section>

      {/* MUSIC LIBRARY */}
      <section className="explore-library section-padding" id="explore-library">
        <div className="container">

          <div className="explore-heading">
            <span className="explore-label">MUSIC LIBRARY</span>
            <h2>Find Your Next Favourite Sound</h2>
            <p>
              Browse demos shared by musicians and creators.
            </p>
          </div>

          {/* SEARCH */}
          <div className="explore-search-area">
            <input
              type="search"
              className="explore-search"
              placeholder="Search by song, artist or genre..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search music demos"
            />

            {search && (
              <button
                type="button"
                className="explore-clear-btn"
                onClick={() => setSearch("")}
              >
                Clear
              </button>
            )}
          </div>

          {/* GENRE FILTER */}
          <div className="explore-filter-area">
            <span className="explore-filter-title">Browse Genres</span>

            <div className="explore-genre-list">
              {genres.map((genre) => (
                <button
                  key={genre}
                  type="button"
                  className={`explore-genre-btn ${
                    selectedGenre === genre ? "active" : ""
                  }`}
                  onClick={() => setSelectedGenre(genre)}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>

          {/* RESULTS */}
          <div className="explore-results-heading">
            <h3>
              {selectedGenre === "All"
                ? "All Music Demos"
                : `${selectedGenre} Demos`}
            </h3>

            <span>
              {filteredDemos.length} {filteredDemos.length === 1 ? "demo" : "demos"}
            </span>
          </div>

          {loading ? (
            <div className="explore-state">
              <div className="explore-loader"></div>
              <p>Discovering music for you...</p>
            </div>
          ) : error ? (
            <div className="explore-state explore-error">
              <h3>Something went wrong</h3>
              <p>{error}</p>
              <button type="button" onClick={fetchDemos}>
                Try Again
              </button>
            </div>
          ) : filteredDemos.length === 0 ? (
            <div className="explore-state explore-empty">
              <h3>No Music Found</h3>
              <p>
                {demos.length === 0
                  ? "There are no demos available yet. Be the first to share your music!"
                  : "Try another search or select a different genre."}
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
              {filteredDemos.map((demo) => {
                const coverUrl = getCoverUrl(demo);
                const audioUrl = getAudioUrl(demo);

                return (
                  <div
                    className="col-sm-6 col-lg-4"
                    key={demo._id || demo.id || demo.title}
                  >
                    <article className="explore-demo-card">

                      <div className="explore-demo-cover">
                        {coverUrl ? (
                          <img
                            src={coverUrl}
                            alt={`${demo.title || "Music"} cover`}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <div className="explore-cover-placeholder">
                            <span>SOUND STAGE</span>
                          </div>
                        )}

                        <span className="explore-cover-genre">
                          {demo.genre || "Music"}
                        </span>
                      </div>

                      <div className="explore-demo-info">
                        <h3>{demo.title || "Untitled Demo"}</h3>

                        <div className="explore-artist-info">
                          <span className="explore-artist-avatar">
                            {(getArtistName(demo).charAt(0) || "A").toUpperCase()}
                          </span>

                          <div>
                            <p>{getArtistName(demo)}</p>
                            {getArtistUsername(demo) && (
                              <span>@{getArtistUsername(demo)}</span>
                            )}
                          </div>
                        </div>

                        {demo.description && (
                          <p className="explore-demo-description">
                            {demo.description}
                          </p>
                        )}

                        {audioUrl ? (
                          <div className="explore-audio-player">
                            <audio controls preload="none">
                              <source src={audioUrl} />
                              Your browser does not support audio playback.
                            </audio>
                          </div>
                        ) : (
                          <p className="explore-no-audio">
                            Audio preview unavailable
                          </p>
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

      {/* BOTTOM CTA */}
      <section className="explore-bottom-cta">
        <div className="container text-center">
          <h2>Have Music of Your Own?</h2>
          <p>
            Share your demos with the community and let your creativity
            reach new collaborators.
          </p>
          <a href="/register" className="explore-cta-btn">
            Join Sound Stage
          </a>
        </div>
      </section>

    </main>
  );
};

export default Explore;
