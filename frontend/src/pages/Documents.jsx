import { useEffect, useState } from "react";
import axios from "axios";
import "./Documents.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

const emptyForm = {
  propertyId: "",
  tenantId: "",
  name: "",
  type: "tenancy_agreement",
  description: "",
  expiryDate: "",
  file: null,
};

const documentTypes = [
  {
    value: "tenancy_agreement",
    label: "Tenancy Agreement",
  },
  {
    value: "property_document",
    label: "Property Document",
  },
  {
    value: "tenant_id",
    label: "Tenant ID",
  },
  {
    value: "inspection_report",
    label: "Inspection Report",
  },
  {
    value: "receipt",
    label: "Receipt",
  },
  {
    value: "notice",
    label: "Notice",
  },
  {
    value: "other",
    label: "Other",
  },
];

function Documents() {
  const [documents, setDocuments] = useState([]);
  const [properties, setProperties] = useState([]);
  const [tenants, setTenants] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingDocument, setEditingDocument] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [selectedType, setSelectedType] = useState("all");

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

      const [documentsResponse, propertiesResponse, tenantsResponse] =
        await Promise.all([
          axios.get(`${API_URL}/documents`, {
            headers: getHeaders(),
          }),
          axios.get(`${API_URL}/properties`, {
            headers: getHeaders(),
          }),
          axios.get(`${API_URL}/tenants`, {
            headers: getHeaders(),
          }),
        ]);

      const documentData = Array.isArray(documentsResponse.data)
        ? documentsResponse.data
        : documentsResponse.data?.documents || [];

      const propertyData = Array.isArray(propertiesResponse.data)
        ? propertiesResponse.data
        : propertiesResponse.data?.properties || [];

      const tenantData = Array.isArray(tenantsResponse.data)
        ? tenantsResponse.data
        : tenantsResponse.data?.tenants || [];

      setDocuments(documentData);
      setProperties(propertyData);
      setTenants(tenantData);
    } catch (err) {
      console.error("Error loading documents:", err);

      if (err.response?.status === 401) {
        setError("Authentication required");
      } else {
        setError(err.response?.data?.message || "Unable to load documents.");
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

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;

    setForm((current) => ({
      ...current,
      file,
    }));
  };

  const openAddModal = () => {
    setEditingDocument(null);
    setForm(emptyForm);
    setFormError("");
    setShowModal(true);
  };

  const openEditModal = (document) => {
    setEditingDocument(document);

    setForm({
      propertyId:
        document.propertyId ||
        document.property?.id ||
        document.property?._id ||
        "",
      tenantId:
        document.tenantId || document.tenant?.id || document.tenant?._id || "",
      name: document.name || document.title || "",
      type: document.type || "other",
      description: document.description || "",
      expiryDate: document.expiryDate
        ? String(document.expiryDate).slice(0, 10)
        : "",
      file: null,
    });

    setFormError("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingDocument(null);
    setForm(emptyForm);
    setFormError("");
  };

  const validateForm = () => {
    if (!form.name.trim()) {
      return "Please enter a document name.";
    }

    if (!form.type) {
      return "Please select a document type.";
    }

    if (!editingDocument && !form.file) {
      return "Please select a document to upload.";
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

      const data = new FormData();

      data.append("name", form.name.trim());
      data.append("type", form.type);
      data.append("description", form.description.trim());

      if (form.propertyId) {
        data.append("propertyId", form.propertyId);
      }

      if (form.tenantId) {
        data.append("tenantId", form.tenantId);
      }

      if (form.expiryDate) {
        data.append("expiryDate", form.expiryDate);
      }

      if (form.file) {
        data.append("file", form.file);
      }

      const issueId =
        editingDocument?.id ||
        editingDocument?._id ||
        editingDocument?.documentId;

      if (editingDocument) {
        const response = await axios.put(
          `${API_URL}/documents/${issueId}`,
          data,
          {
            headers: {
              ...getHeaders(),
              "Content-Type": "multipart/form-data",
            },
          },
        );

        const updatedDocument = response.data?.document || response.data;

        setDocuments((current) =>
          current.map((item) => {
            const itemId = item.id || item._id || item.documentId;

            return itemId === issueId ? updatedDocument : item;
          }),
        );
      } else {
        const response = await axios.post(`${API_URL}/documents`, data, {
          headers: {
            ...getHeaders(),
            "Content-Type": "multipart/form-data",
          },
        });

        const newDocument = response.data?.document || response.data;

        setDocuments((current) => [newDocument, ...current]);
      }

      closeModal();
    } catch (err) {
      console.error("Error saving document:", err);

      if (err.response?.status === 401) {
        setFormError("Authentication required.");
      } else {
        setFormError(err.response?.data?.message || "Unable to save document.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (document) => {
    const documentId = document.id || document._id || document.documentId;

    const confirmed = window.confirm(
      "Are you sure you want to delete this document?",
    );

    if (!confirmed) return;

    try {
      setDeleting(documentId);

      await axios.delete(`${API_URL}/documents/${documentId}`, {
        headers: getHeaders(),
      });

      setDocuments((current) =>
        current.filter((item) => {
          const id = item.id || item._id || item.documentId;

          return id !== documentId;
        }),
      );
    } catch (err) {
      console.error("Error deleting document:", err);

      setError(err.response?.data?.message || "Unable to delete document.");
    } finally {
      setDeleting(null);
    }
  };

  const getPropertyName = (document) => {
    if (document.property?.name) {
      return document.property.name;
    }

    const propertyId =
      document.propertyId || document.property?.id || document.property?._id;

    const property = properties.find((item) => {
      const id = item.id || item._id || item.propertyId;

      return String(id) === String(propertyId);
    });

    return property?.name || property?.propertyName || "Not assigned";
  };

  const getTenantName = (document) => {
    if (document.tenant?.firstName) {
      return `${document.tenant.firstName} ${
        document.tenant.lastName || ""
      }`.trim();
    }

    const tenantId =
      document.tenantId || document.tenant?.id || document.tenant?._id;

    const tenant = tenants.find((item) => {
      const id = item.id || item._id || item.tenantId;

      return String(id) === String(tenantId);
    });

    if (tenant) {
      return `${tenant.firstName || ""} ${tenant.lastName || ""}`.trim();
    }

    return "Not assigned";
  };

  const getTypeLabel = (type) => {
    const found = documentTypes.find((item) => item.value === type);

    return found?.label || "Other";
  };

  const getFileName = (document) => {
    return (
      document.fileName ||
      document.originalName ||
      document.filename ||
      "Document"
    );
  };

  const getFileUrl = (document) => {
    return document.fileUrl || document.url || document.filePath || "";
  };

  const filteredDocuments =
    selectedType === "all"
      ? documents
      : documents.filter(
          (document) => (document.type || "other") === selectedType,
        );

  const tenancyCount = documents.filter(
    (document) => document.type === "tenancy_agreement",
  ).length;

  const propertyDocumentCount = documents.filter(
    (document) => document.type === "property_document",
  ).length;

  const noticeCount = documents.filter(
    (document) => document.type === "notice",
  ).length;

  if (loading) {
    return (
      <div className="documents-page">
        <div className="welcome-row">
          <div>
            <h1>Documents</h1>
            <p>
              Keep your property and tenant documents organised in one place.
            </p>
          </div>
        </div>

        <div className="loading-card">Loading documents...</div>
      </div>
    );
  }

  return (
    <div className="documents-page">
      <div className="welcome-row">
        <div>
          <h1>Documents</h1>
          <p>Keep your property and tenant documents organised in one place.</p>
        </div>

        <button type="button" className="primary-button" onClick={openAddModal}>
          + Upload Document
        </button>
      </div>

      {error && <div className="page-error">{error}</div>}

      {/* SUMMARY */}

      <div className="documents-summary">
        <button
          type="button"
          className={`documents-summary-card ${
            selectedType === "all" ? "selected" : ""
          }`}
          onClick={() => setSelectedType("all")}
        >
          <span>Total Documents</span>
          <strong>{documents.length}</strong>
          <small>All stored documents</small>
        </button>

        <button
          type="button"
          className={`documents-summary-card ${
            selectedType === "tenancy_agreement" ? "selected" : ""
          }`}
          onClick={() => setSelectedType("tenancy_agreement")}
        >
          <span>Tenancy Agreements</span>
          <strong>{tenancyCount}</strong>
          <small>Tenant agreements</small>
        </button>

        <button
          type="button"
          className={`documents-summary-card ${
            selectedType === "property_document" ? "selected" : ""
          }`}
          onClick={() => setSelectedType("property_document")}
        >
          <span>Property Documents</span>
          <strong>{propertyDocumentCount}</strong>
          <small>Property records</small>
        </button>

        <button
          type="button"
          className={`documents-summary-card ${
            selectedType === "notice" ? "selected" : ""
          }`}
          onClick={() => setSelectedType("notice")}
        >
          <span>Notices</span>
          <strong>{noticeCount}</strong>
          <small>Important notices</small>
        </button>
      </div>

      {/* DOCUMENT LIST */}

      <div className="documents-card">
        <div className="section-heading">
          <div>
            <h2>Document Library</h2>
            <p>Documents associated with your properties and tenants.</p>
          </div>

          <span>{filteredDocuments.length} documents</span>
        </div>

        {filteredDocuments.length === 0 ? (
          <div className="empty-documents">
            <div className="document-empty-icon">📄</div>

            <h3>No documents yet</h3>

            <p>
              Upload your first document to keep your property records
              organised.
            </p>

            <button
              type="button"
              className="primary-button"
              onClick={openAddModal}
            >
              + Upload First Document
            </button>
          </div>
        ) : (
          <div className="document-list">
            <div className="document-row document-heading">
              <span>Document</span>
              <span>Property</span>
              <span>Tenant</span>
              <span>Type</span>
              <span>Uploaded</span>
              <span>Expiry</span>
              <span>Actions</span>
            </div>

            {filteredDocuments.map((document) => {
              const documentId =
                document.id || document._id || document.documentId;

              const fileUrl = getFileUrl(document);

              return (
                <div className="document-row" key={documentId}>
                  <div className="document-main">
                    <div className="document-icon">📄</div>

                    <div>
                      <strong>
                        {document.name || document.title || "Untitled Document"}
                      </strong>

                      <small>{getFileName(document)}</small>
                    </div>
                  </div>

                  <div className="document-info">
                    <strong>{getPropertyName(document)}</strong>
                  </div>

                  <div className="document-info">
                    <strong>{getTenantName(document)}</strong>
                  </div>

                  <div>
                    <span className="document-type">
                      {getTypeLabel(document.type)}
                    </span>
                  </div>

                  <div className="document-info">
                    {document.createdAt || document.uploadedAt
                      ? new Date(
                          document.createdAt || document.uploadedAt,
                        ).toLocaleDateString()
                      : "—"}
                  </div>

                  <div className="document-info">
                    {document.expiryDate ? (
                      new Date(document.expiryDate).toLocaleDateString()
                    ) : (
                      <span className="no-expiry">No expiry</span>
                    )}
                  </div>

                  <div className="document-actions">
                    {fileUrl && (
                      <button
                        type="button"
                        className="view-button"
                        onClick={() => window.open(fileUrl, "_blank")}
                      >
                        View
                      </button>
                    )}

                    <button
                      type="button"
                      className="edit-button"
                      onClick={() => openEditModal(document)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="delete-button"
                      disabled={deleting === documentId}
                      onClick={() => handleDelete(document)}
                    >
                      {deleting === documentId ? "..." : "Delete"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* UPLOAD / EDIT MODAL */}

      {showModal && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="document-modal">
            <div className="modal-header">
              <div>
                <h2>{editingDocument ? "Edit Document" : "Upload Document"}</h2>

                <p>Store an important property or tenant document.</p>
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
                <h3>Document Information</h3>

                <div className="form-grid">
                  <label>
                    Document Name *
                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="e.g. Jane Smith Tenancy Agreement"
                    />
                  </label>

                  <label>
                    Document Type *
                    <select
                      name="type"
                      value={form.type}
                      onChange={handleChange}
                    >
                      {documentTypes.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="full-width">
                    Description
                    <textarea
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      rows="3"
                      placeholder="Add a short description..."
                    />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>Property & Tenant</h3>

                <div className="form-grid">
                  <label>
                    Property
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
                <h3>File & Expiry</h3>

                <div className="form-grid">
                  <label className="full-width">
                    Document File {!editingDocument && "*"}
                    <input
                      type="file"
                      onChange={handleFileChange}
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    />
                    {editingDocument && !form.file && (
                      <small className="file-note">
                        Leave empty to keep the existing file.
                      </small>
                    )}
                  </label>

                  <label>
                    Expiry Date
                    <input
                      type="date"
                      name="expiryDate"
                      value={form.expiryDate}
                      onChange={handleChange}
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
                    : editingDocument
                      ? "Save Changes"
                      : "Upload Document"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Documents;
