import "./Privacy.css";

const SUPPORT_EMAIL = "rentdocssupport@gmail.com";

function Privacy() {
  const supportSubject = encodeURIComponent("RentDocs privacy request");

  return (
    <div className="privacy-page">
      <header className="privacy-header">
        <p className="privacy-eyebrow">RENTDOCS PRIVACY</p>
        <h1>Privacy Policy</h1>
        <p>
          This Privacy Policy explains how RentDocs collects, uses, stores and
          shares personal information when you use the RentDocs website and
          Android application.
        </p>
        <p>Last updated: 9 December 2026</p>
      </header>

      <section className="privacy-card">
        <h2>1. Who we are and how to contact us</h2>
        <p>
          RentDocs is the trading name under which an individual trader
          provides this property-management and document-management service.
          In this Privacy Policy, “RentDocs”, “we”, “us” and “our” refer to
          that individual operator acting under the RentDocs trading name.
          The operator is responsible for deciding how account, security and
          service-operation information is used. For questions about this
          policy, your personal information or a privacy request, contact
          the RentDocs support team at{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        </p>
      </section>

      <section className="privacy-card">
        <h2>2. Personal information we collect</h2>
        <p>Depending on the features you use, RentDocs processes the following categories of information:</p>
        <ul>
          <li><strong>Account information:</strong> first and last name, email address, phone number, password credential (stored as a password hash), account role and account status.</li>
          <li><strong>Property and tenancy information:</strong> property details, addresses, ownership or management records, tenant and tenancy details, rent information and related records entered by account users.</li>
          <li><strong>Financial and operational records:</strong> payment records, expenses, rent events, maintenance requests and related notes or attachments.</li>
          <li><strong>Documents and analysis:</strong> uploaded PDF and DOCX agreements, document names and metadata, text extracted from documents, and analysis records or results created through the document tools.</li>
          <li><strong>Support and request information:</strong> messages you send to support, account-deletion verification records and data-rights requests and responses.</li>
          <li><strong>Technical information:</strong> authentication and security events, request information, browser or device information made available to the application and information needed to diagnose errors and protect the service.</li>
          <li><strong>Advertising information:</strong> in the Android application, Google AdMob may process device identifiers and advertising-related information according to your consent choices and Google's settings.</li>
        </ul>
      </section>

      <section className="privacy-card">
        <h2>3. How we use personal information</h2>
        <ul>
          <li>Create and administer accounts, authenticate users and protect account access.</li>
          <li>Provide property, tenant, tenancy, rent, payment, expense and maintenance management features.</li>
          <li>Upload, store, retrieve and process documents and provide document-analysis features when requested.</li>
          <li>Provide customer support and respond to privacy, data-access and account-deletion requests.</li>
          <li>Maintain service availability, troubleshoot errors, prevent fraud and misuse, and protect the security of RentDocs.</li>
          <li>Operate advertising in the Android application in accordance with the consent choices and applicable requirements.</li>
          <li>Comply with legal obligations and establish, exercise or defend legal claims.</li>
        </ul>
      </section>

      <section className="privacy-card">
        <h2>4. Legal grounds for processing</h2>
        <p>
          Where data-protection law requires a lawful basis, RentDocs processes
          personal information as necessary to perform the service contract
          with you, pursue legitimate interests in operating and securing the
          service, comply with legal obligations, establish or defend legal
          claims, or on the basis of consent where consent is required or used.
          Where a landlord, agent or property manager enters information about
          tenants or other individuals, that account user is responsible for
          having an appropriate lawful basis and providing required privacy
          information to those individuals.
        </p>
      </section>

      <section className="privacy-card">
        <h2>5. Property managers and information about other people</h2>
        <p>
          RentDocs allows landlords, agents and authorised staff to maintain
          records about properties, tenants and tenancies. The person or
          organisation that decides why and how tenant or applicant information
          is collected may act as the data controller for that information.
          RentDocs processes that information to provide the service and
          according to the account user's instructions and the applicable
          service arrangements. RentDocs separately determines how it uses
          account, security and service-operation information.
        </p>
        <p>
          Account users must only enter information they are authorised to
          provide, keep it accurate and respond to privacy requests from people
          whose information they manage.
        </p>
      </section>

      <section className="privacy-card">
        <h2>6. How information is stored</h2>
        <p>
          The RentDocs web application is delivered through Vercel. The backend
          application and MySQL database are hosted through Railway. Uploaded
          agreement files are stored in a private Amazon S3 bucket. During
          document upload, a temporary copy is processed by the backend and
          removed from its temporary upload location after processing. Older
          document records may refer to files stored on the backend server.
        </p>
        <p>
          RentDocs uses email infrastructure to send account and verification
          messages. Service providers process information as necessary to
          deliver hosting, storage, email and application functionality.
        </p>
      </section>

      <section className="privacy-card">
        <h2>7. When we share information</h2>
        <p>
          We share personal information only where needed to provide and
          protect RentDocs, respond to your instructions, or meet legal
          requirements. This may include hosting and infrastructure providers,
          private document-storage providers, email delivery providers,
          advertising providers for the Android application, professional
          advisers and public authorities where disclosure is legally required.
          We do not sell personal information.
        </p>
      </section>

      <section className="privacy-card">
        <h2>8. International transfers</h2>
        <p>
          Our infrastructure and service providers may process information in
          countries other than the country where you live. Where a transfer is
          subject to data-protection restrictions, the transfer will be made
          using a permitted transfer mechanism and appropriate safeguards
          required by applicable law.
        </p>
      </section>

      <section className="privacy-card">
        <h2>9. How long we keep information</h2>
        <p>
          We keep information for as long as necessary to provide RentDocs,
          maintain account and property-management records, meet legal and
          regulatory obligations, resolve disputes, enforce agreements and
          protect the service. The period depends on the type of record and the
          circumstances. Information that is no longer required is deleted or
          anonymised when reasonably practicable and lawful.
        </p>
        <p>
          An approved account-deletion request currently deactivates login
          access; it does not automatically erase all associated property,
          tenant, tenancy, payment, maintenance, document or analysis records.
          Records may be retained where a lawful reason applies.
        </p>
      </section>

      <section className="privacy-card">
        <h2>10. Your data-protection rights</h2>
        <p>
          Depending on applicable law, you may have rights to access, correct,
          erase or restrict the use of personal information, receive a
          portable copy, object to certain processing, withdraw consent, and
          complain to a data-protection authority. These rights are subject to
          legal conditions and exceptions.
        </p>
        <p>
          You can update profile information in Settings, download available
          account data using Download My Data, submit a data-rights request in
          your account or email{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
          We may verify your identity before acting on a request.
        </p>
      </section>

      <section className="privacy-card">
        <h2>11. Account deletion</h2>
        <p>
          You can request account deletion through the Delete Account page.
          We send a verification link to the email address associated with the
          account. Verification submits the request for review; it does not
          itself delete the account. Under the current workflow, approval
          deactivates login access. Associated records are not automatically
          erased by that action. You may also submit a separate erasure request
          for personal information, which will be assessed under applicable law.
        </p>
      </section>

      <section className="privacy-card">
        <h2>12. Security</h2>
        <p>
          RentDocs uses authentication, role-based access controls, password
          hashing, secure connections and access restrictions to protect
          information. No internet service can guarantee absolute security.
          You should use a strong, unique password and notify us promptly if
          you believe your account has been accessed without permission.
        </p>
      </section>

      <section className="privacy-card">
        <h2>13. Children</h2>
        <p>
          RentDocs is designed for property owners, managers and professional
          users, not for children. Do not create an account for a child or
          submit a child's personal information unless you are legally
          authorised and the information is necessary for a lawful property
          management purpose.
        </p>
      </section>

      <section className="privacy-card">
        <h2>14. Changes to this Privacy Policy</h2>
        <p>
          We may update this Privacy Policy when RentDocs' features, operations
          or legal requirements change. The latest version and its update date
          will be published on this page.
        </p>
      </section>

      <section className="privacy-card">
        <h2>15. Contact and complaints</h2>
        <p>
          For privacy questions or requests, contact{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
          If you are in the United Kingdom, you may complain to the Information
          Commissioner's Office. If you are in Nigeria, you may complain to
          the Nigeria Data Protection Commission. You may also contact the
          supervisory authority in your country where applicable.
        </p>
        <a
          className="privacy-contact-button"
          href={`mailto:${SUPPORT_EMAIL}?subject=${supportSubject}`}
        >
          Contact RentDocs about my data
        </a>
      </section>
    </div>
  );
}

export default Privacy;
