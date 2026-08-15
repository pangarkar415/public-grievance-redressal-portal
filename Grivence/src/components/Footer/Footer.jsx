import { Link } from "react-router-dom";
import "./Footer.css";
import facebook from "../../assets/images/facebook.png";
import instagram from "../../assets/images/instagram.png";
import github from "../../assets/images/github.png";

const Footer = () => {
  return (
    <footer className="public-footer">
      <div className="public-footer-top">
        <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="public-footer-social" aria-label="Facebook">
          <img src={facebook} alt="Facebook" className="public-footer-social-img" />
        </a>
        <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="public-footer-social" aria-label="Instagram">
          <img src={instagram} alt="Instagram" className="public-footer-social-img" />
        </a>
        <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="public-footer-social" aria-label="GitHub">
            <img src={github} alt="GitHub" className="public-footer-social-img" />
        </a>
      </div>

      <div className="public-footer-mid">
        <div className="public-footer-col public-footer-about">
          <h2 className="public-footer-brand">Public Grievance <span>Portal</span></h2>
          <p>Register complaints, track progress in real-time, and get resolutions from dedicated government administrators. Your voice matters.</p>
        </div>
        <div className="public-footer-col">
          <h3>Useful Links</h3>
          <Link to="/">Home</Link>
          <Link to="/About">About Us</Link>
          <Link to="/Contact">Contact</Link>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>
        <div className="public-footer-col">
          <h3>Contact</h3>
          <p><span className="public-footer-icon">📍</span> Lonere, Maharashtra, 402301, IN</p>
          <p><span className="public-footer-icon">✉️</span> support@grievance.gov.in</p>
          <p><span className="public-footer-icon">📞</span> 1800-123-4567</p>
        </div>
      </div>

      <div className="public-footer-bottom">
        <p>© {new Date().getFullYear()} Public Grievance Portal</p>
      </div>
    </footer>
  );
};

export default Footer;
