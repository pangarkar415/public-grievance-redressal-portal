import React, { useEffect, useState } from "react";
import axios from "axios";
import "./profile.css";
import { API } from "../../../config/api";

const Profile = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
  });
  const [userId, setUserId] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("token");
      try {
        setLoading(true);
        setError(null);
        const res = await axios.get(`${API}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const user = res.data?.user;
        if (!user) {
          setError("User data not found.");
          setLoading(false);
          return;
        }
        setUserId(String(user.userId ?? ""));
        setFormData({ fullName: user.fullName || "", email: user.email || "" });
        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch user data:", err);
        setError("Failed to load profile data. Please try again later.");
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  const handleChange = (e) => {
    if (e.target.name === "email") return;
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    try {
      setLoading(true);
      setError(null);
      await axios.put(
        `${API}/users/update-profile/${userId}`,
        { fullName: formData.fullName },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setIsEditing(false);
      setLoading(false);
      alert("Profile updated successfully!");
    } catch (err) {
      console.error(err);
      setLoading(false);
      setError("Failed to update profile. Please try again.");
    }
  };

  const toggleEditMode = () => {
    setIsEditing(!isEditing);
  };

  if (loading) {
    return (
      <div className="profile-container">
        <div className="profile-loading">
          <div className="loading-spinner"></div>
          <p>Loading profile data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-container">
        <div className="profile-error">
          <p>{error}</p>
          <button onClick={() => window.location.reload()} className="retry-button">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h2>{isEditing ? "Edit Profile" : "Profile"}</h2>
        <button 
          className={`edit-button ${isEditing ? "save-button" : ""}`}
          onClick={isEditing ? handleSubmit : toggleEditMode}
          aria-label={isEditing ? "Save profile changes" : "Edit profile"}
        >
          {isEditing ? "Save" : "Edit Profile"}
        </button>
      </div>

      <div className="profile-content">
        <div className="profile-image-section">
          <div className="profile-image-container" aria-label="Profile picture">
            <div className="profile-image-placeholder" aria-label="Profile picture placeholder">
              {formData.fullName ? formData.fullName.charAt(0).toUpperCase() : "U"}
            </div>
          </div>
        </div>

        {isEditing ? (
          <form className="profile-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="fullName">Full Name</label>
              <input
                id="fullName"
                name="fullName"
                value={formData.fullName || ""}
                onChange={handleChange}
                placeholder="Full Name"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                value={formData.email || ""}
                placeholder="Email"
                type="email"
                disabled
                className="disabled-input"
                title="Email cannot be changed"
              />
            </div>
            <div className="form-actions">
              <button type="button" className="cancel-button" onClick={toggleEditMode}>Cancel</button>
              <button type="submit" className="submit-button">Save Changes</button>
            </div>
          </form>
        ) : (
          <div className="profile-details">
            <div className="detail-group">
              <h3 className="detail-label">Full Name</h3>
              <p className="detail-value">{formData.fullName || "Not provided"}</p>
            </div>
            <div className="detail-group">
              <h3 className="detail-label">Email</h3>
              <p className="detail-value">{formData.email || "Not provided"}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
