import React, { useState } from "react";
import axios from "axios";
import { FaMusic, FaImage, FaCloudUploadAlt } from "react-icons/fa";
import { MdAudiotrack } from "react-icons/md";
import "../css/uploadDemo.css";

function UploadDemo() {
  const [formData, setFormData] = useState({
    title: "",
    genre: "",
    description: "",
  });

  const [audio, setAudio] = useState(null);
  const [cover, setCover] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [coverPreview, setCoverPreview] = useState("");

  // Handle text inputs
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Handle audio selection
  const handleAudioChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("audio/")) {
      setMessage("Please select a valid audio file.");
      setMessageType("error");
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      setMessage("Audio file must be smaller than 25 MB.");
      setMessageType("error");
      e.target.value = "";
      return;
    }

    setAudio(file);
    setMessage("");
  };

  // Handle cover selection
  const handleCoverChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image.");
      setMessageType("error");
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      setMessage("Cover image must be smaller than 25 MB.");
      setMessageType("error");
      e.target.value = "";
      return;
    }

    setCover(file);
    setCoverPreview(URL.createObjectURL(file));
    setMessage("");
  };

  // Remove cover image
  const removeCover = () => {
    if (coverPreview) {
      URL.revokeObjectURL(coverPreview);
    }

    setCover(null);
    setCoverPreview("");

    const coverInput = document.getElementById("coverFile");
    if (coverInput) coverInput.value = "";
  };

  // Submit demo
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    if (!audio) {
      setMessage("Please select an audio file.");
      setMessageType("error");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setMessage("Please login before uploading your demo.");
      setMessageType("error");
      return;
    }

    const data = new FormData();

    data.append("title", formData.title);
    data.append("genre", formData.genre);
    data.append("description", formData.description);
    data.append("audio", audio);

    if (cover) {
      data.append("cover", cover);
    }

    try {
      setLoading(true);

      const response = await axios.post(
        "http://localhost:5000/api/demos/upload",
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setMessage(
        response.data.message || "Your demo has been uploaded successfully!",
      );
      setMessageType("success");

      setFormData({
        title: "",
        genre: "",
        description: "",
      });

      setAudio(null);
      removeCover();

      const audioInput = document.getElementById("audioFile");
      if (audioInput) audioInput.value = "";
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Upload failed. Please try again.",
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="upload-page">
      <div className="upload-container">
        {/* Heading */}
        <div className="upload-heading">
          <span className="upload-label">SOUND STAGE • CREATOR STUDIO</span>

          <h1>
            Share Your <span>Sound</span>
          </h1>

          <p>
            Upload your latest demo, showcase your creativity and connect with
            musicians who share your passion.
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
            <label>Demo Title *</label>

            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Midnight Dreams"
              required
            />
          </div>

          <div className="upload-field">
            <label>Music Genre *</label>

            <select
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
            <label>Description</label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Tell us the story behind your music..."
              rows="5"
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
            />

            <label htmlFor="audioFile">
              <FaCloudUploadAlt className="upload-icon" />

              <h4>{audio ? audio.name : "Drop your audio here"}</h4>

              <p>MP3, WAV or other supported audio formats</p>

              <span>Choose Audio File</span>
            </label>

            <p className="upload-note">Maximum file size: 25 MB</p>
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
              accept="image/*"
              onChange={handleCoverChange}
            />

            <label htmlFor="coverFile" className="cover-upload-box">
              {coverPreview ? (
                <div className="cover-preview">
                  <img src={coverPreview} alt="Cover preview" />
                </div>
              ) : (
                <>
                  <FaImage className="upload-icon" />
                  <strong>Add Cover Image</strong>
                  <small>Optional • JPG, PNG</small>
                </>
              )}
            </label>

            {cover && (
              <button
                type="button"
                className="remove-cover"
                onClick={removeCover}
              >
                Remove Cover
              </button>
            )}
          </div>

          {/* Status Message */}
          {message && (
            <div className={`upload-alert ${messageType}`}>{message}</div>
          )}

          {/* Submit */}
          <button type="submit" className="publish-demo-btn" disabled={loading}>
            {loading ? "Uploading Your Demo..." : "Publish My Demo →"}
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
