import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Settings.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:4000/api"
).replace(/\/+$/, "");

const emptyProfile = {
  id: null,
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
};

function getToken() {
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("rentdocs_token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("authToken")
  );
}

function getAuthHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function Settings() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState("profile");
  const [profile, setProfile] = useState(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      if (!getToken()) {
        if (active) {
          setError("Your session has expired. Please sign in again.");
          setLoading(false);
        }
        return;
      }

      try {
        const response = await axios.get(`${API_URL}/users/me`, {
          headers: getAuthHeaders(),
        });
        const user = response.data?.data || response.data?.user || response.data;

        if (active) {
          setProfile({
            id: user?.id ?? null,
            firstName: user?.firstName || "",
            lastName: user?.lastName || "",
            email: user?.email || "",
            phone: user?.phone || "",
          });
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load your account settings."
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

  const handleProfileChange = (event) => {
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
      setError("Your account could not be identified. Please sign in again.");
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
        { headers: getAuthHeaders() }
      );

      const updated = response.data?.data || response.data?.user || response.data;
      setProfile((current) => ({
        ...current,
        firstName: updated?.firstName ?? current.firstName,
        lastName: updated?.lastName ?? current.lastName,
        email: updated?.email ?? current.email,
        phone: updated?.phone ?? current.phone,
      }));
      setMessage("Your profile information has been saved.");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Your profile could not be saved. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleExportData = async () => {
    setError("");
    setMessage("");
    setExporting(true);
    try {
      const response = await axios.get(`${API_URL}/users/me/export`, {
        headers: getAuthHeaders(),
        responseType: "blob",
      });
      const blob = new Blob([response.data], {
        type: "application/json;charset=utf-8",
      });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `rentdocs-data-export-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
      setMessage("Your account data export has been downloaded.");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to export your data. Please try again."
      );
    } finally {
      setExporting(false);
    }
  };

  const handleLogout = () => {
    [
      "token",
      "rentdocs_token",
      "accessToken",
      "authToken",
      "user",
      "rentdocs_user",
    ].forEach((key) => localStorage.removeItem(key));

    sessionStorage.clear();
    navigate("/login", { replace: true });
  };

  const renderProfile = () => (
    <section className="settings-card">
      <div className="settings-card-header">
        <h2>Profile Information</h2>
        <p>Update the personal information associated with your account.</p>
      </div>
      <div className="settings-card-body">
        <div className="profile-top">
          <div className="profile-avatar">
            {profile.firstName || profile.lastName
              ? `${profile.firstName.charAt(0)}${profile.lastName
                  .charAt(0)}`.toUpperCase()
              : "U"}
          </div>
          <div>
            <h3>
              {`${profile.firstName} ${profile.lastName}`.trim() ||
                "Your account"}
            </h3>
            <p>{profile.email}</p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile}>
          <div className="settings-form-grid">
            <label>
              First Name
              <input
                name="firstName"
                value={profile.firstName}
                onChange={handleProfileChange}
                maxLength={100}
                autoComplete="given-name"
                required
              />
            </label>
            <label>
              Last Name
              <input
                name="lastName"
                value={profile.lastName}
                onChange={handleProfileChange}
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
                onChange={handleProfileChange}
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
                onChange={handleProfileChange}
                maxLength={30}
                autoComplete="tel"
              />
            </label>
          </div>
          <div className="settings-actions">
            <button
              className="settings-save-button"
              type="submit"
              disabled={saving || loading || !profile.id}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );

  const renderRentPreferences = () => (
    <section className="settings-card">
      <div className="settings-card-header">
        <h2>Rent Preferences</h2>
        <p>Default rent-cycle preferences for your account.</p>
      </div>
      <div className="settings-card-body">
        <p>
          Rent-cycle preferences are not yet stored by the RentDocs backend.
          This option will become available when account preferences have a
          dedicated, persistent settings endpoint.
        </p>
      </div>
    </section>
  );

  const renderNotifications = () => (
    <section className="settings-card">
      <div className="settings-card-header">
        <h2>Notifications</h2>
        <p>Manage notifications for important rental events.</p>
      </div>
      <div className="settings-card-body">
        <p>
          Notification preferences are not yet connected to persistent account
          settings or a notification delivery service. No changes are being
          saved from this screen at present.
        </p>
      </div>
    </section>
  );

  const renderSecurity = () => (
    <section className="settings-card">
      <div className="settings-card-header">
        <h2>Security</h2>
        <p>Manage access to your RentDocs account.</p>
      </div>
      <div className="settings-card-body">
        <div className="security-action">
          <div>
            <strong>Change Password</strong>
            <span>Request a secure password-reset link by email.</span>
          </div>
          <button
            type="button"
            className="security-button"
            onClick={() => navigate("/forgot-password")}
          >
            Reset Password
          </button>
        </div>
        <div className="security-action">
          <div>
            <strong>Log Out</strong>
            <span>Sign out of RentDocs on this device.</span>
          </div>
          <button
            type="button"
            className="security-button"
            onClick={handleLogout}
          >
            Log Out
          </button>
        </div>
        <div className="security-action">
          <div>
            <strong>Download My Data</strong>
            <span>
              Download a JSON copy of your account information and associated
              RentDocs records.
            </span>
          </div>
          <button
            type="button"
            className="security-button"
            onClick={handleExportData}
            disabled={exporting}
          >
            {exporting ? "Preparing..." : "Download Data"}
          </button>
        </div>
        <div className="security-action">
          <div>
            <strong>Delete Account</strong>
            <span>
              Submit an account deletion request. You will need to verify your
              email address. Your account will not be deleted automatically;
              the request is reviewed because some property, tenancy, payment
              and document records may need to be retained or transferred.
            </span>
          </div>
          <button
            type="button"
            className="security-button danger"
            onClick={() => navigate("/delete-account")}
          >
            Request Account Deletion
          </button>
        </div>
      </div>
    </section>
  );

  const renderLegalPrivacy = () => (
    <section className="settings-card">
      <div className="settings-card-header">
        <h2>Legal &amp; Privacy</h2>
        <p>Review RentDocs policies and manage your personal data requests.</p>
      </div>
      <div className="settings-card-body">
        <div className="security-action">
          <div>
            <strong>Privacy Policy</strong>
            <span>How RentDocs handles personal information and privacy requests.</span>
          </div>
          <Link className="security-button" to="/privacy">
            View Policy
          </Link>
        </div>
        <div className="security-action">
          <div>
            <strong>Terms and Conditions</strong>
            <span>The terms that apply when using RentDocs.</span>
          </div>
          <Link className="security-button" to="/terms">
            View Terms
          </Link>
        </div>
        <div className="security-action">
          <div>
            <strong>Cookie and Device Storage Policy</strong>
            <span>Information about browser storage and device technologies.</span>
          </div>
          <Link className="security-button" to="/cookie-policy">
            View Policy
          </Link>
        </div>
        <div className="security-action">
          <div>
            <strong>Data Rights and Requests</strong>
            <span>How to request access, correction, a copy or deletion of data.</span>
          </div>
          <Link className="security-button" to="/data-rights">
            View Policy
          </Link>
        </div>
        <div className="security-action">
          <div>
            <strong>Data Security and Retention</strong>
            <span>Information about safeguards and how long records may be kept.</span>
          </div>
          <Link className="security-button" to="/security-retention">
            View Policy
          </Link>
        </div>
        <div className="security-action">
          <div>
            <strong>Delete Account</strong>
            <span>Start an account deletion request and verify your email.</span>
          </div>
          <Link className="security-button danger" to="/delete-account">
            Request Deletion
          </Link>
        </div>
        <p className="settings-legal-note">
          These policy pages are drafts and require review against RentDocs'
          actual operations before public launch.
        </p>
      </div>
    </section>
  );

  const content = {
    profile: renderProfile,
    rent: renderRentPreferences,
    notifications: renderNotifications,
    security: renderSecurity,
    legal: renderLegalPrivacy,
  };

  if (loading) {
    return (
      <div className="settings-page">
        <p>Loading your settings...</p>
      </div>
    );
  }

  return (
    <div className="settings-page">
      <div className="settings-header">
        <h1>Settings</h1>
        <p>Manage your RentDocs account and preferences.</p>
      </div>

      {message && (
        <div className="profile-success" role="status">
          {message}
        </div>
      )}
      {error && (
        <div className="profile-error" role="alert">
          {error}
        </div>
      )}

      <div className="settings-layout">
        <aside className="settings-nav" aria-label="Settings sections">
          <button
            type="button"
            className={`settings-nav-button ${
              activeSection === "profile" ? "active" : ""
            }`}
            onClick={() => setActiveSection("profile")}
          >
            👤 Profile
          </button>
          <button
            type="button"
            className={`settings-nav-button ${
              activeSection === "rent" ? "active" : ""
            }`}
            onClick={() => setActiveSection("rent")}
          >
            💰 Rent Preferences
          </button>
          <button
            type="button"
            className={`settings-nav-button ${
              activeSection === "notifications" ? "active" : ""
            }`}
            onClick={() => setActiveSection("notifications")}
          >
            🔔 Notifications
          </button>
          <button
            type="button"
            className={`settings-nav-button ${
              activeSection === "security" ? "active" : ""
            }`}
            onClick={() => setActiveSection("security")}
          >
            🔐 Security
          </button>
          <button
            type="button"
            className={`settings-nav-button ${
              activeSection === "legal" ? "active" : ""
            }`}
            onClick={() => setActiveSection("legal")}
          >
            ⚖️ Legal &amp; Privacy
          </button>
        </aside>
        <main className="settings-content">{content[activeSection]()}</main>
      </div>
    </div>
  );
}

export default Settings;
