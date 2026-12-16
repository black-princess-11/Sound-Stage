
import React, { useState } from "react";
import {
  FaPlay,
  FaHeart,
  FaHeadphones,
} from "react-icons/fa";
import "../css/demoCard.css";

const DemoCard = ({
  title = "Untitled Demo",
  artist = "Unknown Artist",
  cover,
  audio,
  genre = "Indie",
  duration = "Demo",
  likes = 0,
  onPlayTrack,
}) => {
  const [liked, setLiked] = useState(false);

  const handlePlay = () => {
    if (!audio || !onPlayTrack) return;

    onPlayTrack({
      title,
      artist,
      cover,
      audio,
      genre,
    });
  };

  return (
    <div className="demo-card">
      <div className="demo-cover">
        <img
          src={
            cover ||
            "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=600"
          }
          alt={title}
        />

        <div className="demo-cover-overlay"></div>

        <button
          className="demo-play-btn"
          onClick={handlePlay}
          disabled={!audio}
          aria-label={`Play ${title}`}
        >
          <FaPlay />
        </button>

        <span className="demo-genre">{genre}</span>

        <button
          className={`demo-like-btn ${liked ? "liked" : ""}`}
          onClick={() => setLiked(!liked)}
          aria-label={liked ? "Unlike demo" : "Like demo"}
        >
          <FaHeart />
        </button>
      </div>

      <div className="demo-info">
        <h3>{title}</h3>
        <p className="demo-artist">{artist}</p>

        <div className="demo-card-bottom">
          <span className="demo-duration">
            <FaHeadphones /> {duration}
          </span>

          <span className="demo-likes">
            <FaHeart /> {Number(likes) + (liked ? 1 : 0)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default DemoCard;
