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
          <span className="welcome-header-label">PROPERTY MANAGEMENT</span>
        </header>

        <section className="welcome-panel" aria-labelledby="welcome-title">
          <p className="welcome-eyebrow">PROPERTY MANAGEMENT, MADE SIMPLE</p>

          <h1 id="welcome-title" className="welcome-title">
            <span className="welcome-title-dark">Your properties.</span>
            <span className="welcome-title-accent">Under control.</span>
          </h1>

          <p className="welcome-description">
            Manage tenants, rent payments and important documents in one
            organised place.
          </p>

          <ul className="welcome-features" aria-label="RentDocs features">
            <li>Properties</li>
            <li>Tenants</li>
            <li>Rent &amp; documents</li>
          </ul>

          <nav className="welcome-actions" aria-label="Get started">
            <Link to="/login" className="welcome-signin">
              Sign in
              <span className="welcome-button-arrow" aria-hidden="true">→</span>
            </Link>

            <Link to="/register" className="welcome-signup">
              Create an account
            </Link>
          </nav>
        </section>

        <p className="welcome-footer">
          <span className="welcome-footer-mark" aria-hidden="true">✓</span>
          Secure property management, made simpler.
        </p>
      </div>
    </main>
  );
}

export default Welcome;
