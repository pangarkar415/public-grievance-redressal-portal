import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import "./reg.css";
import { API } from "../../../config/api";

// At least 8 characters, and must include one uppercase, one lowercase, one number, one symbol.
const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).{8,}$/;
const PASSWORD_RULE_MESSAGE =
  "Password must be at least 8 characters and include an uppercase letter, a lowercase letter, a number, and a symbol.";

const Register = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    acceptTerms: false,
  });
  const [errors, setErrors] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    acceptTerms: "",
    general: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);

  useEffect(() => {
    if (formData.password) {
      let strength = 0;
      if (formData.password.length >= 8) strength++;
      if (/[a-z]/.test(formData.password)) strength++;
      if (/[A-Z]/.test(formData.password)) strength++;
      if (/[0-9]/.test(formData.password)) strength++;
      if (/[^a-zA-Z0-9]/.test(formData.password)) strength++;
      setPasswordStrength(strength);
    } else {
      setPasswordStrength(0);
    }
  }, [formData.password]);

  const getPasswordStrengthLabel = () => {
    if (passwordStrength === 0) return "";
    if (passwordStrength <= 2) return "Weak";
    if (passwordStrength <= 3) return "Fair";
    if (passwordStrength <= 4) return "Good";
    return "Strong";
  };

  const getPasswordStrengthClass = () => {
    if (passwordStrength <= 2) return "strength-weak";
    if (passwordStrength <= 3) return "strength-fair";
    if (passwordStrength <= 4) return "strength-good";
    return "strength-strong";
  };

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validatePhone = (phone) => /^[0-9]{10}$/.test(phone.replace(/[\s-]/g, ""));

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const newErrors = {
      fullName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      acceptTerms: "",
    };

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    } else if (formData.fullName.trim().length < 3) {
      newErrors.fullName = "Name must be at least 3 characters";
    }

    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!validateEmail(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (formData.phone && !validatePhone(formData.phone)) {
      newErrors.phone = "Please enter a valid 10-digit phone number";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (!PASSWORD_RULE.test(formData.password)) {
      newErrors.password = PASSWORD_RULE_MESSAGE;
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    if (!formData.acceptTerms) {
      newErrors.acceptTerms = "You must accept the terms and conditions";
    }

    const hasError = Object.values(newErrors).some((err) => err !== "");
    if (hasError) {
      setErrors(newErrors);
      setIsLoading(false);
      return;
    }

    try {
      await axios.post(`${API}/auth/register`, {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
        acceptTerms: false,
      });
      setErrors({ fullName: "", email: "", phone: "", password: "", confirmPassword: "", acceptTerms: "", general: "" });
      navigate("/login");
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        general: err.response?.data?.message || "Registration failed. Please try again.",
      }));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <div className="register-header">
          <div className="register-icon">👤</div>
          <h1>Create Account</h1>
          <p>Register to access the grievance portal</p>
        </div>

        <form onSubmit={handleSubmit} className="register-form">
          {errors.general && (
            <div className="register-error-banner">{errors.general}</div>
          )}

          <div className="reg-form-group">
            <label htmlFor="fullName">Full Name <span className="required">*</span></label>
            <div className="reg-input-wrap">
              <span className="reg-input-icon">👤</span>
              <input
                type="text"
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                className={errors.fullName ? "input-error" : ""}
                placeholder="John Doe"
              />
            </div>
            {errors.fullName && <p className="reg-field-error">{errors.fullName}</p>}
          </div>

          <div className="reg-form-group">
            <label htmlFor="email">Email Address <span className="required">*</span></label>
            <div className="reg-input-wrap">
              <span className="reg-input-icon">✉</span>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={errors.email ? "input-error" : ""}
                placeholder="you@example.com"
              />
            </div>
            {errors.email && <p className="reg-field-error">{errors.email}</p>}
          </div>

          <div className="reg-form-group">
            <label htmlFor="phone">Phone Number <span className="optional">(Optional)</span></label>
            <div className="reg-input-wrap">
              <span className="reg-input-icon">📞</span>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className={errors.phone ? "input-error" : ""}
                placeholder="1234567890"
              />
            </div>
            {errors.phone && <p className="reg-field-error">{errors.phone}</p>}
          </div>

          <div className="reg-form-group">
            <label htmlFor="password">Password <span className="required">*</span></label>
            <div className="reg-input-wrap">
              <span className="reg-input-icon">🔒</span>
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={errors.password ? "input-error" : ""}
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="reg-password-toggle"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "🙈" : "👁"}
              </button>
            </div>
            {errors.password && <p className="reg-field-error">{errors.password}</p>}
            {formData.password && (
              <div className="password-strength">
                <div className="strength-bar">
                  <div
                    className={`strength-fill ${getPasswordStrengthClass()}`}
                    style={{ width: `${(passwordStrength / 5) * 100}%` }}
                  />
                </div>
                <span className="strength-label">{getPasswordStrengthLabel()}</span>
                <p className="strength-hint">8+ characters with an uppercase letter, a lowercase letter, a number & a symbol</p>
              </div>
            )}
          </div>

          <div className="reg-form-group">
            <label htmlFor="confirmPassword">Confirm Password <span className="required">*</span></label>
            <div className="reg-input-wrap">
              <span className="reg-input-icon">🔒</span>
              <input
                type={showConfirmPassword ? "text" : "password"}
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={errors.confirmPassword ? "input-error" : ""}
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="reg-password-toggle"
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              >
                {showConfirmPassword ? "🙈" : "👁"}
              </button>
            </div>
            {errors.confirmPassword && <p className="reg-field-error">{errors.confirmPassword}</p>}
          </div>

          <div className="reg-form-group terms-group">
            <label className="terms-label">
              <input
                type="checkbox"
                name="acceptTerms"
                checked={formData.acceptTerms}
                onChange={handleChange}
                className="terms-checkbox"
              />
              <span>
                I accept the{" "}
                <button type="button" className="terms-link terms-link-btn">Terms and Conditions</button>
                {" "}and{" "}
                <button type="button" className="terms-link terms-link-btn">Privacy Policy</button>
              </span>
            </label>
            {errors.acceptTerms && <p className="reg-field-error">{errors.acceptTerms}</p>}
          </div>

          <button type="submit" disabled={isLoading} className="register-submit">
            {isLoading ? (
              <>
                <span className="reg-spinner" />
                Creating Account...
              </>
            ) : (
              <>Create Account →</>
            )}
          </button>
        </form>

        <p className="register-login-link">
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
