import React from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useLocation } from "react-router-dom";
import "./AdminDashboard.css";

const AdminSidebar = ({ isOpen, onClose, user }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const navItems = [
  {
    id: "nav_admin_dashboard",
    label: t("admin.dashboard"),
    href: "/admin-dashboard",
    icon: "🏠",
  },

  {
    id: "nav_admin_complaints",
    label: t("admin.all_complaints"),
    href: "/admin/complaints",
    icon: "📋",
  },

  {
    id: "nav_admin_users",
    label: t("admin.users"),
    href: "/admin/users",
    icon: "👥",
  },

  {
    id: "nav_admin_reports",
    label: t("admin.reports"),
    href: "/admin/reports",
    icon: "📊",
  },

  {
    id: "nav_admin_settings",
    label: t("admin.settings"),
    href: "/admin/settings",
    icon: "⚙️",
  },
];

  const isActive = (href) => {
    if (href.includes("#")) {
      return location.pathname === href.split("#")[0];
    }
    return location.pathname === href;
  };

  return (
    <>
      {isOpen && <div className="admin-sidebar-overlay" onClick={onClose} />}
      <aside className={`admin-sidebar ${isOpen ? "open" : ""}`}>
        <div className="admin-sidebar-inner">
          <div className="admin-sidebar-header">
            <div className="admin-logo">
              <div className="admin-logo-icon">🛡️</div>
              <div>
                <h2>{t("admin.portal_name")}</h2>
<p>{t("admin.panel")}</p>
              </div>
            </div>
            <button type="button" onClick={onClose} className="admin-sidebar-close">
              ×
            </button>
          </div>
          <nav className="admin-sidebar-nav">
            {navItems.map((item) => (
              <Link
                key={item.id}
                to={item.href}
                onClick={onClose}
                className={`admin-nav-item ${isActive(item.href) ? "active" : ""}`}
              >
                <span className="admin-nav-icon">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
          <div className="admin-sidebar-footer">
            <div className="admin-user-info">
              <div className="admin-user-avatar">🛡️</div>
              <div>
                <p className="admin-user-name">{user?.fullName || t("admin.default_admin")}</p>
                <p className="admin-user-email">{user?.email || t("admin.default_email")}</p>
              </div>
            </div>
            <button type="button" onClick={handleLogout} className="admin-logout-btn">
              🚪 {t("admin.logout")}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar; 
