import React, { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import AdminSidebar from "./AdminSidebar";
import AdminStatsCards from "./AdminStatsCards";
import AllComplaintsTable from "./AllComplaintsTable";
import "./AdminDashboard.css";
import { API } from "../../../config/api";

const AdminDashboard = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalComplaints: 0,
    pendingComplaints: 0,
    resolvedToday: 0,
  });
  const [statsLoading, setStatsLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [complaintsRes, usersRes] = await Promise.all([
        axios.get(`${API}/admin/complaints`, { headers }),
        axios.get(`${API}/admin/users`, { headers }),
      ]);
      const complaints = Array.isArray(complaintsRes.data) ? complaintsRes.data : [];
      const users = Array.isArray(usersRes.data) ? usersRes.data : [];
      setStats({
        totalUsers: users.length,
        totalComplaints: complaints.length,
        pendingComplaints: complaints.filter((c) => c.status === "PENDING").length,
        resolvedToday: complaints.filter((c) => c.status === "RESOLVED").length,
      });
    } catch (statsErr) {
      console.error("Error fetching admin data for stats:", statsErr);
      setStats({ totalUsers: 0, totalComplaints: 0, pendingComplaints: 0, resolvedToday: 0 });
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    const checkAdmin = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }
      try {
        const res = await axios.get(`${API}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const userData = res.data?.user;
        if (!userData || (userData.role !== "ADMIN"&& userData.role !== "SUPERADMIN")) {
          setStatsLoading(false);
          alert("Access denied. Admin only.");
          navigate("/dashboard");
          return;
        }
        setUser(userData);
        await fetchStats();
      } catch (err) {
        console.error("Error checking admin:", err);
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };
    checkAdmin();
  }, [navigate, fetchStats]);

  if (loading) {
    return (
      <div className="admin-dashboard-loading">
        <div className="loading-spinner" />
        <p>{t("admin.loading")}</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard-layout">
      <AdminSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} user={user} />
      <div className="admin-main-content">
        <div className="admin-content-inner">
          <div className="admin-header">
            <div>
              <h1>{t("admin.title")}</h1>
              <p>{t("admin.subtitle")}</p>
            </div>
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              className="mobile-menu-toggle"
            >
              ☰
            </button>
          </div>
          <AdminStatsCards stats={stats} loading={statsLoading} />
          <div className="admin-table-section">
            <AllComplaintsTable onDataChanged={fetchStats} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
