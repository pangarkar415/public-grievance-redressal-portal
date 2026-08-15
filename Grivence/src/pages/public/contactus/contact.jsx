import React from "react";
import "./contact.css";

const Contact = () => {
  return (
    <div className="public-contact-page">
      <div className="public-contact-inner">
        <div className="public-contact-form-wrap">
          <h2 className="public-contact-title">
            Contact <span>Us</span>
          </h2>
          <form className="public-contact-form" onSubmit={(e) => e.preventDefault()}>
            <input type="text" placeholder="Your Name" required />
            <input type="email" placeholder="Your Email" required />
            <textarea placeholder="Your Message" rows={5} required />
            <button type="submit">Send Message</button>
          </form>
        </div>
        <div className="public-contact-info">
          <div className="public-contact-info-icon">💬</div>
          <p>Reach out for support or feedback. We’re here to help.</p>
          <p className="public-contact-email">support@grievance.gov.in</p>
          <p className="public-contact-phone">1800-123-4567</p>
        </div>
      </div>
    </div>
  );
};

export default Contact;
