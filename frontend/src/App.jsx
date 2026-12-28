import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { useEffect, useRef, useState } from "react";

import { App as CapacitorApp } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";

import Welcome from "./pages/Welcome";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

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
import AgreementAnalyzer from "./pages/AgreementAnalyzer";
import Notices from "./pages/Notices";
import Reports from "./pages/Reports";
import Notifications from "./pages/Notifications";
import Settings from "./pages/Settings";
import DataRightsRequests from "./pages/DataRightsRequests";
import AdminDataRights from "./pages/AdminDataRights";
import AdminAccountDeletion from "./pages/AdminAccountDeletion";
import Profile from "./pages/Profile";
import Privacy from "./pages/Privacy";

import {
  Terms,
  CookiePolicy,
  DataRights,
  SecurityRetention,
} from "./pages/LegalPages";

import DeleteAccount from "./pages/DeleteAccount";

import AdMobBanner from "./AdMobBanner";
import "./App.css";

const AD_ROUTES = [
  "/dashboard",
  "/properties",
  "/tenants",
  "/tenancies",
  "/rent-expiry",
  "/maintenance",
  "/expenses",
  "/reports",
];

function getAuthToken() {
  return (
    localStorage.getItem("rentdocs_token") ||
    localStorage.getItem("token")
  );
}

function getStoredUser() {
  try {
    const storedUser = localStorage.getItem("rentdocs_user");
    return storedUser ? JSON.parse(storedUser) : null;
  } catch (error) {
    console.error("Unable to read the stored RentDocs user:", error);
    return null;
  }
}

function ProtectedRoute({ children }) {
  if (!getAuthToken()) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function AdminRoute({ children }) {
  if (!getAuthToken()) {
    return <Navigate to="/login" replace />;
  }

  const user = getStoredUser();

  if (user?.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function PublicOnlyRoute({ children }) {
  if (getAuthToken()) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function SidebarLink({ to, icon, children, end = false, onNavigate }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) =>
        `sidebar-link ${isActive ? "active" : ""}`
      }
    >
      <span className="sidebar-icon">{icon}</span>
      <span>{children}</span>
    </NavLink>
  );
}

function SidebarSection({ title, children }) {
  return (
    <div className="sidebar-section">
      <div className="sidebar-section-label">{title}</div>
      {children}
    </div>
  );
}

function SidebarContent({ onNavigate, mobile = false }) {
  return (
    <>
      <div className="sidebar-logo">
        <div className="logo-mark">R</div>

        <div className="logo-text">
          <strong>RentDocs</strong>
          <span>Property Management</span>
        </div>

        {mobile && (
          <button
            type="button"
            className="mobile-drawer-close"
            onClick={onNavigate}
            aria-label="Close navigation menu"
          >
            ×
          </button>
        )}
      </div>

      <nav className="sidebar-nav">
        <SidebarSection title="WORKSPACE">
          <SidebarLink
            to="/dashboard"
            icon="⌂"
            end
            onNavigate={onNavigate}
          >
            Dashboard
          </SidebarLink>
        </SidebarSection>

        <SidebarSection title="PROPERTY MANAGEMENT">
          <SidebarLink
            to="/properties"
            icon="▣"
            onNavigate={onNavigate}
          >
            Properties
          </SidebarLink>

          <SidebarLink
            to="/tenants"
            icon="♙"
            onNavigate={onNavigate}
          >
            Tenants
          </SidebarLink>

          <SidebarLink
            to="/tenancies"
            icon="▤"
            onNavigate={onNavigate}
          >
            Tenancies
          </SidebarLink>

          <SidebarLink
            to="/maintenance"
            icon="⚒"
            onNavigate={onNavigate}
          >
            Maintenance
          </SidebarLink>
        </SidebarSection>

        <SidebarSection title="FINANCE">
          <SidebarLink
            to="/payments"
            icon="₤"
            onNavigate={onNavigate}
          >
            Payments
          </SidebarLink>

          <SidebarLink
            to="/rent-expiry"
            icon="◷"
            onNavigate={onNavigate}
          >
            Rent Expiry
          </SidebarLink>

          <SidebarLink
            to="/expenses"
            icon="◉"
            onNavigate={onNavigate}
          >
            Expenses
          </SidebarLink>

          <SidebarLink
            to="/reports"
            icon="▥"
            onNavigate={onNavigate}
          >
            Reports
          </SidebarLink>
        </SidebarSection>

        <SidebarSection title="DOCUMENTS & TOOLS">
          <SidebarLink
            to="/documents"
            icon="▧"
            onNavigate={onNavigate}
          >
            Documents
          </SidebarLink>

          <SidebarLink
            to="/agreement-analyzer"
            icon="✦"
            onNavigate={onNavigate}
          >
            Agreement Analyzer
          </SidebarLink>

          <SidebarLink
            to="/notices"
            icon="⚑"
            onNavigate={onNavigate}
          >
            Notices
          </SidebarLink>
        </SidebarSection>

        {getStoredUser()?.role === "admin" && (
          <SidebarSection title="ADMINISTRATION">
            <SidebarLink
              to="/admin/data-rights"
              icon="⚑"
              onNavigate={onNavigate}
            >
              Data Rights Requests
            </SidebarLink>

            <SidebarLink
              to="/admin/account-deletion"
              icon="⌫"
              onNavigate={onNavigate}
            >
              Account Deletion
            </SidebarLink>
          </SidebarSection>
        )}

        <SidebarSection title="ACCOUNT">
          <SidebarLink
            to="/notifications"
            icon="♢"
            onNavigate={onNavigate}
          >
            Notifications
          </SidebarLink>

          <SidebarLink
            to="/settings"
            icon="⚙"
            onNavigate={onNavigate}
          >
            Settings
          </SidebarLink>

          <SidebarLink
            to="/profile"
            icon="●"
            onNavigate={onNavigate}
          >
            Profile
          </SidebarLink>
        </SidebarSection>
      </nav>

      <div className="sidebar-footer">
        <NavLink
          to="/profile"
          className="sidebar-user"
          onClick={onNavigate}
        >
          <div className="sidebar-user-avatar">U</div>

          <div className="sidebar-user-info">
            <strong>User</strong>
            <span>Property Manager</span>
          </div>
        </NavLink>
      </div>
    </>
  );
}

function Layout({ children }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const currentPath = useRef(pathname);
  const menuOpenRef = useRef(false);

  currentPath.current = pathname;
  menuOpenRef.current = isMenuOpen;

  const isNativeApp = Capacitor.isNativePlatform();
  const hasBannerSpace = AD_ROUTES.includes(pathname);

  const isDetailPage =
    /^\/(properties|tenants)\/[^/]+$/.test(pathname);

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const openMenu = () => {
    setIsMenuOpen(true);
  };

  useEffect(() => {
    closeMenu();
  }, [pathname]);

  useEffect(() => {
    if (!isNativeApp) return;

    let listenerHandle;
    let cancelled = false;

    async function registerBackButton() {
      try {
        const handle = await CapacitorApp.addListener(
          "backButton",
          () => {
            if (menuOpenRef.current) {
              setIsMenuOpen(false);
              return;
            }

            const current = currentPath.current;

            if (current === "/dashboard") {
              CapacitorApp.exitApp();
              return;
            }

            if (window.history.state?.idx > 0) {
              navigate(-1);
            } else {
              navigate("/dashboard", { replace: true });
            }
          }
        );

        if (cancelled) {
          handle.remove();
        } else {
          listenerHandle = handle;
        }
      } catch (error) {
        console.error("Android back button error:", error);
      }
    }

    registerBackButton();

    return () => {
      cancelled = true;
      listenerHandle?.remove();
    };
  }, [navigate, isNativeApp]);

  const handleBack = () => {
    const fallbackPath = pathname.startsWith("/properties/")
      ? "/properties"
      : "/tenants";

    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate(fallbackPath);
    }
  };

  return (
    <div className={`app-shell ${isNativeApp ? "native-mobile" : ""}`}>
      <AdMobBanner />

      {/* DESKTOP SIDEBAR */}
      <aside className="sidebar desktop-sidebar">
        <SidebarContent />
      </aside>

      {/* MOBILE SIDEBAR OVERLAY */}
      {isMenuOpen && (
        <button
          type="button"
          className="mobile-drawer-overlay"
          onClick={closeMenu}
          aria-label="Close navigation menu"
        />
      )}

      {/* MOBILE SLIDE-OUT SIDEBAR */}
      <aside
        className={`sidebar mobile-drawer ${
          isMenuOpen ? "mobile-drawer-open" : ""
        }`}
        aria-hidden={!isMenuOpen}
      >
        <SidebarContent onNavigate={closeMenu} mobile />
      </aside>

      {/* MAIN CONTENT */}
      <div className="main-area">
        <header className="topbar">
          <button
            type="button"
            className="mobile-menu-button"
            onClick={openMenu}
            aria-label="Open navigation menu"
            aria-expanded={isMenuOpen}
          >
            <span />
            <span />
            <span />
          </button>

          {isDetailPage && (
            <button
              type="button"
              className="mobile-back-button"
              onClick={handleBack}
              aria-label="Go back"
            >
              ←
            </button>
          )}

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

        <main
          className="page-content"
          style={
            hasBannerSpace
              ? { paddingBottom: "160px" }
              : { paddingBottom: "100px" }
          }
        >
          {children}
        </main>

        {/* MOBILE BOTTOM NAVIGATION */}
        <nav
          className={`mobile-bottom-nav ${
            hasBannerSpace ? "has-ad-space" : ""
          }`}
        >
          <NavLink
            to="/dashboard"
            end
            className={({ isActive }) =>
              `mobile-nav-link ${isActive ? "active" : ""}`
            }
          >
            <span className="mobile-nav-icon">⌂</span>
            <span>Home</span>
          </NavLink>

          <NavLink
            to="/properties"
            className={({ isActive }) =>
              `mobile-nav-link ${isActive ? "active" : ""}`
            }
          >
            <span className="mobile-nav-icon">▣</span>
            <span>Properties</span>
          </NavLink>

          <NavLink
            to="/tenants"
            className={({ isActive }) =>
              `mobile-nav-link ${isActive ? "active" : ""}`
            }
          >
            <span className="mobile-nav-icon">♙</span>
            <span>Tenants</span>
          </NavLink>

          <NavLink
            to="/payments"
            className={({ isActive }) =>
              `mobile-nav-link ${isActive ? "active" : ""}`
            }
          >
            <span className="mobile-nav-icon">₤</span>
            <span>Payments</span>
          </NavLink>

          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `mobile-nav-link ${isActive ? "active" : ""}`
            }
          >
            <span className="mobile-nav-icon">⚙</span>
            <span>Settings</span>
          </NavLink>
        </nav>
      </div>
    </div>
  );
}

function DashboardRoutes() {
  return (
    <Layout>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />

        <Route
          path="/"
          element={<Navigate to="/dashboard" replace />}
        />

        <Route path="/properties" element={<Properties />} />
        <Route path="/properties/:id" element={<PropertyDetails />} />

        <Route path="/tenants" element={<Tenants />} />
        <Route path="/tenants/:id" element={<TenantDetails />} />

        <Route path="/tenancies" element={<Tenancies />} />
        <Route path="/payments" element={<Payments />} />
        <Route path="/rent-expiry" element={<RentExpiry />} />
        <Route path="/expenses" element={<Expenses />} />
        <Route path="/maintenance" element={<Maintenance />} />

        <Route path="/documents" element={<Documents />} />

        <Route
          path="/agreement-analyzer"
          element={<AgreementAnalyzer />}
        />

        <Route path="/notices" element={<Notices />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/settings/data-rights" element={<DataRightsRequests />} />
        <Route
          path="/admin/data-rights"
          element={
            <AdminRoute>
              <AdminDataRights />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/account-deletion"
          element={
            <AdminRoute>
              <AdminAccountDeletion />
            </AdminRoute>
          }
        />
        <Route path="/profile" element={<Profile />} />

        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />
      </Routes>
    </Layout>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* PUBLIC APPLICATION PAGES */}

        <Route
          path="/"
          element={
            <PublicOnlyRoute>
              <Welcome />
            </PublicOnlyRoute>
          }
        />

        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <Login />
            </PublicOnlyRoute>
          }
        />

        <Route
          path="/register"
          element={
            <PublicOnlyRoute>
              <Register />
            </PublicOnlyRoute>
          }
        />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        <Route
          path="/reset-password"
          element={<ResetPassword />}
        />

        {/* PUBLIC LEGAL AND ACCOUNT-DELETION PAGES */}

        <Route
          path="/privacy"
          element={<Privacy />}
        />

        <Route
          path="/terms"
          element={<Terms />}
        />

        <Route
          path="/cookie-policy"
          element={<CookiePolicy />}
        />

        <Route
          path="/data-rights"
          element={<DataRights />}
        />

        <Route
          path="/security-retention"
          element={<SecurityRetention />}
        />

        <Route
          path="/delete-account"
          element={<DeleteAccount />}
        />

        <Route
          path="/delete-account/verify"
          element={<DeleteAccount />}
        />

        {/* PROTECTED APPLICATION PAGES */}

        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <DashboardRoutes />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
