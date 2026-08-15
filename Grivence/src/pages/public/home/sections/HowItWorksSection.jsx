import React from "react";
import { Link } from "react-router-dom";
import "./sections.css";

const steps = [
  {
    id: "step_1",
    number: "01",
    title: "Register or Login",
    description: "Create your account or login to access the portal. Quick and secure registration process with email verification.",
    icon: "👤",
    color: "primary",
  },
  {
    id: "step_2",
    number: "02",
    title: "Submit Your Complaint",
    description: "Fill out the complaint form with details and category. Upload supporting documents or images if needed.",
    icon: "📄",
    color: "secondary",
  },
  {
    id: "step_3",
    number: "03",
    title: "Track & Get Resolution",
    description: "Monitor complaint status in real-time. Receive updates and final resolution from assigned administrators.",
    icon: "✓",
    color: "success",
  },
];

const HowItWorksSection = () => {
  return (
    <section id="how-it-works" className="home-how">
      <div className="home-section-inner">
        <div className="home-section-head">
          <span className="home-badge home-badge--secondary">💡 Simple Process</span>
          <h2 className="home-section-title">
            How It <span className="home-text-accent">Works</span>
          </h2>
          <p className="home-section-desc">
            Three simple steps to register your grievance and get it resolved efficiently
          </p>
        </div>

        <div className="home-steps-grid">
          {steps.map((step, index) => (
            <div key={step.id} className="home-step-card">
              {index < steps.length - 1 && <div className="home-step-connector" />}
              <div className={`home-step-icon-wrap home-step-icon-wrap--${step.color}`}>
                <span className="home-step-icon">{step.icon}</span>
              </div>
              <span className="home-step-number">{step.number}</span>
              <h3 className="home-step-title">{step.title}</h3>
              <p className="home-step-desc">{step.description}</p>
            </div>
          ))}
        </div>

        <div className="home-how-cta">
          <p className="home-how-cta-text">Ready to register your first complaint?</p>
          <Link to="/register" className="home-btn home-btn--primary">
            Get Started Now
            <span className="home-btn-icon">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
