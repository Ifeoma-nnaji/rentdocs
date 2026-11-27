import { Link } from "react-router-dom";
import "./Welcome.css";

function Welcome() {
  return (
    <main className="welcome-page">
      <div className="welcome-card">
        <div className="welcome-brand">
          <div className="welcome-logo">R</div>
          <span>RentDocs</span>
        </div>

        <div className="welcome-content">
          <span className="welcome-eyebrow">
            PROPERTY MANAGEMENT, SIMPLIFIED
          </span>

          <h1>Welcome to RentDocs</h1>

          <p>
            Manage your properties, tenants, rent payments and
            important documents — all in one place.
          </p>

          <div className="welcome-actions">
            <Link to="/login" className="welcome-signin">
              Sign in to your account
            </Link>

            <Link to="/register" className="welcome-signup">
              Create an account
            </Link>
          </div>

          <div className="welcome-footer">
            Secure property management, made simpler.
          </div>
        </div>
      </div>
    </main>
  );
}

export default Welcome;
