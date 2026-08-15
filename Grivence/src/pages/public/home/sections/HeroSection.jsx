import React from "react";
import { Link } from "react-router-dom";
import "./sections.css";
import homePageImage from "../../../../assets/images/HomePage.png";

const HeroSection = () => {
  return (
    <section className="home-hero">
      <div className="home-hero-bg" />
      <div className="home-hero-blur home-hero-blur--1" />
      <div className="home-hero-blur home-hero-blur--2" />

      <div className="home-hero-inner">
        <div className="home-hero-grid">
          <div className="home-hero-content">
            <h1 className="home-hero-title">
              Public Grievance <br />
              <span className="home-hero-accent">Redressal Portal</span>
            </h1>
            <p className="home-hero-desc">
              Your voice matters. Register complaints, track progress in real-time, and receive resolutions from dedicated government administrators.
            </p>
            <div className="home-hero-actions">
              <Link to="/register" className="home-btn home-btn--primary">
                Register Complaint
                <span className="home-btn-icon">→</span>
              </Link>
            </div>
          </div>

          <div className="home-hero-visual">
            <div className="home-hero-image-wrap">
              <img src={homePageImage} alt="Public Grievance Portal" className="home-hero-homepage-img" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
