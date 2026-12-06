import "./Privacy.css";

const SUPPORT_EMAIL = "rentdocssupport@gmail.com";

function Privacy() {
  const supportSubject = encodeURIComponent("RentDocs privacy request");

  return (
    <div className="privacy-page">
      <header className="privacy-header">
        <p className="privacy-eyebrow">ACCOUNT & DATA</p>
        <h1>Privacy and Data Requests</h1>
        <p>
          Learn what information RentDocs uses and how to contact us about
          your personal data.
        </p>
        <span className="privacy-review-note">
          Privacy information — review and approval required before public launch
        </span>
      </header>

      <section className="privacy-card">
        <h2>Information RentDocs handles</h2>
        <p>
          Depending on the features you use, RentDocs may process account
          details such as your name, email address and phone number; property,
          tenant and tenancy information; rent and payment records; maintenance
          records; uploaded agreements and documents; and information you
          submit to the agreement analysis feature.
        </p>
        <p>
          Do not upload information that you do not have permission to share.
          Landlords and property managers are responsible for ensuring they
          have an appropriate basis and authority to enter tenant, staff and
          other individuals' information into RentDocs.
        </p>
      </section>

      <section className="privacy-card">
        <h2>Why information is used</h2>
        <ul>
          <li>To create and secure your account and authenticate access.</li>
          <li>To manage properties, tenants, tenancies, payments and maintenance.</li>
          <li>To store and retrieve documents and provide agreement analysis when requested.</li>
          <li>To operate, maintain, protect and improve the service.</li>
          <li>To respond to support, privacy and account requests.</li>
        </ul>
      </section>

      <section className="privacy-card">
        <h2>Storage, service providers and advertising</h2>
        <p>
          RentDocs uses a hosted application and database infrastructure.
          Uploaded documents are currently handled by the application's
          document-upload system. The storage location, retention arrangements,
          backup arrangements and complete list of service providers must be
          confirmed before this information can be treated as a final public
          privacy notice.
        </p>
        <p>
          The mobile application contains Google AdMob integration with a
          consent flow. Advertising may involve third-party processing under
          the settings and choices presented by the advertising provider.
          This must be reviewed against the actual app configuration before
          release. This page does not claim that web and mobile tracking are
          identical.
        </p>
      </section>

      <section className="privacy-card">
        <h2>Your privacy requests</h2>
        <p>
          You can contact RentDocs to ask about personal information associated
          with your account, request correction, request a copy, or ask for
          deletion. We may need to verify your identity before responding.
          Some records may need to be retained where there is a valid legal,
          contractual, security or dispute-related reason.
        </p>
        <p>
          A request is not automatically completed by sending an email. RentDocs
          support will review the request and respond through the appropriate
          process.
        </p>
        <a
          className="privacy-contact-button"
          href={`mailto:${SUPPORT_EMAIL}?subject=${supportSubject}`}
        >
          Contact RentDocs about my data
        </a>
        <p className="privacy-contact-address">
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
        </p>
      </section>

      <section className="privacy-card">
        <h2>Cookies and device storage</h2>
        <p>
          The web application uses browser storage for authentication-related
          session information. The mobile application also includes native
          advertising functionality. A complete cookie and device-storage
          inventory, including any analytics or other third-party technologies,
          must be completed before a final cookie notice or consent controls
          are published.
        </p>
      </section>

      <section className="privacy-card">
        <h2>Questions and updates</h2>
        <p>
          Contact us at <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
          {" "}if you have questions about this information. This page will be
          updated when RentDocs' hosting, storage, advertising, analytics and
          retention arrangements have been fully confirmed.
        </p>
      </section>

      <footer className="privacy-footer">
        <p>
          This is an initial product privacy information page, not a final
          legal privacy policy and not a certification of compliance with
          UK GDPR, the Data Protection Act 2018 or the Nigeria Data Protection
          Act 2023. The final notice must be checked against RentDocs' actual
          operations and reviewed before launch.
        </p>
      </footer>
    </div>
  );
}

export default Privacy;
