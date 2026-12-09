import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import "./DataRightsRequests.css";
import { Link } from "react-router-dom";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");
const STATUSES = [
  ["in_review", "In review"],
  ["awaiting_information", "Awaiting information"],
  ["completed", "Completed"],
  ["rejected", "Rejected"],
];
const TYPES = { access: "Access", correction: "Correction", portability: "Data copy / portability", erasure: "Erasure", restriction: "Restriction", objection: "Objection" };
const token = () => localStorage.getItem("token") || localStorage.getItem("rentdocs_token") || localStorage.getItem("accessToken") || localStorage.getItem("authToken");
const auth = () => ({ Authorization: `Bearer ${token()}` });

export default function AdminDataRights() {
  const [requests, setRequests] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.get(`${API_URL}/data-rights/admin`, { headers: auth() });
      const rows = response.data?.data || [];
      setRequests(rows);
      setDrafts(Object.fromEntries(rows.map((row) => [row.id, {
        status: row.status === "submitted" ? "in_review" : row.status,
        adminResponse: row.adminResponse || "",
      }])));
    } catch (err) {
      setError(err.response?.status === 403 ? "Administrator access is required." : err.response?.data?.message || "Unable to load requests.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const updateDraft = (id, field, value) => setDrafts((current) => ({
    ...current, [id]: { ...current[id], [field]: value },
  }));

  const save = async (id) => {
    setSavingId(id);
    setError("");
    setMessage("");
    try {
      await axios.patch(`${API_URL}/data-rights/${id}/review`, drafts[id], { headers: auth() });
      setMessage(`Request #${id} updated.`);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save this review.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="data-rights-page">
      <div className="data-rights-heading">
        <p className="data-rights-eyebrow">ADMINISTRATION</p>
        <h1>Data Rights Requests</h1>
        <p>Review requests submitted by RentDocs users.</p>
        <Link to="/settings">← Back to Settings</Link>
      </div>
      {error && <p className="data-rights-error" role="alert">{error}</p>}
      {message && <p className="data-rights-success" role="status">{message}</p>}
      {loading ? <p>Loading requests...</p> : requests.length === 0 ? <section className="data-rights-panel"><p>There are no data rights requests.</p></section> : (
        <div className="data-rights-list">
          {requests.map((item) => (
            <article className="data-rights-panel" key={item.id}>
              <div className="data-rights-request-top">
                <h2>Request #{item.id} · {TYPES[item.requestType] || item.requestType}</h2>
                <span className={`data-rights-status status-${item.status}`}>{item.status.replaceAll("_", " ")}</span>
              </div>
              <p><strong>Submitted by:</strong> {item.user?.firstName} {item.user?.lastName} ({item.user?.email})</p>
              <p><strong>Submitted:</strong> {new Date(item.createdAt).toLocaleString()}</p>
              <p><strong>Request details:</strong><br />{item.details}</p>
              <label htmlFor={`status-${item.id}`}>Review status</label>
              <select id={`status-${item.id}`} value={drafts[item.id]?.status || "in_review"}
                onChange={(e) => updateDraft(item.id, "status", e.target.value)}>
                {STATUSES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              <label htmlFor={`response-${item.id}`}>Response to user</label>
              <textarea id={`response-${item.id}`} rows={4} maxLength={5000}
                value={drafts[item.id]?.adminResponse || ""}
                onChange={(e) => updateDraft(item.id, "adminResponse", e.target.value)}
                placeholder="Explain the action taken, next steps or reason for the decision." />
              <button type="button" onClick={() => save(item.id)} disabled={savingId === item.id || (drafts[item.id]?.adminResponse || "").trim().length < 2}>
                {savingId === item.id ? "Saving..." : "Save review"}
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
