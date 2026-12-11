import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  CalendarDays,
  LoaderCircle,
  Pencil,
  X,
  Save,
  LockKeyhole,
  Eye,
  EyeOff,
} from "lucide-react";

import api from "../../services/api";
import "./Profile.css";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState("");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleEdit = () => {
    setEditedName(user.name);
    setIsEditing(true);
    setError("");
    setSuccess("");
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditedName(user.name);
    setError("");
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    if (!editedName.trim()) {
      setError("Name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await api.patch("/users/profile", {
        name: editedName.trim(),
      });

      setUser((prev) => ({
        ...prev,
        ...response.data.user,
      }));

      setIsEditing(false);
      setSuccess("Profile updated successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    setPasswordError("");
    setPasswordMessage("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }

    try {
      setChangingPassword(true);

      const response = await api.patch("/users/change-password", {
        currentPassword,
        newPassword,
      });

      setPasswordMessage(
        response.data.message || "Password changed successfully!",
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowPasswordSection(false);
    } catch (err) {
      setPasswordError(
        err.response?.data?.message || "Failed to change password.",
      );
    } finally {
      setChangingPassword(false);
    }
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/users/profile");
        setUser(response.data.user);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="quiz-loading">
        <LoaderCircle className="loading-spinner" size={22} />
        <span>Loading profile...</span>
      </div>
    );
  }

  if (error) {
    return <div className="quiz-error">{error}</div>;
  }

  if (!user) return null;

  const createdDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  return (
    <div className="profile-page">
      <div className="profile-header">
        <h1>My Profile</h1>
        <p>Manage your personal information and account details.</p>
      </div>

      <div className="profile-card">
        <div className="profile-user-info">
          <div className="profile-avatar">
            {user.name?.charAt(0).toUpperCase()}
          </div>

          <div className="profile-user-details">
            <h2>{user.name}</h2>
            <p>{user.email}</p>
          </div>

          {!isEditing && (
            <button
              type="button"
              className="profile-edit-btn"
              onClick={handleEdit}
            >
              <Pencil size={16} />
              Edit Profile
            </button>
          )}
        </div>

        <h3 className="profile-section-title">Personal Information</h3>

        <div className="profile-details-grid">
          <div className="profile-detail-item">
            <span>
              <UserRound size={15} /> Full Name
            </span>

            {isEditing ? (
              <input
                type="text"
                value={editedName}
                onChange={(e) => setEditedName(e.target.value)}
                placeholder="Enter your name"
                maxLength={50}
              />
            ) : (
              <strong>{user.name}</strong>
            )}
          </div>

          <div className="profile-detail-item">
            <span>
              <Mail size={15} /> Email Address
            </span>
            <strong>{user.email}</strong>
          </div>

          <div className="profile-detail-item">
            <span>
              <CalendarDays size={15} /> Account Created
            </span>
            <strong>{createdDate}</strong>
          </div>
        </div>

        {isEditing && (
          <div className="profile-edit-actions">
            <button
              type="button"
              className="profile-save-btn"
              onClick={handleUpdateProfile}
              disabled={saving}
            >
              {saving ? (
                <LoaderCircle size={16} className="loading-spinner" />
              ) : (
                <Save size={16} />
              )}
              {saving ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              className="profile-cancel-btn"
              onClick={handleCancel}
              disabled={saving}
            >
              <X size={16} />
              Cancel
            </button>
          </div>
        )}
      </div>

      <div className="profile-card password-card">
        <div className="password-section-header">
          <div>
            <h3 className="profile-section-title">Security</h3>
            <p>Keep your account secure by updating your password.</p>
          </div>

          <button
            type="button"
            className="profile-edit-btn"
            onClick={() => {
              setShowPasswordSection(!showPasswordSection);
              setPasswordError("");
              setPasswordMessage("");
            }}
          >
            <LockKeyhole size={16} />
            {showPasswordSection ? "Close" : "Change Password"}
          </button>
        </div>

        {passwordMessage && (
          <p className="password-success">{passwordMessage}</p>
        )}

        {passwordError && <p className="password-error">{passwordError}</p>}

        {showPasswordSection && (
          <form className="password-form" onSubmit={handleChangePassword}>
            <div className="password-field">
              <label>Current Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showCurrentPassword ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                >
                  {showCurrentPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            <div className="password-field">
              <label>New Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="password-field">
              <label>Confirm New Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="profile-save-btn"
              disabled={changingPassword}
            >
              {changingPassword ? (
                <LoaderCircle size={16} className="loading-spinner" />
              ) : (
                <LockKeyhole size={16} />
              )}
              {changingPassword ? "Updating..." : "Update Password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Profile;
