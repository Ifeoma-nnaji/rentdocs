import { useEffect, useMemo, useState } from "react";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

function Payments() {
  const [payments, setPayments] = useState([]);
  const [tenancies, setTenancies] = useState([]);
  const [properties, setProperties] = useState([]);
  const [tenants, setTenants] = useState([]);

  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    tenancyId: "",
    amount: "",
    paymentDate: new Date().toISOString().split("T")[0],
    paymentMethod: "bank_transfer",
    reference: "",
    paymentType: "rent",
    status: "completed",
    notes: "",
  });

  const getToken = () => localStorage.getItem("token");

  const authConfig = () => ({
    headers: {
      Authorization: `Bearer ${getToken()}`,
      "Content-Type": "application/json",
    },
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const config = authConfig();

      const [
        paymentsResponse,
        tenanciesResponse,
        propertiesResponse,
        tenantsResponse,
      ] = await Promise.all([
        axios.get(`${API_URL}/payments`, config),
        axios.get(`${API_URL}/tenancies`, config),
        axios.get(`${API_URL}/properties`, config),
        axios.get(`${API_URL}/tenants`, config),
      ]);

      setPayments(paymentsResponse.data?.data || []);
      setTenancies(tenanciesResponse.data?.data || []);
      setProperties(propertiesResponse.data?.data || []);
      setTenants(tenantsResponse.data?.data || []);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message || "Unable to load payment information.",
      );
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingPayment(null);

    setFormData({
      tenancyId: "",
      amount: "",
      paymentDate: new Date().toISOString().split("T")[0],
      paymentMethod: "bank_transfer",
      reference: "",
      paymentType: "rent",
      status: "completed",
      notes: "",
    });

    setError("");
    setShowModal(true);
  };

  const openEditModal = (payment) => {
    setEditingPayment(payment);

    setFormData({
      tenancyId: payment.tenancyId || "",
      amount: payment.amount || "",
      paymentDate: payment.paymentDate
        ? payment.paymentDate.substring(0, 10)
        : "",
      paymentMethod: payment.paymentMethod || "bank_transfer",
      reference: payment.reference || "",
      paymentType: payment.paymentType || "rent",
      status: payment.status || "completed",
      notes: payment.notes || "",
    });

    setError("");
    setShowModal(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setError("");

      const payload = {
        tenancyId: Number(formData.tenancyId),
        amount: Number(formData.amount),
        paymentDate: formData.paymentDate,
        paymentMethod: formData.paymentMethod,
        reference: formData.reference || null,
        paymentType: formData.paymentType,
        status: formData.status,
        notes: formData.notes || null,
      };

      const config = authConfig();

      if (editingPayment) {
        await axios.put(
          `${API_URL}/payments/${editingPayment.id}`,
          payload,
          config,
        );
      } else {
        await axios.post(`${API_URL}/payments`, payload, config);
      }

      setShowModal(false);
      setEditingPayment(null);

      await loadData();
    } catch (err) {
      console.error(err);

      setError(err.response?.data?.message || "Unable to save payment.");
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this payment?",
    );

    if (!confirmed) return;

    try {
      setError("");

      await axios.delete(`${API_URL}/payments/${id}`, authConfig());

      await loadData();
    } catch (err) {
      console.error(err);

      setError(err.response?.data?.message || "Unable to delete payment.");
    }
  };

  const getTenancy = (id) => {
    return tenancies.find((item) => Number(item.id) === Number(id));
  };

  const getProperty = (propertyId) => {
    return properties.find((item) => Number(item.id) === Number(propertyId));
  };

  const getTenant = (tenantId) => {
    return tenants.find((item) => Number(item.id) === Number(tenantId));
  };

  const getPropertyName = (tenancyId) => {
    const tenancy = getTenancy(tenancyId);
    if (!tenancy) return "Unknown property";

    const property = getProperty(tenancy.propertyId);

    return property?.title || "Unknown property";
  };

  const getTenantName = (tenancyId) => {
    const tenancy = getTenancy(tenancyId);
    if (!tenancy) return "Unknown tenant";

    const tenant = getTenant(tenancy.tenantId);

    if (!tenant) return "Unknown tenant";

    return `${tenant.firstName || ""} ${tenant.lastName || ""}`.trim();
  };

  const getFlatNumber = (tenancyId) => {
    const tenancy = getTenancy(tenancyId);

    return tenancy?.flatNumber || "—";
  };

  const formatMoney = (amount) => {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: "GBP",
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Intl.DateTimeFormat(undefined, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  };

  const totalPaid = useMemo(() => {
    return payments
      .filter((payment) => payment.status === "completed")
      .reduce((total, payment) => total + Number(payment.amount || 0), 0);
  }, [payments]);

  const completedPayments = payments.filter(
    (payment) => payment.status === "completed",
  ).length;

  const pendingPayments = payments.filter(
    (payment) => payment.status === "pending",
  ).length;

  return (
    <div className="payments-page">
      <div className="welcome-row">
        <div>
          <h1>Payments</h1>
          <p>Track rent, deposits and other payments across your properties.</p>
        </div>

        <button type="button" className="primary-button" onClick={openAddModal}>
          + Record Payment
        </button>
      </div>

      {error && <div className="page-error">{error}</div>}

      <div className="payment-summary">
        <div className="summary-card">
          <span>Total Recorded</span>
          <strong>{formatMoney(totalPaid)}</strong>
          <small>Completed payments</small>
        </div>

        <div className="summary-card">
          <span>Completed</span>
          <strong>{completedPayments}</strong>
          <small>Payments received</small>
        </div>

        <div className="summary-card">
          <span>Pending</span>
          <strong>{pendingPayments}</strong>
          <small>Awaiting payment</small>
        </div>
      </div>

      {loading ? (
        <div className="loading-card">Loading payments...</div>
      ) : payments.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">£</div>

          <h3>No payments recorded</h3>

          <p>
            Record your first payment to start keeping track of rent, deposits
            and payment history.
          </p>

          <button
            type="button"
            className="primary-button"
            onClick={openAddModal}
          >
            + Record Your First Payment
          </button>
        </div>
      ) : (
        <div className="payments-table-card">
          <div className="table-header">
            <div>
              <h2>Payment History</h2>
              <p>All payments recorded across your properties.</p>
            </div>
          </div>

          <div className="payments-table-wrapper">
            <table className="payments-table">
              <thead>
                <tr>
                  <th>Tenant</th>
                  <th>Property</th>
                  <th>Flat / Unit</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id}>
                    <td>
                      <strong>{getTenantName(payment.tenancyId)}</strong>
                    </td>

                    <td>{getPropertyName(payment.tenancyId)}</td>

                    <td>{getFlatNumber(payment.tenancyId)}</td>

                    <td className="payment-amount">
                      {formatMoney(payment.amount)}
                    </td>

                    <td>{formatDate(payment.paymentDate)}</td>

                    <td>
                      <span className="type-label">
                        {payment.paymentType || "Other"}
                      </span>
                    </td>

                    <td>
                      {(payment.paymentMethod || "Other").replace("_", " ")}
                    </td>

                    <td>
                      <span
                        className={`payment-status payment-${payment.status}`}
                      >
                        {payment.status}
                      </span>
                    </td>

                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          onClick={() => openEditModal(payment)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(payment.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <div className="modal-backdrop">
          <div className="payment-modal">
            <div className="modal-header">
              <div>
                <h2>{editingPayment ? "Edit Payment" : "Record Payment"}</h2>

                <p>Record a payment received from a tenant.</p>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-section">
                <h3>Payment Details</h3>

                <div className="form-grid">
                  <label>
                    Tenancy
                    <select
                      name="tenancyId"
                      value={formData.tenancyId}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select tenant / property</option>

                      {tenancies.map((tenancy) => (
                        <option key={tenancy.id} value={tenancy.id}>
                          {getTenantName(tenancy.id)} —{" "}
                          {getPropertyName(tenancy.id)}
                          {tenancy.flatNumber ? ` (${tenancy.flatNumber})` : ""}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Amount
                    <input
                      type="number"
                      name="amount"
                      min="0.01"
                      step="0.01"
                      value={formData.amount}
                      onChange={handleChange}
                      placeholder="e.g. 5000"
                      required
                    />
                  </label>

                  <label>
                    Payment Date
                    <input
                      type="date"
                      name="paymentDate"
                      value={formData.paymentDate}
                      onChange={handleChange}
                      required
                    />
                  </label>

                  <label>
                    Payment Type
                    <select
                      name="paymentType"
                      value={formData.paymentType}
                      onChange={handleChange}
                    >
                      <option value="rent">Rent</option>

                      <option value="deposit">Deposit</option>

                      <option value="maintenance">Maintenance</option>

                      <option value="other">Other</option>
                    </select>
                  </label>

                  <label>
                    Payment Method
                    <select
                      name="paymentMethod"
                      value={formData.paymentMethod}
                      onChange={handleChange}
                    >
                      <option value="cash">Cash</option>

                      <option value="bank_transfer">Bank Transfer</option>

                      <option value="card">Card</option>

                      <option value="direct_debit">Direct Debit</option>

                      <option value="other">Other</option>
                    </select>
                  </label>

                  <label>
                    Status
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                    >
                      <option value="completed">Completed</option>

                      <option value="pending">Pending</option>

                      <option value="failed">Failed</option>

                      <option value="refunded">Refunded</option>
                    </select>
                  </label>

                  <label className="full-width">
                    Payment Reference
                    <input
                      type="text"
                      name="reference"
                      value={formData.reference}
                      onChange={handleChange}
                      placeholder="e.g. Bank transaction reference"
                    />
                  </label>

                  <label className="full-width">
                    Notes
                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      rows="4"
                      placeholder="Add any payment notes..."
                    />
                  </label>
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-button">
                  {editingPayment ? "Save Changes" : "Record Payment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Payments;
