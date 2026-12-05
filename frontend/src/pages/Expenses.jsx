import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./Expenses.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

const emptyForm = {
  propertyId: "",
  category: "Maintenance",
  description: "",
  amount: "",
  expenseDate: "",
  notes: "",
};

function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [properties, setProperties] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);

  const [form, setForm] = useState(emptyForm);

  const [filterProperty, setFilterProperty] = useState("all");

  const [filterCategory, setFilterCategory] = useState("all");

  const getToken = () => {
    return (
      localStorage.getItem("token") ||
      localStorage.getItem("accessToken") ||
      localStorage.getItem("authToken")
    );
  };

  const getHeaders = () => {
    const token = getToken();

    return token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {};
  };

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const propertyRequest = axios.get(`${API_URL}/properties`, {
        headers: getHeaders(),
      });

      const expenseRequest = axios.get(`${API_URL}/expenses`, {
        headers: getHeaders(),
      });

      const [propertyResult, expenseResult] = await Promise.allSettled([
        propertyRequest,
        expenseRequest,
      ]);

      if (propertyResult.status === "fulfilled") {
        const data = propertyResult.value.data;

        setProperties(Array.isArray(data) ? data : data?.properties || []);
      }

      if (expenseResult.status === "fulfilled") {
        const data = expenseResult.value.data;

        setExpenses(Array.isArray(data) ? data : data?.expenses || []);
      } else if (expenseResult.reason?.response?.status !== 404) {
        setError(
          expenseResult.reason?.response?.data?.message ||
            "Unable to load expenses.",
        );
      }
    } catch (err) {
      console.error("Error loading expenses:", err);

      setError(err.response?.data?.message || "Unable to load expenses.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddModal = () => {
    setEditingExpense(null);

    setForm({
      ...emptyForm,
      expenseDate: new Date().toISOString().split("T")[0],
    });

    setShowModal(true);
    setError("");
  };

  const openEditModal = (expense) => {
    setEditingExpense(expense);

    setForm({
      propertyId:
        expense.propertyId ||
        expense.property?.id ||
        expense.property?._id ||
        "",
      category: expense.category || "Maintenance",
      description: expense.description || "",
      amount: expense.amount || expense.cost || "",
      expenseDate: expense.expenseDate || expense.date || "",
      notes: expense.notes || "",
    });

    setShowModal(true);
    setError("");
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingExpense(null);
    setForm(emptyForm);
    setError("");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const getExpenseId = (expense) => {
    return expense.id || expense._id || expense.expenseId;
  };

  const getPropertyName = (expense) => {
    const propertyId =
      expense.propertyId || expense.property?.id || expense.property?._id;

    const property = properties.find(
      (item) =>
        String(item.id || item._id || item.propertyId) === String(propertyId),
    );

    return (
      property?.name ||
      property?.propertyName ||
      expense.property?.name ||
      "Property not assigned"
    );
  };

  const saveExpense = async (event) => {
    event.preventDefault();

    if (!form.description.trim()) {
      setError("Please enter an expense description.");
      return;
    }

    if (!form.amount || Number(form.amount) <= 0) {
      setError("Please enter a valid expense amount.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        propertyId: form.propertyId || null,
        category: form.category,
        description: form.description.trim(),
        amount: Number(form.amount),
        expenseDate: form.expenseDate || null,
        notes: form.notes.trim(),
      };

      if (editingExpense) {
        const id = getExpenseId(editingExpense);

        const response = await axios.put(`${API_URL}/expenses/${id}`, payload, {
          headers: getHeaders(),
        });

        const updated = response.data?.expense || response.data;

        setExpenses((current) =>
          current.map((expense) =>
            getExpenseId(expense) === id ? updated : expense,
          ),
        );
      } else {
        const response = await axios.post(`${API_URL}/expenses`, payload, {
          headers: getHeaders(),
        });

        const created = response.data?.expense || response.data;

        setExpenses((current) => [created, ...current]);
      }

      closeModal();
    } catch (err) {
      console.error("Error saving expense:", err);

      setError(err.response?.data?.message || "Unable to save expense.");
    } finally {
      setSaving(false);
    }
  };

  const deleteExpense = async (expense) => {
    const id = getExpenseId(expense);

    if (!id) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this expense?",
    );

    if (!confirmed) return;

    try {
      setError("");

      await axios.delete(`${API_URL}/expenses/${id}`, {
        headers: getHeaders(),
      });

      setExpenses((current) =>
        current.filter((item) => getExpenseId(item) !== id),
      );
    } catch (err) {
      console.error("Error deleting expense:", err);

      setError(err.response?.data?.message || "Unable to delete expense.");
    }
  };

  const filteredExpenses = expenses.filter((expense) => {
    const propertyId =
      expense.propertyId || expense.property?.id || expense.property?._id;

    const propertyMatches =
      filterProperty === "all" || String(propertyId) === String(filterProperty);

    const categoryMatches =
      filterCategory === "all" || expense.category === filterCategory;

    return propertyMatches && categoryMatches;
  });

  const totalExpenses = useMemo(() => {
    return filteredExpenses.reduce(
      (total, expense) => total + Number(expense.amount || expense.cost || 0),
      0,
    );
  }, [filteredExpenses]);

  const categories = [
    "Maintenance",
    "Repairs",
    "Cleaning",
    "Insurance",
    "Utilities",
    "Management",
    "Legal",
    "Other",
  ];

  const formatAmount = (amount) => {
    return new Intl.NumberFormat(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);
  };

  if (loading) {
    return (
      <div className="expenses-page">
        <div className="welcome-row">
          <div>
            <h1>Expenses</h1>
            <p>Track costs across your rental properties.</p>
          </div>
        </div>

        <div className="loading-card">Loading expenses...</div>
      </div>
    );
  }

  return (
    <div className="expenses-page">
      {/* HEADER */}

      <div className="welcome-row">
        <div>
          <h1>Expenses</h1>
          <p>Keep track of property costs and other rental expenses.</p>
        </div>

        <button type="button" className="primary-button" onClick={openAddModal}>
          + Add Expense
        </button>
      </div>

      {error && !showModal && <div className="page-error">{error}</div>}

      {/* SUMMARY */}

      <div className="expense-summary">
        <div className="expense-summary-card">
          <span>Total Expenses</span>

          <strong>{formatAmount(totalExpenses)}</strong>

          <small>Current filtered records</small>
        </div>

        <div className="expense-summary-card">
          <span>Expense Records</span>

          <strong>{filteredExpenses.length}</strong>

          <small>Recorded expenses</small>
        </div>

        <div className="expense-summary-card">
          <span>Properties</span>

          <strong>{properties.length}</strong>

          <small>Properties in your portfolio</small>
        </div>

        <div className="expense-summary-card">
          <span>Average Expense</span>

          <strong>
            {formatAmount(
              filteredExpenses.length
                ? totalExpenses / filteredExpenses.length
                : 0,
            )}
          </strong>

          <small>Per recorded expense</small>
        </div>
      </div>

      {/* FILTERS */}

      <div className="expense-toolbar">
        <div>
          <h2>Expense Records</h2>

          <p>Review spending across your properties.</p>
        </div>

        <div className="expense-filters">
          <select
            value={filterProperty}
            onChange={(event) => setFilterProperty(event.target.value)}
          >
            <option value="all">All Properties</option>

            {properties.map((property) => {
              const id = property.id || property._id || property.propertyId;

              return (
                <option key={id} value={id}>
                  {property.name || property.propertyName || "Unnamed Property"}
                </option>
              );
            })}
          </select>

          <select
            value={filterCategory}
            onChange={(event) => setFilterCategory(event.target.value)}
          >
            <option value="all">All Categories</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* EXPENSE LIST */}

      <div className="expense-card">
        {filteredExpenses.length === 0 ? (
          <div className="empty-expenses">
            <div className="expense-empty-icon">£</div>

            <h3>No expenses recorded</h3>

            <p>
              Add your first property expense to start tracking your spending.
            </p>

            <button
              type="button"
              className="primary-button"
              onClick={openAddModal}
            >
              + Add Expense
            </button>
          </div>
        ) : (
          <div className="expense-list">
            <div className="expense-row expense-heading">
              <span>Expense</span>
              <span>Property</span>
              <span>Category</span>
              <span>Date</span>
              <span>Amount</span>
              <span>Actions</span>
            </div>

            {filteredExpenses.map((expense) => {
              const id = getExpenseId(expense);

              return (
                <div className="expense-row" key={id}>
                  <div className="expense-main">
                    <div className="expense-icon">£</div>

                    <div>
                      <strong>
                        {expense.description || "Untitled expense"}
                      </strong>

                      {expense.notes && <small>{expense.notes}</small>}
                    </div>
                  </div>

                  <div className="expense-info">{getPropertyName(expense)}</div>

                  <span className="category-badge">
                    {expense.category || "Other"}
                  </span>

                  <div className="expense-info">
                    {expense.expenseDate || expense.date || "—"}
                  </div>

                  <strong className="expense-amount">
                    {formatAmount(expense.amount || expense.cost || 0)}
                  </strong>

                  <div className="expense-actions">
                    <button
                      type="button"
                      className="edit-button"
                      onClick={() => openEditModal(expense)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="delete-button"
                      onClick={() => deleteExpense(expense)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ADD / EDIT MODAL */}

      {showModal && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="expense-modal">
            <div className="modal-header">
              <div>
                <h2>{editingExpense ? "Edit Expense" : "Add Expense"}</h2>

                <p>Record a cost associated with your property.</p>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={closeModal}
              >
                ×
              </button>
            </div>

            <form onSubmit={saveExpense}>
              {error && <div className="form-error">{error}</div>}

              <div className="form-grid">
                <label>
                  Property
                  <select
                    name="propertyId"
                    value={form.propertyId}
                    onChange={handleChange}
                  >
                    <option value="">Select property</option>

                    {properties.map((property) => {
                      const id =
                        property.id || property._id || property.propertyId;

                      return (
                        <option key={id} value={id}>
                          {property.name ||
                            property.propertyName ||
                            "Unnamed Property"}
                        </option>
                      );
                    })}
                  </select>
                </label>

                <label>
                  Category
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="full-width">
                  Description
                  <input
                    type="text"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="e.g. Boiler repair"
                  />
                </label>

                <label>
                  Amount
                  <input
                    type="number"
                    name="amount"
                    value={form.amount}
                    onChange={handleChange}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                  />
                </label>

                <label>
                  Expense Date
                  <input
                    type="date"
                    name="expenseDate"
                    value={form.expenseDate}
                    onChange={handleChange}
                  />
                </label>

                <label className="full-width">
                  Notes
                  <textarea
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    rows="4"
                    placeholder="Add any additional information..."
                  />
                </label>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingExpense
                      ? "Save Changes"
                      : "Add Expense"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Expenses;
