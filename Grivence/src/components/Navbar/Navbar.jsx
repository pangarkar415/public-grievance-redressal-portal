import { Link } from "react-router-dom";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../LanguageSwitcher/LanguageSwitcher";
import "./Navbar.css";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { t } = useTranslation();

  const toggleMenu = () => setMenuOpen(!menuOpen);

  return (
    <header className="public-nav">
      <div className="public-nav-inner">
        <Link to="/" className="public-nav-brand" onClick={() => setMenuOpen(false)}>
          <span className="public-nav-brand-icon">🛡️</span>
          <span className="public-nav-brand-text">{t("nav.brand")}</span>
        </Link>
        <button type="button" className={`public-nav-toggle ${menuOpen ? "open" : ""}`} onClick={toggleMenu} aria-label="Menu">
          <span />
          <span />
          <span />
        </button>
        <nav className={`public-nav-links ${menuOpen ? "show" : ""}`}>
          <Link to="/" className="public-nav-link" onClick={() => setMenuOpen(false)}>{t("nav.home")}</Link>
          <Link to="/About" className="public-nav-link" onClick={() => setMenuOpen(false)}>{t("nav.about")}</Link>
          <Link to="/Contact" className="public-nav-link" onClick={() => setMenuOpen(false)}>{t("nav.contact")}</Link>
          <Link to="/login" className="public-nav-link" onClick={() => setMenuOpen(false)}>{t("nav.login")}</Link>
          <Link to="/register" className="public-nav-btn public-nav-btn--primary" onClick={() => setMenuOpen(false)}>{t("nav.register")}</Link>
          <LanguageSwitcher />
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
