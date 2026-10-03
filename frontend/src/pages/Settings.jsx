import { useState } from "react";
import "./Settings.css";

function Settings() {
  const [activeSection, setActiveSection] = useState("profile");

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    country: "",
    currency: "",
  });

  const [rentCycle, setRentCycle] = useState("yearly");

  const [notifications, setNotifications] = useState({
    rentDue: true,
    rentExpired: true,
    tenantNotice: true,
    paymentReceived: true,
  });

  const handleProfileChange = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleNotificationChange = (name) => {
    setNotifications((previous) => ({
      ...previous,
      [name]: !previous[name],
    }));
  };

  const handleSave = (event) => {
    event.preventDefault();

    // Backend connection will be added later.
    alert("Settings saved.");
  };

  const renderProfile = () => (
    <div className="settings-card">
      <div className="settings-card-header">
        <h2>Profile Information</h2>
        <p>Manage your personal information and account details.</p>
      </div>

      <div className="settings-card-body">
        <div className="profile-top">
          <div className="profile-avatar">
            {profile.name
              ? profile.name
                  .split(" ")
                  .map((word) => word[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()
              : "JD"}
          </div>

          <div>
            <h3>{profile.name || "Your Name"}</h3>
            <p>Property owner / landlord account</p>
          </div>
        </div>

        <form onSubmit={handleSave}>
          <div className="settings-form-grid">
            <label>
              Full Name
              <input
                type="text"
                name="name"
                value={profile.name}
                onChange={handleProfileChange}
                placeholder="Enter your full name"
              />
            </label>

            <label>
              Email Address
              <input
                type="email"
                name="email"
                value={profile.email}
                onChange={handleProfileChange}
                placeholder="Enter your email"
              />
            </label>

            <label>
              Phone Number
              <input
                type="tel"
                name="phone"
                value={profile.phone}
                onChange={handleProfileChange}
                placeholder="Enter your phone number"
              />
            </label>

            <label>
              Country
              <select
                name="country"
                value={profile.country}
                onChange={handleProfileChange}
              >
                <option value="">Select country</option>
                <option value="Nigeria">Nigeria</option>
                <option value="United Kingdom">United Kingdom</option>
                <option value="United States">United States</option>
                <option value="Canada">Canada</option>
                <option value="Ghana">Ghana</option>
                <option value="Kenya">Kenya</option>
                <option value="South Africa">South Africa</option>
                <option value="Australia">Australia</option>
                <option value="Other">Other</option>
              </select>
            </label>

            <label>
              Currency
              <select
                name="currency"
                value={profile.currency}
                onChange={handleProfileChange}
              >
                <option value="">Select currency</option>
                <option value="NGN">₦ Nigerian Naira</option>
                <option value="GBP">£ British Pound</option>
                <option value="USD">$ US Dollar</option>
                <option value="EUR">€ Euro</option>
                <option value="CAD">$ Canadian Dollar</option>
                <option value="GHS">₵ Ghanaian Cedi</option>
                <option value="KES">KSh Kenyan Shilling</option>
                <option value="ZAR">R South African Rand</option>
                <option value="AUD">$ Australian Dollar</option>
              </select>
            </label>
          </div>

          <div className="settings-actions">
            <button type="submit" className="settings-save-button">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  const renderRentPreferences = () => (
    <div className="settings-card">
      <div className="settings-card-header">
        <h2>Rent Preferences</h2>
        <p>
          Choose the default payment cycle you normally use for your tenants.
        </p>
      </div>

      <div className="settings-card-body">
        <div className="cycle-options">
          <button
            type="button"
            className={`cycle-option ${
              rentCycle === "monthly" ? "active" : ""
            }`}
            onClick={() => setRentCycle("monthly")}
          >
            <strong>Monthly</strong>
            <span>Tenants pay rent every month.</span>
          </button>

          <button
            type="button"
            className={`cycle-option ${rentCycle === "yearly" ? "active" : ""}`}
            onClick={() => setRentCycle("yearly")}
          >
            <strong>Yearly</strong>
            <span>Tenants pay rent once every year.</span>
          </button>
        </div>

        <div className="settings-actions">
          <button
            type="button"
            className="settings-save-button"
            onClick={() => alert("Rent preference saved.")}
          >
            Save Preference
          </button>
        </div>
      </div>
    </div>
  );

  const renderNotifications = () => (
    <div className="settings-card">
      <div className="settings-card-header">
        <h2>Notifications</h2>
        <p>
          Choose which important rental events you want RentDocs to notify you
          about.
        </p>
      </div>

      <div className="settings-card-body">
        <div className="preference-list">
          <div className="preference-row">
            <div className="preference-info">
              <strong>Rent Due Reminders</strong>
              <span>
                Get reminders when a tenant's rent payment is approaching.
              </span>
            </div>

            <label className="settings-toggle">
              <input
                type="checkbox"
                checked={notifications.rentDue}
                onChange={() => handleNotificationChange("rentDue")}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="preference-row">
            <div className="preference-info">
              <strong>Rent Expiry Alerts</strong>
              <span>
                Be alerted when a tenancy or rent period is approaching expiry.
              </span>
            </div>

            <label className="settings-toggle">
              <input
                type="checkbox"
                checked={notifications.rentExpired}
                onChange={() => handleNotificationChange("rentExpired")}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="preference-row">
            <div className="preference-info">
              <strong>Tenant Notices</strong>
              <span>
                Receive alerts when tenants submit move-out or other notices.
              </span>
            </div>

            <label className="settings-toggle">
              <input
                type="checkbox"
                checked={notifications.tenantNotice}
                onChange={() => handleNotificationChange("tenantNotice")}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="preference-row">
            <div className="preference-info">
              <strong>Payment Received</strong>
              <span>
                Get notified when a rent payment is recorded for a tenant.
              </span>
            </div>

            <label className="settings-toggle">
              <input
                type="checkbox"
                checked={notifications.paymentReceived}
                onChange={() => handleNotificationChange("paymentReceived")}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSecurity = () => (
    <>
      <div className="settings-card">
        <div className="settings-card-header">
          <h2>Security</h2>
          <p>Manage your password and account security.</p>
        </div>

        <div className="settings-card-body">
          <div className="security-action">
            <div>
              <strong>Change Password</strong>
              <span>Update the password you use to access RentDocs.</span>
            </div>

            <button
              type="button"
              className="security-button"
              onClick={() => alert("Password change will be connected soon.")}
            >
              Change Password
            </button>
          </div>

          <div className="security-action">
            <div>
              <strong>Log Out</strong>
              <span>Sign out of your RentDocs account on this device.</span>
            </div>

            <button
              type="button"
              className="security-button"
              onClick={() =>
                alert("Logout will be connected to authentication.")
              }
            >
              Log Out
            </button>
          </div>

          <div className="security-action">
            <div>
              <strong>Delete Account</strong>
              <span>
                Permanently delete your account and associated information.
              </span>
            </div>

            <button
              type="button"
              className="security-button danger"
              onClick={() => alert("Account deletion will be connected later.")}
            >
              Delete Account
            </button>
          </div>
        </div>
      </div>
    </>
  );

  const renderContent = () => {
    switch (activeSection) {
      case "profile":
        return renderProfile();

      case "rent":
        return renderRentPreferences();

      case "notifications":
        return renderNotifications();

      case "security":
        return renderSecurity();

      default:
        return renderProfile();
    }
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <h1>Settings</h1>
        <p>Manage your RentDocs account and preferences.</p>
      </div>

      <div className="settings-layout">
        <aside className="settings-nav">
          <button
            type="button"
            className={`settings-nav-button ${
              activeSection === "profile" ? "active" : ""
            }`}
            onClick={() => setActiveSection("profile")}
          >
            <span className="settings-nav-icon">👤</span>
            Profile
          </button>

          <button
            type="button"
            className={`settings-nav-button ${
              activeSection === "rent" ? "active" : ""
            }`}
            onClick={() => setActiveSection("rent")}
          >
            <span className="settings-nav-icon">💰</span>
            Rent Preferences
          </button>

          <button
            type="button"
            className={`settings-nav-button ${
              activeSection === "notifications" ? "active" : ""
            }`}
            onClick={() => setActiveSection("notifications")}
          >
            <span className="settings-nav-icon">🔔</span>
            Notifications
          </button>

          <button
            type="button"
            className={`settings-nav-button ${
              activeSection === "security" ? "active" : ""
            }`}
            onClick={() => setActiveSection("security")}
          >
            <span className="settings-nav-icon">🔐</span>
            Security
          </button>
        </aside>

        <main className="settings-content">{renderContent()}</main>
      </div>
    </div>
  );
}

export default Settings;
