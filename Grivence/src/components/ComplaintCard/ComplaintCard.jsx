import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import Icon from "../AppIcon/AppIcon";
import "./ComplaintCard.css";
import { API_BASE } from "../../config/api";

const ComplaintCard = ({ complaint, onEdit, onDelete, onView, onStatusChange, isAdmin }) => {
  const { t } = useTranslation();
  const [imageFailed, setImageFailed] = useState(false);
  const getStatusBadge = (status) => {
  let badgeClass = "complaint-card-badge ";

  switch (status) {
    case "IN_PROGRESS":
      badgeClass += "complaint-card-badge-blue";
      break;
    case "RESOLVED":
      badgeClass += "complaint-card-badge-green";
      break;
    case "PENDING":
    default:
      badgeClass += "complaint-card-badge-yellow";
  }

  let label = "";
  if (status === "IN_PROGRESS") label = t("admin.in_progress");
  else if (status === "PENDING") label = t("admin.pending");
  else label = t("admin.resolved");

  return <span className={badgeClass}>{label}</span>;
};

  const getFullImageUrl = (relativePath) => {
    if (!relativePath) return null;
    if (relativePath.startsWith("http")) return relativePath;
    return `${API_BASE}${relativePath.startsWith("/") ? "" : "/"}${relativePath}`;
  };

  const locationText =
    complaint?.location?.area && String(complaint.location.area).trim()
      ? complaint.location.area
      : "N/A";
  const reportedBy =
    complaint?.userName || complaint?.user?.fullName || complaint?.user?.email || "N/A";
  const dateStr = complaint?.created_at || complaint?.createdAt;
  const reportedOn = dateStr ? new Date(dateStr).toLocaleDateString() : "N/A";

  return (
    <div className="complaint-card">
      {complaint.attachmentUrl && !imageFailed ? (
        <div className="complaint-card-image-wrap">
          <img
            src={getFullImageUrl(complaint.attachmentUrl)}
            alt={complaint.title}
            className="complaint-card-image"
            onError={() => setImageFailed(true)}
          />
        </div>
      ) : (
        <div className="complaint-card-image-wrap complaint-card-image-placeholder">
          <Icon name="ImageOff" size={28} className="complaint-card-placeholder-icon" />
          <span>{t("admin.no_image", "No image")}</span>
        </div>
      )}
      <div className="complaint-card-body">
        <div className="complaint-card-header">
          <h3 className="complaint-card-title">{complaint.title}</h3>
          {getStatusBadge(complaint.status)}
        </div>
        <p className="complaint-card-desc">{complaint.description}</p>

        <div className="complaint-card-meta">
  <div className="complaint-card-meta-row">
    <Icon name="MapPin" size={16} className="complaint-card-meta-icon" />
    <span>{t("admin.location")}: {locationText}</span>
  </div>

  {isAdmin && (
    <div className="complaint-card-meta-row">
      <Icon name="User" size={16} className="complaint-card-meta-icon" />
      <span>{t("admin.reported_by")}: {reportedBy}</span>
    </div>
  )}

  <div className="complaint-card-meta-row">
    <Icon name="Calendar" size={16} className="complaint-card-meta-icon" />
    <span>{t("admin.reported_on")}: {reportedOn}</span>
  </div>
</div>
        <div className="complaint-card-actions">
          {isAdmin ? (
            <div className="complaint-card-actions-inner">
              {onView && (
                <button
                  type="button"
                  className="complaint-card-btn complaint-card-btn-view"
                  onClick={() => onView(complaint)}
                >
                  {t("dashboard.view")}
                </button>
              )}
              <select
  className="complaint-card-status-select"
  value={complaint.status}
  onChange={(e) => onStatusChange && onStatusChange(complaint._id, e.target.value)}
>
  <option value="PENDING">{t("admin.pending")}</option>
  <option value="IN_PROGRESS">{t("admin.in_progress")}</option>
  <option value="RESOLVED">{t("admin.resolved")}</option>
              </select>
              {complaint.status === "RESOLVED" && onDelete && (
                <button
                  type="button"
                  className="complaint-card-btn complaint-card-btn-danger"
                  onClick={() => onDelete(complaint._id)}
                >
                  {t("dashboard.delete")}
                </button>
              )}
            </div>
          ) : (
            <div className="complaint-card-actions-inner">
              {onView && (
                <button
                  type="button"
                  className="complaint-card-btn complaint-card-btn-view"
                  onClick={() => onView(complaint)}
                >
                  {t("dashboard.view")}
                </button>
              )}
              {onEdit && (
                <button
                  type="button"
                  className="complaint-card-btn complaint-card-btn-primary"
                  onClick={() => onEdit(complaint)}
                >
                  {t("dashboard.edit")}
                </button>
              )}
              {complaint.status === "PENDING" && onDelete && (
                <button
                  type="button"
                  className="complaint-card-btn complaint-card-btn-danger"
                  onClick={() => onDelete(complaint._id)}
                >
                  {t("dashboard.delete")}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ComplaintCard;
