import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

const API_URL = "http://localhost:4000/api";

function Dashboard() {
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);
  const [tenants, setTenants] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getToken = () => {
    return (
      localStorage.getItem("rentdocs_token") ||
      localStorage.getItem("token") ||
      localStorage.getItem("accessToken") ||
      localStorage.getItem("authToken")
    );
  };

  const loadDashboard = async () => {
    const token = getToken();

    if (!token) {
      setError("Authentication required. Please log in again.");
      setLoading(false);
      return;
    }

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };

    setLoading(true);
    setError("");

    try {
      /*
       * Load properties separately.
       * A tenants error should NOT prevent properties
       * from appearing on the dashboard.
       */
      try {
        const propertiesResponse = await axios.get(
          `${API_URL}/properties`,
          config
        );

        const propertyData = propertiesResponse.data?.data || [];

        setProperties(
          Array.isArray(propertyData) ? propertyData : []
        );
      } catch (propertyError) {
        console.error(
          "Error loading properties:",
          propertyError
        );

        if (propertyError.response?.status === 401) {
          setError(
            "Your session has expired. Please log in again."
          );
        } else {
          setError(
            propertyError.response?.data?.message ||
              "Unable to load properties."
          );
        }
      }

      /*
       * Load tenants separately.
       * If this fails, the properties section still works.
       */
      try {
        const tenantsResponse = await axios.get(
          `${API_URL}/tenants`,
          config
        );

        const tenantData = tenantsResponse.data?.data || [];

        setTenants(
          Array.isArray(tenantData) ? tenantData : []
        );
      } catch (tenantError) {
        console.error(
          "Error loading tenants:",
          tenantError
        );

        /*
         * We don't replace the whole dashboard with an error
         * just because tenants failed to load.
         */
        setTenants([]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const propertyCount = properties.length;
  const tenantCount = tenants.length;

  const recentProperties = properties.slice(0, 5);

  return (
    <div className="dashboard-page">
      {/* HEADER */}
      <div className="dashboard-header">
        <div>
          <h1>Dashboard</h1>

          <p>
            Welcome back. Here is an overview of your
            property portfolio.
          </p>
        </div>

        <button
          type="button"
          className="dashboard-primary-button"
          onClick={() => navigate("/properties")}
        >
          + Add Property
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div className="dashboard-error">
          {error}
        </div>
      )}

      {/* STAT CARDS */}
      <div className="dashboard-stats">
        <div className="dashboard-stat-card">
          <div className="dashboard-stat-content">
            <span className="dashboard-stat-label">
              Total Properties
            </span>

            <strong className="dashboard-stat-value">
              {loading ? "..." : propertyCount}
            </strong>

            <span className="dashboard-stat-description">
              Properties in your portfolio
            </span>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-content">
            <span className="dashboard-stat-label">
              Total Tenants
            </span>

            <strong className="dashboard-stat-value">
              {loading ? "..." : tenantCount}
            </strong>

            <span className="dashboard-stat-description">
              Tenants in your account
            </span>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-content">
            <span className="dashboard-stat-label">
              Rent Collected
            </span>

            <strong className="dashboard-stat-value">
              £0.00
            </strong>

            <span className="dashboard-stat-description">
              This month
            </span>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-content">
            <span className="dashboard-stat-label">
              Outstanding Rent
            </span>

            <strong className="dashboard-stat-value">
              £0.00
            </strong>

            <span className="dashboard-stat-description">
              Currently outstanding
            </span>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="dashboard-content-grid">
        {/* PROPERTIES */}
        <section className="dashboard-card">
          <div className="dashboard-card-header">
            <div>
              <h2>Your Properties</h2>

              <p>
                Properties currently registered in
                RentDocs.
              </p>
            </div>

            <button
              type="button"
              className="dashboard-link-button"
              onClick={() => navigate("/properties")}
            >
              View all
            </button>
          </div>

          {loading ? (
            <div className="dashboard-empty-state">
              Loading properties...
            </div>
          ) : recentProperties.length === 0 ? (
            <div className="dashboard-empty-state">
              <h3>No properties yet</h3>

              <p>
                Add your first property to start
                managing your portfolio.
              </p>

              <button
                type="button"
                className="dashboard-primary-button"
                onClick={() => navigate("/properties")}
              >
                Add Property
              </button>
            </div>
          ) : (
            <div className="dashboard-property-list">
              {recentProperties.map((property) => (
                <div
                  className="dashboard-property-item"
                  key={property.id}
                >
                  <div className="dashboard-property-icon">
                    🏠
                  </div>

                  <div className="dashboard-property-info">
                    <h3>
                      {property.title ||
                        "Untitled Property"}
                    </h3>

                    <p>
                      {property.address ||
                        "No address provided"}
                    </p>

                    <span>
                      {property.city ||
                        "City not provided"}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="dashboard-view-button"
                    onClick={() =>
                      navigate(
                        `/properties/${property.id}`
                      )
                    }
                  >
                    View
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* QUICK ACTIONS */}
        <section className="dashboard-card">
          <div className="dashboard-card-header">
            <div>
              <h2>Quick Actions</h2>

              <p>
                Manage your property portfolio.
              </p>
            </div>
          </div>

          <div className="dashboard-quick-actions">
            <button
              type="button"
              onClick={() => navigate("/properties")}
            >
              <span>🏠</span>

              <div>
                <strong>Properties</strong>

                <small>
                  Manage your properties
                </small>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate("/tenants")}
            >
              <span>👤</span>

              <div>
                <strong>Tenants</strong>

                <small>
                  Manage your tenants
                </small>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate("/tenancies")}
            >
              <span>📄</span>

              <div>
                <strong>Tenancies</strong>

                <small>
                  Manage active tenancies
                </small>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate("/payments")}
            >
              <span>💳</span>

              <div>
                <strong>Payments</strong>

                <small>
                  Track rent payments
                </small>
              </div>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Dashboard;