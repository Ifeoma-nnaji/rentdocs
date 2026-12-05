
import { useRef, useState } from "react";
import axios from "axios";
import "./AgreementAnalyzer.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

const countries = [
  "United Kingdom",
  "Nigeria",
  "United States",
  "Canada",
  "Australia",
  "Ireland",
  "India",
  "Other",
];

function AgreementAnalyzer() {
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [country, setCountry] = useState("United Kingdom");
  const [jurisdiction, setJurisdiction] = useState("");
  const [tenancyId, setTenancyId] = useState("");

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [document, setDocument] = useState(null);

const getToken = () =>
  localStorage.getItem("rentdocs_token");

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];

    setError("");
    setDocument(null);

    if (!selectedFile) {
      setFile(null);
      return;
    }

    const extension = selectedFile.name
      .split(".")
      .pop()
      .toLowerCase();

    if (!["pdf", "docx"].includes(extension)) {
      setFile(null);
      event.target.value = "";
      setError("Please select a PDF or DOCX document.");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setFile(null);
      event.target.value = "";
      setError("The document must not exceed 10 MB.");
      return;
    }

    setFile(selectedFile);

    if (!title.trim()) {
      setTitle(
        selectedFile.name.replace(/\.(pdf|docx)$/i, "")
      );
    }
  };

  const handleUpload = async (event) => {
    event.preventDefault();

    setError("");
    setDocument(null);

    if (!file) {
      setError("Please select a PDF or DOCX agreement.");
      return;
    }

    if (!country) {
      setError("Please select the country relevant to the agreement.");
      return;
    }

    if (!jurisdiction.trim()) {
      setError(
        "Enter the relevant state, province, territory, or jurisdiction."
      );
      return;
    }

    const token = getToken();

    if (!token) {
      setError(
        "You are not logged in. Please sign in to upload an agreement."
      );
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append(
      "title",
      title.trim() || file.name.replace(/\.(pdf|docx)$/i, "")
    );
    formData.append("documentType", "tenancy_agreement");

    if (tenancyId.trim()) {
      formData.append("tenancyId", tenancyId.trim());
    }

    // These are collected for the analyzer workflow.
    // The current backend does not yet persist these two fields.
    formData.append("country", country);
    formData.append("jurisdiction", jurisdiction.trim());

    try {
      setUploading(true);

      const response = await axios.post(
        `${API_URL}/documents/upload`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const uploadedDocument =
        response.data?.data ||
        response.data?.document ||
        response.data;

      setDocument(uploadedDocument);
    } catch (err) {
      console.error("Agreement upload failed:", err);

      if (err.response?.status === 401) {
        setError(
          "Your session has expired. Please sign in again."
        );
      } else if (err.response?.status === 413) {
        setError("The document exceeds the permitted file size.");
      } else if (err.response?.status === 415) {
        setError("Only PDF and DOCX files are supported.");
      } else {
        setError(
          err.response?.data?.message ||
            "The agreement could not be uploaded. Please try again."
        );
      }
    } finally {
      setUploading(false);
    }
  };

  const extractedText = document?.extractedText || "";
  const textPreview =
    extractedText.length > 5000
      ? `${extractedText.slice(0, 5000)}\n\n[Preview shortened. The full extracted text remains stored with the document.]`
      : extractedText;

  return (
    <div className="agreement-page">
      <header className="agreement-heading">
        <div>
          <span className="agreement-eyebrow">
            RENTDOCS INTELLIGENCE
          </span>
          <h1>Agreement Analyzer</h1>
          <p>
            Upload a tenancy agreement and prepare it for a
            structured review of its terms, responsibilities,
            and potential risks.
          </p>
        </div>

        <div className="agreement-heading-icon" aria-hidden="true">
          ✦
        </div>
      </header>

      <section className="agreement-notice">
        <span className="notice-icon" aria-hidden="true">i</span>
        <div>
          <strong>Start with a document review</strong>
          <p>
            This first stage extracts readable text from your
            agreement. AI analysis and jurisdiction-specific
            legal checks will be added separately.
          </p>
        </div>
      </section>

      <div className="agreement-layout">
        <section className="agreement-panel">
          <div className="agreement-panel-heading">
            <span className="panel-step">01</span>
            <div>
              <h2>Upload your agreement</h2>
              <p>
                Choose a tenancy agreement to begin.
              </p>
            </div>
          </div>

          <form onSubmit={handleUpload}>
            <div className="agreement-field">
              <label htmlFor="agreement-title">
                Agreement name
              </label>
              <input
                id="agreement-title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Residential Tenancy Agreement"
                maxLength={255}
              />
            </div>

            <div className="agreement-field">
              <label htmlFor="agreement-file">
                Agreement file <span>*</span>
              </label>

              <button
                type="button"
                className={`agreement-dropzone ${file ? "has-file" : ""}`}
                onClick={() => fileInputRef.current?.click()}
              >
                <span className="upload-symbol" aria-hidden="true">
                  ↑
                </span>

                <strong>
                  {file ? file.name : "Choose a document to upload"}
                </strong>

                <span>
                  {file
                    ? `${(file.size / 1024 / 1024).toFixed(2)} MB`
                    : "PDF or DOCX · Maximum 10 MB"}
                </span>

                <span className="choose-file-label">
                  {file ? "Choose another file" : "Browse files"}
                </span>
              </button>

              <input
                ref={fileInputRef}
                id="agreement-file"
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleFileChange}
                hidden
              />

              <p className="agreement-help">
                Scanned PDFs without a readable text layer may
                require OCR support, which is not yet enabled.
              </p>
            </div>

            <div className="agreement-divider" />

            <div className="agreement-panel-heading jurisdiction-heading">
              <span className="panel-step">02</span>
              <div>
                <h2>Agreement jurisdiction</h2>
                <p>
                  Identify where the property is located.
                </p>
              </div>
            </div>

            <div className="agreement-field">
              <label htmlFor="agreement-country">
                Country <span>*</span>
              </label>

              <select
                id="agreement-country"
                value={country}
                onChange={(event) => setCountry(event.target.value)}
                required
              >
                {countries.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="agreement-field">
              <label htmlFor="agreement-jurisdiction">
                State, province, territory, or region <span>*</span>
              </label>

              <input
                id="agreement-jurisdiction"
                type="text"
                value={jurisdiction}
                onChange={(event) =>
                  setJurisdiction(event.target.value)
                }
                placeholder="e.g. England, Lagos State, California"
                maxLength={150}
                required
              />

              <p className="agreement-help">
                Enter the applicable location as stated in or
                relevant to the agreement.
              </p>
            </div>

            <div className="agreement-field">
              <label htmlFor="agreement-tenancy-id">
                Existing RentDocs tenancy ID
                <span className="optional-label">Optional</span>
              </label>

              <input
                id="agreement-tenancy-id"
                type="number"
                min="1"
                step="1"
                value={tenancyId}
                onChange={(event) => setTenancyId(event.target.value)}
                placeholder="Leave blank if not linked to a tenancy"
              />

              <p className="agreement-help">
                Only enter an ID belonging to one of your existing
                RentDocs tenancies.
              </p>
            </div>

            {error && (
              <div className="agreement-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="agreement-submit"
              disabled={uploading}
            >
              {uploading ? (
                <>
                  <span className="agreement-spinner" />
                  Uploading and extracting text...
                </>
              ) : (
                <>
                  Upload and extract text
                  <span aria-hidden="true">→</span>
                </>
              )}
            </button>

            <p className="agreement-privacy-note">
              Your agreement may contain confidential information.
              Upload only documents you are authorized to process.
            </p>
          </form>
        </section>

        <aside className="agreement-sidebar">
          <section className="agreement-panel workflow-panel">
            <h2>How it works</h2>

            <div className="workflow-step">
              <span className="workflow-number">1</span>
              <div>
                <strong>Upload</strong>
                <p>
                  Submit a PDF or DOCX tenancy agreement.
                </p>
              </div>
            </div>

            <div className="workflow-step">
              <span className="workflow-number">2</span>
              <div>
                <strong>Extract text</strong>
                <p>
                  RentDocs reads available text from the document.
                </p>
              </div>
            </div>

            <div className="workflow-step">
              <span className="workflow-number">3</span>
              <div>
                <strong>Prepare for analysis</strong>
                <p>
                  AI-powered clause explanations and risk reviews
                  will follow in a later stage.
                </p>
              </div>
            </div>
          </section>

          <section className="jurisdiction-card">
            <span className="jurisdiction-card-icon" aria-hidden="true">
              ◈
            </span>
            <h3>Why jurisdiction matters</h3>
            <p>
              Rental laws differ between countries and sometimes
              between regions within the same country. A future
              legal review must take the applicable jurisdiction
              into account and distinguish verified law from
              general explanations.
            </p>
          </section>
        </aside>
      </div>

      {document && (
        <section className="agreement-result" aria-live="polite">
          <div className="result-header">
            <div className="result-success-icon" aria-hidden="true">
              ✓
            </div>
            <div>
              <span className="result-kicker">UPLOAD COMPLETE</span>
              <h2>
                {document.title || title || "Tenancy agreement"}
              </h2>
              <p>
                The document was uploaded and the backend returned
                a successful response.
              </p>
            </div>
          </div>

          <div className="result-metadata">
            <div>
              <span>File</span>
              <strong>
                {document.fileName || file?.name || "Uploaded document"}
              </strong>
            </div>
            <div>
              <span>Processing status</span>
              <strong>{document.status || "Completed"}</strong>
            </div>
            <div>
              <span>Jurisdiction selected</span>
              <strong>{jurisdiction}, {country}</strong>
            </div>
          </div>

          <div className="extraction-heading">
            <div>
              <h3>Extracted text preview</h3>
              <p>
                {extractedText
                  ? `${extractedText.length.toLocaleString()} characters extracted`
                  : "No extracted text was returned in the response."}
              </p>
            </div>
          </div>

          {textPreview ? (
            <pre className="extracted-text">{textPreview}</pre>
          ) : (
            <div className="no-extracted-text">
              The upload succeeded, but the response did not contain
              extracted text. Check the backend response before
              proceeding to analysis.
            </div>
          )}

          <div className="analysis-coming-soon">
            <span aria-hidden="true">✦</span>
            <div>
              <strong>AI agreement analysis is the next stage</strong>
              <p>
                Clause explanations, possible risks, important dates,
                and jurisdiction-aware checks are not available yet.
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default AgreementAnalyzer;
