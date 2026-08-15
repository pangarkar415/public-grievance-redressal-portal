import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../LanguageSwitcher/LanguageSwitcher";
import "./ProtectedNav.css";

const ProtectedNav = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const { t } = useTranslation();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <header className="protected-nav">
      <div className="protected-nav-inner">
        <Link to="/dashboard" className="protected-nav-brand" onClick={() => setMenuOpen(false)}>
          <span className="protected-nav-brand-icon">🛡️</span>
          <span className="protected-nav-brand-text">{t("nav.brand")}</span>
        </Link>
        <button
          type="button"
          className={`protected-nav-toggle ${menuOpen ? "open" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu"
        >
          <span />
          <span />
          <span />
        </button>
        <nav className={`protected-nav-links ${menuOpen ? "show" : ""}`}>
          <Link to="/dashboard" className="protected-nav-link" onClick={() => setMenuOpen(false)}>
            {t("nav.myComplaints")}
          </Link>
          <Link to="/lodge-complaint" className="protected-nav-btn protected-nav-btn--primary" onClick={() => setMenuOpen(false)}>
            {t("nav.lodgeComplaint")}
          </Link>
          <Link to="/profile" className="protected-nav-link" onClick={() => setMenuOpen(false)}>
            {t("nav.profile")}
          </Link>
          <button type="button" className="protected-nav-btn protected-nav-btn--logout" onClick={() => { handleLogout(); setMenuOpen(false); }}>
            {t("nav.logout")}
          </button>
          <LanguageSwitcher />
        </nav>
      </div>
    </header>
  );
};

export default ProtectedNav;
