
import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import Cropper from "react-easy-crop";
import {
  FaUserCircle,
  FaEnvelope,
  FaUser,
  FaMusic,
  FaEdit,
  FaSave,
  FaTimes,
  FaCamera,
  FaSearchPlus,
  FaSearchMinus,
} from "react-icons/fa";
import "../css/profile.css";

const API_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const createCroppedImage = (imageSrc, pixelCrop) => {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");

      if (!context) {
        reject(new Error("Unable to process image."));
        return;
      }

      canvas.width = pixelCrop.width;
      canvas.height = pixelCrop.height;

      context.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        pixelCrop.width,
        pixelCrop.height
      );

      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error("Unable to crop image."));
          }
        },
        "image/jpeg",
        0.95
      );
    };

    image.onerror = () => {
      reject(new Error("Unable to load the selected image."));
    };

    image.src = imageSrc;
  });
};

const getImageUrl = (image) => {
  if (!image) return "";

  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  return `${API_URL}/${image.replace(/^\/+/, "")}`;
};

const getFormData = (user) => ({
  name: user?.name || "",
  username: user?.username || "",
  email: user?.email || "",
  bio: user?.bio || "",
  role: user?.role || "musician",
  genres: Array.isArray(user?.genres)
    ? user.genres.join(", ")
    : "",
});

function Profile() {
  const [user, setUser] = useState({});
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    bio: "",
    role: "musician",
    genres: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  const [imageSrc, setImageSrc] = useState(null);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [showCropper, setShowCropper] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const token = localStorage.getItem("token");

  const authHeaders = {
    Authorization: `Bearer ${token}`,
  };

  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  // Load profile
  const fetchProfile = useCallback(async () => {
    if (!token) {
      showMessage("Please log in to view your profile.", "error");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const response = await axios.get(
        `${API_URL}/api/users/profile`,
        { headers: authHeaders }
      );

      const profileUser = response.data?.user;

      if (!profileUser) {
        throw new Error("Profile information was not returned.");
      }

      setUser(profileUser);
      setFormData(getFormData(profileUser));

      localStorage.setItem("user", JSON.stringify(profileUser));
    } catch (error) {
      console.error("Fetch profile error:", error);

      showMessage(
        error.response?.data?.message ||
          error.message ||
          "Unable to load profile.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // Form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Cancel editing and restore saved information
  const handleCancelEdit = () => {
    setFormData(getFormData(user));
    setEditing(false);
    setMessage("");
  };

  // Select profile image
  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showMessage("Please select a valid image.", "error");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showMessage("Image size must be less than 5 MB.", "error");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setImageSrc(reader.result);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCroppedAreaPixels(null);
      setShowCropper(true);
      setMessage("");
    };

    reader.onerror = () => {
      showMessage("Unable to read the selected image.", "error");
    };

    reader.readAsDataURL(file);
    e.target.value = "";
  };

  // Crop completion
  const onCropComplete = useCallback((_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  // Close cropper
  const closeCropper = () => {
    if (uploadingImage) return;

    setShowCropper(false);
    setImageSrc(null);
    setCroppedAreaPixels(null);
    setZoom(1);
    setCrop({ x: 0, y: 0 });
  };

  // Upload cropped profile image
  const handleImageUpload = async () => {
    if (!imageSrc || !croppedAreaPixels) {
      showMessage("Please select and adjust your image first.", "error");
      return;
    }

    try {
      setUploadingImage(true);
      setMessage("");

      const croppedBlob = await createCroppedImage(
        imageSrc,
        croppedAreaPixels
      );

      const data = new FormData();

      data.append(
        "profileImage",
        croppedBlob,
        "profile-image.jpg"
      );

      const response = await axios.post(
        `${API_URL}/api/users/profile/image`,
        data,
        {
          headers: authHeaders,
        }
      );

      const updatedUser = response.data?.user;

      if (!updatedUser) {
        throw new Error("Updated profile information was not returned.");
      }

      setUser(updatedUser);
      setFormData(getFormData(updatedUser));

      localStorage.setItem("user", JSON.stringify(updatedUser));

      closeCropper();

      showMessage(
        "Profile picture updated successfully!",
        "success"
      );
    } catch (error) {
      console.error("Profile image upload error:", error);

      showMessage(
        error.response?.data?.message ||
          error.message ||
          "Unable to upload profile picture.",
        "error"
      );
    } finally {
      setUploadingImage(false);
    }
  };

  // Save profile details
  const handleSave = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() ||
        !formData.username.trim() ||
        !formData.email.trim()) {
      showMessage("Please complete all required fields.", "error");
      return;
    }

    const genres = [
      ...new Set(
        formData.genres
          .split(",")
          .map((genre) => genre.trim())
          .filter(Boolean)
      ),
    ];

    try {
      setSaving(true);
      setMessage("");

      const response = await axios.put(
        `${API_URL}/api/users/profile`,
        {
          name: formData.name.trim(),
          username: formData.username.trim().replace(/\s+/g, ""),
          email: formData.email.trim().toLowerCase(),
          bio: formData.bio.trim(),
          role: formData.role,
          genres,
        },
        {
          headers: authHeaders,
        }
      );

      const updatedUser = response.data?.user;

      if (!updatedUser) {
        throw new Error("Updated profile information was not returned.");
      }

      setUser(updatedUser);
      setFormData(getFormData(updatedUser));

      localStorage.setItem("user", JSON.stringify(updatedUser));

      setEditing(false);

      showMessage("Profile updated successfully!", "success");
    } catch (error) {
      console.error("Update profile error:", error);

      showMessage(
        error.response?.data?.message ||
          error.message ||
          "Unable to update profile.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-loading">
        Loading profile...
      </div>
    );
  }

  const profileImage = getImageUrl(user.profileImage);

  return (
    <section className="profile-page">

      {/* PAGE HEADER */}
      <div className="profile-heading">
        <span>YOUR MUSIC JOURNEY</span>

        <h1>
          My <strong>Profile</strong>
        </h1>

        <p>
          Manage your identity and showcase your musical creativity.
        </p>
      </div>

      {/* NOTIFICATION */}
      {message && (
        <div
          className={`profile-message ${messageType}`}
          role="alert"
        >
          <span>{message}</span>

          <button
            type="button"
            onClick={() => {
              setMessage("");
              setMessageType("");
            }}
            aria-label="Close notification"
          >
            <FaTimes />
          </button>
        </div>
      )}

      <div className="profile-container">

        {/* PROFILE CARD */}
        <div className="profile-card">

          <div className="profile-avatar">
            {profileImage ? (
              <img
                src={profileImage}
                alt="Profile"
                className="profile-image"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <FaUserCircle />
            )}
          </div>

          {/* PROFILE IMAGE UPLOAD */}
          <div className="profile-image-upload">
            <label
              htmlFor="profileImageInput"
              className="profile-image-label"
            >
              <FaCamera /> Change Profile Picture
            </label>

            <input
              type="file"
              id="profileImageInput"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImageSelect}
              hidden
            />
          </div>

          <h2>{user.name || "Sound Stage Member"}</h2>

          <p>@{user.username || "username"}</p>

          <span className="profile-role">
            {user.role || "Musician"}
          </span>

          <div className="profile-divider" />

          <div className="profile-info">
            <p>
              <FaEnvelope />
              {user.email || "No email available"}
            </p>

            <p>
              <FaMusic />
              {user.genres?.length
                ? user.genres.join(", ")
                : "Music genres not added"}
            </p>
          </div>

          <button
            type="button"
            className="profile-edit-btn"
            onClick={() => {
              if (editing) {
                handleCancelEdit();
              } else {
                setFormData(getFormData(user));
                setEditing(true);
                setMessage("");
              }
            }}
            disabled={saving}
          >
            {editing ? <FaTimes /> : <FaEdit />}
            {editing ? "Cancel Editing" : "Edit Profile"}
          </button>
        </div>

        {/* PROFILE DETAILS */}
        <div className="profile-details">

          <div className="profile-details-heading">
            <div>
              <span>ACCOUNT DETAILS</span>
              <h2>Personal Information</h2>
            </div>
          </div>

          {editing ? (
            <form
              onSubmit={handleSave}
              className="profile-form"
            >
              <label htmlFor="profile-name">Full Name</label>

              <input
                id="profile-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
              />

              <label htmlFor="profile-username">Username</label>

              <input
                id="profile-username"
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Enter your username"
                required
              />

              <label htmlFor="profile-email">Email Address</label>

              <input
                id="profile-email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
              />

              <label htmlFor="profile-role">Role</label>

              <select
                id="profile-role"
                name="role"
                value={formData.role}
                onChange={handleChange}
              >
                <option value="musician">Musician</option>
                <option value="producer">Producer</option>
                <option value="artist">Artist</option>
              </select>

              <label htmlFor="profile-genres">Music Genres</label>

              <input
                id="profile-genres"
                type="text"
                name="genres"
                value={formData.genres}
                onChange={handleChange}
                placeholder="Indie, Rock, Pop"
              />

              <small>
                Separate multiple genres with commas.
              </small>

              <label htmlFor="profile-bio">Bio</label>

              <textarea
                id="profile-bio"
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                rows="4"
                maxLength={500}
                placeholder="Tell us about yourself and your music..."
              />

              <small>
                {formData.bio.length}/500 characters
              </small>

              <button
                type="submit"
                className="profile-save-btn"
                disabled={saving}
              >
                <FaSave />
                {saving ? "Saving Changes..." : "Save Changes"}
              </button>
            </form>
          ) : (
            <div className="profile-view">

              <div className="profile-field">
                <span>
                  <FaUser /> Full Name
                </span>

                <strong>{user.name || "Not added"}</strong>
              </div>

              <div className="profile-field">
                <span>
                  <FaUserCircle /> Username
                </span>

                <strong>{user.username || "Not added"}</strong>
              </div>

              <div className="profile-field">
                <span>
                  <FaEnvelope /> Email
                </span>

                <strong>{user.email || "Not added"}</strong>
              </div>

              <div className="profile-field">
                <span>
                  <FaMusic /> Role
                </span>

                <strong>{user.role || "Not added"}</strong>
              </div>

              <div className="profile-field">
                <span>Music Genres</span>

                <strong>
                  {user.genres?.length
                    ? user.genres.join(", ")
                    : "Not added"}
                </strong>
              </div>

              <div className="profile-field profile-bio">
                <span>About Me</span>

                <p>{user.bio || "No bio added yet."}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* IMAGE CROPPER MODAL */}
      {showCropper && (
        <div
          className="crop-modal-overlay"
          onClick={closeCropper}
        >
          <div
            className="crop-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="crop-modal-header">
              <h3>Adjust Profile Picture</h3>

              <button
                type="button"
                onClick={closeCropper}
                disabled={uploadingImage}
                aria-label="Close cropper"
              >
                <FaTimes />
              </button>
            </div>

            <div className="crop-container">
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            </div>

            <div className="crop-zoom-control">
              <FaSearchMinus />

              <input
                type="range"
                min="1"
                max="3"
                step="0.1"
                value={zoom}
                onChange={(e) =>
                  setZoom(Number(e.target.value))
                }
                aria-label="Image zoom"
              />

              <FaSearchPlus />
            </div>

            <div className="crop-modal-actions">
              <button
                type="button"
                className="crop-cancel-btn"
                onClick={closeCropper}
                disabled={uploadingImage}
              >
                Cancel
              </button>

              <button
                type="button"
                className="profile-save-btn"
                onClick={handleImageUpload}
                disabled={uploadingImage || !croppedAreaPixels}
              >
                <FaSave />

                {uploadingImage
                  ? "Uploading..."
                  : "Save Picture"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Profile;
