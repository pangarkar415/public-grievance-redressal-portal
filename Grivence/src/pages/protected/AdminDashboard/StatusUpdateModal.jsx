import React, { useState } from "react";
import "./AdminDashboard.css";

const StatusUpdateModal = ({ complaint, onClose, onUpdate }) => {
  const [newStatus, setNewStatus] = useState(complaint.status || "PENDING");
  const [comment, setComment] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onUpdate(newStatus, comment);
  };

  const getStatusDisplay = (status) => {
    if (status === "IN_PROGRESS") return "In Progress";
    return status;
  };

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-header">
          <h3>Update Status</h3>
          <button type="button" onClick={onClose} className="admin-modal-close">×</button>
        </div>
        <div className="admin-modal-info">
          <p><strong>Complaint ID:</strong> GRV-{complaint._id}</p>
          <p><strong>Title:</strong> {complaint.title}</p>
          <p><strong>Current Status:</strong> {getStatusDisplay(complaint.status)}</p>
        </div>
        <form onSubmit={handleSubmit} className="admin-modal-form">
          <div className="admin-form-group">
            <label htmlFor="status">New Status</label>
            <select
              id="status"
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="admin-form-input"
            >
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RESOLVED">Resolved</option>
            </select>
          </div>
          <div className="admin-form-group">
            <label htmlFor="comment">Admin Comment</label>
            <textarea
              id="comment"
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="admin-form-input"
              placeholder="Add notes about this status update..."
            />
          </div>
          <div className="admin-modal-footer">
            <button type="button" onClick={onClose} className="admin-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="admin-btn-primary">
              Update Status
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StatusUpdateModal;
