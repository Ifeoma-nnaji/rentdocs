import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:4000/api"
).replace(/\/+$/, "");
const SUPPORT_EMAIL = "rentdocssupport@gmail.com";

export default function DeleteAccount() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);

  async function handleRequest(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/account-deletion/request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "We could not process your request. Please try again.");
      setMessage(data.message || "If an account exists for that email address, we will send a verification link.");
    } catch (requestError) {
      setError(requestError.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify() {
    setMessage("");
    setError("");
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/account-deletion/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "This verification link is invalid or has expired. Please request a new one.");
      setVerified(true);
      setMessage(data.message || "Your deletion request has been verified and submitted for review.");
    } catch (verifyError) {
      setError(verifyError.message || "We could not verify this request. Please request a new link.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={styles.page}>
      <section style={styles.card}>
        <Link to="/" style={styles.back}>← Back to RentDocs</Link>
        <div style={styles.brand}>RentDocs</div>
        {token ? (
          <>
            <h1 style={styles.title}>Verify account deletion request</h1>
            {verified ? (
              <div style={styles.success}>
                <h2 style={styles.subheading}>Request submitted for review</h2>
                <p>{message}</p>
                <strong>Your account has NOT been deleted.</strong>
                <p>Our support team must review the request because account information may be connected to property, tenant, tenancy, payment and document records.</p>
              </div>
            ) : (
              <>
                <p style={styles.paragraph}>Select the button below to verify that you requested account deletion.</p>
                <div style={styles.warning}><strong>Please note:</strong> Verification submits your request for review. It does not immediately or automatically delete your account or related records.</div>
                <button type="button" onClick={handleVerify} disabled={loading} style={styles.button}>{loading ? "Verifying…" : "Verify my request"}</button>
              </>
            )}
          </>
        ) : (
          <>
            <h1 style={styles.title}>Request account deletion</h1>
            <p style={styles.paragraph}>Enter the email address associated with your RentDocs account. If an account exists, we will send a verification link.</p>
            <form onSubmit={handleRequest}>
              <label htmlFor="deletion-email" style={styles.label}>Account email address</label>
              <input id="deletion-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" style={styles.input} />
              <button type="submit" disabled={loading} style={styles.button}>{loading ? "Sending…" : "Send verification link"}</button>
            </form>
            <div style={styles.warning}><strong>Important:</strong> Your account will not be deleted just by submitting this form or verifying your email. A verified request is sent to support for review. Some records may need to be retained for legal, contractual, security or dispute-related reasons.</div>
          </>
        )}
        {message && !verified && <p role="status" style={styles.successText}>{message}</p>}
        {error && <p role="alert" style={styles.error}>{error}</p>}
        <p style={styles.support}>Need help? Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>
        <div style={styles.links}><Link to="/privacy">Privacy Policy</Link><Link to="/terms">Terms and Conditions</Link></div>
      </section>
    </main>
  );
}

const styles = {
  page: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "28px 16px", background: "#f5f7fa", boxSizing: "border-box", color: "#1f2937" },
  card: { width: "100%", maxWidth: "560px", background: "#fff", borderRadius: "14px", padding: "clamp(22px, 5vw, 38px)", boxShadow: "0 4px 24px rgba(15, 23, 42, 0.07)" },
  back: { color: "#167c80", textDecoration: "none", fontWeight: 600 },
  brand: { color: "#167c80", fontWeight: 800, letterSpacing: "0.04em", marginTop: "24px" },
  title: { fontSize: "30px", lineHeight: 1.2, margin: "12px 0 14px", color: "#123b50" },
  paragraph: { color: "#4b5563", lineHeight: 1.65 },
  label: { display: "block", fontWeight: 600, margin: "22px 0 8px" },
  input: { width: "100%", boxSizing: "border-box", padding: "13px 14px", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "16px" },
  button: { width: "100%", border: 0, borderRadius: "8px", padding: "14px 18px", marginTop: "18px", background: "#167c80", color: "#fff", fontSize: "16px", fontWeight: 700, cursor: "pointer" },
  warning: { marginTop: "22px", padding: "14px", borderRadius: "8px", background: "#fff8e7", border: "1px solid #f1dfae", lineHeight: 1.6, fontSize: "14px" },
  success: { marginTop: "20px", padding: "16px", borderRadius: "8px", background: "#effaf3", border: "1px solid #b9e4c7", lineHeight: 1.6 },
  subheading: { marginTop: 0, color: "#166534" },
  successText: { color: "#166534", background: "#effaf3", padding: "12px", borderRadius: "8px", lineHeight: 1.5 },
  error: { color: "#991b1b", background: "#fef2f2", padding: "12px", borderRadius: "8px", lineHeight: 1.5 },
  support: { marginTop: "24px", color: "#4b5563", fontSize: "14px" },
  links: { display: "flex", flexWrap: "wrap", gap: "16px", borderTop: "1px solid #e5e7eb", paddingTop: "18px", marginTop: "18px", fontSize: "14px" },
};
