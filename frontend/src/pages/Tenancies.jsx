import { useEffect, useState } from "react";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

function Tenancies() {
  const [tenancies, setTenancies] = useState([]);
  const [properties, setProperties] = useState([]);
  const [tenants, setTenants] = useState([]);

  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTenancy, setEditingTenancy] = useState(null);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    propertyId: "",
    tenantId: "",
    flatNumber: "",
    startDate: "",
    endDate: "",
    rentAmount: "",
    rentFrequency: "monthly",
    depositAmount: "",
    depositPaid: false,
    status: "active",
    notes: "",
  });

  const getToken = () => localStorage.getItem("token");

  const authConfig = () => ({
    headers: {
      Authorization: `Bearer ${getToken()}`,
      "Content-Type": "application/json",
    },
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const config = authConfig();

      const [tenancyResponse, propertyResponse, tenantResponse] =
        await Promise.all([
          axios.get(`${API_URL}/tenancies`, config),
          axios.get(`${API_URL}/properties`, config),
          axios.get(`${API_URL}/tenants`, config),
        ]);

      setTenancies(tenancyResponse.data?.data || []);
      setProperties(propertyResponse.data?.data || []);
      setTenants(tenantResponse.data?.data || []);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || "Unable to load tenancy information.",
      );
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingTenancy(null);

    setFormData({
      propertyId: "",
      tenantId: "",
      flatNumber: "",
      startDate: "",
      endDate: "",
      rentAmount: "",
      rentFrequency: "monthly",
      depositAmount: "",
      depositPaid: false,
      status: "active",
      notes: "",
    });

    setError("");
    setShowModal(true);
  };

  const openEditModal = (tenancy) => {
    setEditingTenancy(tenancy);

    setFormData({
      propertyId: tenancy.propertyId || "",
      tenantId: tenancy.tenantId || "",
      flatNumber: tenancy.flatNumber || "",
      startDate: tenancy.startDate ? tenancy.startDate.substring(0, 10) : "",
      endDate: tenancy.endDate ? tenancy.endDate.substring(0, 10) : "",
      rentAmount: tenancy.rentAmount || "",
      rentFrequency: tenancy.rentFrequency || "monthly",
      depositAmount: tenancy.depositAmount || "",
      depositPaid: Boolean(tenancy.depositPaid),
      status: tenancy.status || "active",
      notes: tenancy.notes || "",
    });

    setError("");
    setShowModal(true);
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setError("");

      const payload = {
        propertyId: Number(formData.propertyId),
        tenantId: Number(formData.tenantId),
        flatNumber: formData.flatNumber || null,
        startDate: formData.startDate,
        endDate: formData.endDate || null,
        rentAmount: Number(formData.rentAmount),
        rentFrequency: formData.rentFrequency,
        depositAmount: formData.depositAmount
          ? Number(formData.depositAmount)
          : 0,
        depositPaid: formData.depositPaid,
        status: formData.status,
        notes: formData.notes || null,
      };

      const config = authConfig();

      if (editingTenancy) {
        await axios.put(
          `${API_URL}/tenancies/${editingTenancy.id}`,
          payload,
          config,
        );
      } else {
        await axios.post(`${API_URL}/tenancies`, payload, config);
      }

      setShowModal(false);
      setEditingTenancy(null);

      await loadData();
    } catch (err) {
      console.error(err);

      setError(err.response?.data?.message || "Unable to save tenancy.");
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this tenancy?",
    );

    if (!confirmed) return;

    try {
      setError("");

      await axios.delete(`${API_URL}/tenancies/${id}`, authConfig());

      await loadData();
    } catch (err) {
      console.error(err);

      setError(err.response?.data?.message || "Unable to delete tenancy.");
    }
  };

  const getPropertyName = (propertyId) => {
    const property = properties.find(
      (item) => Number(item.id) === Number(propertyId),
    );

    return property?.title || "Unknown property";
  };

  const getPropertyAddress = (propertyId) => {
    const property = properties.find(
      (item) => Number(item.id) === Number(propertyId),
    );

    if (!property) return "";

    return [property.address, property.city, property.postcode]
      .filter(Boolean)
      .join(", ");
  };

  const getTenantName = (tenantId) => {
    const tenant = tenants.find((item) => Number(item.id) === Number(tenantId));

    if (!tenant) return "Unknown tenant";

    return `${tenant.firstName || ""} ${tenant.lastName || ""}`.trim();
  };

  const getTenantPhone = (tenantId) => {
    const tenant = tenants.find((item) => Number(item.id) === Number(tenantId));

    return tenant?.phone || "No phone number";
  };

  const formatMoney = (amount) => {
    if (amount === null || amount === undefined || amount === "") {
      return "—";
    }

    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: "GBP",
      maximumFractionDigits: 2,
    }).format(Number(amount));
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Intl.DateTimeFormat(undefined, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  };

  const getStatusLabel = (status) => {
    if (status === "active") return "Active";
    if (status === "pending") return "Pending";
    if (status === "ended") return "Ended";

    return status || "Unknown";
  };

  return (
    <div className="tenancies-page">
      <div className="welcome-row">
        <div>
          <h1>Tenancies</h1>
          <p>
            Keep track of who occupies each property, rent terms and tenancy
            dates.
          </p>
        </div>

        <button type="button" className="primary-button" onClick={openAddModal}>
          + Add Tenancy
        </button>
      </div>

      {error && <div className="page-error">{error}</div>}

      {loading ? (
        <div className="loading-card">Loading tenancies...</div>
      ) : tenancies.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">⌂</div>

          <h3>No tenancies yet</h3>

          <p>
            Add a tenancy to connect a tenant to a property and start tracking
            rent, entry dates, expiry dates and tenancy details.
          </p>

          <button
            type="button"
            className="primary-button"
            onClick={openAddModal}
          >
            + Add Your First Tenancy
          </button>
        </div>
      ) : (
        <div className="tenancy-grid">
          {tenancies.map((tenancy) => (
            <div className="tenancy-card" key={tenancy.id}>
              <div className="tenancy-card-top">
                <div>
                  <span className="small-label">PROPERTY</span>

                  <h3>{getPropertyName(tenancy.propertyId)}</h3>

                  <p className="tenancy-address">
                    {getPropertyAddress(tenancy.propertyId)}
                  </p>
                </div>

                <span className={`status-badge status-${tenancy.status}`}>
                  {getStatusLabel(tenancy.status)}
                </span>
              </div>

              <div className="tenant-box">
                <span className="small-label">TENANT</span>

                <strong>{getTenantName(tenancy.tenantId)}</strong>

                <span>{getTenantPhone(tenancy.tenantId)}</span>
              </div>

              <div className="tenancy-details">
                <div>
                  <span>Flat / Unit</span>
                  <strong>{tenancy.flatNumber || "—"}</strong>
                </div>

                <div>
                  <span>Entry date</span>
                  <strong>{formatDate(tenancy.startDate)}</strong>
                </div>

                <div>
                  <span>Expiry date</span>
                  <strong>{formatDate(tenancy.endDate)}</strong>
                </div>

                <div>
                  <span>Rent</span>
                  <strong>{formatMoney(tenancy.rentAmount)}</strong>
                </div>

                <div>
                  <span>Frequency</span>
                  <strong>{tenancy.rentFrequency || "monthly"}</strong>
                </div>

                <div>
                  <span>Deposit</span>
                  <strong>{formatMoney(tenancy.depositAmount)}</strong>
                </div>
              </div>

              <div className="tenancy-actions">
                <button
                  type="button"
                  className="edit-button"
                  onClick={() => openEditModal(tenancy)}
                >
                  Edit
                </button>

                <button
                  type="button"
                  className="delete-button"
                  onClick={() => handleDelete(tenancy.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-backdrop">
          <div className="tenancy-modal">
            <div className="modal-header">
              <div>
                <h2>{editingTenancy ? "Edit Tenancy" : "Add Tenancy"}</h2>

                <p>Add the tenancy details for this property and tenant.</p>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-section">
                <h3>Property & Tenant</h3>

                <div className="form-grid">
                  <label>
                    Property
                    <select
                      name="propertyId"
                      value={formData.propertyId}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select property</option>

                      {properties.map((property) => (
                        <option key={property.id} value={property.id}>
                          {property.title}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Tenant
                    <select
                      name="tenantId"
                      value={formData.tenantId}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select tenant</option>

                      {tenants.map((tenant) => (
                        <option key={tenant.id} value={tenant.id}>
                          {tenant.firstName} {tenant.lastName}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Flat / Unit Number
                    <input
                      type="text"
                      name="flatNumber"
                      value={formData.flatNumber}
                      onChange={handleChange}
                      placeholder="e.g. Flat 3"
                    />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>Tenancy Dates</h3>

                <div className="form-grid">
                  <label>
                    Entry / Start Date
                    <input
                      type="date"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleChange}
                      required
                    />
                  </label>

                  <label>
                    Expiry / End Date
                    <input
                      type="date"
                      name="endDate"
                      value={formData.endDate}
                      onChange={handleChange}
                    />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>Rent & Deposit</h3>

                <div className="form-grid">
                  <label>
                    Rent Amount
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      name="rentAmount"
                      value={formData.rentAmount}
                      onChange={handleChange}
                      placeholder="e.g. 12000"
                      required
                    />
                  </label>

                  <label>
                    Payment Frequency
                    <select
                      name="rentFrequency"
                      value={formData.rentFrequency}
                      onChange={handleChange}
                    >
                      <option value="monthly">Monthly</option>

                      <option value="yearly">Yearly</option>
                    </select>
                  </label>

                  <label>
                    Deposit Amount
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      name="depositAmount"
                      value={formData.depositAmount}
                      onChange={handleChange}
                      placeholder="e.g. 1000"
                    />
                  </label>

                  <label className="checkbox-label">
                    <span>Deposit paid</span>

                    <input
                      type="checkbox"
                      name="depositPaid"
                      checked={formData.depositPaid}
                      onChange={handleChange}
                    />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>Tenancy Status</h3>

                <div className="form-grid">
                  <label>
                    Status
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                    >
                      <option value="active">Active</option>

                      <option value="pending">Pending</option>

                      <option value="ended">Ended</option>
                    </select>
                  </label>

                  <label className="full-width">
                    Notes
                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      rows="4"
                      placeholder="Add any important tenancy notes..."
                    />
                  </label>
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-button">
                  {editingTenancy ? "Save Changes" : "Add Tenancy"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Tenancies;
