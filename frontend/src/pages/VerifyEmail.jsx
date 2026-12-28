import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import api from "../services/api";
import "./VerifyEmail.css";

function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const token = searchParams.get("token");
  const emailFromUrl = searchParams.get("email") || "";
  const registrationEmailSent = location.state?.emailSent !== false;

  const [email, setEmail] = useState(emailFromUrl);
  const [status, setStatus] = useState(
    token ? "verifying" : registrationEmailSent ? "pending" : "failed"
  );
  const [message, setMessage] = useState(
    !token && !registrationEmailSent
      ? "Your account was created, but the verification email could not be sent. Request another link below."
      : ""
  );
  const [loading, setLoading] = useState(false);
  const requestStarted = useRef(false);

  useEffect(() => {
    if (!token || requestStarted.current) return;

    requestStarted.current = true;

    // Do not cancel this request in React StrictMode's development-only
    // effect replay. The token is single-use, so it must only be submitted once.
    api
      .post("/auth/verify-email", { token })
      .then((response) => {
        setStatus("verified");
        setMessage(
          response.data?.message ||
            "Your email address has been verified. You can now sign in."
        );
      })
      .catch((error) => {
        setStatus("failed");
        setMessage(
          error.response?.data?.message ||
            "This verification link is invalid or has expired. Request a new one below."
        );
      });
  }, [token]);

  const handleResend = async (event) => {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await api.post("/auth/resend-verification", {
        email,
      });
      setStatus("sent");
      setMessage(
        response.data?.message ||
          "If an unverified account exists for that email, a new verification link will be sent."
      );
    } catch (error) {
      setStatus("failed");
      setMessage(
        error.response?.data?.message ||
          "We could not send a verification email right now. Please try again later."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="verify-email-page">
      <div className="verify-email-card">
        <div className="verify-email-brand">
          <div className="verify-email-logo">R</div>
          <div>
            <h1>RentDocs</h1>
            <p>Property Management</p>
          </div>
        </div>

        {status === "verifying" && (
          <div className="verify-email-content">
            <div className="verify-email-icon">…</div>
            <h2>Verifying your email</h2>
            <p>Please wait while we confirm your email address.</p>
          </div>
        )}

        {status === "verified" && (
          <div className="verify-email-content">
            <div className="verify-email-icon success">✓</div>
            <h2>Email verified</h2>
            <p>{message}</p>
            <Link className="verify-email-button" to="/login">
              Continue to sign in
            </Link>
          </div>
        )}

        {(status === "pending" || status === "failed" || status === "sent") && (
          <div className="verify-email-content">
            <div className="verify-email-icon">✉</div>
            <h2>
              {status === "sent"
                ? "Check your inbox"
                : "Verify your email address"}
            </h2>
            <p>
              {status === "sent"
                ? "A new verification link will be sent if your account exists and still needs verification."
                : "Open the verification link sent to your email address. You can request another link below."}
            </p>

            {message && (
              <div
                className={
                  status === "failed"
                    ? "verify-email-message error"
                    : "verify-email-message"
                }
                role="status"
              >
                {message}
              </div>
            )}

            <form onSubmit={handleResend} className="verify-email-form">
              <label htmlFor="verification-email">Email address</label>
              <input
                id="verification-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email address"
                autoComplete="email"
                required
              />
              <button
                type="submit"
                className="verify-email-button"
                disabled={loading}
              >
                {loading ? "Sending..." : "Resend verification email"}
              </button>
            </form>

            <Link className="verify-email-secondary-link" to="/login">
              Back to sign in
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default VerifyEmail;
