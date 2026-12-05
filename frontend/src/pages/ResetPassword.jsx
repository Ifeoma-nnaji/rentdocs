
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import "./Login.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!token) {
      setError(
        "This reset link is missing its token. Please request a new link."
      );
      return;
    }

    if (password.length < 8 || password.length > 128) {
      setError("Your password must be between 8 and 128 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${API_URL}/auth/reset-password`,
        { token, password }
      );

      setSuccess(
        response.data.message ||
          "Your password has been reset successfully."
      );

      window.setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1800);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to reset your password. Please request a new link."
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
          <h2>Create a new password</h2>
          <p>
            Choose a new password for your RentDocs account.
            Your password must contain at least 8 characters.
          </p>
        </div>

        {!token && (
          <div className="login-error" role="alert">
            No reset token was found. Please request a new reset link.
          </div>
        )}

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
            <label htmlFor="new-password">New password</label>
            <div className="password-input-wrapper">
              <input
                id="new-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter a new password"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className="login-field">
            <label htmlFor="confirm-password">Confirm new password</label>
            <input
              id="confirm-password"
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(event) =>
                setConfirmPassword(event.target.value)
              }
              placeholder="Enter your new password again"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
            />
          </div>

          <button
            type="submit"
            className="login-button"
            disabled={loading || !token || Boolean(success)}
          >
            {loading ? "Resetting password..." : "Reset password"}
          </button>
        </form>

        <div className="login-footer">
          <Link to="/forgot-password">Request a new link</Link>
          <span>·</span>
          <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
