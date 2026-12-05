import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import "./TenantDetails.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

function TenantDetails() {
  const { id } = useParams();

  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTenant = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(`${API_URL}/tenants/${id}`);

        setTenant(response.data?.tenant || response.data);
      } catch (err) {
        console.error("Failed to fetch tenant:", err);

        setError(
          err.response?.data?.message || "Unable to load tenant details.",
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchTenant();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="tenant-details-page">
        <div className="tenant-details-loading">Loading tenant details...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="tenant-details-page">
        <div className="tenant-details-header">
          <div>
            <Link to="/tenants" className="back-link">
              ← Back to Tenants
            </Link>

            <h1>Tenant Details</h1>
          </div>
        </div>

        <div className="tenant-details-error">
          <h2>Unable to load tenant</h2>
          <p>{error}</p>

          <Link to="/tenants" className="tenant-details-button">
            Back to Tenants
          </Link>
        </div>
      </div>
    );
  }

  if (!tenant) {
    return (
      <div className="tenant-details-page">
        <div className="tenant-details-error">
          <h2>Tenant not found</h2>
          <p>The tenant you're looking for does not exist.</p>

          <Link to="/tenants" className="tenant-details-button">
            Back to Tenants
          </Link>
        </div>
      </div>
    );
  }

  const fullName =
    `${tenant.firstName || ""} ${tenant.lastName || ""}`.trim() ||
    tenant.name ||
    "Unnamed Tenant";

  return (
    <div className="tenant-details-page">
      <div className="tenant-details-header">
        <div>
          <Link to="/tenants" className="back-link">
            ← Back to Tenants
          </Link>

          <h1>{fullName}</h1>
          <p>Tenant information and tenancy details</p>
        </div>
      </div>

      <div className="tenant-details-grid">
        <div className="tenant-details-card">
          <div className="card-header">
            <h2>Personal Information</h2>
          </div>

          <div className="details-list">
            <div className="detail-row">
              <span className="detail-label">First Name</span>
              <span className="detail-value">{tenant.firstName || "—"}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Last Name</span>
              <span className="detail-value">{tenant.lastName || "—"}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Email</span>
              <span className="detail-value">{tenant.email || "—"}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Phone</span>
              <span className="detail-value">{tenant.phone || "—"}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Address</span>
              <span className="detail-value">{tenant.address || "—"}</span>
            </div>
          </div>
        </div>

        <div className="tenant-details-card">
          <div className="card-header">
            <h2>Tenant Status</h2>
          </div>

          <div className="status-section">
            <span className="status-label">Status</span>

            <span
              className={`tenant-status ${
                tenant.status === "inactive" ? "inactive" : "active"
              }`}
            >
              {tenant.status || "active"}
            </span>
          </div>

          <div className="details-list">
            <div className="detail-row">
              <span className="detail-label">Tenant ID</span>
              <span className="detail-value">{tenant.id || id}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Created</span>
              <span className="detail-value">
                {tenant.createdAt
                  ? new Date(tenant.createdAt).toLocaleDateString()
                  : "—"}
              </span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Last Updated</span>
              <span className="detail-value">
                {tenant.updatedAt
                  ? new Date(tenant.updatedAt).toLocaleDateString()
                  : "—"}
              </span>
            </div>
          </div>
        </div>

        <div className="tenant-details-card full-width">
          <div className="card-header">
            <h2>Tenancy</h2>
          </div>

          <div className="empty-tenancy">
            <div className="empty-icon">🏠</div>

            <h3>Tenancy information</h3>

            <p>
              Tenancy information will appear here when this tenant is connected
              to a property and tenancy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TenantDetails;
