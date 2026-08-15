import React from "react";
import "./sections.css";

const features = [
  {
    id: "feature_registration",
    title: "Easy Registration",
    description: "Quick and secure account creation with email verification. No complex forms or lengthy processes.",
    icon: "👤",
    color: "primary",
  },
  {
    id: "feature_tracking",
    title: "Real-time Tracking",
    description: "Monitor your complaint status 24/7. Receive instant notifications for every update and milestone.",
    icon: "📍",
    color: "secondary",
  },
  {
    id: "feature_dashboard",
    title: "Admin Dashboard",
    description: "Dedicated administrators manage and resolve complaints efficiently with powerful tools and analytics.",
    icon: "📊",
    color: "accent",
  },
  {
    id: "feature_resolution",
    title: "Quick Resolution",
    description: "Average resolution time of 48 hours. Priority system ensures urgent complaints get immediate attention.",
    icon: "⚡",
    color: "success",
  },
];

const FeaturesSection = () => {
  return (
    <section className="home-features">
      <div className="home-section-inner">
        <div className="home-section-head">
          <span className="home-badge home-badge--accent">★ Key Features</span>
          <h2 className="home-section-title">
            Why Choose <span className="home-text-accent">Our Portal</span>
          </h2>
          <p className="home-section-desc">
            Built with citizens in mind, powered by technology, backed by government commitment
          </p>
        </div>

        <div className="home-features-grid">
          {features.map((feature) => (
            <div key={feature.id} className={`home-feature-card home-feature-card--${feature.color}`}>
              <div className="home-feature-corner" />
              <div className="home-feature-icon-wrap">
                <span className="home-feature-icon">{feature.icon}</span>
              </div>
              <h3 className="home-feature-title">{feature.title}</h3>
              <p className="home-feature-desc">{feature.description}</p>
              <div className="home-feature-link">
                <span>Learn more</span>
                <span className="home-feature-arrow">→</span>
              </div>
            </div>
          ))}
        </div>

        <div className="home-features-bottom">
          <div className="home-info-card home-info-card--primary">
            <div className="home-info-icon">🛡️</div>
            <div>
              <h4>Secure & Confidential</h4>
              <p>Your data is encrypted and protected. We follow strict government security protocols to ensure privacy.</p>
            </div>
          </div>
          <div className="home-info-card home-info-card--success">
            <div className="home-info-icon">💬</div>
            <div>
              <h4>24/7 Support Available</h4>
              <p>Need help? Our support team is available round the clock via email, phone, or live chat.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
