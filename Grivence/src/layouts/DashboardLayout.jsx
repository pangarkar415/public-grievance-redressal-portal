import ProtectedNav from "../components/ProtectedNavbar/ProtectedNavbar";
import AIAssistant from "../components/AIAssistant/AIAssistant";
import { Outlet } from "react-router-dom";
import "./DashboardLayout.css";

const DashboardLayout = () => {
  return (
    <div className="dashboard-layout">
      <ProtectedNav />
      <main className="dashboard-main">
        <Outlet />
      </main>
      <AIAssistant />
    </div>
  );
};

export default DashboardLayout;
