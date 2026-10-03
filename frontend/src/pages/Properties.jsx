import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "./Properties.css";

const API_URL = "http://localhost:4000/api";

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

function Properties() {
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);
  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [showForm, setShowForm] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getToken = () => {
    return (
      localStorage.getItem("rentdocs_token") ||
      localStorage.getItem("token") ||
      localStorage.getItem("accessToken") ||
      localStorage.getItem("authToken")
    );
  };

  const loadProperties = async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await axios.get(`${API_URL}/properties`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const propertyData = response.data?.data || [];

      setProperties(
        Array.isArray(propertyData) ? propertyData : []
      );
    } catch (err) {
      console.error("Error loading properties:", err);

      if (err.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to load your properties."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProperties();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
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

      const token = getToken();

      if (!token) {
        navigate("/login");
        return;
      }

      const payload = {
        title: form.title.trim(),
        address: form.address.trim(),
        city: form.city.trim() || undefined,
        postcode: form.postcode.trim() || undefined,
        propertyType: form.propertyType || undefined,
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

      const response = await axios.post(
        `${API_URL}/properties`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const newProperty = response.data?.data;

      if (newProperty) {
        setProperties((previous) => [
          newProperty,
          ...previous,
        ]);
      } else {
        await loadProperties();
      }

      setForm(initialForm);
      setShowForm(false);

      setSuccess("Property added successfully.");
    } catch (err) {
      console.error("Error creating property:", err);

      if (err.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else if (err.response?.status === 400) {
        const validationErrors = err.response?.data?.errors;

        if (Array.isArray(validationErrors)) {
          setError(
            validationErrors
              .map((item) => item.message)
              .join(" ")
          );
        } else {
          setError(
            err.response?.data?.message ||
              "Please check the property information."
          );
        }
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to save property."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (propertyId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this property?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(propertyId);
      setError("");
      setSuccess("");

      const token = getToken();

      if (!token) {
        navigate("/login");
        return;
      }

      await axios.delete(
        `${API_URL}/properties/${propertyId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setProperties((previous) =>
        previous.filter(
          (property) => property.id !== propertyId
        )
      );

      setSuccess("Property deleted successfully.");
    } catch (err) {
      console.error("Error deleting property:", err);

      if (err.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to delete property."
        );
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="properties-page">
      <div className="properties-header">
        <div>
          <h1>Properties</h1>
          <p>
            Manage all the properties in your RentDocs portfolio.
          </p>
        </div>

        <button
          type="button"
          className="properties-primary-button"
          onClick={() => {
            setShowForm((previous) => !previous);
            setError("");
            setSuccess("");
          }}
        >
          {showForm ? "Close Form" : "+ Add Property"}
        </button>
      </div>

      {error && (
        <div className="properties-message properties-message-error">
          {error}
        </div>
      )}

      {success && (
        <div className="properties-message properties-message-success">
          {success}
        </div>
      )}

      {showForm && (
        <section className="properties-form-card">
          <div className="properties-form-header">
            <div>
              <h2>Add New Property</h2>
              <p>
                Enter the details of the property you want to manage.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="properties-form-grid">
              <div className="properties-form-group">
                <label htmlFor="title">
                  Property Title *
                </label>

                <input
                  id="title"
                  name="title"
                  type="text"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. My First Property"
                  required
                />
              </div>

              <div className="properties-form-group">
                <label htmlFor="propertyType">
                  Property Type
                </label>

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

              <div className="properties-form-group properties-form-group-full">
                <label htmlFor="address">
                  Address *
                </label>

                <input
                  id="address"
                  name="address"
                  type="text"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="e.g. 10 High Street"
                  required
                />
              </div>

              <div className="properties-form-group">
                <label htmlFor="city">
                  City
                </label>

                <input
                  id="city"
                  name="city"
                  type="text"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="e.g. Derby"
                />
              </div>

              <div className="properties-form-group">
                <label htmlFor="postcode">
                  Postcode
                </label>

                <input
                  id="postcode"
                  name="postcode"
                  type="text"
                  value={form.postcode}
                  onChange={handleChange}
                  placeholder="e.g. DE1 1AA"
                />
              </div>

              <div className="properties-form-group">
                <label htmlFor="bedrooms">
                  Bedrooms
                </label>

                <input
                  id="bedrooms"
                  name="bedrooms"
                  type="number"
                  min="0"
                  value={form.bedrooms}
                  onChange={handleChange}
                  placeholder="e.g. 3"
                />
              </div>

              <div className="properties-form-group">
                <label htmlFor="monthlyRent">
                  Monthly Rent
                </label>

                <input
                  id="monthlyRent"
                  name="monthlyRent"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.monthlyRent}
                  onChange={handleChange}
                  placeholder="e.g. 1200"
                />
              </div>

              <div className="properties-form-group properties-form-group-full">
                <label htmlFor="description">
                  Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Add any useful information about this property..."
                  rows="4"
                />
              </div>
            </div>

            <div className="properties-form-actions">
              <button
                type="button"
                className="properties-cancel-button"
                onClick={() => {
                  setShowForm(false);
                  setForm(initialForm);
                  setError("");
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="properties-primary-button"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Property"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="properties-list-card">
        <div className="properties-list-header">
          <div>
            <h2>Your Properties</h2>
            <p>
              {properties.length}{" "}
              {properties.length === 1
                ? "property"
                : "properties"}{" "}
              in your portfolio
            </p>
          </div>
        </div>

        {loading ? (
          <div className="properties-empty-state">
            <p>Loading your properties...</p>
          </div>
        ) : properties.length === 0 ? (
          <div className="properties-empty-state">
            <div className="properties-empty-icon">
              🏠
            </div>

            <h3>No properties yet</h3>

            <p>
              Add your first property to start managing
              your portfolio.
            </p>

            <button
              type="button"
              className="properties-primary-button"
              onClick={() => setShowForm(true)}
            >
              + Add Property
            </button>
          </div>
        ) : (
          <div className="properties-grid">
            {properties.map((property) => (
              <article
                className="property-card"
                key={property.id}
              >
                <div className="property-card-top">
                  <div className="property-card-icon">
                    🏠
                  </div>

                  <span className="property-type-badge">
                    {property.propertyType || "Property"}
                  </span>
                </div>

                <div className="property-card-content">
                  <h3>
                    {property.title || "Untitled Property"}
                  </h3>

                  <p className="property-card-address">
                    {property.address ||
                      "No address provided"}
                  </p>

                  {property.city && (
                    <p className="property-card-location">
                      {property.city}
                      {property.postcode
                        ? `, ${property.postcode}`
                        : ""}
                    </p>
                  )}

                  <div className="property-card-details">
                    <div>
                      <span>Bedrooms</span>
                      <strong>
                        {property.bedrooms ?? "—"}
                      </strong>
                    </div>

                    <div>
                      <span>Monthly Rent</span>
                      <strong>
                        {property.monthlyRent
                          ? `£${Number(
                              property.monthlyRent
                            ).toLocaleString(
                              "en-GB",
                              {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              }
                            )}`
                          : "—"}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="property-card-actions">
                  <button
                    type="button"
                    className="property-view-button"
                    onClick={() =>
                      navigate(
                        `/properties/${property.id}`
                      )
                    }
                  >
                    View
                  </button>

                  <button
                    type="button"
                    className="property-delete-button"
                    onClick={() =>
                      handleDelete(property.id)
                    }
                    disabled={deletingId === property.id}
                  >
                    {deletingId === property.id
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="properties-back-link">
        <Link to="/">
          ← Back to Dashboard
        </Link>
      </div>
    </div>
  );
}

export default Properties;