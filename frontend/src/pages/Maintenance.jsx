import { useEffect, useState } from "react";
import axios from "axios";
import "./Maintenance.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

const emptyForm = {
  propertyId: "",
  tenantId: "",
  flatNumber: "",
  title: "",
  description: "",
  priority: "medium",
  status: "open",
  dateReported: new Date().toISOString().slice(0, 10),
  estimatedCost: "",
  actualCost: "",
  notes: "",
};

function Maintenance() {
  const [issues, setIssues] = useState([]);
  const [properties, setProperties] = useState([]);
  const [tenants, setTenants] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingIssue, setEditingIssue] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [selectedStatus, setSelectedStatus] = useState("all");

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

      const requests = [
        axios.get(`${API_URL}/maintenance`, {
          headers: getHeaders(),
        }),
        axios.get(`${API_URL}/properties`, {
          headers: getHeaders(),
        }),
        axios.get(`${API_URL}/tenants`, {
          headers: getHeaders(),
        }),
      ];

      const [issuesResponse, propertiesResponse, tenantsResponse] =
        await Promise.all(requests);

      const issueData = Array.isArray(issuesResponse.data)
        ? issuesResponse.data
        : issuesResponse.data?.issues || issuesResponse.data?.maintenance || [];

      const propertyData = Array.isArray(propertiesResponse.data)
        ? propertiesResponse.data
        : propertiesResponse.data?.properties || [];

      const tenantData = Array.isArray(tenantsResponse.data)
        ? tenantsResponse.data
        : tenantsResponse.data?.tenants || [];

      setIssues(issueData);
      setProperties(propertyData);
      setTenants(tenantData);
    } catch (err) {
      console.error("Error loading maintenance:", err);

      if (err.response?.status === 401) {
        setError("Authentication required");
      } else {
        setError(
          err.response?.data?.message || "Unable to load maintenance records.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const openAddModal = () => {
    setEditingIssue(null);
    setForm(emptyForm);
    setFormError("");
    setShowModal(true);
  };

  const openEditModal = (issue) => {
    setEditingIssue(issue);

    setForm({
      propertyId:
        issue.propertyId || issue.property?.id || issue.property?._id || "",
      tenantId: issue.tenantId || issue.tenant?.id || issue.tenant?._id || "",
      flatNumber: issue.flatNumber || issue.unitNumber || "",
      title: issue.title || issue.issueTitle || "",
      description: issue.description || "",
      priority: issue.priority || "medium",
      status: issue.status || "open",
      dateReported: issue.dateReported
        ? String(issue.dateReported).slice(0, 10)
        : new Date().toISOString().slice(0, 10),
      estimatedCost:
        issue.estimatedCost !== undefined ? String(issue.estimatedCost) : "",
      actualCost:
        issue.actualCost !== undefined ? String(issue.actualCost) : "",
      notes: issue.notes || "",
    });

    setFormError("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingIssue(null);
    setForm(emptyForm);
    setFormError("");
  };

  const validateForm = () => {
    if (!form.propertyId) {
      return "Please select a property.";
    }

    if (!form.title.trim()) {
      return "Please enter a maintenance issue title.";
    }

    if (!form.description.trim()) {
      return "Please describe the problem.";
    }

    if (!form.dateReported) {
      return "Please enter the date reported.";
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

    const payload = {
      propertyId: form.propertyId,
      tenantId: form.tenantId || null,
      flatNumber: form.flatNumber.trim(),
      title: form.title.trim(),
      description: form.description.trim(),
      priority: form.priority,
      status: form.status,
      dateReported: form.dateReported,
      estimatedCost: form.estimatedCost ? Number(form.estimatedCost) : 0,
      actualCost: form.actualCost ? Number(form.actualCost) : 0,
      notes: form.notes.trim(),
    };

    try {
      setSaving(true);
      setFormError("");

      if (editingIssue) {
        const issueId =
          editingIssue.id || editingIssue._id || editingIssue.issueId;

        const response = await axios.put(
          `${API_URL}/maintenance/${issueId}`,
          payload,
          {
            headers: getHeaders(),
          },
        );

        const updatedIssue = response.data?.issue || response.data;

        setIssues((current) =>
          current.map((item) => {
            const id = item.id || item._id || item.issueId;

            return id === issueId ? updatedIssue : item;
          }),
        );
      } else {
        const response = await axios.post(`${API_URL}/maintenance`, payload, {
          headers: getHeaders(),
        });

        const newIssue = response.data?.issue || response.data;

        setIssues((current) => [newIssue, ...current]);
      }

      closeModal();
    } catch (err) {
      console.error("Error saving maintenance issue:", err);

      if (err.response?.status === 401) {
        setFormError("Authentication required.");
      } else {
        setFormError(
          err.response?.data?.message || "Unable to save maintenance issue.",
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (issue) => {
    const issueId = issue.id || issue._id || issue.issueId;

    const confirmed = window.confirm(
      "Are you sure you want to delete this maintenance record?",
    );

    if (!confirmed) return;

    try {
      setDeleting(issueId);

      await axios.delete(`${API_URL}/maintenance/${issueId}`, {
        headers: getHeaders(),
      });

      setIssues((current) =>
        current.filter((item) => {
          const id = item.id || item._id || item.issueId;

          return id !== issueId;
        }),
      );
    } catch (err) {
      console.error("Error deleting issue:", err);

      setError(
        err.response?.data?.message || "Unable to delete maintenance record.",
      );
    } finally {
      setDeleting(null);
    }
  };

  const getPropertyName = (issue) => {
    if (issue.property?.name) {
      return issue.property.name;
    }

    const propertyId =
      issue.propertyId || issue.property?.id || issue.property?._id;

    const property = properties.find((item) => {
      const id = item.id || item._id || item.propertyId;

      return String(id) === String(propertyId);
    });

    return property?.name || property?.propertyName || "Property";
  };

  const getTenantName = (issue) => {
    if (issue.tenant?.firstName) {
      return `${issue.tenant.firstName} ${issue.tenant.lastName || ""}`.trim();
    }

    const tenantId = issue.tenantId || issue.tenant?.id || issue.tenant?._id;

    const tenant = tenants.find((item) => {
      const id = item.id || item._id || item.tenantId;

      return String(id) === String(tenantId);
    });

    if (tenant) {
      return `${tenant.firstName || ""} ${tenant.lastName || ""}`.trim();
    }

    return "Landlord reported";
  };

  const filteredIssues =
    selectedStatus === "all"
      ? issues
      : issues.filter(
          (issue) => (issue.status || "open").toLowerCase() === selectedStatus,
        );

  const openCount = issues.filter(
    (issue) => (issue.status || "open") === "open",
  ).length;

  const progressCount = issues.filter(
    (issue) => issue.status === "in_progress",
  ).length;

  const resolvedCount = issues.filter(
    (issue) => issue.status === "resolved",
  ).length;

  const urgentCount = issues.filter(
    (issue) => issue.priority === "urgent",
  ).length;

  if (loading) {
    return (
      <div className="maintenance-page">
        <div className="welcome-row">
          <div>
            <h1>Maintenance</h1>
            <p>
              Keep track of repairs, issues and maintenance across your
              properties.
            </p>
          </div>
        </div>

        <div className="loading-card">Loading maintenance records...</div>
      </div>
    );
  }

  return (
    <div className="maintenance-page">
      <div className="welcome-row">
        <div>
          <h1>Maintenance</h1>
          <p>
            Keep track of repairs, issues and maintenance across your
            properties.
          </p>
        </div>

        <button type="button" className="primary-button" onClick={openAddModal}>
          + Report Issue
        </button>
      </div>

      {error && <div className="page-error">{error}</div>}

      {/* SUMMARY */}

      <div className="maintenance-summary">
        <button
          type="button"
          className={`maintenance-summary-card ${
            selectedStatus === "all" ? "selected" : ""
          }`}
          onClick={() => setSelectedStatus("all")}
        >
          <span>Total Issues</span>
          <strong>{issues.length}</strong>
          <small>All maintenance records</small>
        </button>

        <button
          type="button"
          className={`maintenance-summary-card ${
            selectedStatus === "open" ? "selected" : ""
          }`}
          onClick={() => setSelectedStatus("open")}
        >
          <span>Open</span>
          <strong>{openCount}</strong>
          <small>Awaiting attention</small>
        </button>

        <button
          type="button"
          className={`maintenance-summary-card ${
            selectedStatus === "in_progress" ? "selected" : ""
          }`}
          onClick={() => setSelectedStatus("in_progress")}
        >
          <span>In Progress</span>
          <strong>{progressCount}</strong>
          <small>Currently being handled</small>
        </button>

        <button
          type="button"
          className="maintenance-summary-card urgent-card"
          onClick={() => setSelectedStatus("all")}
        >
          <span>Urgent</span>
          <strong>{urgentCount}</strong>
          <small>Needs quick attention</small>
        </button>
      </div>

      {/* MAINTENANCE LIST */}

      <div className="maintenance-card">
        <div className="section-heading">
          <div>
            <h2>Maintenance Issues</h2>
            <p>Repairs and problems reported across your properties.</p>
          </div>

          <span>{resolvedCount} resolved</span>
        </div>

        {filteredIssues.length === 0 ? (
          <div className="empty-maintenance">
            <div className="maintenance-empty-icon">🔧</div>

            <h3>No maintenance issues</h3>

            <p>There are no maintenance records in this category.</p>

            <button
              type="button"
              className="primary-button"
              onClick={openAddModal}
            >
              + Report an Issue
            </button>
          </div>
        ) : (
          <div className="maintenance-list">
            <div className="maintenance-row maintenance-heading">
              <span>Issue</span>
              <span>Property / Unit</span>
              <span>Tenant</span>
              <span>Reported</span>
              <span>Priority</span>
              <span>Status</span>
              <span>Actions</span>
            </div>

            {filteredIssues.map((issue) => {
              const issueId = issue.id || issue._id || issue.issueId;

              return (
                <div className="maintenance-row" key={issueId}>
                  <div className="issue-main">
                    <div className="issue-icon">🔧</div>

                    <div>
                      <strong>{issue.title || "Maintenance Issue"}</strong>

                      <small>{issue.description || "No description"}</small>
                    </div>
                  </div>

                  <div className="maintenance-info">
                    <strong>{getPropertyName(issue)}</strong>

                    <small>
                      Unit {issue.flatNumber || issue.unitNumber || "—"}
                    </small>
                  </div>

                  <div className="maintenance-info">
                    <strong>{getTenantName(issue)}</strong>
                  </div>

                  <div className="maintenance-info">
                    {issue.dateReported
                      ? new Date(issue.dateReported).toLocaleDateString()
                      : "—"}
                  </div>

                  <div>
                    <span
                      className={`priority-badge ${issue.priority || "medium"}`}
                    >
                      {(issue.priority || "medium")
                        .replace("_", " ")
                        .toUpperCase()}
                    </span>
                  </div>

                  <div>
                    <span className={`status-badge ${issue.status || "open"}`}>
                      {(issue.status || "open").replace("_", " ").toUpperCase()}
                    </span>
                  </div>

                  <div className="maintenance-actions">
                    <button
                      type="button"
                      className="edit-button"
                      onClick={() => openEditModal(issue)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="delete-button"
                      disabled={deleting === issueId}
                      onClick={() => handleDelete(issue)}
                    >
                      {deleting === issueId ? "..." : "Delete"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ADD / EDIT MODAL */}

      {showModal && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="maintenance-modal">
            <div className="modal-header">
              <div>
                <h2>
                  {editingIssue
                    ? "Edit Maintenance Issue"
                    : "Report Maintenance Issue"}
                </h2>

                <p>
                  Record a repair or problem affecting one of your properties.
                </p>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={closeModal}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {formError && <div className="form-error">{formError}</div>}

              <div className="form-section">
                <h3>Issue Details</h3>

                <div className="form-grid">
                  <label>
                    Issue Title *
                    <input
                      type="text"
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      placeholder="e.g. Leaking kitchen tap"
                    />
                  </label>

                  <label>
                    Date Reported *
                    <input
                      type="date"
                      name="dateReported"
                      value={form.dateReported}
                      onChange={handleChange}
                    />
                  </label>

                  <label className="full-width">
                    Description *
                    <textarea
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      rows="4"
                      placeholder="Describe the problem..."
                    />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>Property & Tenant</h3>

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
                    Flat / Unit Number
                    <input
                      type="text"
                      name="flatNumber"
                      value={form.flatNumber}
                      onChange={handleChange}
                      placeholder="e.g. Flat 3B"
                    />
                  </label>

                  <label>
                    Tenant
                    <select
                      name="tenantId"
                      value={form.tenantId}
                      onChange={handleChange}
                    >
                      <option value="">Select tenant</option>

                      {tenants.map((tenant) => {
                        const id = tenant.id || tenant._id || tenant.tenantId;

                        const name =
                          `${tenant.firstName || ""} ${
                            tenant.lastName || ""
                          }`.trim() ||
                          tenant.name ||
                          "Unnamed Tenant";

                        return (
                          <option key={id} value={id}>
                            {name}
                          </option>
                        );
                      })}
                    </select>
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>Priority & Status</h3>

                <div className="form-grid">
                  <label>
                    Priority
                    <select
                      name="priority"
                      value={form.priority}
                      onChange={handleChange}
                    >
                      <option value="low">Low</option>

                      <option value="medium">Medium</option>

                      <option value="high">High</option>

                      <option value="urgent">Urgent</option>
                    </select>
                  </label>

                  <label>
                    Status
                    <select
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                    >
                      <option value="open">Open</option>

                      <option value="in_progress">In Progress</option>

                      <option value="resolved">Resolved</option>
                    </select>
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>Cost</h3>

                <div className="form-grid">
                  <label>
                    Estimated Cost
                    <input
                      type="number"
                      name="estimatedCost"
                      min="0"
                      step="0.01"
                      value={form.estimatedCost}
                      onChange={handleChange}
                      placeholder="0.00"
                    />
                  </label>

                  <label>
                    Actual Cost
                    <input
                      type="number"
                      name="actualCost"
                      min="0"
                      step="0.01"
                      value={form.actualCost}
                      onChange={handleChange}
                      placeholder="0.00"
                    />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>Notes</h3>

                <div className="form-grid">
                  <label className="full-width">
                    Additional Notes
                    <textarea
                      name="notes"
                      value={form.notes}
                      onChange={handleChange}
                      rows="3"
                      placeholder="Add any additional information..."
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
                    : editingIssue
                      ? "Save Changes"
                      : "Report Issue"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Maintenance;
