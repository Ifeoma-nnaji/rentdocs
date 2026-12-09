import React from "react";
import { Link } from "react-router-dom";

const SUPPORT_EMAIL = "rentdocssupport@gmail.com";
const LAST_UPDATED = "9 December 2026";

function LegalLayout({ title, children }) {
  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <Link to="/" style={styles.backLink}>← Back to RentDocs</Link>
        <header style={styles.header}>
          <div style={styles.brand}>RentDocs</div>
          <h1 style={styles.title}>{title}</h1>
          <p style={styles.muted}>Last updated: {LAST_UPDATED}</p>
        </header>
        <article style={styles.article}>{children}</article>
        <footer style={styles.footer}>
          Questions or privacy requests? Contact{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
          <div style={styles.footerLinks}>
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
            <Link to="/cookie-policy">Cookies & device storage</Link>
            <Link to="/data-rights">Data rights</Link>
            <Link to="/security-retention">Security & retention</Link>
          </div>
        </footer>
      </div>
    </main>
  );
}

function Section({ title, children }) {
  return (
    <section style={styles.section}>
      <h2 style={styles.heading}>{title}</h2>
      {children}
    </section>
  );
}

export function Terms() {
  return (
    <LegalLayout title="Terms and Conditions">
      <p>These Terms and Conditions govern access to and use of RentDocs, an online property-management and document-management service. By creating an account or using RentDocs, you agree to these Terms.</p>
      <Section title="1. Who provides the service">
        <p>RentDocs is the trading name under which an individual trader provides this online property-management and document-management service. In these Terms, “RentDocs”, “we”, “us” and “our” refer to the individual trader operating under the RentDocs trading name. RentDocs provides tools for managing property records, tenants, tenancies, rent and payment records, maintenance, documents and related administrative workflows.</p>
        <p>For account, service or legal enquiries, contact <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>
      </Section>
      <Section title="2. Accounts and eligibility">
        <p>You must provide accurate information, keep your login details confidential and notify us promptly if you suspect unauthorised access. You are responsible for activity carried out through your account, subject to rights and protections that cannot be excluded by law. You must be legally capable of entering into these Terms.</p>
      </Section>
      <Section title="3. Permitted use">
        <p>You may use RentDocs for lawful property-management and related administrative purposes. You must not use the service to commit fraud, violate another person's rights, upload malicious code, interfere with service operation, bypass access controls or attempt to access accounts or information without permission.</p>
      </Section>
      <Section title="4. Your information and uploaded content">
        <p>You are responsible for the accuracy, lawfulness and authority for information you enter or upload. This includes information about tenants, applicants, guarantors, employees, contractors and other individuals. Before entering another person's personal information, you must have an appropriate lawful basis and provide any notices required by applicable law.</p>
        <p>You retain rights in content you submit. You give RentDocs the limited permission needed to host, store, process, display and transmit that content to provide and secure the service.</p>
      </Section>
      <Section title="5. Documents and analysis">
        <p>Document storage and analysis tools support administration. You remain responsible for checking original documents, extracted information, summaries and analysis results. RentDocs does not replace a solicitor, accountant, letting agent or other qualified professional. Obtain independent advice where a decision requires it.</p>
      </Section>
      <Section title="6. Access, availability and changes">
        <p>We work to keep RentDocs available and secure, but uninterrupted access cannot be guaranteed. Maintenance, updates, outages or events outside our reasonable control may affect availability. We may add, change or discontinue features. Where a change materially affects users, we will take reasonable steps to communicate it.</p>
      </Section>
      <Section title="7. Fees">
        <p>Where paid plans or paid features are offered, the applicable price, billing frequency, renewal and cancellation terms will be presented before purchase. No fee is payable for a paid feature unless you have been shown and accepted its applicable payment terms. Mandatory consumer rights are unaffected.</p>
      </Section>
      <Section title="8. Suspension and account closure">
        <p>We may restrict or suspend access where reasonably necessary to protect the service, investigate suspected misuse, address a security risk or comply with law. You may stop using RentDocs and submit an account deletion request through the account settings or the account deletion page. Identity verification may be required.</p>
        <p>Approval of an account deletion request currently deactivates login access. It does not automatically erase every property, tenancy, payment, document, analysis or other record associated with the account. Records may be retained where required for legal obligations, legitimate recordkeeping, security or dispute resolution.</p>
      </Section>
      <Section title="9. Privacy and data protection">
        <p>Our collection and use of personal information is explained in the <Link to="/privacy">Privacy Policy</Link>, <Link to="/cookie-policy">Cookie and Device Storage Policy</Link>, <Link to="/data-rights">Data Rights and Requests Policy</Link> and <Link to="/security-retention">Data Security and Retention Policy</Link>.</p>
      </Section>
      <Section title="10. Intellectual property">
        <p>RentDocs and its licensors retain rights in the service software, design, branding and materials. You receive a limited, non-exclusive, non-transferable right to use the service for its intended purpose while you comply with these Terms. You must not copy, resell, reverse engineer or exploit the service except where applicable law permits.</p>
      </Section>
      <Section title="11. Liability">
        <p>Nothing in these Terms excludes or limits liability where doing so is unlawful, including liability for death or personal injury caused by negligence, fraud or fraudulent misrepresentation, or statutory rights that cannot be excluded. Subject to those limits, you remain responsible for your property-management decisions, records and legal obligations.</p>
      </Section>
      <Section title="12. Changes to these Terms">
        <p>We may update these Terms to reflect changes to RentDocs, our operations or applicable law. The current version and its update date will be published on this page. Continued use after an updated version takes effect means you accept the revised Terms, to the extent permitted by law.</p>
      </Section>
      <Section title="13. Governing law">
        <p>These Terms are governed by the laws of England and Wales, subject to mandatory consumer protections and other mandatory laws that apply to you. Nothing in this section removes any right to bring proceedings in a court that has jurisdiction under applicable law.</p>
      </Section>
    </LegalLayout>
  );
}

export function CookiePolicy() {
  return (
    <LegalLayout title="Cookie and Device Storage Policy">
      <p>This policy explains how RentDocs uses browser storage and mobile-device technologies to operate the website and Android application.</p>
      <Section title="1. Essential browser storage">
        <p>The web application uses browser local storage to retain authentication tokens and account-session information so that you can remain signed in while using RentDocs. The application may also use session storage and browser memory to maintain navigation and application state. These technologies are necessary for core account and security functions.</p>
      </Section>
      <Section title="2. Cookies">
        <p>RentDocs does not currently use a website advertising-cookie banner. Your browser may store essential application data as described above. You can clear or block site data through your browser settings, but doing so may sign you out or prevent parts of the service from working.</p>
      </Section>
      <Section title="3. Android advertising technologies">
        <p>The RentDocs Android application integrates the Google AdMob SDK. The current application code configures banner requests in test mode, so test advertisements may be displayed during testing rather than live commercial advertisements. The application requests advertising-consent information and only attempts to request ads when the consent information indicates that ads may be requested. Banner requests are limited to selected general application screens and are not made on account, payment, document or privacy-request screens.</p>
        <p>If and when production advertising is enabled, Google may process device identifiers and related information to provide, measure and protect advertising, subject to the consent choices and settings available through Google and Android. Google's processing is also subject to Google's own privacy information.</p>
      </Section>
      <Section title="4. Your choices">
        <p>You can manage browser storage through your browser and advertising privacy choices through the consent options presented in the Android application and your device settings. If you withdraw or change an advertising choice, the availability and personalisation of ads may change. Essential authentication storage is required for sign-in and core service operation.</p>
      </Section>
      <Section title="5. Third-party services">
        <p>Google's processing of information for advertising is also subject to Google's own privacy information and terms. RentDocs does not control Google's independent processing. For questions about RentDocs' use of device storage, contact <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>
      </Section>
    </LegalLayout>
  );
}

export function DataRights() {
  return (
    <LegalLayout title="Data Rights and Requests Policy">
      <p>This policy explains how users and other individuals can exercise rights relating to personal information processed through RentDocs.</p>
      <Section title="1. Your rights">
        <p>Depending on your location and the circumstances, applicable data-protection law may give you the right to request access to personal information, correction of inaccurate or incomplete information, erasure, restriction of processing, data portability, or to object to certain processing. Where processing is based on consent, you may withdraw that consent. You may also have the right to complain to the relevant data-protection authority.</p>
      </Section>
      <Section title="2. How to submit a request">
        <p>Submit a request through the Data Rights section in your RentDocs account or email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. State the right you wish to exercise and provide enough information for us to locate the relevant records. Do not send passwords or unnecessary sensitive information.</p>
      </Section>
      <Section title="3. Identity and authority checks">
        <p>We may ask for information reasonably necessary to verify your identity before responding. If you act for another person, we may ask for evidence that you are authorised to make the request. Verification information is used to assess and respond to the request.</p>
      </Section>
      <Section title="4. Response and charges">
        <p>We respond within the time required by the data-protection law applicable to the request. If a lawful extension applies because a request is complex or multiple requests have been received, we will explain the extension. Requests are handled without charge unless applicable law permits a reasonable fee or refusal in the circumstances.</p>
      </Section>
      <Section title="5. Account data export">
        <p>Signed-in users can use the Download My Data function in Settings where available to download a JSON export of account information and associated RentDocs records returned by the export service. If the export does not include information you need, contact support and identify the records requested.</p>
      </Section>
      <Section title="6. Correction and erasure">
        <p>You can update profile information through account Settings. For other corrections or erasure requests, submit a Data Rights request. An authorised RentDocs administrator reviews the request and records a status and response. Submitting a request, or changing its status in the request-tracking system, does not by itself correct, erase, restrict, export or otherwise change the underlying records. Where a request is accepted, the required action must be assessed and carried out separately, and you should receive a response explaining the outcome.</p>
        <p>We assess each request in light of applicable law, the purpose of the records and the rights of other people. Some records may need to be retained for legal obligations, property-management records, security, or the establishment or defence of legal claims.</p>
      </Section>
      <Section title="7. Account deletion">
        <p>Account deletion requests require email verification and are reviewed. If approved through the current account-deletion workflow, login access is deactivated. Approval does not itself erase all associated property, tenant, tenancy, payment, maintenance, document or analysis records. You may contact support for information about records retained and the reason for retention.</p>
      </Section>
      <Section title="8. Complaints">
        <p>If you are unhappy with how a request has been handled, contact <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. If you are in the United Kingdom, you may complain to the Information Commissioner's Office. If you are in Nigeria, you may complain to the Nigeria Data Protection Commission. You may also contact the supervisory authority in your country where applicable.</p>
      </Section>
    </LegalLayout>
  );
}

export function SecurityRetention() {
  return (
    <LegalLayout title="Data Security and Retention Policy">
      <p>This policy describes how RentDocs protects personal information and how information is retained and deleted.</p>
      <Section title="1. Security measures">
        <p>RentDocs uses account authentication, role-based access checks and password hashing to protect accounts and restrict access to records. Data is transmitted between the application and its hosted services over secure connections. Access to property and document records is limited according to account roles and assigned permissions. No online service can guarantee absolute security, and users must protect their passwords and devices.</p>
      </Section>
      <Section title="2. Hosting and storage">
        <p>The RentDocs web application is delivered through Vercel. The backend application and MySQL database are hosted through Railway. Uploaded agreement files are stored in a private Amazon S3 bucket. During upload, a temporary copy is processed by the backend and removed from its temporary upload location after processing. Older document records may refer to files stored on the backend server.</p>
      </Section>
      <Section title="3. Access and service providers">
        <p>RentDocs uses infrastructure and service providers to host the application, store information, deliver email and provide mobile advertising. Those providers process information as needed to supply their services and are subject to their own contractual and security obligations. Information may be processed in locations where those providers or their infrastructure operate. Where applicable law requires safeguards for international transfers, appropriate safeguards are used.</p>
      </Section>
      <Section title="4. Retention">
        <p>RentDocs retains personal information for as long as it is needed to provide the service, maintain account and property-management records, meet legal and regulatory obligations, resolve disputes, enforce agreements and protect the service. Retention depends on the type of record and the circumstances. Information that is no longer required is deleted or anonymised when it is reasonably practicable and lawful to do so.</p>
      </Section>
      <Section title="5. Account closure and deletion">
        <p>Submitting or verifying an account-deletion request does not immediately delete account information. Under the current account-deletion workflow, an approved request deactivates the user's login access. Associated property, tenant, tenancy, payment, maintenance, document and analysis records are not automatically erased by that action. Records may be retained where necessary for legal obligations, legitimate recordkeeping, security or legal claims. A request for erasure of particular records is assessed separately under applicable law.</p>
      </Section>
      <Section title="6. Backups and technical records">
        <p>Copies of information may remain temporarily in backups, logs or disaster-recovery systems after information is removed from active systems. Such copies are retained only for operational, security or legal purposes and are removed or overwritten in accordance with the relevant systems' retention cycles.</p>
      </Section>
      <Section title="7. Security incidents">
        <p>RentDocs assesses suspected personal-data breaches and takes steps to contain, investigate and remediate them. Where applicable law requires notification to a regulator or affected individuals, the required notifications will be made within the applicable time limits.</p>
      </Section>
      <Section title="8. Contact">
        <p>For a security concern, privacy question or data request, contact <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>
      </Section>
    </LegalLayout>
  );
}

const styles = {
  page: { minHeight: "100vh", background: "#f5f7fa", padding: "32px 16px", color: "#1f2937", boxSizing: "border-box" },
  container: { maxWidth: "900px", margin: "0 auto", background: "#fff", borderRadius: "14px", padding: "clamp(20px, 4vw, 42px)", boxShadow: "0 4px 24px rgba(15, 23, 42, 0.06)" },
  backLink: { color: "#167c80", textDecoration: "none", fontWeight: 600 },
  header: { borderBottom: "1px solid #e5e7eb", paddingBottom: "20px", marginBottom: "22px" },
  brand: { color: "#167c80", fontWeight: 800, letterSpacing: "0.04em", marginTop: "22px" },
  title: { fontSize: "clamp(28px, 5vw, 38px)", lineHeight: 1.2, margin: "10px 0" },
  muted: { color: "#6b7280", fontSize: "14px", margin: 0 },
  article: { fontSize: "16px", lineHeight: 1.75 },
  section: { marginTop: "25px" },
  heading: { fontSize: "19px", margin: "0 0 8px", color: "#123b50" },
  footer: { borderTop: "1px solid #e5e7eb", marginTop: "36px", paddingTop: "20px", color: "#4b5563", fontSize: "14px" },
  footerLinks: { display: "flex", flexWrap: "wrap", gap: "14px", marginTop: "12px" },
};
