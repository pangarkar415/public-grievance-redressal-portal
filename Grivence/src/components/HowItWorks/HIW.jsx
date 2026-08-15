// src/components/HowItWorks/HowItWorks.jsx
// import React from "react";
import "./HIW.css";

const steps = [
  {
    id: 1,
    title: "Create an Account",
    description: "Sign up with your email to get started with RoomSync.",
    icon: "ri-user-add-line",
  },
  {
    id: 2,
    title: "Set Your Preferences",
    description:
      "Fill out your profile with your location, budget, and lifestyle.",
    icon: "ri-settings-3-line",
  },
  {
    id: 3,
    title: "Explore Roommates",
    description: "View posts by others and connect with potential roommates.",
    icon: "ri-search-line",
  },
  {
    id: 4,
    title: "Start Chatting",
    description: "Message and finalize your match easily on the platform.",
    icon: "ri-chat-3-line",
  },
];

const HowItWorks = () => {
  return (
    <section className="how-section">
      <h2>How It <span>Works</span></h2>
      <div className="cards-container">
        {steps.map((step) => (
          <div className="how-card" key={step.id}>
            <i className={`step-icon ${step.icon}`}></i>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default HowItWorks;
