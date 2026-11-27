
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import "./PropertyDetails.css";

const initialForm = {
  title: "",
  address: "",
  city: "",
  postcode: "",
  propertyType: "house",
  bedrooms: "",
  monthlyRent: "",
  description: "",
};

const formatCurrency = (value) => {
  if (value === null || value === undefined || value === "") {
    return "Not specified";
  }

  return Number(value).toLocaleString("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const formatPropertyType = (value) => {
  if (!value) return "Not specified";

  return value.charAt(0).toUpperCase() + value.slice(1);
};

const PropertyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [property, setProperty] = useState(null);
  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getToken = () =>
    localStorage.getItem("rentdocs_token") ||
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("authToken");

  const loadProperty = async () => {
    try {
      setLoading(true);
      setError("");

      if (!getToken()) {
        navigate("/login");
        return;
      }

      const response = await api.get(`/properties/${id}`);
      const propertyData = response.data?.data;

      if (!propertyData) {
        setError("Property information could not be found.");
        return;
      }

      setProperty(propertyData);

      setForm({
        title: propertyData.title || "",
        address: propertyData.address || "",
        city: propertyData.city || "",
        postcode: propertyData.postcode || "",
        propertyType: propertyData.propertyType || "house",
        bedrooms: propertyData.bedrooms ?? "",
        monthlyRent: propertyData.monthlyRent ?? "",
        description: propertyData.description || "",
      });
    } catch (err) {
      console.error("Error loading property:", err);

      if (err.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to load property details."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProperty();
  }, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleEdit = () => {
    setError("");
    setSuccess("");
    setEditing(true);
  };

  const handleCancelEdit = () => {
    setEditing(false);
    setError("");

    if (property) {
      setForm({
        title: property.title || "",
        address: property.address || "",
        city: property.city || "",
        postcode: property.postcode || "",
        propertyType: property.propertyType || "house",
        bedrooms: property.bedrooms ?? "",
        monthlyRent: property.monthlyRent ?? "",
        description: property.description || "",
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.title.trim()) {
      setError("Property title is required.");
      return;
    }

    if (!form.address.trim()) {
      setError("Property address is required.");
      return;
    }

    try {
      setSaving(true);

      if (!getToken()) {
        navigate("/login");
        return;
      }

      const payload = {
        title: form.title.trim(),
        address: form.address.trim(),
        city: form.city.trim() || undefined,
        postcode: form.postcode.trim() || undefined,
        propertyType: form.propertyType,
        bedrooms:
          form.bedrooms !== ""
            ? Number(form.bedrooms)
            : undefined,
        monthlyRent:
          form.monthlyRent !== ""
            ? Number(form.monthlyRent)
            : undefined,
        description: form.description.trim() || undefined,
      };

      const response = await api.put(
        `/properties/${id}`,
        payload
      );

      const updatedProperty = response.data?.data;

      if (updatedProperty) {
        setProperty(updatedProperty);
      } else {
        await loadProperty();
      }

      setEditing(false);
      setSuccess("Property updated successfully.");
    } catch (err) {
      console.error("Error updating property:", err);

      if (err.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else if (err.response?.status === 400) {
        const validationErrors = err.response?.data?.errors;

        setError(
          Array.isArray(validationErrors)
            ? validationErrors.map((item) => item.message).join(" ")
            : err.response?.data?.message ||
                "Please check the property information."
        );
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to update property."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this property? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setError("");

      if (!getToken()) {
        navigate("/login");
        return;
      }

      await api.delete(`/properties/${id}`);

      navigate("/properties", {
        replace: true,
        state: { message: "Property deleted successfully." },
      });
    } catch (err) {
      console.error("Error deleting property:", err);

      setError(
        err.response?.data?.message ||
          "Unable to delete property."
      );
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="property-details-page">
        <div className="property-loading">
          <div className="property-loading-spinner" />
          <p>Loading property details...</p>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="property-details-page">
        <Link to="/properties" className="property-back-link">
          ← Back to Properties
        </Link>

        <div className="property-error-state">
          <div className="property-state-icon">!</div>
          <h2>Property not found</h2>
          <p>
            {error || "We couldn't find the requested property."}
          </p>
          <Link to="/properties" className="property-primary-button">
            Return to Properties
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="property-details-page">
      <div className="property-details-topbar">
        <Link to="/properties" className="property-back-link">
          <span>←</span> Back to Properties
        </Link>

        <span className="property-reference">
          PROPERTY #{property.id}
        </span>
      </div>

      <div className="property-details-heading">
        <div>
          <span className="property-eyebrow">
            PROPERTY MANAGEMENT
          </span>

          <h1>{property.title}</h1>

          <p className="property-heading-address">
            <span>⌖</span>
            {property.address}
            {property.city ? `, ${property.city}` : ""}
            {property.postcode ? `, ${property.postcode}` : ""}
          </p>
        </div>

        <div className="property-heading-actions">
          {!editing && (
            <>
              <button
                type="button"
                className="property-edit-button"
                onClick={handleEdit}
              >
                Edit Property
              </button>

              <button
                type="button"
                className="property-delete-button"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="property-alert property-alert-error">
          {error}
        </div>
      )}

      {success && (
        <div className="property-alert property-alert-success">
          {success}
        </div>
      )}

      {editing ? (
        <section className="property-panel property-edit-panel">
          <div className="property-panel-heading">
            <div>
              <h2>Edit Property</h2>
              <p>Update your property's information below.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="property-form-grid">
              <div className="property-form-field">
                <label htmlFor="title">Property Title *</label>
                <input
                  id="title"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                  maxLength="255"
                />
              </div>

              <div className="property-form-field">
                <label htmlFor="propertyType">Property Type</label>
                <select
                  id="propertyType"
                  name="propertyType"
                  value={form.propertyType}
                  onChange={handleChange}
                >
                  <option value="house">House</option>
                  <option value="flat">Flat</option>
                  <option value="bungalow">Bungalow</option>
                  <option value="room">Room</option>
                  <option value="studio">Studio</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="property-form-field property-form-full">
                <label htmlFor="address">Address *</label>
                <input
                  id="address"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="property-form-field">
                <label htmlFor="city">City</label>
                <input
                  id="city"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                />
              </div>

              <div className="property-form-field">
                <label htmlFor="postcode">Postcode</label>
                <input
                  id="postcode"
                  name="postcode"
                  value={form.postcode}
                  onChange={handleChange}
                  maxLength="20"
                />
              </div>

              <div className="property-form-field">
                <label htmlFor="bedrooms">Bedrooms</label>
                <input
                  id="bedrooms"
                  name="bedrooms"
                  type="number"
                  min="0"
                  value={form.bedrooms}
                  onChange={handleChange}
                />
              </div>

              <div className="property-form-field">
                <label htmlFor="monthlyRent">Monthly Rent (£)</label>
                <input
                  id="monthlyRent"
                  name="monthlyRent"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.monthlyRent}
                  onChange={handleChange}
                />
              </div>

              <div className="property-form-field property-form-full">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  rows="5"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Add details about this property..."
                />
              </div>
            </div>

            <div className="property-form-actions">
              <button
                type="button"
                className="property-cancel-button"
                onClick={handleCancelEdit}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="property-primary-button"
                disabled={saving}
              >
                {saving ? "Saving Changes..." : "Save Changes"}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <>
          <section className="property-summary-grid">
            <article className="property-summary-card property-rent-card">
              <span className="property-summary-icon">£</span>
              <span className="property-summary-label">
                MONTHLY RENT
              </span>
              <strong>
                {formatCurrency(property.monthlyRent)}
              </strong>
              <small>Rental amount per month</small>
            </article>

            <article className="property-summary-card">
              <span className="property-summary-icon">⌂</span>
              <span className="property-summary-label">
                PROPERTY TYPE
              </span>
              <strong>
                {formatPropertyType(property.propertyType)}
              </strong>
              <small>Property classification</small>
            </article>

            <article className="property-summary-card">
              <span className="property-summary-icon">▦</span>
              <span className="property-summary-label">
                BEDROOMS
              </span>
              <strong>{property.bedrooms ?? "—"}</strong>
              <small>Number of bedrooms</small>
            </article>

            <article className="property-summary-card">
              <span className="property-summary-icon">ID</span>
              <span className="property-summary-label">
                PROPERTY REFERENCE
              </span>
              <strong>#{property.id}</strong>
              <small>Unique property reference</small>
            </article>
          </section>

          <section className="property-panel">
            <div className="property-panel-heading">
              <div>
                <h2>Property Information</h2>
                <p>Details and specifications for this property.</p>
              </div>

              <span className="property-panel-badge">
                Property Record
              </span>
            </div>

            <div className="property-information-grid">
              <div className="property-information-item">
                <span>Property Name</span>
                <strong>{property.title || "Not specified"}</strong>
              </div>

              <div className="property-information-item">
                <span>Property Type</span>
                <strong>
                  {formatPropertyType(property.propertyType)}
                </strong>
              </div>

              <div className="property-information-item">
                <span>Street Address</span>
                <strong>{property.address || "Not specified"}</strong>
              </div>

              <div className="property-information-item">
                <span>City</span>
                <strong>{property.city || "Not specified"}</strong>
              </div>

              <div className="property-information-item">
                <span>Postcode</span>
                <strong>{property.postcode || "Not specified"}</strong>
              </div>

              <div className="property-information-item">
                <span>Bedrooms</span>
                <strong>{property.bedrooms ?? "Not specified"}</strong>
              </div>

              <div className="property-information-item">
                <span>Monthly Rent</span>
                <strong>{formatCurrency(property.monthlyRent)}</strong>
              </div>

              <div className="property-information-item">
                <span>Date Added</span>
                <strong>
                  {property.createdAt
                    ? new Date(property.createdAt).toLocaleDateString(
                        "en-GB",
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        }
                      )
                    : "Not available"}
                </strong>
              </div>
            </div>

            <div className="property-description">
              <span>PROPERTY DESCRIPTION</span>
              <p>
                {property.description ||
                  "No description has been added for this property yet."}
              </p>
            </div>
          </section>

          <section className="property-panel property-management-panel">
            <div className="property-panel-heading">
              <div>
                <h2>Property Management</h2>
                <p>
                  Manage the records and activities associated with
                  this property.
                </p>
              </div>
            </div>

            <div className="property-management-grid">
              <div className="property-management-item">
                <span className="management-icon">♙</span>
                <div>
                  <strong>Tenants & Tenancies</strong>
                  <p>
                    Tenant records will appear here when connected.
                  </p>
                </div>
                <span className="management-status">Not connected</span>
              </div>

              <div className="property-management-item">
                <span className="management-icon">£</span>
                <div>
                  <strong>Rent & Payments</strong>
                  <p>
                    View rent records and payment history.
                  </p>
                </div>
                <span className="management-status">Not connected</span>
              </div>

              <div className="property-management-item">
                <span className="management-icon">⚒</span>
                <div>
                  <strong>Maintenance</strong>
                  <p>
                    Track repairs and maintenance requests.
                  </p>
                </div>
                <span className="management-status">Not connected</span>
              </div>

              <div className="property-management-item">
                <span className="management-icon">▤</span>
                <div>
                  <strong>Property Documents</strong>
                  <p>
                    Keep property-related documents organized.
                  </p>
                </div>
                <span className="management-status">Not connected</span>
              </div>
            </div>
          </section>

          <div className="property-bottom-actions">
            <Link to="/properties" className="property-cancel-button">
              ← Back to Properties
            </Link>

            <button
              type="button"
              className="property-primary-button"
              onClick={handleEdit}
            >
              Edit Property
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default PropertyDetails;
