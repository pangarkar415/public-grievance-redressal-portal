import NavBar from "../components/Navbar/Navbar";
import Footer from "../components/Footer/Footer";
import { Outlet } from "react-router-dom";

const WebsiteLayout = () => {
  return (
    <>
      <NavBar />
      <main className="public-main" style={{ minHeight: "100vh", backgroundColor: "#f8fafc" }}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
};

export default WebsiteLayout;
