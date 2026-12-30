import { Link } from "react-router-dom";
import "./Welcome.css";

function Welcome() {
  return (
    <main className="welcome-page">
      <div className="welcome-shell">
        <header className="welcome-header">
          <div className="welcome-brand" aria-label="RentDocs">
            <span className="welcome-logo" aria-hidden="true">
              R
            </span>
            <span className="welcome-brand-name">RentDocs</span>
          </div>
        </header>

        <section className="welcome-content" aria-labelledby="welcome-title">
          <div className="welcome-intro">
            <p className="welcome-eyebrow">
              PROPERTY MANAGEMENT, MADE SIMPLE
            </p>

            <h1 id="welcome-title" className="welcome-title">
              <span className="welcome-title-dark">Your properties.</span>
              <span className="welcome-title-purple">Under control.</span>
            </h1>

            <span className="welcome-accent-line" aria-hidden="true" />

            <p className="welcome-description">
              Manage tenants, rent payments and important documents in one
              organised place.
            </p>
          </div>

          <ul className="welcome-features" aria-label="RentDocs features">
            <li>Properties</li>
            <li>Tenants</li>
            <li>Rent &amp; documents</li>
          </ul>

          <nav className="welcome-actions" aria-label="Get started">
            <Link to="/login" className="welcome-signin">
              Sign in
            </Link>

            <Link to="/register" className="welcome-signup">
              Create an account
            </Link>
          </nav>

          <p className="welcome-footer">
            Secure property management, made simpler.
          </p>
        </section>
      </div>
    </main>
  );
}

export default Welcome;
