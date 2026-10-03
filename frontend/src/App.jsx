import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  NavLink,
} from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Properties from "./pages/Properties";
import PropertyDetails from "./pages/PropertyDetails";
import Tenants from "./pages/Tenants";
import TenantDetails from "./pages/TenantDetails";
import Tenancies from "./pages/Tenancies";
import Payments from "./pages/Payments";
import RentExpiry from "./pages/RentExpiry";
import Expenses from "./pages/Expenses";
import Maintenance from "./pages/Maintenance";
import Documents from "./pages/Documents";
import Notices from "./pages/Notices";
import Reports from "./pages/Reports";
import Notifications from "./pages/Notifications";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";
import Login from "./pages/Login";
import Register from "./pages/Register";

import "./App.css";

function Layout({ children }) {
  return (
    <div className="app-shell">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-mark">R</div>

          <div className="logo-text">
            <strong>RentDocs</strong>
            <span>Property Management</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <span className="sidebar-icon">⌂</span>
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/properties"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <span className="sidebar-icon">▣</span>
            <span>Properties</span>
          </NavLink>

          <NavLink
            to="/tenants"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <span className="sidebar-icon">♙</span>
            <span>Tenants</span>
          </NavLink>

          <NavLink
            to="/tenancies"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <span className="sidebar-icon">▤</span>
            <span>Tenancies</span>
          </NavLink>

          <NavLink
            to="/payments"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <span className="sidebar-icon">₤</span>
            <span>Payments</span>
          </NavLink>

          <NavLink
            to="/rent-expiry"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <span className="sidebar-icon">◷</span>
            <span>Rent Expiry</span>
          </NavLink>

          <NavLink
            to="/maintenance"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <span className="sidebar-icon">⚒</span>
            <span>Maintenance</span>
          </NavLink>

          <NavLink
            to="/documents"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <span className="sidebar-icon">▧</span>
            <span>Documents</span>
          </NavLink>

          <NavLink
            to="/notices"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <span className="sidebar-icon">⚑</span>
            <span>Notices</span>
          </NavLink>

          <NavLink
            to="/expenses"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <span className="sidebar-icon">◉</span>
            <span>Expenses</span>
          </NavLink>

          <NavLink
            to="/reports"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <span className="sidebar-icon">▥</span>
            <span>Reports</span>
          </NavLink>

          <NavLink
            to="/notifications"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <span className="sidebar-icon">♢</span>
            <span>Notifications</span>
          </NavLink>

          <div className="sidebar-divider"></div>

          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <span className="sidebar-icon">⚙</span>
            <span>Settings</span>
          </NavLink>

          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <span className="sidebar-icon">●</span>
            <span>Profile</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">U</div>

            <div className="sidebar-user-info">
              <strong>User</strong>
              <span>Property Manager</span>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN AREA */}
      <div className="main-area">
        {/* TOP BAR */}
        <header className="topbar">
          <div className="mobile-logo">
            <div className="logo-mark">R</div>
            <strong>RentDocs</strong>
          </div>

          <div className="topbar-right">
            <NavLink
              to="/notifications"
              className="topbar-icon-button"
              title="Notifications"
            >
              ♢
            </NavLink>

            <NavLink to="/profile" className="topbar-profile">
              <div className="topbar-avatar">U</div>

              <div>
                <strong>User</strong>
                <span>Property Manager</span>
              </div>
            </NavLink>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          {/* DASHBOARD */}

          <Route path="/login" element={<Login />} />

          <Route path="/register" element={<Register />} />

         <Route path="/" element={<Dashboard />} />
          <Route path="/" element={<Dashboard />} />

          {/* PROPERTIES */}
          <Route path="/properties" element={<Properties />} />
          <Route path="/properties/:id" element={<PropertyDetails />} />

          {/* TENANTS */}
          <Route path="/tenants" element={<Tenants />} />
          <Route path="/tenants/:id" element={<TenantDetails />} />

          {/* TENANCIES */}
          <Route path="/tenancies" element={<Tenancies />} />

          {/* PAYMENTS */}
          <Route path="/payments" element={<Payments />} />

          {/* RENT EXPIRY */}
          <Route path="/rent-expiry" element={<RentExpiry />} />

          {/* EXPENSES */}
          <Route path="/expenses" element={<Expenses />} />

          {/* MAINTENANCE */}
          <Route path="/maintenance" element={<Maintenance />} />

          {/* DOCUMENTS */}
          <Route path="/documents" element={<Documents />} />

          {/* NOTICES */}
          <Route path="/notices" element={<Notices />} />

          {/* REPORTS */}
          <Route path="/reports" element={<Reports />} />

          {/* NOTIFICATIONS */}
          <Route path="/notifications" element={<Notifications />} />

          {/* SETTINGS */}
          <Route path="/settings" element={<Settings />} />

          {/* PROFILE */}
          <Route path="/profile" element={<Profile />} />

          {/* FALLBACK */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;