import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import "./DataRightsRequests.css";
import { Link } from "react-router-dom";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");
const TYPES = [
  ["access", "Access my personal data"],
  ["correction", "Correct inaccurate personal data"],
  ["portability", "Receive a copy of my data"],
  ["erasure", "Request erasure of my personal data"],
  ["restriction", "Restrict processing of my data"],
  ["objection", "Object to processing of my data"],
];
const STATUS_LABELS = {
  submitted: "Submitted",
  in_review: "In review",
  awaiting_information: "Awaiting information",
  completed: "Completed",
  rejected: "Rejected",
};

function token() {
  return localStorage.getItem("token") || localStorage.getItem("rentdocs_token") ||
    localStorage.getItem("accessToken") || localStorage.getItem("authToken");
}
function headers() {
  return { Authorization: `Bearer ${token()}` };
}

export default function DataRightsRequests() {
  const [requestType, setRequestType] = useState("access");
  const [details, setDetails] = useState("");
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.get(`${API_URL}/data-rights/mine`, { headers: headers() });
      setRequests(response.data?.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load your data rights requests.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadRequests(); }, [loadRequests]);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);
    try {
      await axios.post(`${API_URL}/data-rights`, { requestType, details }, { headers: headers() });
      setDetails("");
      setMessage("Your request has been submitted. You can track its progress below.");
      await loadRequests();
    } catch (err) {
      setError(err.response?.data?.message || "Your request could not be submitted. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="data-rights-page">
      <div className="data-rights-heading">
        <p className="data-rights-eyebrow">ACCOUNT &amp; PRIVACY</p>
        <h1>My Data Rights Requests</h1>
        <p>Submit a request about your personal information and track its progress.</p>
        <Link to="/settings">← Back to Settings</Link>
      </div>

      <section className="data-rights-panel">
        <h2>Submit a new request</h2>
        <form onSubmit={submit}>
          <label htmlFor="data-rights-type">What would you like to request?</label>
          <select id="data-rights-type" value={requestType} onChange={(e) => setRequestType(e.target.value)}>
            {TYPES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <label htmlFor="data-rights-details">Please explain your request</label>
          <textarea id="data-rights-details" value={details} onChange={(e) => setDetails(e.target.value)}
            minLength={10} maxLength={5000} rows={5} required
            placeholder="Tell us what personal information or processing your request concerns." />
          <p className="data-rights-note">Do not include passwords, payment card details or another person's sensitive information.</p>
          {error && <p className="data-rights-error" role="alert">{error}</p>}
          {message && <p className="data-rights-success" role="status">{message}</p>}
          <button type="submit" disabled={submitting || details.trim().length < 10}>
            {submitting ? "Submitting..." : "Submit request"}
          </button>
        </form>
      </section>

      <section className="data-rights-panel">
        <h2>Your submitted requests</h2>
        {loading ? <p>Loading your requests...</p> : requests.length === 0 ? (
          <p>You have not submitted any data rights requests yet.</p>
        ) : (
          <div className="data-rights-list">
            {requests.map((item) => (
              <article className="data-rights-request" key={item.id}>
                <div className="data-rights-request-top">
                  <strong>Request #{item.id} · {TYPES.find(([value]) => value === item.requestType)?.[1] || item.requestType}</strong>
                  <span className={`data-rights-status status-${item.status}`}>{STATUS_LABELS[item.status] || item.status}</span>
                </div>
                <p>{item.details}</p>
                <small>Submitted: {new Date(item.createdAt).toLocaleString()}</small>
                {item.adminResponse && <div className="data-rights-response"><strong>RentDocs response</strong><p>{item.adminResponse}</p></div>}
              </article>
            ))}
          </div>
        )}
      </section>
      <p className="data-rights-footnote">Requests are reviewed by an authorised RentDocs administrator. Some records may need to be retained where legal obligations or the rights of other people apply. A request submission does not automatically delete or change records.</p>
    </div>
  );
}
