import React,{useState} from "react";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaMusic,
  FaMicrophone,
  FaUsers,
  FaHeadphones,
  FaPlay,
  FaWaveSquare,
} from "react-icons/fa";
import MusicPlayer from "../components/MusicPlayer";
import DemoCard from "../components/DemoCard";
import "../css/home.css";

const demos = [
  {
    id: 1,
    title: "Midnight Dreams",
    artist: "Alex Morgan",
    genre: "Indie Pop",
    duration: "2:45",
    likes: 120,
    cover: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=600",
    audio: "/audio/demo1.mp3",
  },
  {
    id: 2,
    title: "Lost in Echoes",
    artist: "Sarah Wilson",
    genre: "Alternative",
    duration: "3:12",
    likes: 85,
    cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600",
    audio: "/audio/demo2.mp3",
  },
  {
    id: 3,
    title: "Electric Soul",
    artist: "Ryan Lee",
    genre: "Electronic",
    duration: "2:58",
    likes: 96,
    cover: "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=600",
    audio: "/audio/demo3.mp3",
  },
];

const genres = [
  "Indie Rock",
  "Pop",
  "Hip Hop",
  "Electronic",
  "Jazz",
  "Alternative",
  "R&B",
  "Acoustic",
];

const artists = [
  {
    name: "Alex Morgan",
    role: "Singer / Songwriter",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400",
  },
  {
    name: "Sarah Wilson",
    role: "Vocalist",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400",
  },
  {
    name: "Ryan Lee",
    role: "Music Producer",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400",
  },
];

const Home = () => {
  const [currentTrack, setCurrentTrack] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Play selected demo
  const playTrack = (track) => {
    const index = demos.findIndex((demo) => demo.id === track.id);

    setCurrentIndex(index);
    setCurrentTrack(track);
  };

  // Next song
  const playNext = () => {
    const nextIndex = (currentIndex + 1) % demos.length;

    setCurrentIndex(nextIndex);
    setCurrentTrack(demos[nextIndex]);
  };

  // Previous song
  const playPrevious = () => {
    const previousIndex = (currentIndex - 1 + demos.length) % demos.length;

    setCurrentIndex(previousIndex);
    setCurrentTrack(demos[previousIndex]);
  };

  // Close player
  const closePlayer = () => {
    setCurrentTrack(null);
    setCurrentIndex(0);
  };
  return (
    <div className="home-page">
      {/* HERO */}
      <section className="hero-section">
        <div className="hero-glow hero-glow-one"></div>
        <div className="hero-glow hero-glow-two"></div>

        <div className="container">
          <div className="row align-items-center gy-5">
            <div className="col-lg-7">
              <span className="hero-badge">
                <FaWaveSquare /> THE CREATIVE MUSIC COMMUNITY
              </span>

              <h1>
                Your Sound.
                <br />
                Your <span>Stage.</span>
                <br />
                Your Community.
              </h1>

              <p className="hero-description">
                Discover independent artists, share your demos and find the
                perfect collaborators to bring your musical vision to life.
              </p>

              <div className="hero-buttons">
                <Link to="/explore" className="btn-primary-custom">
                  Explore Music <FaArrowRight />
                </Link>

                <Link to="/register" className="btn-outline-custom">
                  Join the Community
                </Link>
              </div>

              <div className="hero-stats">
                <div>
                  <h3>1K+</h3>
                  <p>Artists</p>
                </div>
                <div>
                  <h3>5K+</h3>
                  <p>Demos Shared</p>
                </div>
                <div>
                  <h3>500+</h3>
                  <p>Collaborations</p>
                </div>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="hero-image-card">
                <img
                  src="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=900"
                  alt="Music recording studio"
                />

                <div className="hero-floating-card">
                  <span className="floating-icon">
                    <FaMusic />
                  </span>
                  <div>
                    <strong>Make Music Together</strong>
                    <p>Find your creative people</p>
                  </div>
                </div>

                <div className="hero-music-icon">
                  <FaPlay />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED DEMOS */}
      <section className="featured-section section-padding">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-label">DISCOVER NEW SOUNDS</span>
              <h2>
                Featured <span>Demos</span>
              </h2>
              <p>Fresh ideas and original sounds from independent artists.</p>
            </div>

            <Link to="/explore" className="view-all-link">
              Explore all <FaArrowRight />
            </Link>
          </div>

          <div className="row g-4">
            {demos.map((demo) => (
              <div className="col-lg-4 col-md-6" key={demo.id}>
                <DemoCard {...demo} 
                onPlayTrack={playTrack} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GENRES */}
      <section className="genres-section section-padding">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-label">FIND YOUR VIBE</span>
              <h2>
                Explore by <span>Genre</span>
              </h2>
              <p>Discover music that matches your creative energy.</p>
            </div>
          </div>

          <div className="genre-grid">
            {genres.map((genre, index) => (
              <Link
                to="/explore"
                className={`genre-card genre-card-${(index % 4) + 1}`}
                key={genre}
              >
                <FaMusic />
                <span>{genre}</span>
                <FaArrowRight className="genre-arrow" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ARTISTS */}
      <section className="artists-section section-padding">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-label">MEET THE CREATORS</span>
              <h2>
                Discover <span>Artists</span>
              </h2>
              <p>Meet independent musicians and creative minds.</p>
            </div>

            <Link to="/collaborators" className="view-all-link">
              Find artists <FaArrowRight />
            </Link>
          </div>

          <div className="row g-4">
            {artists.map((artist) => (
              <div className="col-lg-4 col-md-6" key={artist.name}>
                <div className="artist-card">
                  <div className="artist-image">
                    <img src={artist.image} alt={artist.name} />
                  </div>

                  <h3>{artist.name}</h3>
                  <p>{artist.role}</p>

                  <Link to="/collaborators">
                    View Profile <FaArrowRight />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how-section section-padding">
        <div className="container">
          <div className="section-heading text-center">
            <div>
              <span className="section-label">YOUR CREATIVE JOURNEY</span>
              <h2>
                How Sound <span>Stage Works</span>
              </h2>
              <p>Three simple steps to start creating together.</p>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-md-4">
              <div className="how-card">
                <div className="how-icon">
                  <FaMicrophone />
                </div>
                <span>01</span>
                <h3>Share Your Sound</h3>
                <p>Upload your original demos and showcase your talent.</p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="how-card">
                <div className="how-icon">
                  <FaUsers />
                </div>
                <span>02</span>
                <h3>Find Collaborators</h3>
                <p>
                  Connect with singers, producers, songwriters and musicians.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="how-card">
                <div className="how-icon">
                  <FaHeadphones />
                </div>
                <span>03</span>
                <h3>Create Together</h3>
                <p>Start projects, exchange ideas and make music together.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="home-cta-section">
        <div className="container">
          <div className="home-cta">
            <div className="cta-icon">
              <FaMusic />
            </div>
            <span>YOUR NEXT COLLABORATION STARTS HERE</span>
            <h2>
              Ready to Make Some <span>Noise?</span>
            </h2>
            <p>
              Your next great song could start with one connection. Join the
              Sound Stage community today.
            </p>
            <Link to="/register" className="btn-primary-custom">
              Get Started <FaArrowRight />
            </Link>
          </div>
        </div>
        
      </section>
      {/* MUSIC PLAYER */}
      <MusicPlayer
        track={currentTrack}
        onClose={closePlayer}
        onNext={playNext}
        onPrevious={playPrevious}
      />

    </div>
  );
};

export default Home;
