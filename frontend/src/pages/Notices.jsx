import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Notice.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

const initialForm = {
  tenantId: "",
  propertyId: "",
  noticeType: "Tenant Notice",
  noticeDate: "",
  intendedMoveOutDate: "",
  reason: "",
  notes: "",
};

function Notice() {
  const navigate = useNavigate();

  const [notices, setNotices] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [properties, setProperties] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [editingNotice, setEditingNotice] = useState(null);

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
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const headers = getHeaders();

      const [noticesResponse, tenantsResponse, propertiesResponse] =
        await Promise.all([
          axios.get(`${API_URL}/notices`, {
            headers,
          }),
          axios.get(`${API_URL}/tenants`, {
            headers,
          }),
          axios.get(`${API_URL}/properties`, {
            headers,
          }),
        ]);

      const noticeData = noticesResponse.data;
      const tenantData = tenantsResponse.data;
      const propertyData = propertiesResponse.data;

      setNotices(
        Array.isArray(noticeData) ? noticeData : noticeData?.notices || [],
      );

      setTenants(
        Array.isArray(tenantData) ? tenantData : tenantData?.tenants || [],
      );

      setProperties(
        Array.isArray(propertyData)
          ? propertyData
          : propertyData?.properties || [],
      );
    } catch (err) {
      console.error("Error loading notices:", err);

      setError(
        err.response?.data?.message || "Unable to load notice information.",
      );
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingNotice(null);
    setForm(initialForm);
    setError("");
    setShowModal(true);
  };

  const openEditModal = (notice) => {
    setEditingNotice(notice);

    setForm({
      tenantId:
        notice.tenantId || notice.tenant?.id || notice.tenant?._id || "",
      propertyId:
        notice.propertyId || notice.property?.id || notice.property?._id || "",
      noticeType: notice.noticeType || notice.type || "Tenant Notice",
      noticeDate: notice.noticeDate || "",
      intendedMoveOutDate:
        notice.intendedMoveOutDate || notice.moveOutDate || "",
      reason: notice.reason || "",
      notes: notice.notes || "",
    });

    setError("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingNotice(null);
    setForm(initialForm);
    setError("");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    if (name === "tenantId") {
      const selectedTenant = tenants.find(
        (tenant) =>
          String(tenant.id || tenant._id || tenant.tenantId) === String(value),
      );

      if (selectedTenant) {
        const tenantPropertyId =
          selectedTenant.propertyId ||
          selectedTenant.property?.id ||
          selectedTenant.property?._id ||
          "";

        setForm((current) => ({
          ...current,
          tenantId: value,
          propertyId: current.propertyId || tenantPropertyId,
        }));
      }
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (!form.tenantId) {
      setError("Please select a tenant.");
      return;
    }

    if (!form.propertyId) {
      setError("Please select a property.");
      return;
    }

    if (!form.noticeDate) {
      setError("Please enter the notice date.");
      return;
    }

    if (!form.intendedMoveOutDate) {
      setError("Please enter the intended move-out date.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        tenantId: form.tenantId,
        propertyId: form.propertyId,
        noticeType: form.noticeType,
        noticeDate: form.noticeDate,
        intendedMoveOutDate: form.intendedMoveOutDate,
        reason: form.reason.trim(),
        notes: form.notes.trim(),
      };

      if (editingNotice) {
        const noticeId =
          editingNotice.id || editingNotice._id || editingNotice.noticeId;

        await axios.put(`${API_URL}/notices/${noticeId}`, payload, {
          headers: getHeaders(),
        });
      } else {
        await axios.post(`${API_URL}/notices`, payload, {
          headers: getHeaders(),
        });
      }

      closeModal();
      await loadData();
    } catch (err) {
      console.error("Error saving notice:", err);

      setError(err.response?.data?.message || "Unable to save notice.");
    } finally {
      setSaving(false);
    }
  };

  const deleteNotice = async (notice) => {
    const noticeId = notice.id || notice._id || notice.noticeId;

    if (!noticeId) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this notice?",
    );

    if (!confirmed) return;

    try {
      setError("");

      await axios.delete(`${API_URL}/notices/${noticeId}`, {
        headers: getHeaders(),
      });

      await loadData();
    } catch (err) {
      console.error("Error deleting notice:", err);

      setError(err.response?.data?.message || "Unable to delete notice.");
    }
  };

  const getTenant = (notice) => {
    const tenantId = notice.tenantId || notice.tenant?.id || notice.tenant?._id;

    return tenants.find(
      (tenant) =>
        String(tenant.id || tenant._id || tenant.tenantId) === String(tenantId),
    );
  };

  const getProperty = (notice) => {
    const propertyId =
      notice.propertyId || notice.property?.id || notice.property?._id;

    return properties.find(
      (property) =>
        String(property.id || property._id || property.propertyId) ===
        String(propertyId),
    );
  };

  const getTenantName = (tenant) => {
    if (!tenant) return "Unknown Tenant";

    if (tenant.name) return tenant.name;

    return (
      `${tenant.firstName || ""} ${tenant.lastName || ""}`.trim() ||
      "Unknown Tenant"
    );
  };

  const getPropertyName = (property) => {
    if (!property) return "Unknown Property";

    return property.name || property.propertyName || "Unnamed Property";
  };

  const getInitials = (name) => {
    return (
      name
        .split(" ")
        .filter(Boolean)
        .map((part) => part.charAt(0))
        .join("")
        .slice(0, 2)
        .toUpperCase() || "?"
    );
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return date;
    }

    return parsed.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getNoticeStatus = (notice) => {
    if (notice.status === "completed" || notice.status === "cancelled") {
      return notice.status;
    }

    const moveOut = notice.intendedMoveOutDate || notice.moveOutDate;

    if (!moveOut) return "pending";

    const moveOutDate = new Date(moveOut);
    const today = new Date();

    today.setHours(0, 0, 0, 0);
    moveOutDate.setHours(0, 0, 0, 0);

    if (moveOutDate < today) {
      return "expired";
    }

    return "pending";
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "expired":
        return "Move-out passed";

      case "completed":
        return "Completed";

      case "cancelled":
        return "Cancelled";

      default:
        return "Pending";
    }
  };

  if (loading) {
    return (
      <div className="notice-page">
        <div className="loading-card">Loading notices...</div>
      </div>
    );
  }

  return (
    <div className="notice-page">
      {/* HEADER */}

      <div className="notice-page-header">
        <div>
          <h1>Notices</h1>

          <p>
            Keep track of tenant notices, intended move-out dates and tenancy
            changes.
          </p>
        </div>

        <button type="button" className="primary-button" onClick={openAddModal}>
          + Add Notice
        </button>
      </div>

      {error && !showModal && <div className="page-error">{error}</div>}

      {/* SUMMARY */}

      <div className="notice-summary">
        <div className="summary-card">
          <span>Total Notices</span>
          <strong>{notices.length}</strong>
          <small>All recorded notices</small>
        </div>

        <div className="summary-card">
          <span>Pending</span>
          <strong>
            {
              notices.filter((notice) => getNoticeStatus(notice) === "pending")
                .length
            }
          </strong>
          <small>Active notices</small>
        </div>

        <div className="summary-card">
          <span>Move-out Passed</span>
          <strong>
            {
              notices.filter((notice) => getNoticeStatus(notice) === "expired")
                .length
            }
          </strong>
          <small>Require attention</small>
        </div>

        <div className="summary-card">
          <span>Completed</span>
          <strong>
            {
              notices.filter(
                (notice) => getNoticeStatus(notice) === "completed",
              ).length
            }
          </strong>
          <small>Closed notices</small>
        </div>
      </div>

      {/* NOTICE LIST */}

      <div className="notice-card">
        <div className="section-heading">
          <div>
            <h2>Notice Records</h2>

            <p>Review and manage all tenant notices.</p>
          </div>

          <span>{notices.length} Records</span>
        </div>

        {notices.length === 0 ? (
          <div className="empty-notices">
            <div className="notice-empty-icon">!</div>

            <h3>No notices yet</h3>

            <p>
              Add a notice when a tenant gives notice or a tenancy change needs
              to be recorded.
            </p>

            <button
              type="button"
              className="primary-button"
              onClick={openAddModal}
            >
              + Add Notice
            </button>
          </div>
        ) : (
          <div className="notice-list">
            {notices.map((notice) => {
              const tenant = getTenant(notice);

              const property = getProperty(notice);

              const tenantName = getTenantName(tenant);

              const status = getNoticeStatus(notice);

              return (
                <div
                  className="notice-record"
                  key={notice.id || notice._id || notice.noticeId}
                >
                  <div className="notice-record-icon">!</div>

                  <div className="notice-record-main">
                    <div className="notice-tenant">
                      <div className="notice-avatar">
                        {getInitials(tenantName)}
                      </div>

                      <div>
                        <strong>{tenantName}</strong>

                        <span>
                          {getPropertyName(property)}
                          {tenant?.unitNumber ? ` • ${tenant.unitNumber}` : ""}
                        </span>
                      </div>
                    </div>

                    <p>{notice.reason || "No reason provided."}</p>
                  </div>

                  <div className="notice-date">
                    <span>Notice Date</span>

                    <strong>{formatDate(notice.noticeDate)}</strong>
                  </div>

                  <div className="notice-date">
                    <span>Intended Move-out</span>

                    <strong>
                      {formatDate(
                        notice.intendedMoveOutDate || notice.moveOutDate,
                      )}
                    </strong>
                  </div>

                  <div>
                    <span className={`notice-status ${status}`}>
                      {getStatusLabel(status)}
                    </span>
                  </div>

                  <div className="notice-actions">
                    <button
                      type="button"
                      className="small-action"
                      onClick={() => openEditModal(notice)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="small-action danger-action"
                      onClick={() => deleteNotice(notice)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* MODAL */}

      {showModal && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="notice-modal">
            <div className="modal-header">
              <div>
                <h2>{editingNotice ? "Edit Notice" : "Add Notice"}</h2>

                <p>Record important tenancy notice information.</p>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={closeModal}
                disabled={saving}
              >
                ×
              </button>
            </div>

            {error && <div className="modal-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <label>
                  Tenant *
                  <select
                    name="tenantId"
                    value={form.tenantId}
                    onChange={handleChange}
                  >
                    <option value="">Select tenant</option>

                    {tenants.map((tenant) => {
                      const id = tenant.id || tenant._id || tenant.tenantId;

                      return (
                        <option key={id} value={id}>
                          {getTenantName(tenant)}
                        </option>
                      );
                    })}
                  </select>
                </label>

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
                          {getPropertyName(property)}
                        </option>
                      );
                    })}
                  </select>
                </label>

                <label>
                  Notice Type *
                  <select
                    name="noticeType"
                    value={form.noticeType}
                    onChange={handleChange}
                  >
                    <option value="Tenant Notice">Tenant Notice</option>

                    <option value="Landlord Notice">Landlord Notice</option>

                    <option value="Mutual Agreement">Mutual Agreement</option>

                    <option value="Other">Other</option>
                  </select>
                </label>

                <label>
                  Notice Date *
                  <input
                    type="date"
                    name="noticeDate"
                    value={form.noticeDate}
                    onChange={handleChange}
                  />
                </label>

                <label>
                  Intended Move-out Date *
                  <input
                    type="date"
                    name="intendedMoveOutDate"
                    value={form.intendedMoveOutDate}
                    onChange={handleChange}
                  />
                </label>

                <label className="full-width">
                  Reason
                  <input
                    type="text"
                    name="reason"
                    value={form.reason}
                    onChange={handleChange}
                    placeholder="e.g. Tenant moving to another property"
                  />
                </label>

                <label className="full-width">
                  Notes
                  <textarea
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    rows="4"
                    placeholder="Add additional information..."
                  />
                </label>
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
                    : editingNotice
                      ? "Save Changes"
                      : "Add Notice"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Notice;
