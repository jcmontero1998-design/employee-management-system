import Sidebar from "./Sidebar";
import { Outlet } from "react-router-dom";
import Footer from "./Footer";

const MainLayout = () => {
  return (
    <div style={{ display: "flex" }}>
      <Sidebar />
      <div className="main-div">
        <div
          style={{ flex: 1, padding: "10px 0px 0px 0px" }}
          className="contend-div"
        >
          {/* all pages must be here */}
          <Outlet />
        </div>

        <Footer />
      </div>
    </div>
  );
};

export default MainLayout;
