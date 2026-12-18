
import React, { useEffect, useState } from "react";
import {
  FaPlay,
  FaHeart,
  FaHeadphones,
} from "react-icons/fa";

import "../css/demoCard.css";

const AnimatedLikes = ({ count }) => {
  const [displayCount, setDisplayCount] = useState(count);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    if (displayCount === count) return;

    setAnimating(true);

    const start = displayCount;
    const difference = count - start;
    const duration = 450;
    const steps = 12;
    const stepDuration = duration / steps;

    let currentStep = 0;

    const interval = setInterval(() => {
      currentStep++;

      const progress = currentStep / steps;
      const eased = 1 - Math.pow(1 - progress, 3);

      setDisplayCount(
        Math.round(start + difference * eased)
      );

      if (currentStep >= steps) {
        clearInterval(interval);
        setDisplayCount(count);
        setAnimating(false);
      }
    }, stepDuration);

    return () => clearInterval(interval);
  }, [count, displayCount]);

  return (
    <span className={`like-count ${animating ? "count-animating" : ""}`}>
      {displayCount}
    </span>
  );
};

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
  const [burstKey, setBurstKey] = useState(0);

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

  const handleLike = () => {
    if (!liked) {
      setBurstKey((previous) => previous + 1);
    }

    setLiked((previous) => !previous);
  };

  const totalLikes = Number(likes) + (liked ? 1 : 0);

  return (
    <article className={`demo-card ${liked ? "demo-card-liked" : ""}`}>

      {/* Cover Image */}
      <div className="demo-cover">

        <img
          src={
            cover ||
            "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=600"
          }
          alt={`${title} by ${artist}`}
          loading="lazy"
        />

        <div className="demo-cover-overlay" />

        {/* Play Button */}
        <button
          type="button"
          className="demo-play-btn"
          onClick={handlePlay}
          disabled={!audio || !onPlayTrack}
          aria-label={`Play ${title}`}
        >
          <FaPlay />
        </button>

        {/* Genre */}
        <span className="demo-genre">
          {genre}
        </span>

        {/* Like Button */}
        <button
          type="button"
          className={`demo-like-btn ${liked ? "liked" : ""}`}
          onClick={handleLike}
          aria-label={liked ? "Unlike demo" : "Like demo"}
          aria-pressed={liked}
        >
          <FaHeart className="demo-heart-icon" />

          {liked && (
            <span
              key={burstKey}
              className="heart-particles"
              aria-hidden="true"
            >
              <span>♥</span>
              <span>♥</span>
              <span>♥</span>
              <span>♥</span>
              <span>♥</span>
              <span>♥</span>
            </span>
          )}
        </button>

      </div>

      {/* Demo Information */}
      <div className="demo-info">

        <div className="demo-main-info">
          <h3 className="demo-title">
            {title}
          </h3>

          <p className="demo-artist">
            {artist}
          </p>
        </div>

        {/* Bottom Details */}
        <div className="demo-card-bottom">

          <span className="demo-duration">
            <FaHeadphones />
            {duration}
          </span>

          <span className={`demo-likes ${liked ? "liked" : ""}`}>
            <FaHeart className="demo-count-heart" />

            <AnimatedLikes count={totalLikes} />
          </span>

        </div>

      </div>

    </article>
  );
};

export default DemoCard;
