import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./Reports.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

function Reports() {
  const [properties, setProperties] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("year");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchReportsData = async () => {
      setLoading(true);
      setError("");

      try {
        const token = localStorage.getItem("token");

        const config = {
          headers: token
            ? {
                Authorization: `Bearer ${token}`,
              }
            : {},
        };

        const [propertiesResponse, tenantsResponse, paymentsResponse] =
          await Promise.all([
            axios.get(`${API_URL}/properties`, config),
            axios.get(`${API_URL}/tenants`, config),
            axios.get(`${API_URL}/payments`, config),
          ]);

        setProperties(propertiesResponse.data || []);
        setTenants(tenantsResponse.data || []);
        setPayments(paymentsResponse.data || []);
      } catch (err) {
        console.error("Reports error:", err);
        setError(
          err.response?.status === 401
            ? "Authentication required"
            : "Unable to load report information",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchReportsData();
  }, []);

  const statistics = useMemo(() => {
    const totalProperties = properties.length;
    const totalTenants = tenants.length;

    const occupiedProperties = properties.filter(
      (property) =>
        property.status?.toLowerCase() === "occupied" ||
        property.tenant ||
        property.tenantName,
    ).length;

    const vacantProperties = Math.max(totalProperties - occupiedProperties, 0);

    const expectedRent = tenants.reduce((total, tenant) => {
      const rent = Number(
        tenant.rentAmount ||
          tenant.monthlyRent ||
          tenant.yearlyRent ||
          tenant.rent ||
          0,
      );

      return total + rent;
    }, 0);

    const totalCollected = payments.reduce((total, payment) => {
      return (
        total +
        Number(payment.amount || payment.amountPaid || payment.paidAmount || 0)
      );
    }, 0);

    const outstanding = Math.max(expectedRent - totalCollected, 0);

    const partPaid = payments.filter((payment) => {
      const status = String(payment.status || "").toLowerCase();

      return (
        status.includes("partial") ||
        status.includes("part") ||
        payment.isPartial === true
      );
    }).length;

    const expiredTenancies = tenants.filter((tenant) => {
      const expiry =
        tenant.rentExpiry ||
        tenant.tenancyEndDate ||
        tenant.endDate ||
        tenant.expiryDate;

      if (!expiry) return false;

      return new Date(expiry) < new Date();
    }).length;

    return {
      totalProperties,
      totalTenants,
      occupiedProperties,
      vacantProperties,
      expectedRent,
      totalCollected,
      outstanding,
      partPaid,
      expiredTenancies,
    };
  }, [properties, tenants, payments]);

  const formatCurrency = (amount) => {
    if (!amount) return "0";

    return new Intl.NumberFormat(undefined, {
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const recentPayments = [...payments]
    .sort((a, b) => {
      const dateA = new Date(a.paymentDate || a.date || a.createdAt || 0);
      const dateB = new Date(b.paymentDate || b.date || b.createdAt || 0);

      return dateB - dateA;
    })
    .slice(0, 6);

  if (loading) {
    return (
      <div className="reports-page">
        <div className="reports-loading">
          <div className="loading-spinner"></div>
          <p>Preparing your reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="reports-page">
      <div className="welcome-row">
        <div>
          <h1>Reports</h1>
          <p>
            Get a clear overview of your properties, tenants and rental income.
          </p>
        </div>

        <div className="report-period">
          <button
            className={period === "month" ? "active" : ""}
            onClick={() => setPeriod("month")}
          >
            Monthly
          </button>

          <button
            className={period === "year" ? "active" : ""}
            onClick={() => setPeriod("year")}
          >
            Yearly
          </button>
        </div>
      </div>

      {error && <div className="report-error">{error}</div>}

      <div className="report-stat-grid">
        <div className="report-stat-card">
          <div className="report-stat-icon purple-icon">⌂</div>
          <span>Total Properties</span>
          <strong>{statistics.totalProperties}</strong>
          <small>
            {statistics.occupiedProperties} occupied ·{" "}
            {statistics.vacantProperties} vacant
          </small>
        </div>

        <div className="report-stat-card">
          <div className="report-stat-icon blue-icon">♙</div>
          <span>Total Tenants</span>
          <strong>{statistics.totalTenants}</strong>
          <small>Active tenancy records</small>
        </div>

        <div className="report-stat-card">
          <div className="report-stat-icon green-icon">✓</div>
          <span>Rent Collected</span>
          <strong>{formatCurrency(statistics.totalCollected)}</strong>
          <small>Recorded payments</small>
        </div>

        <div className="report-stat-card">
          <div className="report-stat-icon red-icon">!</div>
          <span>Outstanding Rent</span>
          <strong>{formatCurrency(statistics.outstanding)}</strong>
          <small>Amount currently outstanding</small>
        </div>
      </div>

      <div className="reports-main-grid">
        <section className="report-panel income-panel">
          <div className="panel-header">
            <div>
              <h2>Rental Income</h2>
              <p>
                {period === "month"
                  ? "Overview of your monthly rental income"
                  : "Overview of your yearly rental income"}
              </p>
            </div>

            <span className="panel-badge">
              {period === "month" ? "Monthly" : "Yearly"}
            </span>
          </div>

          <div className="income-overview">
            <div>
              <span>Expected</span>
              <strong>{formatCurrency(statistics.expectedRent)}</strong>
            </div>

            <div>
              <span>Collected</span>
              <strong className="collected-value">
                {formatCurrency(statistics.totalCollected)}
              </strong>
            </div>

            <div>
              <span>Outstanding</span>
              <strong className="outstanding-value">
                {formatCurrency(statistics.outstanding)}
              </strong>
            </div>
          </div>

          <div className="income-bar">
            <div
              className="income-bar-filled"
              style={{
                width:
                  statistics.expectedRent > 0
                    ? `${Math.min(
                        (statistics.totalCollected / statistics.expectedRent) *
                          100,
                        100,
                      )}%`
                    : "0%",
              }}
            ></div>
          </div>

          <div className="income-footer">
            <span>
              {statistics.expectedRent > 0
                ? Math.round(
                    (statistics.totalCollected / statistics.expectedRent) * 100,
                  )
                : 0}
              % collected
            </span>

            <span>
              {statistics.outstanding > 0
                ? "Follow up outstanding payments"
                : "All recorded rent is up to date"}
            </span>
          </div>
        </section>

        <section className="report-panel tenancy-panel">
          <div className="panel-header">
            <div>
              <h2>Tenancy Overview</h2>
              <p>Current property occupancy</p>
            </div>
          </div>

          <div className="tenancy-chart">
            <div className="donut">
              <div className="donut-inner">
                <strong>{statistics.totalProperties}</strong>
                <span>Properties</span>
              </div>
            </div>

            <div className="tenancy-legend">
              <div>
                <i className="legend-dot occupied-dot"></i>
                <span>Occupied</span>
                <strong>{statistics.occupiedProperties}</strong>
              </div>

              <div>
                <i className="legend-dot vacant-dot"></i>
                <span>Vacant</span>
                <strong>{statistics.vacantProperties}</strong>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="report-panels-grid">
        <section className="report-panel">
          <div className="panel-header">
            <div>
              <h2>Payment Activity</h2>
              <p>Your most recently recorded payments</p>
            </div>

            <button className="panel-action">View All</button>
          </div>

          {recentPayments.length === 0 ? (
            <div className="report-empty">
              <div className="report-empty-icon">₦</div>
              <h3>No payment activity</h3>
              <p>Payments recorded for your tenants will appear here.</p>
            </div>
          ) : (
            <div className="payment-report-list">
              {recentPayments.map((payment, index) => {
                const tenantName =
                  payment.tenantName ||
                  payment.tenant?.name ||
                  payment.name ||
                  "Tenant";

                const amount = Number(
                  payment.amount ||
                    payment.amountPaid ||
                    payment.paidAmount ||
                    0,
                );

                const date =
                  payment.paymentDate || payment.date || payment.createdAt;

                return (
                  <div className="payment-report-row" key={payment.id || index}>
                    <div className="payment-report-avatar">
                      {tenantName.charAt(0).toUpperCase()}
                    </div>

                    <div className="payment-report-info">
                      <strong>{tenantName}</strong>
                      <span>
                        {date
                          ? new Date(date).toLocaleDateString()
                          : "Date not recorded"}
                      </span>
                    </div>

                    <strong className="payment-report-amount">
                      {formatCurrency(amount)}
                    </strong>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="report-panel">
          <div className="panel-header">
            <div>
              <h2>Attention Required</h2>
              <p>Items that may need your attention</p>
            </div>
          </div>

          <div className="attention-list">
            <div className="attention-item">
              <div className="attention-icon warning">!</div>
              <div>
                <strong>Outstanding rent</strong>
                <span>
                  {statistics.outstanding > 0
                    ? `${formatCurrency(
                        statistics.outstanding,
                      )} currently outstanding`
                    : "No outstanding amount recorded"}
                </span>
              </div>
            </div>

            <div className="attention-item">
              <div className="attention-icon purple">◷</div>
              <div>
                <strong>Part-paid payments</strong>
                <span>
                  {statistics.partPaid} part-paid payment
                  {statistics.partPaid === 1 ? "" : "s"} recorded
                </span>
              </div>
            </div>

            <div className="attention-item">
              <div className="attention-icon danger">!</div>
              <div>
                <strong>Expired tenancies</strong>
                <span>
                  {statistics.expiredTenancies} tenancy
                  {statistics.expiredTenancies === 1 ? "" : "ies"} expired
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>

      <section className="report-panel property-performance">
        <div className="panel-header">
          <div>
            <h2>Property Overview</h2>
            <p>Quick view of all your properties</p>
          </div>
        </div>

        {properties.length === 0 ? (
          <div className="report-empty">
            <div className="report-empty-icon">⌂</div>
            <h3>No properties yet</h3>
            <p>Add properties to start building your property reports.</p>
          </div>
        ) : (
          <div className="property-report-list">
            {properties.map((property, index) => {
              const propertyName =
                property.name ||
                property.propertyName ||
                `Property ${index + 1}`;

              const address =
                property.address ||
                property.location ||
                property.city ||
                "Address not recorded";

              const propertyTenant =
                property.tenantName ||
                property.tenant?.name ||
                "No tenant assigned";

              const rent = Number(
                property.rentAmount ||
                  property.monthlyRent ||
                  property.yearlyRent ||
                  property.rent ||
                  0,
              );

              return (
                <div className="property-report-row" key={property.id || index}>
                  <div className="property-report-icon">⌂</div>

                  <div className="property-report-info">
                    <strong>{propertyName}</strong>
                    <span>{address}</span>
                  </div>

                  <div className="property-report-tenant">
                    <span>Tenant</span>
                    <strong>{propertyTenant}</strong>
                  </div>

                  <div className="property-report-rent">
                    <span>Rent</span>
                    <strong>{rent ? formatCurrency(rent) : "Not set"}</strong>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Reports;
