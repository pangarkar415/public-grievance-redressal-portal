import React from "react";
import { Link } from "react-router-dom";
import "./sections.css";

const CTASection = () => {
  return (
    <section className="home-cta">
      <div className="home-cta-inner">
        <div className="home-cta-card">
          <div className="home-cta-card-bg home-cta-card-bg--1" />
          <div className="home-cta-card-bg home-cta-card-bg--2" />

          <div className="home-cta-content">
            <div className="home-cta-icon-wrap">
              <span className="home-cta-icon">🚀</span>
            </div>
            <h2 className="home-cta-title">
              Start Your Complaint <br />
              <span className="home-text-accent">Journey Today</span>
            </h2>
            <p className="home-cta-desc">
              Join thousands of citizens who have successfully resolved their grievances through our transparent and efficient platform.
            </p>
            <div className="home-cta-buttons">
              <Link to="/register" className="home-btn home-btn--primary home-btn--lg">
                Register Now
                <span className="home-btn-icon">→</span>
              </Link>
              <Link to="/login" className="home-btn home-btn--outline home-btn--lg">
                Already have an account?
                <span className="home-btn-icon">→</span>
              </Link>
            </div>
            <div className="home-cta-trust">
              <div className="home-cta-trust-item">
                <span className="home-cta-trust-icon">✅</span>
                <span>Government Verified</span>
              </div>
              <div className="home-cta-trust-item">
                <span className="home-cta-trust-icon">🔒</span>
                <span>Secure & Encrypted</span>
              </div>
              <div className="home-cta-trust-item">
                <span className="home-cta-trust-icon">🕐</span>
                <span>24/7 Available</span>
              </div>
            </div>
          </div>
        </div>

        <p className="home-cta-help">
          Need help? Contact us at{" "}
          <a href="mailto:support@grievance.gov.in" className="home-cta-link">support@grievance.gov.in</a>
          {" "}or call{" "}
          <a href="tel:1800-123-4567" className="home-cta-link">1800-123-4567</a>
        </p>
      </div>
    </section>
  );
};

export default CTASection;
