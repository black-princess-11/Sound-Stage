
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  FaSearch,
  FaMusic,
  FaHeadphones,
} from "react-icons/fa";
import { MdExplore } from "react-icons/md";
import CommentsSection from "../components/CommentsSection";
import "../css/explore.css";

const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

function Explore() {
  const [demos, setDemos] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDemos();
  }, []);

  const fetchDemos = async () => {
    try {
      setLoading(true);

      const response = await axios.get(`${API_URL}/api/demos`);

      setDemos(response.data.demos || []);
      setError("");
    } catch (err) {
      setError("Unable to load demos. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const genres = [
    "All",
    ...new Set(demos.map((demo) => demo.genre).filter(Boolean)),
  ];

  const filteredDemos = demos.filter((demo) => {
    const artistName =
      demo.artist?.name || demo.artist?.username || "Unknown Artist";

    const matchesSearch =
      demo.title?.toLowerCase().includes(search.toLowerCase()) ||
      artistName.toLowerCase().includes(search.toLowerCase()) ||
      demo.genre?.toLowerCase().includes(search.toLowerCase());

    const matchesGenre =
      selectedGenre === "All" || demo.genre === selectedGenre;

    return matchesSearch && matchesGenre;
  });

  const getFileUrl = (filePath) => {
    if (!filePath) return "";

    if (filePath.startsWith("http")) return filePath;

    return `${API_URL}${filePath.startsWith("/") ? "" : "/"}${filePath}`;
  };

  return (
    <section className="explore-page">
      {/* Hero */}
      <div className="explore-hero">
        <span className="explore-label">
          <MdExplore /> DISCOVER NEW SOUNDS
        </span>

        <h1>
          Explore <span>Music</span>
        </h1>

        <p>
          Discover independent artists, listen to fresh demos
          and find your next musical inspiration.
        </p>

        <div className="explore-search">
          <FaSearch />

          <input
            type="text"
            placeholder="Search songs, artists or genres..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Genre Filter */}
      <div className="explore-content">
        <div className="explore-filter">
          <div>
            <h2>Discover Demos</h2>
            <p>Fresh music from independent creators</p>
          </div>

          <div className="genre-buttons">
            {genres.map((genre) => (
              <button
                key={genre}
                className={
                  selectedGenre === genre ? "active" : ""
                }
                onClick={() => setSelectedGenre(genre)}
              >
                {genre}
              </button>
            ))}
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="explore-status">
            <div className="explore-spinner"></div>
            <p>Discovering amazing music...</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="explore-status">
            <p>{error}</p>
            <button onClick={fetchDemos}>Try Again</button>
          </div>
        )}

        {/* Demo Cards */}
        {!loading && !error && filteredDemos.length > 0 && (
          <div className="explore-grid">
            {filteredDemos.map((demo) => (
              <div className="explore-card" key={demo._id}>
                <div className="explore-cover">
                  {demo.cover ? (
                    <img
                      src={getFileUrl(demo.cover)}
                      alt={demo.title}
                    />
                  ) : (
                    <div className="default-cover">
                      <FaMusic />
                    </div>
                  )}

                  <span className="explore-genre">
                    {demo.genre}
                  </span>
                </div>

                <div className="explore-card-body">
                  <h3>{demo.title}</h3>

                  <p className="explore-artist">
                    <FaHeadphones />
                    {demo.artist?.name ||
                      demo.artist?.username ||
                      "Unknown Artist"}
                  </p>

                  {demo.description && (
                    <p className="explore-description">
                      {demo.description}
                    </p>
                  )}

                  {demo.audio && (
                    <audio
                      className="explore-audio"
                      controls
                      preload="none"
                    >
                      <source src={getFileUrl(demo.audio)} />
                      Your browser does not support audio playback.
                    </audio>
                  )}
                </div>

                {/* Comments */}
                <CommentsSection demoId={demo._id} />
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredDemos.length === 0 && (
          <div className="explore-empty">
            <FaMusic />
            <h3>No demos found</h3>
            <p>
              {demos.length === 0
                ? "Be the first musician to upload a demo!"
                : "Try another search or genre."}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default Explore;
