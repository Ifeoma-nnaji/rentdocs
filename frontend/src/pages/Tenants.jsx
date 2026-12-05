import { useEffect, useState } from "react";
import axios from "axios";
import "./Tenants.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

const emptyTenant = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  propertyId: "",
  flatNumber: "",
  entryDate: "",
  rentAmount: "",
  paymentFrequency: "monthly",
  rentDueDate: "",
  tenancyExpiryDate: "",
  depositAmount: "",
  notes: "",
};

function Tenants() {
  const [tenants, setTenants] = useState([]);
  const [properties, setProperties] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingTenant, setEditingTenant] = useState(null);

  const [form, setForm] = useState(emptyTenant);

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

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [tenantsResponse, propertiesResponse] = await Promise.all([
        axios.get(`${API_URL}/tenants`, {
          headers: getHeaders(),
        }),
        axios.get(`${API_URL}/properties`, {
          headers: getHeaders(),
        }),
      ]);

      const tenantData = Array.isArray(tenantsResponse.data)
        ? tenantsResponse.data
        : tenantsResponse.data?.tenants || [];

      const propertyData = Array.isArray(propertiesResponse.data)
        ? propertiesResponse.data
        : propertiesResponse.data?.properties || [];

      setTenants(tenantData);
      setProperties(propertyData);
    } catch (err) {
      console.error("Error loading tenants:", err);

      if (err.response?.status === 401) {
        setError("Authentication required");
      } else {
        setError(
          err.response?.data?.message || "Unable to load tenant information.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddModal = () => {
    setEditingTenant(null);
    setForm(emptyTenant);
    setFormError("");
    setShowModal(true);
  };

  const openEditModal = (tenant) => {
    setEditingTenant(tenant);

    setForm({
      firstName: tenant.firstName || "",
      lastName: tenant.lastName || "",
      email: tenant.email || "",
      phone: tenant.phone || "",
      propertyId:
        tenant.propertyId || tenant.property?.id || tenant.property?._id || "",
      flatNumber: tenant.flatNumber || tenant.unitNumber || tenant.unit || "",
      entryDate: tenant.entryDate ? String(tenant.entryDate).slice(0, 10) : "",
      rentAmount:
        tenant.rentAmount !== undefined ? String(tenant.rentAmount) : "",
      paymentFrequency: tenant.paymentFrequency || "monthly",
      rentDueDate:
        tenant.rentDueDate !== undefined ? String(tenant.rentDueDate) : "",
      tenancyExpiryDate: tenant.tenancyExpiryDate
        ? String(tenant.tenancyExpiryDate).slice(0, 10)
        : "",
      depositAmount:
        tenant.depositAmount !== undefined ? String(tenant.depositAmount) : "",
      notes: tenant.notes || "",
    });

    setFormError("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingTenant(null);
    setForm(emptyTenant);
    setFormError("");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (!form.firstName.trim()) {
      return "Please enter the tenant's first name.";
    }

    if (!form.lastName.trim()) {
      return "Please enter the tenant's last name.";
    }

    if (!form.phone.trim() && !form.email.trim()) {
      return "Please provide at least a phone number or email address.";
    }

    if (!form.propertyId) {
      return "Please select a property.";
    }

    if (!form.flatNumber.trim()) {
      return "Please enter the flat or unit number.";
    }

    if (!form.entryDate) {
      return "Please enter the tenancy entry date.";
    }

    if (!form.rentAmount || Number(form.rentAmount) < 0) {
      return "Please enter a valid rent amount.";
    }

    if (!form.rentDueDate) {
      return "Please enter the rent due day.";
    }

    if (!form.tenancyExpiryDate) {
      return "Please enter the tenancy expiry date.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setFormError(validationError);
      return;
    }

    try {
      setSaving(true);
      setFormError("");

      const payload = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),

        propertyId: form.propertyId,

        flatNumber: form.flatNumber.trim(),

        entryDate: form.entryDate,

        rentAmount: Number(form.rentAmount),

        paymentFrequency: form.paymentFrequency,

        rentDueDate: Number(form.rentDueDate),

        tenancyExpiryDate: form.tenancyExpiryDate,

        depositAmount: form.depositAmount ? Number(form.depositAmount) : 0,

        notes: form.notes.trim(),
      };

      if (editingTenant) {
        const tenantId =
          editingTenant.id || editingTenant._id || editingTenant.tenantId;

        const response = await axios.put(
          `${API_URL}/tenants/${tenantId}`,
          payload,
          {
            headers: getHeaders(),
          },
        );

        const updatedTenant = response.data?.tenant || response.data;

        setTenants((current) =>
          current.map((tenant) => {
            const id = tenant.id || tenant._id || tenant.tenantId;

            return id === tenantId ? updatedTenant : tenant;
          }),
        );
      } else {
        const response = await axios.post(`${API_URL}/tenants`, payload, {
          headers: getHeaders(),
        });

        const newTenant = response.data?.tenant || response.data;

        setTenants((current) => [newTenant, ...current]);
      }

      closeModal();
    } catch (err) {
      console.error("Error saving tenant:", err);

      if (err.response?.status === 401) {
        setFormError("Authentication required.");
      } else {
        setFormError(
          err.response?.data?.message ||
            "Unable to save the tenant. Please try again.",
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (tenant) => {
    const tenantId = tenant.id || tenant._id || tenant.tenantId;

    const tenantName =
      `${tenant.firstName || ""} ${tenant.lastName || ""}`.trim() ||
      "this tenant";

    const confirmed = window.confirm(
      `Are you sure you want to delete ${tenantName}?`,
    );

    if (!confirmed) return;

    try {
      setDeleting(tenantId);

      await axios.delete(`${API_URL}/tenants/${tenantId}`, {
        headers: getHeaders(),
      });

      setTenants((current) =>
        current.filter((item) => {
          const id = item.id || item._id || item.tenantId;

          return id !== tenantId;
        }),
      );
    } catch (err) {
      console.error("Error deleting tenant:", err);

      setError(err.response?.data?.message || "Unable to delete tenant.");
    } finally {
      setDeleting(null);
    }
  };

  const getPropertyName = (tenant) => {
    if (tenant.property?.name) {
      return tenant.property.name;
    }

    const propertyId =
      tenant.propertyId || tenant.property?.id || tenant.property?._id;

    const property = properties.find((item) => {
      const id = item.id || item._id || item.propertyId;

      return String(id) === String(propertyId);
    });

    return property?.name || property?.propertyName || "Property not assigned";
  };

  const getTenantName = (tenant) => {
    const fullName = `${tenant.firstName || ""} ${
      tenant.lastName || ""
    }`.trim();

    return fullName || tenant.name || "Unnamed Tenant";
  };

  const getInitials = (tenant) => {
    const first = tenant.firstName?.charAt(0) || "";
    const last = tenant.lastName?.charAt(0) || "";

    return `${first}${last}`.toUpperCase() || "T";
  };

  if (loading) {
    return (
      <div className="tenants-page">
        <div className="welcome-row">
          <div>
            <h1>Tenants</h1>
            <p>
              Manage your tenants and keep track of their tenancy information.
            </p>
          </div>
        </div>

        <div className="loading-card">Loading tenants...</div>
      </div>
    );
  }

  return (
    <div className="tenants-page">
      <div className="welcome-row">
        <div>
          <h1>Tenants</h1>
          <p>
            Manage your tenants and keep track of their tenancy information.
          </p>
        </div>

        <button type="button" className="primary-button" onClick={openAddModal}>
          + Add Tenant
        </button>
      </div>

      {error && <div className="page-error">{error}</div>}

      {tenants.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">♙</div>

          <h3>No tenants yet</h3>

          <p>
            Add your first tenant to start tracking tenancy dates, rent and
            property information.
          </p>

          <button
            type="button"
            className="primary-button"
            onClick={openAddModal}
          >
            + Add Your First Tenant
          </button>
        </div>
      ) : (
        <div className="tenant-list-card">
          <div className="tenant-list-header">
            <div>
              <h2>All Tenants</h2>
              <p>Your current tenant records.</p>
            </div>

            <span>
              {tenants.length} {tenants.length === 1 ? "Tenant" : "Tenants"}
            </span>
          </div>

          <div className="tenant-table">
            <div className="tenant-table-row tenant-table-heading">
              <span>Tenant</span>
              <span>Property / Unit</span>
              <span>Entry Date</span>
              <span>Rent</span>
              <span>Payment</span>
              <span>Expiry</span>
              <span>Action</span>
            </div>

            {tenants.map((tenant) => {
              const tenantId = tenant.id || tenant._id || tenant.tenantId;

              return (
                <div className="tenant-table-row" key={tenantId}>
                  <div className="tenant-person">
                    <div className="tenant-avatar">{getInitials(tenant)}</div>

                    <div>
                      <strong>{getTenantName(tenant)}</strong>

                      <small>
                        {tenant.phone || tenant.email || "No contact details"}
                      </small>
                    </div>
                  </div>

                  <div className="tenant-property">
                    <strong>{getPropertyName(tenant)}</strong>

                    <small>
                      Flat / Unit{" "}
                      {tenant.flatNumber ||
                        tenant.unitNumber ||
                        tenant.unit ||
                        "—"}
                    </small>
                  </div>

                  <div className="tenant-info">
                    {tenant.entryDate
                      ? new Date(tenant.entryDate).toLocaleDateString()
                      : "—"}
                  </div>

                  <div className="tenant-info">
                    <strong>
                      {tenant.currency || ""}
                      {Number(tenant.rentAmount || 0).toLocaleString()}
                    </strong>

                    <small>{tenant.paymentFrequency || "monthly"}</small>
                  </div>

                  <div className="tenant-info">
                    Day {tenant.rentDueDate || "—"}
                  </div>

                  <div className="tenant-info">
                    {tenant.tenancyExpiryDate
                      ? new Date(tenant.tenancyExpiryDate).toLocaleDateString()
                      : "—"}
                  </div>

                  <div className="tenant-actions">
                    <button
                      type="button"
                      className="edit-button"
                      onClick={() => openEditModal(tenant)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="delete-button"
                      disabled={deleting === tenantId}
                      onClick={() => handleDelete(tenant)}
                    >
                      {deleting === tenantId ? "..." : "Delete"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {showModal && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="tenant-modal">
            <div className="modal-header">
              <div>
                <h2>{editingTenant ? "Edit Tenant" : "Add New Tenant"}</h2>

                <p>Add the tenant's details and tenancy information.</p>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={closeModal}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {formError && <div className="form-error">{formError}</div>}

              {/* PERSONAL DETAILS */}

              <div className="form-section">
                <h3>Tenant Details</h3>

                <div className="form-grid">
                  <label>
                    First Name *
                    <input
                      type="text"
                      name="firstName"
                      value={form.firstName}
                      onChange={handleChange}
                      placeholder="Jane"
                    />
                  </label>

                  <label>
                    Last Name *
                    <input
                      type="text"
                      name="lastName"
                      value={form.lastName}
                      onChange={handleChange}
                      placeholder="Doe"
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
                </div>
              </div>

              {/* PROPERTY */}

              <div className="form-section">
                <h3>Property & Unit</h3>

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
                        const id =
                          property.id || property._id || property.propertyId;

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
                    Flat / Unit Number *
                    <input
                      type="text"
                      name="flatNumber"
                      value={form.flatNumber}
                      onChange={handleChange}
                      placeholder="e.g. Flat 4B"
                    />
                  </label>
                </div>
              </div>

              {/* TENANCY */}

              <div className="form-section">
                <h3>Tenancy & Rent</h3>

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
                    Tenancy Expiry Date *
                    <input
                      type="date"
                      name="tenancyExpiryDate"
                      value={form.tenancyExpiryDate}
                      onChange={handleChange}
                    />
                  </label>

                  <label>
                    Rent Amount *
                    <input
                      type="number"
                      name="rentAmount"
                      min="0"
                      step="0.01"
                      value={form.rentAmount}
                      onChange={handleChange}
                      placeholder="0.00"
                    />
                  </label>

                  <label>
                    Payment Frequency *
                    <select
                      name="paymentFrequency"
                      value={form.paymentFrequency}
                      onChange={handleChange}
                    >
                      <option value="monthly">Monthly</option>

                      <option value="yearly">Yearly</option>
                    </select>
                  </label>

                  <label>
                    Rent Due Day *
                    <select
                      name="rentDueDate"
                      value={form.rentDueDate}
                      onChange={handleChange}
                    >
                      <option value="">Select day</option>

                      {Array.from({ length: 31 }, (_, index) => index + 1).map(
                        (day) => (
                          <option key={day} value={day}>
                            {day}
                          </option>
                        ),
                      )}
                    </select>
                  </label>

                  <label>
                    Deposit Amount
                    <input
                      type="number"
                      name="depositAmount"
                      min="0"
                      step="0.01"
                      value={form.depositAmount}
                      onChange={handleChange}
                      placeholder="0.00"
                    />
                  </label>
                </div>
              </div>

              {/* NOTES */}

              <div className="form-section">
                <h3>Additional Information</h3>

                <div className="form-grid">
                  <label className="full-width">
                    Notes
                    <textarea
                      name="notes"
                      value={form.notes}
                      onChange={handleChange}
                      rows="4"
                      placeholder="Add any important information about this tenant or tenancy..."
                    />
                  </label>
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingTenant
                      ? "Save Changes"
                      : "Add Tenant"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Tenants;
