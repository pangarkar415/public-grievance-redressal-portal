import React from "react";
import { Link } from "react-router-dom";
import "../home/sections/sections.css";
import "./about.css";

const developers = [
  {
    id: "sneha",
    name: "Sneha Mule",
    role: "Developer",
    bio: "Sneha works on the Public Grievance Portal with a focus on building reliable and user-friendly features. She contributes to both frontend and backend to ensure citizens can register and track complaints smoothly.",
    icon: "👩‍💻",
    color: "primary",
  },
  {
    id: "leena",
    name: "Leena Mohite",
    role: "Developer",
    bio: "Leena helps design and implement the portal experience. She is passionate about clear interfaces and making government services accessible to everyone through technology.",
    icon: "👩‍💻",
    color: "secondary",
  },
  {
    id: "pallavi",
    name: "Pallavi Pangavkar",
    role: "Developer",
    bio: "Pallavi contributes to the development and testing of the grievance system. She ensures the platform remains secure, fast, and easy to use for citizens and administrators.",
    icon: "👩‍💻",
    color: "accent",
  },
];

const About = () => {
  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="about-hero-inner">
          <span className="home-badge home-badge--primary">About Us</span>
          <h1 className="about-hero-title">
            Public Grievance <span className="home-text-accent">Portal</span>
          </h1>
          <p className="about-hero-desc">
            This platform helps citizens register complaints, track their status in real-time, and receive resolutions from dedicated administrators. We built it to make grievance redressal transparent, simple, and accessible.
          </p>
        </div>
      </section>

      <section className="about-team">
        <div className="home-section-inner">
          <div className="home-section-head">
            <span className="home-badge home-badge--secondary">Meet the Team</span>
            <h2 className="home-section-title">
              Our <span className="home-text-accent">Developers</span>
            </h2>
            <p className="home-section-desc">
              The people behind the Public Grievance Portal
            </p>
          </div>

          <div className="about-dev-grid">
            {developers.map((dev) => (
              <div key={dev.id} className={`about-dev-card about-dev-card--${dev.color}`}>
                <div className={`about-dev-icon-wrap about-dev-icon-wrap--${dev.color}`}>
                  <span className="about-dev-icon">{dev.icon}</span>
                </div>
                <h3 className="about-dev-name">{dev.name}</h3>
                <p className="about-dev-role">{dev.role}</p>
                <p className="about-dev-bio">{dev.bio}</p>
              </div>
            ))}
          </div>

          <div className="about-cta">
            <Link to="/Contact" className="home-btn home-btn--primary">
              Get in Touch
              <span className="home-btn-icon">→</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
