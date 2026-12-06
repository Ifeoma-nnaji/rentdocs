import { useEffect, useState } from "react";
import axios from "axios";
import "./Profile.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:4000/api"
).replace(/\/+$/, "");

const initialProfile = {
  id: null,
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  role: "",
};

function getToken() {
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("rentdocs_token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("authToken")
  );
}

function getHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function Profile() {
  const [profile, setProfile] = useState(initialProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      if (!getToken()) {
        setError("Your session has expired. Please sign in again.");
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(`${API_URL}/users/me`, {
          headers: getHeaders(),
        });

        const user = response.data?.data || response.data?.user || response.data;

        if (active) {
          setProfile({
            id: user?.id ?? null,
            firstName: user?.firstName || "",
            lastName: user?.lastName || "",
            email: user?.email || "",
            phone: user?.phone || "",
            role: user?.role || "",
          });
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load your profile. Please sign in again and retry."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setProfile((current) => ({ ...current, [name]: value }));
    setMessage("");
    setError("");
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!profile.id) {
      setError("Your profile could not be identified. Please sign in again.");
      return;
    }

    if (!profile.firstName.trim() || !profile.lastName.trim()) {
      setError("First name and last name are required.");
      return;
    }

    setSaving(true);

    try {
      const response = await axios.put(
        `${API_URL}/users/${profile.id}`,
        {
          firstName: profile.firstName.trim(),
          lastName: profile.lastName.trim(),
          email: profile.email.trim(),
          phone: profile.phone.trim(),
        },
        { headers: getHeaders() }
      );

      const updatedUser =
        response.data?.data || response.data?.user || response.data;

      setProfile((current) => ({
        ...current,
        firstName: updatedUser?.firstName ?? current.firstName,
        lastName: updatedUser?.lastName ?? current.lastName,
        email: updatedUser?.email ?? current.email,
        phone: updatedUser?.phone ?? current.phone,
      }));

      setMessage("Your profile has been updated successfully.");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to save your profile. Your changes have not been saved."
      );
    } finally {
      setSaving(false);
    }
  };

  const getInitials = () => {
    const initials = `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`;
    return initials.trim() ? initials.toUpperCase() : "U";
  };

  const roleLabel = profile.role
    ? profile.role.charAt(0).toUpperCase() + profile.role.slice(1)
    : "Account";

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-loading">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-page-header">
        <div>
          <h1>Profile</h1>
          <p>Manage your personal information and account details.</p>
        </div>
      </div>

      <div className="profile-hero">
        <div className="profile-avatar">{getInitials()}</div>
        <div className="profile-hero-info">
          <h2>
            {profile.firstName || profile.lastName
              ? `${profile.firstName} ${profile.lastName}`.trim()
              : "Your Name"}
          </h2>
          <p>{profile.email}</p>
          <span>{roleLabel}</span>
        </div>
        <div className="profile-status">
          <span className="status-dot"></span>
          Account
        </div>
      </div>

      {message && (
        <div className="profile-success" role="status">
          <span>✓</span>
          {message}
        </div>
      )}

      {error && (
        <div className="profile-error" role="alert">
          <span>!</span>
          {error}
        </div>
      )}

      <div className="profile-layout">
        <section className="profile-card">
          <div className="card-header">
            <div>
              <h2>Personal Information</h2>
              <p>Update the details associated with your RentDocs account.</p>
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
                  maxLength={100}
                  autoComplete="given-name"
                  required
                />
              </label>

              <label>
                Last Name
                <input
                  type="text"
                  name="lastName"
                  value={profile.lastName}
                  onChange={handleChange}
                  maxLength={100}
                  autoComplete="family-name"
                  required
                />
              </label>

              <label>
                Email Address
                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </label>

              <label>
                Phone Number
                <input
                  type="tel"
                  name="phone"
                  value={profile.phone}
                  onChange={handleChange}
                  maxLength={30}
                  autoComplete="tel"
                />
              </label>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="primary-button"
                disabled={saving || !profile.id}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </section>

        <section className="profile-card">
          <div className="card-header">
            <div>
              <h2>Account Information</h2>
              <p>Your current RentDocs account details.</p>
            </div>
          </div>

          <div className="account-information">
            <div className="account-row">
              <span>Account Type</span>
              <strong>{roleLabel}</strong>
            </div>
            <div className="account-row">
              <span>Account ID</span>
              <strong>{profile.id ?? "Unavailable"}</strong>
            </div>
            <div className="account-row">
              <span>Email</span>
              <strong>{profile.email || "Not available"}</strong>
            </div>
          </div>
        </section>

        <section className="profile-card security-card">
          <div className="card-header">
            <div>
              <h2>Password and Security</h2>
              <p>Use the password reset process to change a forgotten or existing password.</p>
            </div>
          </div>
          <p>
            For security, password changes are not submitted from this profile
            form. Use the Forgot Password option on the RentDocs sign-in page.
          </p>
          <div className="form-actions">
            <a className="primary-button" href="/forgot-password">
              Reset Password
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Profile;
