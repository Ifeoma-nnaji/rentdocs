
import { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "./Login.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await axios.post(
        `${API_URL}/auth/forgot-password`,
        { email: email.trim() }
      );

      setSuccess(
        response.data.message ||
          "If an account exists with that email address, a reset link will be sent."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "We couldn't process your request. Please try again later."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <div className="login-logo">R</div>
          <div>
            <h1>RentDocs</h1>
            <p>Property Management</p>
          </div>
        </div>

        <div className="login-heading">
          <h2>Forgot your password?</h2>
          <p>
            Enter the email address associated with your account.
            If an account exists, we'll send you a password-reset link.
          </p>
        </div>

        {error && (
          <div className="login-error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="reset-success" role="status">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="login-field">
            <label htmlFor="forgot-email">Email address</label>
            <input
              id="forgot-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email"
              autoComplete="email"
              required
            />
          </div>

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? "Sending request..." : "Send reset link"}
          </button>
        </form>

        <div className="login-footer">
          <Link to="/login">Back to sign in</Link>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
