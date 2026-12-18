
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  FaMusic,
  FaImage,
  FaCloudUploadAlt,
} from "react-icons/fa";
import { MdAudiotrack } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import "../css/uploadDemo.css";

const API_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const MAX_AUDIO_SIZE = 25 * 1024 * 1024;
const MAX_COVER_SIZE = 5 * 1024 * 1024;

function UploadDemo() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    genre: "",
    description: "",
  });

  const [audio, setAudio] = useState(null);
  const [cover, setCover] = useState(null);
  const [coverPreview, setCoverPreview] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  // Release temporary cover preview URL
  useEffect(() => {
    return () => {
      if (coverPreview) {
        URL.revokeObjectURL(coverPreview);
      }
    };
  }, [coverPreview]);

  const showMessage = (text, type = "error") => {
    setMessage(text);
    setMessageType(type);
  };

  // Handle text inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Handle audio selection
  const handleAudioChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("audio/")) {
      showMessage("Please select a valid audio file.");
      e.target.value = "";
      setAudio(null);
      return;
    }

    if (file.size > MAX_AUDIO_SIZE) {
      showMessage("Audio file must be smaller than 25 MB.");
      e.target.value = "";
      setAudio(null);
      return;
    }

    setAudio(file);
    setMessage("");
    setMessageType("");
  };

  // Handle cover selection
  const handleCoverChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showMessage("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_COVER_SIZE) {
      showMessage("Cover image must be smaller than 5 MB.");
      e.target.value = "";
      return;
    }

    setCover(file);
    setCoverPreview(URL.createObjectURL(file));
    setMessage("");
    setMessageType("");
  };

  // Remove cover image
  const removeCover = () => {
    setCover(null);
    setCoverPreview("");

    const coverInput = document.getElementById("coverFile");

    if (coverInput) {
      coverInput.value = "";
    }
  };

  // Reset form after successful upload
  const resetForm = () => {
    setFormData({
      title: "",
      genre: "",
      description: "",
    });

    setAudio(null);
    setCover(null);
    setCoverPreview("");

    const audioInput = document.getElementById("audioFile");
    const coverInput = document.getElementById("coverFile");

    if (audioInput) audioInput.value = "";
    if (coverInput) coverInput.value = "";
  };

  // Submit demo
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    if (!formData.title.trim()) {
      showMessage("Please enter a demo title.");
      return;
    }

    if (!formData.genre) {
      showMessage("Please select a music genre.");
      return;
    }

    if (!audio) {
      showMessage("Please select an audio file.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      showMessage("Please login before uploading your demo.");
      return;
    }

    const data = new FormData();

    data.append("title", formData.title.trim());
    data.append("genre", formData.genre);
    data.append("description", formData.description.trim());
    data.append("audio", audio);

    if (cover) {
      data.append("cover", cover);
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/api/demos/upload`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      showMessage(
        response.data?.message ||
          "Your demo has been uploaded successfully!",
        "success"
      );

      resetForm();
    } catch (error) {
      console.error("Demo upload error:", error);

      showMessage(
        error.response?.data?.message ||
          "Upload failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="upload-page">
      <div className="upload-container">

        {/* Heading */}
        <div className="upload-heading">
          <span className="upload-label">
            SOUND STAGE • CREATOR STUDIO
          </span>

          <h1>
            Share Your <span>Sound</span>
          </h1>

          <p>
            Upload your latest demo, showcase your creativity and connect
            with musicians who share your passion.
          </p>
        </div>

        {/* Upload Form */}
        <form className="upload-form" onSubmit={handleSubmit}>

          {/* Demo Information */}
          <div className="upload-section-title">
            <FaMusic />
            <h3>Demo Information</h3>
          </div>

          <div className="upload-field">
            <label htmlFor="demo-title">Demo Title *</label>

            <input
              id="demo-title"
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Midnight Dreams"
              maxLength={100}
              required
            />
          </div>

          <div className="upload-field">
            <label htmlFor="demo-genre">Music Genre *</label>

            <select
              id="demo-genre"
              name="genre"
              value={formData.genre}
              onChange={handleChange}
              required
            >
              <option value="">Select your genre</option>
              <option value="Indie Pop">Indie Pop</option>
              <option value="Rock">Rock</option>
              <option value="Hip Hop">Hip Hop</option>
              <option value="Electronic">Electronic</option>
              <option value="Jazz">Jazz</option>
              <option value="Acoustic">Acoustic</option>
              <option value="Alternative">Alternative</option>
              <option value="Classical">Classical</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="upload-field">
            <label htmlFor="demo-description">Description</label>

            <textarea
              id="demo-description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Tell us the story behind your music..."
              rows="5"
              maxLength={1000}
            />
          </div>

          {/* Audio Upload */}
          <div className="upload-section-title">
            <MdAudiotrack />
            <h3>Upload Your Audio</h3>
          </div>

          <div className="file-upload-box">
            <input
              type="file"
              id="audioFile"
              accept="audio/*"
              onChange={handleAudioChange}
              disabled={loading}
            />

            <label htmlFor="audioFile">
              <FaCloudUploadAlt className="upload-icon" />

              <h4>
                {audio ? audio.name : "Drop your audio here"}
              </h4>

              <p>MP3, WAV or other supported audio formats</p>

              <span>Choose Audio File</span>
            </label>

            <p className="upload-note">
              Maximum file size: 25 MB
            </p>

            {audio && (
              <p className="selected-file">
                Selected: {audio.name}
              </p>
            )}
          </div>

          {/* Cover Upload */}
          <div className="upload-section-title">
            <FaImage />
            <h3>Cover Artwork</h3>
          </div>

          <div className="file-upload-box">
            <input
              type="file"
              id="coverFile"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleCoverChange}
              disabled={loading}
            />

            <label
              htmlFor="coverFile"
              className="cover-upload-box"
            >
              {coverPreview ? (
                <div className="cover-preview">
                  <img
                    src={coverPreview}
                    alt="Selected demo cover preview"
                  />
                </div>
              ) : (
                <>
                  <FaImage className="upload-icon" />
                  <strong>Add Cover Image</strong>
                  <small>Optional • JPG, PNG, WEBP</small>
                </>
              )}
            </label>

            {cover && (
              <button
                type="button"
                className="remove-cover"
                onClick={removeCover}
                disabled={loading}
              >
                Remove Cover
              </button>
            )}

            <p className="upload-note">
              Maximum cover size: 5 MB
            </p>
          </div>

          {/* Status Message */}
          {message && (
            <div
              className={`upload-alert ${messageType}`}
              role="alert"
            >
              {message}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="publish-demo-btn"
            disabled={loading}
          >
            {loading
              ? "Uploading Your Demo..."
              : "Publish My Demo →"}
          </button>

          <p className="upload-note">
            Your music deserves to be heard. Let the collaboration begin!
          </p>

        </form>
      </div>
    </section>
  );
}

export default UploadDemo;
