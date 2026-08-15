import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../../context/AuthContext";
import "./login.css";
import { API } from "../../../config/api";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "user",
    rememberMe: false,
  });
  const [errors, setErrors] = useState({ email: "", password: "", general: "" });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const savedEmail = localStorage.getItem("rememberEmail");
    if (savedEmail) {
      setFormData((prev) => ({ ...prev, email: savedEmail, rememberMe: true }));
    }
  }, []);

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((prev) => ({ ...prev, [name]: "", general: "" }));
  };

  const handleRoleChange = (role) => {
    setFormData((prev) => ({ ...prev, role }));
    setErrors({ email: "", password: "", general: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    const newErrors = { email: "", password: "", general: "" };

    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!validateEmail(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    if (!formData.password) {
      newErrors.password = "Password is required";
    }

    if (newErrors.email || newErrors.password) {
      setErrors(newErrors);
      setIsLoading(false);
      return;
    }

    try {
      const res = await axios.post(`${API}/auth/login`, {
        email: formData.email.trim(),
        password: formData.password,
      });
      const { token: newToken, user: userData } = res.data;
      localStorage.setItem("token", newToken);

localStorage.setItem(
  "user",
  JSON.stringify(userData)
);
      if (formData.rememberMe) {
        localStorage.setItem("rememberEmail", formData.email.trim());
      } else {
        localStorage.removeItem("rememberEmail");
      }
      setFormData({ email: "", password: "", role: "user", rememberMe: false });
      setErrors({ email: "", password: "", general: "" });
      // Update auth context so PrivateRoute sees the token, then redirect
      login(newToken, userData);
      console.log("User Data:", userData);  //  DEBUG

const userRole = (userData?.role || "").toUpperCase();

if (userRole === "ADMIN" || userRole === "SUPERADMIN") {
  navigate("/admin-dashboard", { replace: true });
} else {
  navigate("/dashboard", { replace: true });
}
    } catch (err) {
      setErrors({
        email: "",
        password: "",
        general: err.response?.data?.message || "Invalid email or password. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-icon">🔐</div>
          <h1>Welcome Back</h1>
          <p>Login to access your grievance portal</p>
        </div>

        <div className="role-selector">
          <button
            type="button"
            onClick={() => handleRoleChange("user")}
            className={`role-tab ${formData.role === "user" ? "active" : ""}`}
          >
            <span className="role-icon">👤</span>
            User
          </button>
          <button
            type="button"
            onClick={() => handleRoleChange("admin")}
            className={`role-tab ${formData.role === "admin" ? "active" : ""}`}
          >
            <span className="role-icon">🛡️</span>
            Admin
          </button>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {errors.general && (
            <div className="login-error-banner">
              <span className="error-icon">!</span>
              <p>{errors.general}</p>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-wrap">
              <span className="input-icon">✉</span>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={errors.email ? "input-error" : ""}
                placeholder="Enter your email"
                autoComplete="email"
              />
            </div>
            {errors.email && <p className="field-error">{errors.email}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrap">
              <span className="input-icon">🔒</span>
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={errors.password ? "input-error" : ""}
                placeholder="Enter your password"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="password-toggle"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "🙈" : "👁"}
              </button>
            </div>
            {errors.password && <p className="field-error">{errors.password}</p>}
          </div>

          <div className="login-options">
            <label className="remember-label">
              <input
                type="checkbox"
                name="rememberMe"
                checked={formData.rememberMe}
                onChange={handleChange}
                className="remember-checkbox"
              />
              <span>Remember me</span>
            </label>
            <Link to="/forgot-password" className="forgot-link">Forgot password?</Link>
          </div>

          <button type="submit" disabled={isLoading} className="login-submit">
            {isLoading ? (
              <>
                <span className="spinner" />
                Logging in...
              </>
            ) : (
              <>Login →</>
            )}
          </button>
        </form>

        <p className="register-link">
          Don&apos;t have an account? <Link to="/register">Register here</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
