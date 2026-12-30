import { Link } from "react-router-dom";
import "./Welcome.css";

function Welcome() {
  return (
    <main className="welcome-page">
      <div className="welcome-shell">
        <header className="welcome-header">
          <Link to="/" className="welcome-brand" aria-label="RentDocs home">
            <span className="welcome-logo" aria-hidden="true">R</span>
            <span className="welcome-brand-name">RentDocs</span>
          </Link>
        </header>

        <section className="welcome-main" aria-labelledby="welcome-title">
          <div className="welcome-panel">
            <p className="welcome-eyebrow">
              PROPERTY MANAGEMENT SOLUTION
            </p>

            <h1 id="welcome-title" className="welcome-title">
              <span className="welcome-title-dark">Your properties.</span>
              <span className="welcome-title-purple">Under control.</span>
            </h1>

            <p className="welcome-description">
              Manage tenants, rent payments and important documents in one
              organised place.
            </p>

            <ul className="welcome-features" aria-label="RentDocs features">
              <li>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" />
                </svg>
                <span>Manage<br />Properties</span>
              </li>
              <li>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="9" cy="8" r="3.2" />
                  <path d="M2.8 20v-1.4a6.2 6.2 0 0 1 12.4 0V20z" />
                  <path d="M16 5.2a3.1 3.1 0 0 1 0 6.1M18 14.4a5.5 5.5 0 0 1 3.2 5.1" />
                </svg>
                <span>Track<br />Tenants</span>
              </li>
              <li>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 3h10l5 5v13H5z" />
                  <path d="M15 3v5h5M8 13h8M8 17h8" />
                </svg>
                <span>Rent &amp;<br />Documents</span>
              </li>
            </ul>
          </div>

          <nav className="welcome-actions" aria-label="Get started">
            <Link to="/login" className="welcome-signin">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 12a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4Z" />
                <path d="M4 21v-1.5a8 8 0 0 1 16 0V21z" />
              </svg>
              <span>Sign in</span>
              <span className="welcome-button-arrow" aria-hidden="true">›</span>
            </Link>

            <Link to="/register" className="welcome-signup">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 12a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4Z" />
                <path d="M3.5 21v-1.5a8.5 8.5 0 0 1 14.6-5.9" />
                <path d="M19 14v7M15.5 17.5h7" />
              </svg>
              <span>Create an account</span>
              <span className="welcome-button-arrow" aria-hidden="true">›</span>
            </Link>

            <Link to="/forgot-password" className="welcome-forgot">
              Forgot password?
            </Link>
          </nav>
        </section>

        <p className="welcome-footer">
          <span className="welcome-footer-shield" aria-hidden="true">✓</span>
          <span>Secure. Reliable. Professional.</span>
        </p>
      </div>
    </main>
  );
}

export default Welcome;
