import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import "./AddTenant.css";

const API_URL = "http://localhost:4000/api";

const initialForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  emergencyName: "",
  emergencyPhone: "",
  unitNumber: "",
  entryDate: "",
  rentAmount: "",
  rentFrequency: "monthly/yearly",
  rentDueDay: "1",
  tenancyStartDate: "",
  tenancyEndDate: "",
  notes: "",
};

function AddTenant() {
  const navigate = useNavigate();
  const { propertyId } = useParams();

  const [properties, setProperties] = useState([]);
  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const getToken = () => {
    return (
      localStorage.getItem("token") ||
      localStorage.getItem("accessToken") ||
      localStorage.getItem("authToken")
    );
  };

  const getHeaders = () => {
    const token = getToken();

    return token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {};
  };

  useEffect(() => {
    loadProperties();
  }, []);

  const loadProperties = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_URL}/properties`, {
        headers: getHeaders(),
      });

      const data = response.data;

      const propertyList = Array.isArray(data) ? data : data?.properties || [];

      setProperties(propertyList);

      if (propertyId) {
        const selectedProperty = propertyList.find(
          (property) =>
            String(property.id || property._id || property.propertyId) ===
            String(propertyId),
        );

        if (selectedProperty) {
          setForm((current) => ({
            ...current,
            propertyId:
              selectedProperty.id ||
              selectedProperty._id ||
              selectedProperty.propertyId,
          }));
        }
      }
    } catch (err) {
      console.error("Error loading properties:", err);

      setError(err.response?.data?.message || "Unable to load properties.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleFrequencyChange = (event) => {
    setForm((current) => ({
      ...current,
      rentFrequency: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (!form.firstName.trim()) {
      setError("Please enter the tenant's first name.");
      return;
    }

    if (!form.lastName.trim()) {
      setError("Please enter the tenant's last name.");
      return;
    }

    if (!form.propertyId) {
      setError("Please select a property.");
      return;
    }

    if (!form.rentAmount || Number(form.rentAmount) <= 0) {
      setError("Please enter a valid rent amount.");
      return;
    }

    if (!form.entryDate) {
      setError("Please enter the entry date.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        propertyId: form.propertyId,

        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),

        name: `${form.firstName.trim()} ${form.lastName.trim()}`,

        email: form.email.trim(),
        phone: form.phone.trim(),

        emergencyName: form.emergencyName.trim(),
        emergencyPhone: form.emergencyPhone.trim(),

        unitNumber: form.unitNumber.trim(),

        entryDate: form.entryDate,

        rentAmount: Number(form.rentAmount),

        rentFrequency: form.rentFrequency,

        rentDueDay: Number(form.rentDueDay),

        tenancyStartDate: form.tenancyStartDate || form.entryDate,

        tenancyEndDate: form.tenancyEndDate || null,

        notes: form.notes.trim(),
      };

      const response = await axios.post(`${API_URL}/tenants`, payload, {
        headers: getHeaders(),
      });

      console.log("Tenant created:", response.data);

      navigate(propertyId ? `/properties/${propertyId}` : "/tenants");
    } catch (err) {
      console.error("Error creating tenant:", err);

      setError(err.response?.data?.message || "Unable to add tenant.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="add-tenant-page">
        <div className="loading-card">Loading...</div>
      </div>
    );
  }

  return (
    <div className="add-tenant-page">
      {/* HEADER */}

      <div className="add-tenant-header">
        <div>
          <button
            type="button"
            className="back-button"
            onClick={() => navigate(-1)}
          >
            ← Back
          </button>

          <h1>Add New Tenant</h1>

          <p>Add the tenant's details and tenancy information.</p>
        </div>
      </div>

      {error && <div className="page-error">{error}</div>}

      <form className="tenant-form" onSubmit={handleSubmit}>
        {/* TENANT DETAILS */}

        <div className="form-card">
          <div className="form-card-header">
            <div className="form-number">1</div>

            <div>
              <h2>Tenant Details</h2>
              <p>Enter the tenant's personal and contact information.</p>
            </div>
          </div>

          <div className="form-grid">
            <label>
              First Name *
              <input
                type="text"
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                placeholder="e.g. Jane"
              />
            </label>

            <label>
              Last Name *
              <input
                type="text"
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                placeholder="e.g. Smith"
              />
            </label>

            <label>
              Email Address
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="jane@example.com"
              />
            </label>

            <label>
              Phone Number
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="+234..."
              />
            </label>
          </div>
        </div>

        {/* EMERGENCY CONTACT */}

        <div className="form-card">
          <div className="form-card-header">
            <div className="form-number">2</div>

            <div>
              <h2>Emergency Contact</h2>
              <p>Optional emergency contact information.</p>
            </div>
          </div>

          <div className="form-grid">
            <label>
              Contact Name
              <input
                type="text"
                name="emergencyName"
                value={form.emergencyName}
                onChange={handleChange}
                placeholder="Full name"
              />
            </label>

            <label>
              Contact Phone
              <input
                type="tel"
                name="emergencyPhone"
                value={form.emergencyPhone}
                onChange={handleChange}
                placeholder="Phone number"
              />
            </label>
          </div>
        </div>

        {/* PROPERTY */}

        <div className="form-card">
          <div className="form-card-header">
            <div className="form-number">3</div>

            <div>
              <h2>Property & Unit</h2>
              <p>Assign this tenant to a specific property and unit.</p>
            </div>
          </div>

          <div className="form-grid">
            <label>
              Property *
              <select
                name="propertyId"
                value={form.propertyId}
                onChange={handleChange}
              >
                <option value="">Select property</option>

                {properties.map((property) => {
                  const id = property.id || property._id || property.propertyId;

                  return (
                    <option key={id} value={id}>
                      {property.name ||
                        property.propertyName ||
                        "Unnamed Property"}
                    </option>
                  );
                })}
              </select>
            </label>

            <label>
              Flat / Unit Number
              <input
                type="text"
                name="unitNumber"
                value={form.unitNumber}
                onChange={handleChange}
                placeholder="e.g. Flat 4B"
              />
            </label>
          </div>
        </div>

        {/* TENANCY */}

        <div className="form-card">
          <div className="form-card-header">
            <div className="form-number">4</div>

            <div>
              <h2>Tenancy Information</h2>
              <p>Record when the tenancy starts and the agreed rent.</p>
            </div>
          </div>

          <div className="form-grid">
            <label>
              Entry Date *
              <input
                type="date"
                name="entryDate"
                value={form.entryDate}
                onChange={handleChange}
              />
            </label>

            <label>
              Tenancy Start Date
              <input
                type="date"
                name="tenancyStartDate"
                value={form.tenancyStartDate}
                onChange={handleChange}
              />
            </label>

            <label>
              Tenancy End Date
              <input
                type="date"
                name="tenancyEndDate"
                value={form.tenancyEndDate}
                onChange={handleChange}
              />
            </label>

            <label>
              Rent Amount *
              <input
                type="number"
                name="rentAmount"
                value={form.rentAmount}
                onChange={handleChange}
                placeholder="0.00"
                min="0"
                step="0.01"
              />
            </label>

            <div className="frequency-field">
              <span>Rent Frequency *</span>

              <div className="frequency-options">
                <label
                  className={
                    form.rentFrequency === "monthly"
                      ? "frequency-option active"
                      : "frequency-option"
                  }
                >
                  <input
                    type="radio"
                    name="rentFrequency"
                    value="monthly"
                    checked={form.rentFrequency === "monthly"}
                    onChange={handleFrequencyChange}
                  />
                  <span>Monthly</span>
                </label>

                <label
                  className={
                    form.rentFrequency === "yearly"
                      ? "frequency-option active"
                      : "frequency-option"
                  }
                >
                  <input
                    type="radio"
                    name="rentFrequency"
                    value="yearly"
                    checked={form.rentFrequency === "yearly"}
                    onChange={handleFrequencyChange}
                  />
                  <span>Yearly</span>
                </label>
              </div>
            </div>

            <label>
              Rent Due Day
              <select
                name="rentDueDay"
                value={form.rentDueDay}
                onChange={handleChange}
              >
                {Array.from({ length: 31 }, (_, index) => index + 1).map(
                  (day) => (
                    <option key={day} value={day}>
                      {day}
                      {day === 1
                        ? "st"
                        : day === 2
                          ? "nd"
                          : day === 3
                            ? "rd"
                            : "th"}{" "}
                      of the month
                    </option>
                  ),
                )}
              </select>
            </label>
          </div>
        </div>

        {/* NOTES */}

        <div className="form-card">
          <div className="form-card-header">
            <div className="form-number">5</div>

            <div>
              <h2>Additional Notes</h2>
              <p>Add any useful information about this tenant.</p>
            </div>
          </div>

          <div className="form-grid">
            <label className="full-width">
              Notes
              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                rows="5"
                placeholder="Add additional information..."
              />
            </label>
          </div>
        </div>

        {/* ACTIONS */}

        <div className="form-actions">
          <button
            type="button"
            className="cancel-button"
            onClick={() => navigate(-1)}
            disabled={saving}
          >
            Cancel
          </button>

          <button type="submit" className="primary-button" disabled={saving}>
            {saving ? "Adding Tenant..." : "Add Tenant"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddTenant;
