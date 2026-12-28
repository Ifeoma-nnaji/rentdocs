import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "./DataRightsRequests.css";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:4000/api").replace(/\\/+$/, "");
const token = () =>
  localStorage.getItem("rentdocs_token") ||
  localStorage.getItem("token") ||
  localStorage.getItem("accessToken") ||
  localStorage.getItem("authToken");
const auth = () => ({ Authorization: `Bearer ${token()}` });

export default function AdminAccountDeletion() {
  const [requests, setRequests] = useState([]);
  const [retentionDrafts, setRetentionDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.get(`${API_URL}/account-deletion/admin`, {
        headers: auth(),
      });
      const rows = response.data?.data || [];
      setRequests(rows);
      setRetentionDrafts((current) => {
        const next = { ...current };
        rows.forEach((row) => {
          if (!next[row.id]) {
            next[row.id] = {
              retentionReason: row.retentionReason || "",
              retentionUntil: row.retentionUntil || "",
            };
          }
        });
        return next;
      });
    } catch (err) {
      setError(
        err.response?.status === 403
          ? "Administrator access is required."
          : err.response?.data?.message || "Unable to load account deletion requests."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const updateDraft = (id, field, value) => {
    setRetentionDrafts((current) => ({
      ...current,
      [id]: { ...current[id], [field]: value },
    }));
  };

  const review = async (id, decision) => {
    setSavingId(id);
    setError("");
    setMessage("");
    try {
      await axios.patch(
        `${API_URL}/account-deletion/admin/${id}/review`,
        { decision },
        { headers: auth() }
      );
      setMessage(`Deletion request #${id} ${decision}.`);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to review this request.");
    } finally {
      setSavingId(null);
    }
  };

  const complete = async (id) => {
    const draft = retentionDrafts[id] || {};
    if ((draft.retentionReason || "").trim().length < 20) {
      setError("Enter a retention reason of at least 20 characters.");
      return;
    }

    setSavingId(id);
    setError("");
    setMessage("");
    try {
      await axios.post(
        `${API_URL}/account-deletion/admin/${id}/complete`,
        {
          retentionReason: draft.retentionReason.trim(),
          retentionUntil: draft.retentionUntil || null,
        },
        { headers: auth() }
      );
      setMessage(`Account deletion request #${id} completed.`);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to complete account erasure.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="data-rights-page">
      <div className="data-rights-heading">
        <p className="data-rights-eyebrow">ADMINISTRATION</p>
        <h1>Account Deletion Requests</h1>
        <p>Verify, review and complete account deletion requests while protecting tenancy and third-party records.</p>
        <Link to="/admin/data-rights">← Data Rights Requests</Link>
      </div>

      {error && <p className="data-rights-error" role="alert">{error}</p>}
      {message && <p className="data-rights-success" role="status">{message}</p>}

      {loading ? (
        <p>Loading account deletion requests...</p>
      ) : requests.length === 0 ? (
        <section className="data-rights-panel"><p>There are no account deletion requests.</p></section>
      ) : (
        <div className="data-rights-list">
          {requests.map((item) => {
            const user = item.user || {};
            const draft = retentionDrafts[item.id] || {};
            return (
              <article className="data-rights-panel" key={item.id}>
                <div className="data-rights-request-top">
                  <h2>Deletion request #{item.id}</h2>
                  <span className={`data-rights-status status-${item.status}`}>
                    {item.status.replaceAll("_", " ")}
                  </span>
                </div>

                <p><strong>Account:</strong> {[user.firstName, user.lastName].filter(Boolean).join(" ") || "Account unavailable"} ({user.email || item.email})</p>
                <p><strong>Verified:</strong> {item.verifiedAt ? new Date(item.verifiedAt).toLocaleString() : "—"}</p>
                <p><strong>Submitted:</strong> {item.createdAt ? new Date(item.createdAt).toLocaleString() : "—"}</p>

                {item.status === "pending_review" && (
                  <div>
                    <p className="data-rights-note">Approval disables account access. Requests with active or pending tenancies will be blocked until those tenancies are transferred or resolved.</p>
                    <button type="button" disabled={savingId === item.id} onClick={() => review(item.id, "approved")}>
                      {savingId === item.id ? "Processing..." : "Approve request"}
                    </button>
                    <button type="button" disabled={savingId === item.id} onClick={() => review(item.id, "rejected")} style={{ marginLeft: 8, background: "#6b7780" }}>
                      Reject
                    </button>
                  </div>
                )}

                {item.status === "approved" && (
                  <div>
                    <p className="data-rights-note">
                      The account cannot sign in. Completing this step anonymises the login identity, removes analysis data and revokes assignments. Related property, tenant, tenancy, payment, maintenance and agreement records remain in place and require a documented retention reason.
                    </p>
                    <label htmlFor={`reason-${item.id}`}>Reason for retaining related records</label>
                    <textarea
                      id={`reason-${item.id}`}
                      rows={4}
                      maxLength={2000}
                      value={draft.retentionReason || ""}
                      onChange={(event) => updateDraft(item.id, "retentionReason", event.target.value)}
                      placeholder="Explain the lawful or operational reason these records must be retained, and which records it applies to."
                    />
                    <label htmlFor={`until-${item.id}`}>Retention end date (if known)</label>
                    <input
                      id={`until-${item.id}`}
                      type="date"
                      value={draft.retentionUntil || ""}
                      onChange={(event) => updateDraft(item.id, "retentionUntil", event.target.value)}
                    />
                    <button type="button" disabled={savingId === item.id} onClick={() => complete(item.id)}>
                      {savingId === item.id ? "Completing..." : "Complete account erasure"}
                    </button>
                  </div>
                )}

                {item.status === "completed" && (
                  <div className="data-rights-response">
                    <p><strong>Completed:</strong> {item.completedAt ? new Date(item.completedAt).toLocaleString() : "—"}</p>
                    <p><strong>Retention reason:</strong> {item.retentionReason || "Not recorded"}</p>
                    <p><strong>Retention end date:</strong> {item.retentionUntil || "Not specified"}</p>
                  </div>
                )}

                {item.status === "rejected" && (
                  <p className="data-rights-note">This request was rejected. No account erasure was performed.</p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
