import { useEffect, useState } from "react";
import axios from "axios";
import "./Profile.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

const initialProfile = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  country: "",
  currency: "",
  bio: "",
};

function Profile() {
  const [profile, setProfile] = useState(initialProfile);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const getToken = () => {
    return (
      localStorage.getItem("token") ||
      localStorage.getItem("accessToken") ||
      localStorage.getItem("authToken")
    );
  };

  const getHeaders = () => {
    const token = getToken();

    if (!token) {
      return {};
    }

    return {
      Authorization: `Bearer ${token}`,
    };
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_URL}/profile`, {
        headers: getHeaders(),
      });

      const data = response.data?.user || response.data;

      setProfile({
        firstName: data?.firstName || data?.first_name || "",
        lastName: data?.lastName || data?.last_name || "",
        email: data?.email || "",
        phone: data?.phone || data?.phoneNumber || "",
        country: data?.country || "",
        currency: data?.currency || "",
        bio: data?.bio || "",
      });
    } catch (err) {
      console.error("Error loading profile:", err);

      const savedProfile = localStorage.getItem("profile");

      if (savedProfile) {
        try {
          setProfile(JSON.parse(savedProfile));
        } catch {
          setProfile(initialProfile);
        }
      }

      if (err.response?.status !== 404) {
        setError(err.response?.data?.message || "Unable to load profile.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setProfile((current) => ({
      ...current,
      [name]: value,
    }));

    setMessage("");
    setError("");
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      await axios.put(`${API_URL}/profile`, profile, {
        headers: getHeaders(),
      });

      localStorage.setItem("profile", JSON.stringify(profile));

      setMessage("Your profile has been updated successfully.");
    } catch (err) {
      console.error("Error updating profile:", err);

      localStorage.setItem("profile", JSON.stringify(profile));

      setError(
        err.response?.data?.message ||
          "Profile saved locally. The server update will be available when the profile API is connected.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPasswordForm((current) => ({
      ...current,
      [name]: value,
    }));

    setMessage("");
    setError("");
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();

    setMessage("");
    setError("");

    if (
      !passwordForm.currentPassword ||
      !passwordForm.newPassword ||
      !passwordForm.confirmPassword
    ) {
      setError("Please complete all password fields.");
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setError("Your new password must contain at least 8 characters.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError("The new passwords do not match.");
      return;
    }

    try {
      setChangingPassword(true);

      await axios.put(
        `${API_URL}/profile/password`,
        {
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        },
        {
          headers: getHeaders(),
        },
      );

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setMessage("Your password has been changed successfully.");
    } catch (err) {
      console.error("Error changing password:", err);

      setError(
        err.response?.data?.message || "Unable to change your password.",
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const getInitials = () => {
    const first = profile.firstName?.charAt(0) || "";
    const last = profile.lastName?.charAt(0) || "";

    const initials = `${first}${last}`.trim();

    return initials ? initials.toUpperCase() : "U";
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-loading">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      {/* PAGE HEADER */}
      <div className="profile-page-header">
        <div>
          <h1>Profile</h1>

          <p>Manage your personal information and account preferences.</p>
        </div>
      </div>

      {/* PROFILE HERO */}
      <div className="profile-hero">
        <div className="profile-avatar">{getInitials()}</div>

        <div className="profile-hero-info">
          <h2>
            {profile.firstName || profile.lastName
              ? `${profile.firstName} ${profile.lastName}`.trim()
              : "Your Name"}
          </h2>

          <p>{profile.email || "Add your email address"}</p>

          <span>Property Manager</span>
        </div>

        <div className="profile-status">
          <span className="status-dot"></span>
          Active Account
        </div>
      </div>

      {/* SUCCESS MESSAGE */}
      {message && (
        <div className="profile-success">
          <span>✓</span>
          {message}
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <div className="profile-error">
          <span>!</span>
          {error}
        </div>
      )}

      <div className="profile-layout">
        {/* PERSONAL INFORMATION */}
        <section className="profile-card">
          <div className="card-header">
            <div>
              <h2>Personal Information</h2>

              <p>Keep your account details up to date.</p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile}>
            <div className="profile-form-grid">
              <label>
                First Name
                <input
                  type="text"
                  name="firstName"
                  value={profile.firstName}
                  onChange={handleChange}
                  placeholder="Enter first name"
                />
              </label>

              <label>
                Last Name
                <input
                  type="text"
                  name="lastName"
                  value={profile.lastName}
                  onChange={handleChange}
                  placeholder="Enter last name"
                />
              </label>

              <label>
                Email Address
                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={handleChange}
                  placeholder="Enter email address"
                />
              </label>

              <label>
                Phone Number
                <input
                  type="tel"
                  name="phone"
                  value={profile.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                />
              </label>

              <label>
                Country
                <input
                  type="text"
                  name="country"
                  value={profile.country}
                  onChange={handleChange}
                  placeholder="Enter your country"
                />
              </label>

              <label>
                Currency
                <select
                  name="currency"
                  value={profile.currency}
                  onChange={handleChange}
                >
                  <option value="">Select currency</option>

                  <option value="USD">USD — US Dollar</option>

                  <option value="GBP">GBP — British Pound</option>

                  <option value="EUR">EUR — Euro</option>

                  <option value="NGN">NGN — Nigerian Naira</option>

                  <option value="CAD">CAD — Canadian Dollar</option>

                  <option value="AUD">AUD — Australian Dollar</option>

                  <option value="NZD">NZD — New Zealand Dollar</option>

                  <option value="ZAR">ZAR — South African Rand</option>

                  <option value="KES">KES — Kenyan Shilling</option>

                  <option value="GHS">GHS — Ghanaian Cedi</option>

                  <option value="INR">INR — Indian Rupee</option>

                  <option value="JPY">JPY — Japanese Yen</option>

                  <option value="CNY">CNY — Chinese Yuan</option>

                  <option value="CHF">CHF — Swiss Franc</option>

                  <option value="AED">AED — UAE Dirham</option>
                </select>
              </label>

              <label className="full-width">
                About You
                <textarea
                  name="bio"
                  value={profile.bio}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Tell us a little about yourself..."
                />
              </label>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </section>

        {/* ACCOUNT INFORMATION */}
        <section className="profile-card">
          <div className="card-header">
            <div>
              <h2>Account Information</h2>

              <p>Information about your property management account.</p>
            </div>
          </div>

          <div className="account-information">
            <div className="account-row">
              <span>Account Type</span>

              <strong>Property Manager</strong>
            </div>

            <div className="account-row">
              <span>Account Status</span>

              <strong className="active-text">Active</strong>
            </div>

            <div className="account-row">
              <span>Properties</span>

              <strong>Managed Properties</strong>
            </div>

            <div className="account-row">
              <span>Default Currency</span>

              <strong>{profile.currency || "Not selected"}</strong>
            </div>
          </div>
        </section>

        {/* SECURITY */}
        <section className="profile-card security-card">
          <div className="card-header">
            <div>
              <h2>Security</h2>

              <p>Change your password to keep your account secure.</p>
            </div>
          </div>

          <form onSubmit={handleChangePassword}>
            <div className="profile-form-grid">
              <label className="full-width">
                Current Password
                <input
                  type="password"
                  name="currentPassword"
                  value={passwordForm.currentPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter current password"
                />
              </label>

              <label>
                New Password
                <input
                  type="password"
                  name="newPassword"
                  value={passwordForm.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="Minimum 8 characters"
                />
              </label>

              <label>
                Confirm New Password
                <input
                  type="password"
                  name="confirmPassword"
                  value={passwordForm.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="Repeat new password"
                />
              </label>
            </div>

            <div className="security-note">
              <span>i</span>

              <p>
                Use a strong password that you do not use for another account.
              </p>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="primary-button"
                disabled={changingPassword}
              >
                {changingPassword ? "Updating..." : "Change Password"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

export default Profile;
