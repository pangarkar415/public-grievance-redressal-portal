import React from "react";
import { useTranslation } from "react-i18next";
import "./AdminDashboard.css";

const defaultStats = {
  totalUsers: 0,
  totalComplaints: 0,
  pendingComplaints: 0,
  resolvedToday: 0,
};

const AdminStatsCards = ({ stats = defaultStats, loading = false }) => {
  const { t } = useTranslation();

  const s = {
    totalUsers: Number(stats?.totalUsers) || 0,
    totalComplaints: Number(stats?.totalComplaints) || 0,
    pendingComplaints: Number(stats?.pendingComplaints) || 0,
    resolvedToday: Number(stats?.resolvedToday) || 0,
  };

  if (loading) {
    return (
      <div className="admin-stats-loading">
        <div className="loading-spinner" />
      </div>
    );
  }

  const statCards = [
    {
      id: "admin_stat_users",
      label: t("admin.total_users"),
      value: String(s.totalUsers),
      icon: "👥",
      color: "stat-primary",
    },
    {
      id: "admin_stat_complaints",
      label: t("admin.total_complaints"),
      value: String(s.totalComplaints),
      icon: "📋",
      color: "stat-secondary",
    },
    {
      id: "admin_stat_pending",
      label: t("admin.pending_review"),
      value: String(s.pendingComplaints),
      icon: "⏳",
      color: "stat-warning",
    },
    {
      id: "admin_stat_resolved",
      label: t("admin.resolved_today"),
      value: String(s.resolvedToday),
      icon: "✓",
      color: "stat-success",
    },
  ];

  return (
    <div className="admin-stats-grid">
      {statCards.map((stat) => (
        <div key={stat.id} className={`admin-stat-card ${stat.color}`}>
          <div className="admin-stat-header">
            <div className="admin-stat-icon">{stat.icon}</div>
          </div>

          <div className="admin-stat-content">
            <p className="admin-stat-label">{stat.label}</p>
            <p className="admin-stat-value">{stat.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AdminStatsCards;