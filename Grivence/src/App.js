// import "./App.css";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import WebsiteLayout from "./layouts/WebsiteLayout";
import Home from "./pages/public/home/home";
import Contact from "./pages/public/contactus/contact";
import About from "./pages/public/about/about";
import Login from "./pages/public/Login/login.jsx";
import Register from "./pages/public/register/reg.jsx";
import ForgotPassword from "./pages/public/ForgotPassword/forgotPassword.jsx";
import ResetPassword from "./pages/public/ResetPassword/resetPassword.jsx";
import DashboardLayout from "./layouts/DashboardLayout.jsx";
import PrivateRoute from "./components/PrivateRoute/PrivateRoute.jsx";
import Profile from "./pages/protected/Profile/profile.jsx";
import SubmitComplaint from "./pages/protected/SubmitComplaint/SubmitComplaint.jsx";
import UserDashboard from "./pages/protected/UserDashboard/UserDashboard.jsx";
import AdminDashboard from "./pages/protected/AdminDashboard/AdminDashboard.jsx";
import ReportsPage from "./pages/protected/AdminDashboard/ReportsPage.jsx";
import UsersPage from "./pages/protected/AdminDashboard/UsersPage.jsx";
import AllComplaintsPage from "./pages/protected/AdminDashboard/AllComplaintsPage.jsx";
import SettingsPage from "./pages/protected/AdminDashboard/SettingsPage.jsx";
import socket from "./socket";
import { useEffect, useState } from "react";
function App() {
  const [notification,
  setNotification] =
  useState("");
  useEffect(() => {

  socket.on(
    "connect",
    () => {

      console.log(
        "Connected to socket server"
      );
    }
  );

  socket.on(
    "newComplaint",
    (data) => {

      setNotification(
        data.message
      );

      setTimeout(() => {

        setNotification("");

      }, 4000);
    }
  );

  return () => {

    socket.off("connect");

    socket.off("newComplaint");
  };

}, []);

 return (

  <>

    {notification && (

      <div
        style={{
          position: "fixed",
          top: "20px",
          right: "20px",
          background: "#2563eb",
          color: "white",
          padding: "16px 22px",
          borderRadius: "12px",
          zIndex: 9999,
          boxShadow:
            "0 4px 12px rgba(0,0,0,0.2)",
          fontWeight: "600",
        }}
      >

        🔔 {notification}

      </div>
    )}

    <BrowserRouter>
      {/* <>
<Home/>
</> */}
      <Routes>
        <Route path="/" element={<WebsiteLayout />}>
          <Route index element={<Home />} />
          <Route path="/Contact" element={<Contact />} />
          <Route path="/About" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
        </Route>
        {/* Protected routes */}
        <Route element={<PrivateRoute />}>
          <Route path="/" element={<DashboardLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="explore" element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<UserDashboard />} />
            <Route path="lodge-complaint" element={<SubmitComplaint />} />
            <Route path="profile" element={<Profile />} />
          </Route>
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/admin/reports" element={<ReportsPage />} />
          <Route path="/admin/users" element={<UsersPage />} />
          <Route path="/admin/complaints"element={<AllComplaintsPage />}/>
          <Route path="/admin/settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>

</>
  );
}

export default App;
