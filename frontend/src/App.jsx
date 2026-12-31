import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";

import { App as CapacitorApp } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";

// Load each screen only when its route is opened. This keeps the first
// welcome/sign-in download smaller and prevents every dashboard page from
// being downloaded before the user signs in.
const Welcome = lazy(() => import("./pages/Welcome"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const VerifyEmail = lazy(() => import("./pages/VerifyEmail"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));

const Dashboard = lazy(() => import("./pages/Dashboard"));
const Properties = lazy(() => import("./pages/Properties"));
const PropertyDetails = lazy(() => import("./pages/PropertyDetails"));
const Tenants = lazy(() => import("./pages/Tenants"));
const TenantDetails = lazy(() => import("./pages/TenantDetails"));
const Tenancies = lazy(() => import("./pages/Tenancies"));
const Payments = lazy(() => import("./pages/Payments"));
const RentExpiry = lazy(() => import("./pages/RentExpiry"));
const Expenses = lazy(() => import("./pages/Expenses"));
const Maintenance = lazy(() => import("./pages/Maintenance"));
const Documents = lazy(() => import("./pages/Documents"));
const AgreementAnalyzer = lazy(() => import("./pages/AgreementAnalyzer"));
const Notices = lazy(() => import("./pages/Notices"));
const Reports = lazy(() => import("./pages/Reports"));
const Notifications = lazy(() => import("./pages/Notifications"));
const Settings = lazy(() => import("./pages/Settings"));
const DataRightsRequests = lazy(() => import("./pages/DataRightsRequests"));
const AdminDataRights = lazy(() => import("./pages/AdminDataRights"));
const Profile = lazy(() => import("./pages/Profile"));
const Privacy = lazy(() => import("./pages/Privacy"));
const DeleteAccount = lazy(() => import("./pages/DeleteAccount"));

const Terms = lazy(() =>
  import("./pages/LegalPages").then((module) => ({ default: module.Terms }))
);
const CookiePolicy = lazy(() =>
  import("./pages/LegalPages").then((module) => ({ default: module.CookiePolicy }))
);
const DataRights = lazy(() =>
  import("./pages/LegalPages").then((module) => ({ default: module.DataRights }))
);
const SecurityRetention = lazy(() =>
  import("./pages/LegalPages").then((module) => ({ default: module.SecurityRetention }))
);

const AdMobBanner = lazy(() => import("./AdMobBanner"));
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


const SEO_BASE_URL = "https://rentdocs-wq3n.vercel.app";

const APP_LAYOUT_PATHS = [
  "/dashboard",
  "/properties",
  "/tenants",
  "/tenancies",
  "/payments",
  "/rent-expiry",
  "/expenses",
  "/maintenance",
  "/documents",
  "/agreement-analyzer",
  "/notices",
  "/reports",
  "/notifications",
  "/settings",
  "/admin/data-rights",
  "/profile",
];

const ROUTE_METADATA = {
  "/": {
    title: "RentDocs | Property Management Software",
    description:
      "Manage rental properties, tenants, rent payments and important documents in one place with RentDocs.",
    indexable: true,
  },
  "/privacy": {
    title: "Privacy Policy | RentDocs",
    description: "Read how RentDocs handles account, property and tenant information and protects user privacy.",
    indexable: true,
  },
  "/terms": {
    title: "Terms and Conditions | RentDocs",
    description: "Read the terms and conditions for using the RentDocs property management application.",
    indexable: true,
  },
  "/cookie-policy": {
    title: "Cookie Policy | RentDocs",
    description: "Learn how RentDocs uses cookies and similar technologies on its website.",
    indexable: true,
  },
  "/data-rights": {
    title: "Data Rights | RentDocs",
    description: "Learn how to exercise your data protection rights when using RentDocs.",
    indexable: true,
  },
  "/security-retention": {
    title: "Security and Data Retention | RentDocs",
    description: "Learn about RentDocs security practices and data retention information.",
    indexable: true,
  },
};

function RouteMetadata() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    // Apply this before paint so public screens never briefly show app navigation.
    // Older Android WebViews do not need to support the CSS :has() selector.
    const hasAuthenticatedLayout = APP_LAYOUT_PATHS.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`)
    );
    document.body.classList.toggle(
      "rentdocs-public-screen",
      !hasAuthenticatedLayout
    );

    const metadata = ROUTE_METADATA[pathname] || {
      title: pathname.startsWith("/login")
        ? "Sign in | RentDocs"
        : pathname.startsWith("/register")
          ? "Create an account | RentDocs"
          : "RentDocs | Property Management",
      description:
        "RentDocs helps property managers organise properties, tenants, rent records and documents.",
      indexable: false,
    };

    const setMeta = (attribute, key, value) => {
      let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
      }
      element.setAttribute("content", value);
    };

    document.title = metadata.title;
    setMeta("name", "description", metadata.description);
    setMeta(
      "name",
      "robots",
      metadata.indexable
        ? "index, follow, max-image-preview:large"
        : "noindex, nofollow"
    );
    setMeta("property", "og:type", "website");
    setMeta("property", "og:site_name", "RentDocs");
    setMeta("property", "og:title", metadata.title);
    setMeta("property", "og:description", metadata.description);
    setMeta("name", "twitter:card", "summary");
    setMeta("name", "twitter:title", metadata.title);
    setMeta("name", "twitter:description", metadata.description);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (metadata.indexable) {
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.setAttribute("rel", "canonical");
        document.head.appendChild(canonical);
      }
      canonical.setAttribute(
        "href",
        `${SEO_BASE_URL}${pathname === "/" ? "/" : pathname}`
      );
      setMeta("property", "og:url", canonical.href);
    } else {
      canonical?.remove();
      document.head
        .querySelector('meta[property="og:url"]')
        ?.remove();
    }
  }, [pathname]);

  return null;
}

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
          <SidebarLink to="/dashboard" icon="⌂" end onNavigate={onNavigate}>
            Dashboard
          </SidebarLink>
        </SidebarSection>

        <SidebarSection title="PROPERTY MANAGEMENT">
          <SidebarLink to="/properties" icon="▣" onNavigate={onNavigate}>
            Properties
          </SidebarLink>
          <SidebarLink to="/tenants" icon="♙" onNavigate={onNavigate}>
            Tenants
          </SidebarLink>
          <SidebarLink to="/tenancies" icon="▤" onNavigate={onNavigate}>
            Tenancies
          </SidebarLink>
          <SidebarLink to="/maintenance" icon="⚒" onNavigate={onNavigate}>
            Maintenance
          </SidebarLink>
        </SidebarSection>

        <SidebarSection title="FINANCE">
          <SidebarLink to="/payments" icon="₤" onNavigate={onNavigate}>
            Payments
          </SidebarLink>
          <SidebarLink to="/rent-expiry" icon="◷" onNavigate={onNavigate}>
            Rent Expiry
          </SidebarLink>
          <SidebarLink to="/expenses" icon="◉" onNavigate={onNavigate}>
            Expenses
          </SidebarLink>
          <SidebarLink to="/reports" icon="▥" onNavigate={onNavigate}>
            Reports
          </SidebarLink>
        </SidebarSection>

        <SidebarSection title="DOCUMENTS & TOOLS">
          <SidebarLink to="/documents" icon="▧" onNavigate={onNavigate}>
            Documents
          </SidebarLink>
          <SidebarLink to="/agreement-analyzer" icon="✦" onNavigate={onNavigate}>
            Agreement Analyzer
          </SidebarLink>
          <SidebarLink to="/notices" icon="⚑" onNavigate={onNavigate}>
            Notices
          </SidebarLink>
        </SidebarSection>

        {getStoredUser()?.role === "admin" && (
          <SidebarSection title="ADMINISTRATION">
            <SidebarLink to="/admin/data-rights" icon="⚑" onNavigate={onNavigate}>
              Data Rights Requests
            </SidebarLink>
          </SidebarSection>
        )}

        <SidebarSection title="ACCOUNT">
          <SidebarLink to="/notifications" icon="♢" onNavigate={onNavigate}>
            Notifications
          </SidebarLink>
          <SidebarLink to="/settings" icon="⚙" onNavigate={onNavigate}>
            Settings
          </SidebarLink>
          <SidebarLink to="/profile" icon="●" onNavigate={onNavigate}>
            Profile
          </SidebarLink>
        </SidebarSection>
      </nav>

      <div className="sidebar-footer">
        <NavLink to="/profile" className="sidebar-user" onClick={onNavigate}>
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
  const hasBannerSpace =
    isNativeApp &&
    Capacitor.getPlatform() === "android" &&
    AD_ROUTES.includes(pathname);
  const isDetailPage =
    /^\/(properties|tenants)\/[^/]+$/.test(pathname);

  const closeMenu = () => setIsMenuOpen(false);
  const openMenu = () => setIsMenuOpen(true);

  useEffect(() => {
    closeMenu();
  }, [pathname]);

  useEffect(() => {
    if (!isNativeApp) return;

    let listenerHandle;
    let cancelled = false;

    async function registerBackButton() {
      try {
        const handle = await CapacitorApp.addListener("backButton", () => {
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
        });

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

      <aside className="sidebar desktop-sidebar">
        <SidebarContent />
      </aside>

      {isMenuOpen && (
        <button
          type="button"
          className="mobile-drawer-overlay"
          onClick={closeMenu}
          aria-label="Close navigation menu"
        />
      )}

      <aside
        className={`sidebar mobile-drawer ${isMenuOpen ? "mobile-drawer-open" : ""}`}
        aria-hidden={!isMenuOpen}
      >
        <SidebarContent onNavigate={closeMenu} mobile />
      </aside>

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

        <nav
          className={`mobile-bottom-nav ${hasBannerSpace ? "has-ad-space" : ""}`}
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
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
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
        <Route path="/agreement-analyzer" element={<AgreementAnalyzer />} />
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
        <Route path="/profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Layout>
  );
}

function App() {
  return (
    <BrowserRouter>
      <RouteMetadata />
      <Suspense
        fallback={
          <main className="app-loading-screen" role="status" aria-live="polite">
            <span className="app-loading-spinner" aria-hidden="true" />
            <span>Loading RentDocs…</span>
          </main>
        }
      >
        <Routes>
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

        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/cookie-policy" element={<CookiePolicy />} />
        <Route path="/data-rights" element={<DataRights />} />
        <Route path="/security-retention" element={<SecurityRetention />} />
        <Route path="/delete-account" element={<DeleteAccount />} />
        <Route path="/delete-account/verify" element={<DeleteAccount />} />

        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <DashboardRoutes />
            </ProtectedRoute>
          }
        />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
