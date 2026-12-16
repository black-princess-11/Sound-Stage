
import React, { useEffect, useRef, useState } from "react";
import {
  FaPlay,
  FaPause,
  FaStepBackward,
  FaStepForward,
  FaVolumeUp,
  FaVolumeMute,
  FaTimes,
} from "react-icons/fa";
import "../css/musicPlayer.css";

const MusicPlayer = ({ track, onClose, onNext, onPrevious }) => {
  const audioRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !track?.audio) return;

    audio.src = track.audio;
    audio.load();

    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);

    audio.play()
      .then(() => setIsPlaying(true))
      .catch((error) => {
        console.error("Unable to play audio:", error);
        setIsPlaying(false);
      });
  }, [track]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = volume;
    audio.muted = isMuted;
  }, [volume, isMuted]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio || !track?.audio) return;

    if (audio.paused) {
      try {
        await audio.play();
      } catch (error) {
        console.error("Playback failed:", error);
      }
    } else {
      audio.pause();
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration || 0);
    }
  };

  const handleSeek = (event) => {
    const time = Number(event.target.value);

    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const handleVolume = (event) => {
    const value = Number(event.target.value);
    setVolume(value);
    setIsMuted(value === 0);
  };

  const formatTime = (time) => {
    if (!Number.isFinite(time)) return "0:00";

    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);

    return `${minutes}:${String(seconds).padStart(2, "0")}`;
  };

  if (!track) return null;

  return (
    <div className="music-player">
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false);
          onNext?.();
        }}
      />

      {/* Track Information */}
      <div className="player-track">
        <img
          src={track.cover}
          alt={track.title}
          className="player-cover"
        />

        <div className="player-track-info">
          <h4>{track.title}</h4>
          <p>{track.artist}</p>
        </div>
      </div>

      {/* Player Controls */}
      <div className="player-center">
        <div className="player-buttons">
          <button
            onClick={onPrevious}
            disabled={!onPrevious}
            aria-label="Previous track"
          >
            <FaStepBackward />
          </button>

          <button
            className="main-play-button"
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <FaPause /> : <FaPlay />}
          </button>

          <button
            onClick={onNext}
            disabled={!onNext}
            aria-label="Next track"
          >
            <FaStepForward />
          </button>
        </div>

        <div className="player-progress">
          <span>{formatTime(currentTime)}</span>

          <input
            type="range"
            min="0"
            max={duration || 0}
            step="0.1"
            value={Math.min(currentTime, duration || 0)}
            onChange={handleSeek}
            aria-label="Music progress"
            style={{
              "--progress": duration
                ? `${(currentTime / duration) * 100}%`
                : "0%",
            }}
          />

          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Volume and Close */}
      <div className="player-extra">
        <button
          onClick={() => setIsMuted(!isMuted)}
          aria-label={isMuted ? "Unmute" : "Mute"}
        >
          {isMuted ? <FaVolumeMute /> : <FaVolumeUp />}
        </button>

        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={isMuted ? 0 : volume}
          onChange={handleVolume}
          aria-label="Volume"
        />

        <button
          className="player-close"
          onClick={onClose}
          aria-label="Close player"
        >
          <FaTimes />
        </button>
      </div>
    </div>
  );
};

export default MusicPlayer;
