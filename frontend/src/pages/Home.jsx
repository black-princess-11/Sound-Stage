
import React, { useState } from "react";
import { Link } from "react-router-dom";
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
  {
    name: "Indie Rock",
    image: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=700",
  },
  {
    name: "Pop",
    image: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=700",
  },
  {
    name: "Hip Hop",
    image: "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?w=700",
  },
  {
    name: "Electronic",
    image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=700",
  },
  {
    name: "Jazz",
    image: "https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=700",
  },
  {
    name: "Alternative",
    image: "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=700",
  },
  {
    name: "R&B",
    image: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=700",
  },
  {
    name: "Acoustic",
    image: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=700",
  },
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

  const playTrack = (track) => {
    const index = demos.findIndex((demo) => demo.id === track.id);

    if (index === -1) return;

    setCurrentIndex(index);
    setCurrentTrack(track);
  };

  const playNext = () => {
    const nextIndex = (currentIndex + 1) % demos.length;
    setCurrentIndex(nextIndex);
    setCurrentTrack(demos[nextIndex]);
  };

  const playPrevious = () => {
    const previousIndex = (currentIndex - 1 + demos.length) % demos.length;
    setCurrentIndex(previousIndex);
    setCurrentTrack(demos[previousIndex]);
  };

  const closePlayer = () => {
    setCurrentTrack(null);
    setCurrentIndex(0);
  };

  return (
    <main className="home-page">

      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-glow hero-glow-one" />
        <div className="hero-glow hero-glow-two" />

        <div className="container">
          <div className="row align-items-center gy-5">

            <div className="col-lg-6">
              <div className="hero-content">

                <span className="hero-badge">
                  <span className="badge-dot" />
                  A CREATIVE SPACE FOR MUSIC MAKERS
                </span>

                <h1>
                  Make music.
                  <br />
                  Find your <span>people.</span>
                  <br />
                  Create something
                  <br />
                  unforgettable.
                </h1>

                <p className="hero-description">
                  A place where independent artists meet, share original
                  sounds, discover fresh talent and turn creative ideas into
                  something real.
                </p>

                <div className="hero-buttons">
                  <Link to="/explore" className="btn-primary-custom">
                    Explore Music <span className="button-arrow">→</span>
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
                    <p>Demos shared</p>
                  </div>

                  <div>
                    <h3>500+</h3>
                    <p>Collaborations</p>
                  </div>
                </div>

              </div>
            </div>

            <div className="col-lg-6">
              <div className="hero-visual">

                <div className="hero-image-card">
                  <img
                    src="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=1100"
                    alt="Musicians creating music in a recording studio"
                  />

                  <div className="image-caption">
                    <span className="caption-indicator" />
                    INSIDE THE CREATIVE SPACE
                  </div>
                </div>

                <div className="hero-floating-card">
                  <div className="floating-artwork">
                    <img
                      src="https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=200"
                      alt="Artist recording vocals"
                    />
                  </div>

                  <div>
                    <strong>Make music together</strong>
                    <p>Your next creative connection starts here.</p>
                  </div>
                </div>

                <div className="hero-side-note">
                  <span>01 / 03</span>
                  <p>Discover. Connect. Create.</p>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* INTRO STRIP */}
      <section className="home-intro-strip">
        <div className="container">
          <div className="intro-strip-content">
            <p>MADE FOR THE PEOPLE BEHIND THE MUSIC</p>
            <div className="intro-strip-line" />
            <span>Singers · Producers · Songwriters · Musicians</span>
          </div>
        </div>
      </section>

      {/* FEATURED DEMOS */}
      <section className="featured-section section-padding">
        <div className="container">

          <div className="section-heading">
            <div>
              <span className="section-label">
                FRESH FROM THE COMMUNITY
              </span>

              <h2>
                Sounds worth <span>hearing.</span>
              </h2>

              <p>
                Original ideas, unfinished gems and fresh releases from
                independent artists.
              </p>
            </div>

            <Link to="/explore" className="view-all-link">
              Explore all <span>→</span>
            </Link>
          </div>

          <div className="row g-4">
            {demos.map((demo) => (
              <div className="col-lg-4 col-md-6" key={demo.id}>
                <DemoCard {...demo} onPlayTrack={playTrack} />
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* MUSIC GENRES */}
      <section className="genres-section section-padding">
        <div className="container">

          <div className="section-heading">
            <div>
              <span className="section-label">FOLLOW YOUR SOUND</span>

              <h2>
                Find your <span>kind of music.</span>
              </h2>

              <p>
                From quiet acoustic sessions to energetic electronic sounds,
                find the music that feels like you.
              </p>
            </div>
          </div>

          <div className="genre-grid">
            {genres.map((genre, index) => (
              <Link
                to="/explore"
                className="genre-card"
                key={genre.name}
              >
                <img
                  src={genre.image}
                  alt={`${genre.name} music`}
                  className="genre-image"
                  loading="lazy"
                />

                <div className="genre-overlay" />

                <div className="genre-card-content">
                  <span className="genre-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <h3>{genre.name}</h3>

                  <span className="genre-arrow">↗</span>
                </div>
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
              <span className="section-label">PEOPLE MAKING THE SOUND</span>

              <h2>
                Meet the <span>creators.</span>
              </h2>

              <p>
                Get inspired by artists with their own stories, sounds and
                creative ideas.
              </p>
            </div>

            <Link to="/collaborators" className="view-all-link">
              Find artists <span>→</span>
            </Link>
          </div>

          <div className="row g-4">
            {artists.map((artist, index) => (
              <div className="col-lg-4 col-md-6" key={artist.name}>
                <article className="artist-card">

                  <div className="artist-image">
                    <img src={artist.image} alt={artist.name} />

                    <span className="artist-index">
                      ARTIST 0{index + 1}
                    </span>
                  </div>

                  <div className="artist-details">
                    <div>
                      <h3>{artist.name}</h3>
                      <p>{artist.role}</p>
                    </div>

                    <Link
                      to="/collaborators"
                      aria-label={`View ${artist.name}'s profile`}
                    >
                      ↗
                    </Link>
                  </div>

                </article>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* COLLABORATION SECTION */}
      <section className="collab-section section-padding">
        <div className="container">
          <div className="row align-items-center gy-5">

            <div className="col-lg-6">
              <div className="collab-image">
                <img
                  src="https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?w=1000"
                  alt="Live music performance with musicians"
                />

                <div className="collab-image-label">
                  <span>GOOD MUSIC</span>
                  <strong>Happens together.</strong>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="collab-content">

                <span className="section-label">
                  MORE THAN A MUSIC PLATFORM
                </span>

                <h2>
                  Your next great song could start with a{" "}
                  <span>connection.</span>
                </h2>

                <p>
                  Find people who understand your creative vision. Start a
                  project, exchange ideas, share your work and build something
                  that none of you could have made alone.
                </p>

                <div className="collab-points">
                  <div>
                    <span>01</span>
                    <p>Connect with musicians who share your interests.</p>
                  </div>

                  <div>
                    <span>02</span>
                    <p>Share demos and get creative feedback.</p>
                  </div>

                  <div>
                    <span>03</span>
                    <p>Turn your ideas into collaborative projects.</p>
                  </div>
                </div>

                <Link to="/collaborators" className="btn-primary-custom">
                  Find Your Collaborators
                  <span className="button-arrow">→</span>
                </Link>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how-section section-padding">
        <div className="container">

          <div className="section-heading text-center">
            <div>
              <span className="section-label">
                START YOUR CREATIVE JOURNEY
              </span>

              <h2>
                Three steps. <span>One community.</span>
              </h2>

              <p>
                Getting started is simple. Bring your ideas and let the music
                take shape.
              </p>
            </div>
          </div>

          <div className="row g-4">

            <div className="col-md-4">
              <article className="how-card">
                <div className="how-card-top">
                  <span>01</span>
                  <span className="how-line" />
                </div>

                <div className="how-photo">
                  <img
                    src="https://images.unsplash.com/photo-1598653222000-6b7b7a552625?w=700"
                    alt="Recording music in a studio"
                    loading="lazy"
                  />
                </div>

                <h3>Share Your Sound</h3>

                <p>
                  Upload your original demos, share your ideas and let people
                  hear what you are creating.
                </p>
              </article>
            </div>

            <div className="col-md-4">
              <article className="how-card">
                <div className="how-card-top">
                  <span>02</span>
                  <span className="how-line" />
                </div>

                <div className="how-photo">
                  <img
                    src="https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?w=700"
                    alt="Musicians performing together"
                    loading="lazy"
                  />
                </div>

                <h3>Find Collaborators</h3>

                <p>
                  Meet singers, producers, songwriters and musicians who can
                  bring new energy to your ideas.
                </p>
              </article>
            </div>

            <div className="col-md-4">
              <article className="how-card">
                <div className="how-card-top">
                  <span>03</span>
                  <span className="how-line" />
                </div>

                <div className="how-photo">
                  <img
                    src="https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=700"
                    alt="Artist performing on stage"
                    loading="lazy"
                  />
                </div>

                <h3>Create Together</h3>

                <p>
                  Start projects, exchange feedback and turn shared creativity
                  into music you are proud of.
                </p>
              </article>
            </div>

          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="home-cta-section">
        <div className="container">
          <div className="home-cta">

            <div className="cta-decoration cta-decoration-one" />
            <div className="cta-decoration cta-decoration-two" />

            <span className="section-label">
              YOUR NEXT CHAPTER STARTS HERE
            </span>

            <h2>
              Got a sound?
              <br />
              <span>Give it a stage.</span>
            </h2>

            <p>
              Join a creative community where your ideas can find the right
              people, the right energy and the chance to become something
              special.
            </p>

            <Link to="/register" className="btn-primary-custom">
              Join Sound Stage
              <span className="button-arrow">→</span>
            </Link>

            <div className="cta-bottom-note">
              YOUR MUSIC. YOUR PEOPLE. YOUR STAGE.
            </div>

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

    </main>
  );
};

export default Home;
