import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./RentExpiry.css";

const sampleTenancies = [
  {
    id: 1,
    tenant: "Jane Smith",
    email: "jane@example.com",
    phone: "07123456789",
    property: "12 Oak Street",
    flatNumber: "Flat 2",
    startDate: "2026-01-01",
    endDate: "2026-10-10",
    rentAmount: 1200,
    currency: "GBP",
    frequency: "Monthly",
    notice: null,
  },
  {
    id: 2,
    tenant: "John Doe",
    email: "john@example.com",
    phone: "07123456789",
    property: "45 Victoria Road",
    flatNumber: "Flat 1",
    startDate: "2026-01-01",
    endDate: "2026-12-31",
    rentAmount: 1800,
    currency: "GBP",
    frequency: "Monthly",
    notice: null,
  },
  {
    id: 3,
    tenant: "Sarah Williams",
    email: "sarah@example.com",
    phone: "07000000000",
    property: "8 Green Avenue",
    flatNumber: "Flat 3",
    startDate: "2025-01-01",
    endDate: "2026-09-05",
    rentAmount: 12000,
    currency: "GBP",
    frequency: "Yearly",
    notice: {
      type: "move-out",
      noticeDate: "2026-08-15",
      moveOutDate: "2026-09-30",
      note: "Tenant has confirmed they intend to move out.",
    },
  },
];

const sampleNotices = [
  {
    id: 1,
    tenant: "Sarah Williams",
    property: "8 Green Avenue",
    flatNumber: "Flat 3",
    type: "Move-out notice",
    noticeDate: "2026-08-15",
    moveOutDate: "2026-09-30",
    status: "Pending",
    note: "Tenant has confirmed they intend to move out.",
  },
];

function RentExpiry() {
  const navigate = useNavigate();

  const [tenancies] = useState(sampleTenancies);
  const [notices, setNotices] = useState(sampleNotices);

  const [activeFilter, setActiveFilter] = useState("all");
  const [showNoticeForm, setShowNoticeForm] = useState(false);

  const [noticeForm, setNoticeForm] = useState({
    tenant: "",
    property: "",
    flatNumber: "",
    noticeDate: "",
    moveOutDate: "",
    note: "",
  });

  const today = new Date("2026-09-13");

  const getDaysRemaining = (endDate) => {
    const expiry = new Date(endDate);
    const difference = expiry - today;

    return Math.ceil(difference / (1000 * 60 * 60 * 24));
  };

  const getExpiryStatus = (tenancy) => {
    const days = getDaysRemaining(tenancy.endDate);

    if (days < 0) return "expired";
    if (days <= 30) return "30";
    if (days <= 60) return "60";
    if (days <= 90) return "90";

    return "active";
  };

  const expiryCounts = useMemo(() => {
    return {
      expired: tenancies.filter((t) => getExpiryStatus(t) === "expired").length,

      thirty: tenancies.filter((t) => getExpiryStatus(t) === "30").length,

      sixty: tenancies.filter((t) => getExpiryStatus(t) === "60").length,

      ninety: tenancies.filter((t) => getExpiryStatus(t) === "90").length,
    };
  }, [tenancies]);

  const filteredTenancies = tenancies.filter((tenancy) => {
    const status = getExpiryStatus(tenancy);

    if (activeFilter === "all") return true;
    if (activeFilter === "expired") return status === "expired";
    if (activeFilter === "30") return status === "30";
    if (activeFilter === "60") return status === "60";
    if (activeFilter === "90") return status === "90";

    return true;
  });

  const formatDate = (date) => {
    if (!date) return "—";

    return new Intl.DateTimeFormat(undefined, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  };

  const formatMoney = (amount, currency) => {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currency || "GBP",
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));
  };

  const getStatusText = (tenancy) => {
    const status = getExpiryStatus(tenancy);
    const days = getDaysRemaining(tenancy.endDate);

    if (status === "expired") {
      return "Expired";
    }

    if (days === 0) {
      return "Expires today";
    }

    return `Expires in ${days} days`;
  };

  const handleNoticeChange = (event) => {
    const { name, value } = event.target;

    setNoticeForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleNoticeSubmit = (event) => {
    event.preventDefault();

    const newNotice = {
      id: Date.now(),
      tenant: noticeForm.tenant,
      property: noticeForm.property,
      flatNumber: noticeForm.flatNumber,
      type: "Move-out notice",
      noticeDate: noticeForm.noticeDate,
      moveOutDate: noticeForm.moveOutDate,
      status: "Pending",
      note: noticeForm.note,
    };

    setNotices((previous) => [newNotice, ...previous]);

    setNoticeForm({
      tenant: "",
      property: "",
      flatNumber: "",
      noticeDate: "",
      moveOutDate: "",
      note: "",
    });

    setShowNoticeForm(false);
  };

  return (
    <div className="rent-expiry-page">
      {/* HEADER */}

      <div className="page-header">
        <div>
          <h1>Rent Expiry & Notices</h1>

          <p>Stay ahead of tenancy expiries and tenant move-out notices.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowNoticeForm(true)}
        >
          + Record Move-out Notice
        </button>
      </div>

      {/* EXPIRY SUMMARY */}

      <div className="expiry-summary">
        <div
          className={`expiry-summary-card ${
            activeFilter === "all" ? "selected" : ""
          }`}
          onClick={() => setActiveFilter("all")}
        >
          <span>ALL TENANCIES</span>

          <strong>{tenancies.length}</strong>

          <small>Active rental records</small>
        </div>

        <div
          className={`expiry-summary-card expired-card ${
            activeFilter === "expired" ? "selected" : ""
          }`}
          onClick={() => setActiveFilter("expired")}
        >
          <span>EXPIRED</span>

          <strong>{expiryCounts.expired}</strong>

          <small>Require attention</small>
        </div>

        <div
          className={`expiry-summary-card warning-card ${
            activeFilter === "30" ? "selected" : ""
          }`}
          onClick={() => setActiveFilter("30")}
        >
          <span>WITHIN 30 DAYS</span>

          <strong>{expiryCounts.thirty}</strong>

          <small>Expiring soon</small>
        </div>

        <div
          className={`expiry-summary-card ${
            activeFilter === "60" ? "selected" : ""
          }`}
          onClick={() => setActiveFilter("60")}
        >
          <span>WITHIN 60 DAYS</span>

          <strong>{expiryCounts.sixty}</strong>

          <small>Plan ahead</small>
        </div>
      </div>

      {/* EXPIRY LIST */}

      <div className="expiry-card">
        <div className="section-heading">
          <div>
            <h2>Tenancy Expiry</h2>

            <p>Monitor when each tenancy is due to end.</p>
          </div>

          <span>{filteredTenancies.length} records</span>
        </div>

        <div className="expiry-list">
          {filteredTenancies.map((tenancy) => {
            const status = getExpiryStatus(tenancy);

            const days = getDaysRemaining(tenancy.endDate);

            return (
              <div className="expiry-row" key={tenancy.id}>
                <div className="expiry-tenant">
                  <div className="expiry-avatar">
                    {tenancy.tenant.charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <strong>{tenancy.tenant}</strong>

                    <span>
                      {tenancy.property}
                      {" • "}
                      {tenancy.flatNumber}
                    </span>
                  </div>
                </div>

                <div className="expiry-info">
                  <span>Rent</span>

                  <strong>
                    {formatMoney(tenancy.rentAmount, tenancy.currency)}
                  </strong>

                  <small>{tenancy.frequency}</small>
                </div>

                <div className="expiry-info">
                  <span>Entry Date</span>

                  <strong>{formatDate(tenancy.startDate)}</strong>
                </div>

                <div className="expiry-info">
                  <span>Expiry Date</span>

                  <strong>{formatDate(tenancy.endDate)}</strong>
                </div>

                <div className="expiry-status-area">
                  <span className={`expiry-badge ${status}`}>
                    {getStatusText(tenancy)}
                  </span>

                  {status !== "expired" && days <= 90 && (
                    <small>Review tenancy</small>
                  )}

                  {status === "expired" && <small>Action required</small>}
                </div>

                <button
                  className="view-tenancy-button"
                  onClick={() => navigate(`/tenancies/${tenancy.id}`)}
                >
                  View
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* NOTICES */}

      <div className="expiry-card notices-card">
        <div className="section-heading">
          <div>
            <h2>Tenant Notices</h2>

            <p>
              Keep a record of tenants who have notified you that they intend to
              leave.
            </p>
          </div>

          <button
            className="small-action"
            onClick={() => setShowNoticeForm(true)}
          >
            + Add Notice
          </button>
        </div>

        {notices.length === 0 ? (
          <div className="empty-notices">
            <div className="notice-empty-icon">!</div>

            <h3>No notices recorded</h3>

            <p>Tenant move-out notices will appear here.</p>
          </div>
        ) : (
          <div className="notice-list">
            {notices.map((notice) => (
              <div className="notice-record" key={notice.id}>
                <div className="notice-record-icon">!</div>

                <div className="notice-record-main">
                  <strong>{notice.tenant}</strong>

                  <span>
                    {notice.property}
                    {" • "}
                    {notice.flatNumber}
                  </span>

                  {notice.note && <p>{notice.note}</p>}
                </div>

                <div className="notice-date">
                  <span>Notice received</span>

                  <strong>{formatDate(notice.noticeDate)}</strong>
                </div>

                <div className="notice-date">
                  <span>Planned move-out</span>

                  <strong>{formatDate(notice.moveOutDate)}</strong>
                </div>

                <span className="notice-status">{notice.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MOVE-OUT NOTICE MODAL */}

      {showNoticeForm && (
        <div className="modal-backdrop">
          <div className="notice-modal">
            <div className="modal-header">
              <div>
                <h2>Record Move-out Notice</h2>

                <p>Record when a tenant tells you they intend to leave.</p>
              </div>

              <button
                className="close-button"
                onClick={() => setShowNoticeForm(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleNoticeSubmit}>
              <div className="form-grid">
                <label>
                  Tenant
                  <input
                    type="text"
                    name="tenant"
                    value={noticeForm.tenant}
                    onChange={handleNoticeChange}
                    placeholder="Tenant name"
                    required
                  />
                </label>

                <label>
                  Property
                  <input
                    type="text"
                    name="property"
                    value={noticeForm.property}
                    onChange={handleNoticeChange}
                    placeholder="Property name"
                    required
                  />
                </label>

                <label>
                  Flat / Unit Number
                  <input
                    type="text"
                    name="flatNumber"
                    value={noticeForm.flatNumber}
                    onChange={handleNoticeChange}
                    placeholder="e.g. Flat 4"
                    required
                  />
                </label>

                <label>
                  Notice Date
                  <input
                    type="date"
                    name="noticeDate"
                    value={noticeForm.noticeDate}
                    onChange={handleNoticeChange}
                    required
                  />
                </label>

                <label>
                  Planned Move-out Date
                  <input
                    type="date"
                    name="moveOutDate"
                    value={noticeForm.moveOutDate}
                    onChange={handleNoticeChange}
                    required
                  />
                </label>

                <label className="full-width">
                  Notes
                  <textarea
                    name="note"
                    value={noticeForm.note}
                    onChange={handleNoticeChange}
                    rows="4"
                    placeholder="Add any important information..."
                  />
                </label>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowNoticeForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-button">
                  Save Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default RentExpiry;
