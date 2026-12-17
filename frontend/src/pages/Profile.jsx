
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

const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

const createCroppedImage = (imageSrc, pixelCrop) => {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.src = imageSrc;

    image.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      canvas.width = pixelCrop.width;
      canvas.height = pixelCrop.height;

      ctx.drawImage(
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

    image.onerror = reject;
  });
};

function Profile() {
  const [user, setUser] = useState({});
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  const [imageSrc, setImageSrc] = useState(null);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [showCropper, setShowCropper] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    bio: "",
    role: "musician",
    genres: "",
  });

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/api/users/profile`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const profileUser = response.data.user;

        setUser(profileUser);
        localStorage.setItem("user", JSON.stringify(profileUser));

        setFormData({
          name: profileUser.name || "",
          username: profileUser.username || "",
          email: profileUser.email || "",
          bio: profileUser.bio || "",
          role: profileUser.role || "musician",
          genres: Array.isArray(profileUser.genres)
            ? profileUser.genres.join(", ")
            : "",
        });
      } catch (error) {
        alert(error.response?.data?.message || "Unable to load profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setImageSrc(reader.result);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setShowCropper(true);
    };

    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const onCropComplete = useCallback((_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  const handleImageUpload = async () => {
    if (!imageSrc || !croppedAreaPixels) {
      alert("Please select and adjust your image first.");
      return;
    }

    try {
      setUploadingImage(true);

      const croppedBlob = await createCroppedImage(
        imageSrc,
        croppedAreaPixels
      );

      const data = new FormData();
      data.append("profileImage", croppedBlob, "profile-image.jpg");

      const response = await axios.post(
        `${API_URL}/api/users/profile/image`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const updatedUser = response.data.user;

      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));

      setImageSrc(null);
      setShowCropper(false);
      setCroppedAreaPixels(null);
      setZoom(1);

      alert("Profile picture updated successfully!");
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Unable to upload cropped image."
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.put(
        `${API_URL}/api/users/profile`,
        {
          ...formData,
          genres: formData.genres
            .split(",")
            .map((genre) => genre.trim())
            .filter(Boolean),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const updatedUser = response.data.user;

      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));

      setEditing(false);
      alert("Profile updated successfully!");
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Unable to update profile."
      );
    }
  };

  if (loading) {
    return <div className="profile-loading">Loading profile...</div>;
  }

  const profileImage = user.profileImage
    ? `${API_URL}${user.profileImage}`
    : "";

  return (
    <section className="profile-page">
      <div className="profile-heading">
        <span>YOUR MUSIC JOURNEY</span>
        <h1>My <strong>Profile</strong></h1>
        <p>Manage your identity and showcase your musical creativity.</p>
      </div>

      <div className="profile-container">
        <div className="profile-card">
          <div className="profile-avatar">
            {profileImage ? (
              <img
                src={profileImage}
                alt="Profile"
                className="profile-image"
              />
            ) : (
              <FaUserCircle />
            )}
          </div>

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
              accept="image/*"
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
            <p><FaEnvelope /> {user.email || "No email available"}</p>
            <p>
              <FaMusic />
              {user.genres?.length
                ? user.genres.join(", ")
                : "Music genres not added"}
            </p>
          </div>

          <button
            className="profile-edit-btn"
            onClick={() => setEditing(!editing)}
          >
            {editing ? <FaTimes /> : <FaEdit />}
            {editing ? "Cancel Editing" : "Edit Profile"}
          </button>
        </div>

        <div className="profile-details">
          <div className="profile-details-heading">
            <div>
              <span>ACCOUNT DETAILS</span>
              <h2>Personal Information</h2>
            </div>
          </div>

          {editing ? (
            <form onSubmit={handleSave} className="profile-form">
              <label>Full Name</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />

              <label>Username</label>
              <input
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
              />

              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />

              <label>Role</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
              >
                <option value="musician">Musician</option>
                <option value="producer">Producer</option>
                <option value="artist">Artist</option>
              </select>

              <label>Music Genres</label>
              <input
                name="genres"
                value={formData.genres}
                onChange={handleChange}
                placeholder="Indie, Rock, Pop"
              />

              <label>Bio</label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                rows="4"
                placeholder="Tell us about yourself..."
              />

              <button type="submit" className="profile-save-btn">
                <FaSave /> Save Changes
              </button>
            </form>
          ) : (
            <div className="profile-view">
              <div className="profile-field">
                <span><FaUser /> Full Name</span>
                <strong>{user.name || "Not added"}</strong>
              </div>

              <div className="profile-field">
                <span><FaUserCircle /> Username</span>
                <strong>{user.username || "Not added"}</strong>
              </div>

              <div className="profile-field">
                <span><FaEnvelope /> Email</span>
                <strong>{user.email || "Not added"}</strong>
              </div>

              <div className="profile-field">
                <span><FaMusic /> Role</span>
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

      {showCropper && (
        <div className="crop-modal-overlay">
          <div className="crop-modal">
            <div className="crop-modal-header">
              <h3>Adjust Profile Picture</h3>
              <button
                type="button"
                onClick={() => {
                  setShowCropper(false);
                  setImageSrc(null);
                }}
                disabled={uploadingImage}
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
                onChange={(e) => setZoom(Number(e.target.value))}
              />
              <FaSearchPlus />
            </div>

            <div className="crop-modal-actions">
              <button
                type="button"
                className="crop-cancel-btn"
                onClick={() => {
                  setShowCropper(false);
                  setImageSrc(null);
                }}
                disabled={uploadingImage}
              >
                Cancel
              </button>

              <button
                type="button"
                className="profile-save-btn"
                onClick={handleImageUpload}
                disabled={uploadingImage}
              >
                <FaSave />
                {uploadingImage ? "Uploading..." : "Save Picture"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Profile;
