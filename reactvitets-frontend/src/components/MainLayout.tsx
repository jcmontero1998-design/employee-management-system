import Sidebar from "./Sidebar";
import { Outlet } from "react-router-dom";
import Footer from "./Footer";
import { LoadingOverlay } from "./LoadingOverlay";

const MainLayout = () => {
  return (
    <>
     <LoadingOverlay />
      <div style={{ display: "flex" }}>
      
      <Sidebar />
      <div className="main-div">
        <div
          style={{ flex: 1, padding: "10px 0px 50px 0px" }}
          className="container table-container ps-2 pe-2 ms-0 me-0 mt-2"
        >
          {/* all pages must be here */}
          <Outlet />
        </div>

        <Footer />
      </div>
    </div></>
   
  );
};

export default MainLayout;
