import React, { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import axios from "axios";
import ComplaintCard from "../../../components/ComplaintCard/ComplaintCard";
import StatusUpdateModal from "./StatusUpdateModal";
import "./AdminDashboard.css";
import { API, API_BASE } from "../../../config/api";

const ITEMS_PER_PAGE = 10;

const AllComplaintsTable = ({ onDataChanged }) => {

const { t } = useTranslation();
  const token = localStorage.getItem("token");
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewComplaint, setViewComplaint] = useState(null);

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (filterStatus !== "all") queryParams.append("status", filterStatus);
      const res = await axios.get(`${API}/admin/complaints?${queryParams.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setComplaints(res.data || []);
    } catch (err) {
      console.error("Error fetching complaints:", err);
      if (err.response?.status === 403) {
        alert("Access denied. Admin only.");
      }
    } finally {
      setLoading(false);
    }
  }, [filterStatus, token]);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const filtered = complaints.filter(
    (c) =>
      (c.title || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(c._id || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.userName || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.category || c.department?.departmentName || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentItems = filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);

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

  const getStatusDisplay = (status) => {
    if (status === "IN_PROGRESS") return "In Progress";
    return status;
  };

  const handleStatusUpdate = (c) => {
    setSelectedComplaint(c);
    setIsModalOpen(true);
  };

  const handleStatusChange = async (newStatus, comment) => {
    if (!selectedComplaint) return;
    try {
      await axios.put(
        `${API}/admin/complaints/${selectedComplaint._id}/status`,
        { status: newStatus, comment },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setIsModalOpen(false);
      setSelectedComplaint(null);
      fetchComplaints();
      onDataChanged && onDataChanged();
    } catch (err) {
      console.error("Error updating status:", err);
      alert("Failed to update status.");
    }
  };

  const handleStatusChangeFromCard = async (complaintId, newStatus) => {
    try {
      await axios.put(
        `${API}/admin/complaints/${complaintId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchComplaints();
      onDataChanged && onDataChanged();
    } catch (err) {
      console.error("Error updating status:", err);
      alert("Failed to update status.");
    }
  };

  const handleAdminDelete = async (complaintId) => {
    if (!window.confirm("Delete this resolved complaint? This cannot be undone.")) return;
    try {
      await axios.delete(`${API}/admin/complaints/${complaintId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setViewComplaint((c) => (c && c._id === complaintId ? null : c));
      fetchComplaints();
      onDataChanged && onDataChanged();
    } catch (err) {
      console.error("Error deleting complaint:", err);
      alert(err.response?.data?.message || "Failed to delete complaint.");
    }
  };

  const getLocationDisplay = (c) => {
    if (!c) return "—";
    const area = c.location?.area && String(c.location.area).trim();
    return area || "—";
  };

  const getFullImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith("http")) return path;
    return `${API_BASE}${path.startsWith("/") ? "" : "/"}${path}`;
  };

  if (loading && complaints.length === 0) {
    return (
      <div className="admin-table-loading">
        <div className="loading-spinner" />
        <p>{t("admin.loading")}</p>
      </div>
    );
  }

  return (
    <>
      <div className="admin-table-card">
        <div className="admin-table-header">
          <div>
            <h2>{t("admin.all_complaints")}</h2>
            <p>{t("admin.manage_complaints")}</p>
          </div>
          <div className="admin-table-filters">
            <select
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="admin-filter-select"
            >
              <option value="all">{t("admin.all_status")}</option>
              <option value="PENDING">{t("admin.pending")}</option>
              <option value="IN_PROGRESS">{t("admin.in_progress")}</option>
              <option value="RESOLVED">{t("admin.resolved")}</option>
            </select>
            <div className="admin-search-wrap">
              <span className="admin-search-icon">🔍</span>
              <input
                type="text"
                placeholder={t("admin.search")}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="admin-search-input"
              />
            </div>
          </div>
        </div>

        <div className="admin-complaints-cards-grid">
          {currentItems.length === 0 ? (
            <div className="admin-empty-cards">
              <p>{t("admin.no_complaints")}</p>
            </div>
          ) : (
            currentItems.map((c) => (
              <ComplaintCard
                key={c._id}
                complaint={c}
                onView={setViewComplaint}
                onStatusChange={handleStatusChangeFromCard}
                onDelete={handleAdminDelete}
                isAdmin={true}
              />
            ))
          )}
        </div>

        {filtered.length > ITEMS_PER_PAGE && (
          <div className="admin-pagination">
            <p className="admin-pagination-info">
              Showing {startIndex + 1} to {Math.min(startIndex + ITEMS_PER_PAGE, filtered.length)} of {filtered.length}
            </p>
            <div className="admin-pagination-btns">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="admin-page-btn"
              >
                ←
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setCurrentPage(n)}
                  className={`admin-page-btn ${currentPage === n ? "active" : ""}`}
                >
                  {n}
                </button>
              ))}
              {totalPages > 5 && (
                <>
                  <span>...</span>
                  <button
                    type="button"
                    onClick={() => setCurrentPage(totalPages)}
                    className={`admin-page-btn ${currentPage === totalPages ? "active" : ""}`}
                  >
                    {totalPages}
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="admin-page-btn"
              >
                →
              </button>
            </div>
          </div>
        )}
      </div>

      {isModalOpen && selectedComplaint && (
        <StatusUpdateModal
          complaint={selectedComplaint}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedComplaint(null);
          }}
          onUpdate={handleStatusChange}
        />
      )}

      {viewComplaint && (
        <div className="admin-modal-overlay" onClick={() => setViewComplaint(null)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>{t("admin.complaint_details")}</h3>
              <button type="button" onClick={() => setViewComplaint(null)} className="admin-modal-close" aria-label="Close">×</button>
            </div>
            <div className="admin-modal-info">
              {viewComplaint.attachmentUrl && (
                <div className="admin-view-image-wrap">
                  <img
                    src={getFullImageUrl(viewComplaint.attachmentUrl)}
                    alt={viewComplaint.title}
                    className="admin-view-image"
                  />
                </div>
              )}
              <p><strong>{t("admin.id")}:</strong> GRV-{viewComplaint._id}</p>

<p><strong>{t("admin.title_label")}:</strong> {viewComplaint.title}</p>

<p>
  <strong>{t("admin.category")}:</strong>{" "}
  {viewComplaint.department?.departmentName || viewComplaint.category || "—"}
</p>

<p>
  <strong>{t("admin.location")}:</strong>{" "}
  {getLocationDisplay(viewComplaint)}
</p>

<p>
  <strong>{t("admin.status")}:</strong>{" "}
  <span className={`admin-status-badge ${getStatusClass(viewComplaint.status)}`}>
    {getStatusDisplay(viewComplaint.status)}
  </span>
</p>

<p>
  <strong>{t("admin.reported_by")}:</strong>{" "}
  {viewComplaint.userName || "—"}
</p>

<p>
  <strong>{t("admin.date")}:</strong>{" "}
  {formatDate(viewComplaint.created_at || viewComplaint.createdAt)}
</p>

<p><strong>{t("admin.description")}:</strong></p>

<p className="admin-view-desc">{viewComplaint.description}</p>
            </div>
            <div className="admin-modal-footer">
              {viewComplaint.status === "RESOLVED" && (
                <button type="button" className="admin-btn-danger" onClick={() => handleAdminDelete(viewComplaint._id)}>
                  {t("admin.delete")}
                </button>
              )}
              <button
                type="button"
                className="admin-btn-primary"
                onClick={() => {
                  handleStatusUpdate(viewComplaint);
                  setViewComplaint(null);
                }}
              >
                Update Status
              </button>
              <button type="button" className="admin-btn-secondary" onClick={() => setViewComplaint(null)}>
                {t("admin.close")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AllComplaintsTable;
