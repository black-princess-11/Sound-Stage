
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import MusicPlayer from "../../components/MusicPlayer";
import DemoCard from "../../components/DemoCard";

import "../css/publicHome.css";

// =====================================
// INDIAN ARTIST IMAGES
// Folder: src/assets/images/artist/
// =====================================

import arijitImage from "../../assets/images/artist/Arijit.jpg";
import shreyaImage from "../../assets/images/artist/ShreyaGhoshle.jpg";
import diljitImage from "../../assets/images/artist/Diljit.jpg";
import sunidhiImage from "../../assets/images/artist/Sunidhi.jpg";
import kailashImage from "../../assets/images/artist/KailashKher.jpg";
import lataImage from "../../assets/images/artist/lataji.jpg";
import nehaImage from "../../assets/images/artist/nehakakker.jpg";
import sonuImage from "../../assets/images/artist/SonuNigam.jpg";
import shankarImage from "../../assets/images/artist/ShankarMahadevan.jpg";
import connectionImage from "../../assets/images/artist/connection.jpg";

// =====================================
// FEATURED INDIAN MUSIC DEMOS
// =====================================

const demos = [
  {
    id: 1,
    title: "Soulful Melodies",
    artist: "Arijit Singh",
    genre: "Bollywood",
    duration: "2:45",
    likes: 120,
    cover: arijitImage,
    audio: "/audio/demo1.mp3",
  },
  {
    id: 2,
    title: "Golden Voice",
    artist: "Shreya Ghoshal",
    genre: "Indian Melody",
    duration: "3:12",
    likes: 185,
    cover: shreyaImage,
    audio: "/audio/demo2.mp3",
  },
  {
    id: 3,
    title: "Punjabi Vibes",
    artist: "Diljit Dosanjh",
    genre: "Punjabi",
    duration: "2:58",
    likes: 196,
    cover: diljitImage,
    audio: "/audio/demo3.mp3",
  },
];

// =====================================
// INDIAN MUSIC GENRES
// =====================================

const genres = [
  {
    name: "Bollywood",
    subtitle: "The sound of Indian cinema",
    image: lataImage,
  },
  {
    name: "Punjabi",
    subtitle: "Beats full of energy",
    image: diljitImage,
  },
  {
    name: "Indian Classical",
    subtitle: "Tradition and melody",
    image: shankarImage,
  },
  {
    name: "Sufi",
    subtitle: "Music from the soul",
    image: kailashImage,
  },
  {
    name: "Ghazal",
    subtitle: "Poetry in music",
    image: sonuImage,
  },
  {
    name: "Hindi Indie",
    subtitle: "New independent sounds",
    image: arijitImage,
  },
  {
    name: "Indian Folk",
    subtitle: "Roots of Indian music",
    image: sunidhiImage,
  },
  {
    name: "Romantic",
    subtitle: "Melodies of love",
    image: shreyaImage,
  },
];

// =====================================
// INDIAN SINGERS
// =====================================

const artists = [
  {
    name: "Arijit Singh",
    role: "Playback Singer",
    image: arijitImage,
    label: "INDIAN PLAYBACK SINGER",
  },
  {
    name: "Shreya Ghoshal",
    role: "Playback Singer",
    image: shreyaImage,
    label: "INDIAN PLAYBACK SINGER",
  },
  {
    name: "Diljit Dosanjh",
    role: "Singer / Performer",
    image: diljitImage,
    label: "PUNJABI SINGER",
  },
  {
    name: "Sunidhi Chauhan",
    role: "Playback Singer",
    image: sunidhiImage,
    label: "INDIAN PLAYBACK SINGER",
  },
  {
    name: "Kailash Kher",
    role: "Singer / Composer",
    image: kailashImage,
    label: "SUFI SINGER",
  },
  {
    name: "Lata Mangeshkar",
    role: "Legendary Playback Singer",
    image: lataImage,
    label: "INDIAN MUSIC LEGEND",
  },
  {
    name: "Neha Kakkar",
    role: "Playback Singer",
    image: nehaImage,
    label: "INDIAN PLAYBACK SINGER",
  },
  {
    name: "Sonu Nigam",
    role: "Playback Singer",
    image: sonuImage,
    label: "INDIAN PLAYBACK SINGER",
  },
  {
    name: "Shankar Mahadevan",
    role: "Singer / Composer",
    image: shankarImage,
    label: "SINGER & COMPOSER",
  },
];

// =====================================
// PUBLIC HOME COMPONENT
// =====================================

const PublicHome = () => {
  const [currentTrack, setCurrentTrack] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isArtistPaused, setIsArtistPaused] = useState(false);

  const artistTrackRef = useRef(null);

  // Play selected demo
  const playTrack = (track) => {
    const index = demos.findIndex((demo) => demo.id === track.id);

    if (index === -1) return;

    setCurrentIndex(index);
    setCurrentTrack(track);
  };

  // Play next demo
  const playNext = () => {
    const nextIndex = (currentIndex + 1) % demos.length;

    setCurrentIndex(nextIndex);
    setCurrentTrack(demos[nextIndex]);
  };

  // Play previous demo
  const playPrevious = () => {
    const previousIndex =
      (currentIndex - 1 + demos.length) % demos.length;

    setCurrentIndex(previousIndex);
    setCurrentTrack(demos[previousIndex]);
  };

  // Close music player
  const closePlayer = () => {
    setCurrentTrack(null);
    setCurrentIndex(0);
  };

  // Manually scroll artist carousel
  const scrollArtists = (direction) => {
    const track = artistTrackRef.current;

    if (!track) return;

    const firstCard = track.querySelector(".artist-card");

    if (!firstCard) return;

    const cardWidth = firstCard.getBoundingClientRect().width;
    const gap = 22;

    track.scrollBy({
      left: direction * (cardWidth + gap) * 2,
      behavior: "smooth",
    });
  };

  // Automatically scroll artist carousel
  useEffect(() => {
    if (isArtistPaused) return undefined;

    const interval = setInterval(() => {
      const track = artistTrackRef.current;

      if (!track) return;

      const firstCard = track.querySelector(".artist-card");

      if (!firstCard) return;

      const cardWidth = firstCard.getBoundingClientRect().width;
      const gap = 22;
      const amount = (cardWidth + gap) * 2;

      const isAtEnd =
        track.scrollLeft + track.clientWidth >=
        track.scrollWidth - 10;

      if (isAtEnd) {
        track.scrollTo({
          left: 0,
          behavior: "smooth",
        });
      } else {
        track.scrollBy({
          left: amount,
          behavior: "smooth",
        });
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [isArtistPaused]);

  return (
    <main className="home-page">

      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-glow hero-glow-one"></div>
        <div className="hero-glow hero-glow-two"></div>

        <div className="container">
          <div className="row align-items-center gy-5">

            <div className="col-lg-6">
              <div className="hero-content">

                <span className="hero-badge">
                  <span className="badge-dot"></span>
                  CELEBRATING THE SOUND OF INDIA
                </span>

                <h1>
                  Feel the music.
                  <br />
                  Celebrate your <span>roots.</span>
                  <br />
                  Create something
                  <br />
                  unforgettable.
                </h1>

                <p className="hero-description">
                  Discover Indian musicians, share your original sounds,
                  connect with singers and producers, and bring your musical
                  ideas to life with Sound Stage.
                </p>

                <div className="hero-buttons">
                  <Link to="/explore" className="btn-primary-custom">
                    Explore Indian Music
                    <span className="button-arrow">→</span>
                  </Link>

                  <Link to="/register" className="btn-outline-custom">
                    Join the Community
                  </Link>
                </div>

                <div className="hero-stats">
                  <div>
                    <h3>1K+</h3>
                    <p>Indian Artists</p>
                  </div>

                  <div>
                    <h3>5K+</h3>
                    <p>Music Demos</p>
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
                    src={arijitImage}
                    alt="Indian singer Arijit Singh"
                  />

                  <div className="image-caption">
                    <span className="caption-indicator"></span>
                    CELEBRATING INDIAN MUSIC
                  </div>
                </div>

                <div className="hero-floating-card">
                  <div className="floating-artwork">
                    <img
                      src={shreyaImage}
                      alt="Indian singer Shreya Ghoshal"
                    />
                  </div>

                  <div>
                    <strong>Made for Indian music</strong>
                    <p>Discover your next musical connection.</p>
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
            <p>THE HOME OF INDIAN MUSIC CREATORS</p>
            <div className="intro-strip-line"></div>
            <span>
              Singers · Producers · Songwriters · Musicians
            </span>
          </div>
        </div>
      </section>

      {/* FEATURED DEMOS */}
      <section className="featured-section section-padding">
        <div className="container">

          <div className="section-heading">
            <div>
              <span className="section-label">
                FRESH INDIAN SOUNDS
              </span>

              <h2>
                Sounds worth <span>hearing.</span>
              </h2>

              <p>
                Explore Indian melodies, independent creations and fresh
                sounds from the music community.
              </p>
            </div>

            <Link to="/explore" className="view-all-link">
              Explore all <span>→</span>
            </Link>
          </div>

          <div className="row g-4">
            {demos.map((demo) => (
              <div className="col-lg-4 col-md-6" key={demo.id}>
                <DemoCard
                  {...demo}
                  onPlayTrack={playTrack}
                />
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* INDIAN MUSIC GENRES */}
      <section className="genres-section section-padding">
        <div className="container">

          <div className="section-heading">
            <div>
              <span className="section-label">
                EXPLORE INDIAN MUSIC
              </span>

              <h2>
                Find your <span>kind of music.</span>
              </h2>

              <p>
                From Bollywood melodies and Punjabi beats to classical
                ragas and soulful Sufi music, discover the sounds of India.
              </p>
            </div>
          </div>

          <div className="genre-grid">
            {genres.map((genre) => (
              <Link
                to="/explore"
                className="genre-card"
                key={genre.name}
              >
                <img
                  src={genre.image}
                  alt={`${genre.name} Indian music`}
                  className="genre-image"
                  loading="lazy"
                />

                <div className="genre-overlay"></div>

                <div className="genre-card-content">
                  <h3>{genre.name}</h3>
                  <p>{genre.subtitle}</p>
                  <span className="genre-arrow">↗</span>
                </div>
              </Link>
            ))}
          </div>

        </div>
      </section>

      {/* INDIAN ARTISTS CAROUSEL */}
      <section className="artists-section section-padding">
        <div className="container">

          <div className="section-heading artists-heading">
            <div>
              <span className="section-label">
                PEOPLE MAKING INDIAN MUSIC
              </span>

              <h2>
                Meet the <span>creators.</span>
              </h2>

              <p>
                Discover celebrated Indian singers, legendary voices
                and talented musicians.
              </p>
            </div>

            <Link to="/collaborators" className="view-all-link">
              Find artists <span>→</span>
            </Link>
          </div>

          <div
            className="artist-carousel"
            onMouseEnter={() => setIsArtistPaused(true)}
            onMouseLeave={() => setIsArtistPaused(false)}
            onTouchStart={() => setIsArtistPaused(true)}
            onTouchEnd={() => setIsArtistPaused(false)}
          >
            <button
              type="button"
              className="artist-scroll-btn artist-scroll-prev"
              onClick={() => scrollArtists(-1)}
              aria-label="Previous Indian artists"
            >
              ←
            </button>

            <div
              className="artist-carousel-track"
              ref={artistTrackRef}
            >
              {artists.map((artist, index) => (
                <article
                  className="artist-card"
                  key={artist.name}
                  style={{ "--artist-index": index }}
                >
                  <div className="artist-image">
                    <img
                      src={artist.image}
                      alt={artist.name}
                      loading="lazy"
                    />

                    <div className="artist-image-shade"></div>

                    <span className="artist-category">
                      {artist.label}
                    </span>
                  </div>

                  <div className="artist-details">
                    <div>
                      <h3>{artist.name}</h3>
                      <p>{artist.role}</p>
                    </div>

                    <Link
                      to="/collaborators"
                      className="artist-profile-link"
                      aria-label={`View ${artist.name}'s profile`}
                    >
                      ↗
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            <button
              type="button"
              className="artist-scroll-btn artist-scroll-next"
              onClick={() => scrollArtists(1)}
              aria-label="Next Indian artists"
            >
              →
            </button>
          </div>

          <div className="artist-scroll-hint">
            <span className="scroll-hint-line"></span>
            <p>AUTO SCROLL · DISCOVER INDIAN ARTISTS</p>
            <span className="scroll-hint-line"></span>
          </div>

        </div>
      </section>

      {/* INDIAN MUSIC COLLABORATION */}
      <section className="collab-section section-padding">
        <div className="container">
          <div className="row align-items-center gy-5">

            <div className="col-lg-6">
              <div className="collab-image">
                <img
                  src={connectionImage}
                  alt="Musicians connecting through music"
                  loading="lazy"
                />

                <div className="collab-image-label">
                  <span>INDIAN MUSIC</span>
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
                  Connect with Indian singers, producers, composers and
                  songwriters. Share your creative vision and make music
                  together.
                </p>

                <div className="collab-points">
                  <div>
                    <span>01</span>
                    <p>
                      Connect with Indian musicians and singers.
                    </p>
                  </div>

                  <div>
                    <span>02</span>
                    <p>
                      Share your demos and exchange feedback.
                    </p>
                  </div>

                  <div>
                    <span>03</span>
                    <p>
                      Create original music through collaboration.
                    </p>
                  </div>
                </div>

                <Link
                  to="/collaborators"
                  className="btn-primary-custom"
                >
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
                START YOUR MUSICAL JOURNEY
              </span>

              <h2>
                Three steps. <span>One community.</span>
              </h2>

              <p>
                Share your music, meet Indian artists and create
                something special together.
              </p>
            </div>
          </div>

          <div className="row g-4">

            <div className="col-md-4">
              <article className="how-card">
                <div className="how-card-top">
                  <span>01</span>
                  <span className="how-line"></span>
                </div>

                <div className="how-photo">
                  <img
                    src="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=700"
                    alt="Music recording studio"
                    loading="lazy"
                  />
                </div>

                <h3>Share Your Sound</h3>

                <p>
                  Upload your original Indian music demos, share your
                  ideas and let the community hear your talent.
                </p>
              </article>
            </div>

            <div className="col-md-4">
              <article className="how-card">
                <div className="how-card-top">
                  <span>02</span>
                  <span className="how-line"></span>
                </div>

                <div className="how-photo">
                  <img
                    src="https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?w=700"
                    alt="Musicians working together"
                    loading="lazy"
                  />
                </div>

                <h3>Find Collaborators</h3>

                <p>
                  Meet Indian singers, producers, composers and
                  musicians who share your passion.
                </p>
              </article>
            </div>

            <div className="col-md-4">
              <article className="how-card">
                <div className="how-card-top">
                  <span>03</span>
                  <span className="how-line"></span>
                </div>

                <div className="how-photo">
                  <img
                    src="https://images.unsplash.com/photo-1598653222000-6b7b7a552625?w=700"
                    alt="Music production session"
                    loading="lazy"
                  />
                </div>

                <h3>Create Together</h3>

                <p>
                  Start projects, exchange feedback and create
                  original music with your collaborators.
                </p>
              </article>
            </div>

          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="home-cta-section">
        <div className="container">
          <div className="home-cta">

            <div className="cta-decoration cta-decoration-one"></div>
            <div className="cta-decoration cta-decoration-two"></div>

            <span className="section-label">
              YOUR MUSICAL JOURNEY STARTS HERE
            </span>

            <h2>
              Got a sound?
              <br />
              <span>Give it a stage.</span>
            </h2>

            <p>
              Join India's creative music community. Share your talent,
              meet musicians and give your original music a platform.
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

export default PublicHome;
