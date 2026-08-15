import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import ComplaintCard from "../../../components/ComplaintCard/ComplaintCard";
import "./UserDashboard.css";
import { API, API_BASE } from "../../../config/api";

const ITEMS_PER_PAGE = 5;

const UserDashboard = () => {
   const { t } = useTranslation();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [viewComplaint, setViewComplaint] = useState(null);

  const getLocationDisplay = (c) => {
    const area = c?.location?.area;
    return area && String(area).trim() ? String(area).trim() : "—";
  };

  const fetchComplaints = async () => {
    const authToken = localStorage.getItem("token");
    if (!authToken) {
      setError("Please log in to view your complaints.");
      setLoading(false);
      setComplaints([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`${API}/posts/my-posts`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      setComplaints(Array.isArray(res.data) ? res.data : []);
      setError(null);
    } catch (err) {
      console.error("Error fetching complaints", err);
      const serverMsg = err.response?.data?.message;
      const status = err.response?.status;
      if (status === 401) {
        setError(serverMsg || "Session expired. Please log in again.");
      } else {
        setError(serverMsg || err.message || "Failed to load complaints.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const filtered = complaints.filter(
    (c) =>
      (c.title || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(c._id || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.department?.departmentName || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (getLocationDisplay(c) || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentItems = filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const stats = {
    total: complaints.length,
    pending: complaints.filter((c) => c.status === "PENDING").length,
    resolved: complaints.filter((c) => c.status === "RESOLVED").length,
    inProgress: complaints.filter((c) => c.status === "IN_PROGRESS").length,
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  };

  const getStatusClass = (status) => {
    if (status === "RESOLVED") return "status-resolved";
    if (status === "IN_PROGRESS") return "status-in-progress";
    return "status-pending";
  };

  const getStatusLabel = (status) => {
  if (status === "IN_PROGRESS") return t("dashboard.in_progress");
  if (status === "RESOLVED") return t("dashboard.resolved");
  return t("dashboard.pending");
};
  const handleEditToForm = (complaint) => {
    navigate("/lodge-complaint", { state: { editComplaint: complaint } });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this complaint?")) return;
    try {
      await axios.delete(`${API}/posts/delete/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setViewComplaint(null);
      fetchComplaints();
    } catch (err) {
      console.error("Error deleting complaint", err);
      alert("Failed to delete complaint.");
    }
  };

  if (loading && complaints.length === 0) {
    return (
      <div className="user-dashboard">
        <div className="dashboard-loading">
          <div className="loading-spinner" />
        <p>{t("dashboard.loading")}</p>
        </div>
      </div>
    );
  }

  if (error && complaints.length === 0) {
    return (
      <div className="user-dashboard">
        <div className="dashboard-error">
          <p>{t("dashboard.error")}</p>
          <button type="button" onClick={fetchComplaints}>{t("dashboard.retry")}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="user-dashboard">
      <div className="dashboard-header">
        <div>
          <h1>{t("dashboard.title")}</h1>

<p>{t("dashboard.subtitle")}</p>
        </div>
      </div>

      <div className="stats-cards">
        <div className="stat-card stat-total">
          <div className="stat-icon">📋</div>
          <div className="stat-content">
           <span className="stat-label">{t("dashboard.total_complaints")}</span>
            <span className="stat-value">{stats.total}</span>
          </div>
        </div>
        <div className="stat-card stat-pending">
          <div className="stat-icon">⏳</div>
          <div className="stat-content">
         <span className="stat-label">{t("dashboard.pending")}</span>
            <span className="stat-value">{stats.pending}</span>
          </div>
        </div>
        <div className="stat-card stat-resolved">
          <div className="stat-icon">✓</div>
          <div className="stat-content">
            
<span className="stat-label">{t("dashboard.resolved")}</span>
            <span className="stat-value">{stats.resolved}</span>
          </div>
        </div>
      </div>

      <div className="complaints-section">
        <div className="section-header">
          <div>
            <h2>{t("dashboard.title")}</h2>
            <p>{t("dashboard.track_manage")}</p>
          </div>
          <div className="search-wrap">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder={t("dashboard.search")}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="search-input"
            />
          </div>
        </div>

        <div className="complaints-cards-grid">
          {currentItems.length === 0 ? (
            <div className="complaints-empty">
              <p>{t("dashboard.no_complaints")}</p>
              <button
  type="button"
  onClick={() => navigate("/lodge-complaint")}
  className="btn-primary"
>
  {t("dashboard.new_complaint")}
</button>
            </div>
          ) : (
            currentItems.map((c) => (
              <ComplaintCard
                key={c._id}
                complaint={c}
                onView={setViewComplaint}
                onEdit={handleEditToForm}
                onDelete={handleDelete}
                isAdmin={false}
              />
            ))
          )}
        </div>

        {filtered.length > ITEMS_PER_PAGE && (
          <div className="pagination">
           <p className="pagination-info">
  {t("dashboard.showing")} {startIndex + 1} {t("dashboard.to")}{" "}
  {Math.min(startIndex + ITEMS_PER_PAGE, filtered.length)} {t("dashboard.of")}{" "}
  {filtered.length}
</p>
            <div className="pagination-btns">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="page-btn"
              >
                ←
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setCurrentPage(n)}
                  className={`page-btn ${currentPage === n ? "active" : ""}`}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="page-btn"
              >
                →
              </button>
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => navigate("/lodge-complaint")}
        className="fab"
        aria-label={t("dashboard.new_complaint")}
      >
        +
      </button>

      {viewComplaint && (
        <div className="modal-overlay" onClick={() => setViewComplaint(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
             <h3>{t("dashboard.complaint_details")}</h3>
              <button type="button" onClick={() => setViewComplaint(null)} className="modal-close">×</button>
            </div>
            <div className="modal-body">
              {viewComplaint.attachmentUrl && (
                <div className="modal-image-wrap">
                  <img
                    src={viewComplaint.attachmentUrl.startsWith("http") ? viewComplaint.attachmentUrl : `${API_BASE}${viewComplaint.attachmentUrl.startsWith("/") ? "" : "/"}${viewComplaint.attachmentUrl}`}
                    alt={viewComplaint.title}
                    className="modal-image"
                  />
                </div>
              )}
             <p><strong>{t("dashboard.id")}:</strong> GRV-{viewComplaint._id}</p>

<p><strong>{t("dashboard.title")}:</strong> {viewComplaint.title}</p>

<p><strong>{t("dashboard.category")}:</strong> {viewComplaint.department?.departmentName || "—"}</p>

<p><strong>{t("dashboard.location")}:</strong> {getLocationDisplay(viewComplaint)}</p>

<p>
  <strong>{t("dashboard.status")}:</strong>{" "}
  <span className={`status-badge ${getStatusClass(viewComplaint.status)}`}>
    {getStatusLabel(viewComplaint.status)}
  </span>
</p>

<p><strong>{t("dashboard.date")}:</strong> {formatDate(viewComplaint.created_at || viewComplaint.createdAt)}</p>

<p><strong>{t("dashboard.description")}:</strong></p>

<p className="modal-desc">{viewComplaint.description}</p>
            </div>
            <div className="modal-footer">
              <button
  type="button"
  onClick={() => {
    setViewComplaint(null);
    handleEditToForm(viewComplaint);
  }}
  className="btn-primary"
>
  {t("dashboard.edit")}
</button>

<button
  type="button"
  onClick={() => setViewComplaint(null)}
  className="btn-secondary"
>
  {t("dashboard.close")}
</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default UserDashboard;
