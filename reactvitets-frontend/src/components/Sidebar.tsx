import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import "../styles/sidebar.css";
import smallLogo from "../assets/images/react.svg";

type SubMenuKey = "create" | "todo" | null;

export default function Sidebar() {
  const [isClosed, setIsClosed] = useState(false);
  const [openSubMenu, setOpenSubMenu] = useState<SubMenuKey>(null);

  const location = useLocation();

  const toggleSidebar = () => {
    setIsClosed(prev => !prev);
    setOpenSubMenu(null);
  };

  const toggleSubMenu = (key: SubMenuKey) => {
    setOpenSubMenu(prev => (prev === key ? null : key));
    setIsClosed(false);
  };

  // Determine if parent should be active based on current path
  const isDashboardActive = location.pathname.startsWith("/dashboard");
  const isEmployeeActive = location.pathname.startsWith("/employee");
  const isApplicantActive = location.pathname.startsWith("/applicant");
  const isCreateActive = location.pathname.startsWith("/create");
  const isTodoActive = location.pathname.startsWith("/todo");

  return (
    <nav id="sidebar" className={isClosed ? "close" : ""}>
      <ul>
        {/* Header */}
        <li className="logo">
          <span className="logo">
            {isClosed ? "" : <><img src={smallLogo} alt="Logo" width={28} /><span className="logo-text">EMS</span></>}
          </span>
          <button
            id="toggle-btn"
            className={isClosed ? "rotate" : ""}
            onClick={toggleSidebar}
          >
            <i className="bi bi-list fs-5"></i>
          </button>
        </li>

        {/* Dashboard */}
        <li className={`${isDashboardActive ? "active" : ""}`}>
          <NavLink to="/dashboard">
            {isClosed 
              ? <i className={`bi bi-speedometer ${isDashboardActive ? "active-color" : ""}`}></i>  
              : <><i className={`bi bi-speedometer ${isDashboardActive ? "active-color" : ""}`}></i>
                <span className={`${isDashboardActive ? "active-color" : ""}`}>Dashboard</span></>
            }
            
          </NavLink>
        </li>

        {/* Applicant */}
        <li className={`${isApplicantActive ? "active" : ""}`}>
          <NavLink to="/applicant">
            {isClosed 
              ? <i className={`bi bi-person-vcard-fill ${isApplicantActive ? "active-color" : ""}`}></i>  
              : <><i className={`bi bi-person-vcard-fill ${isApplicantActive ? "active-color" : ""}`}></i>
                <span className={`${isApplicantActive ? "active-color" : ""}`}>Applicant</span></>
            }
            
          </NavLink>
        </li>

        {/* Employee */}
        <li className={`${isEmployeeActive ? "active" : ""}`}>
          <NavLink to="/employee">
            {isClosed 
              ? <i className={`bi bi-people-fill ${isEmployeeActive ? "active-color" : ""}`}></i>  
              : <><i className={`bi bi-people-fill ${isEmployeeActive ? "active-color" : ""}`}></i>
                <span className={`${isEmployeeActive ? "active-color" : ""}`}>Employee</span></>
            }
            
          </NavLink>
        </li>


        {/* Create */}
        <li className={`main-li ${isCreateActive ? "active" : ""}`}>
          <button
            className={`dropdown-btn ${openSubMenu === "create" ? "rotate" : ""}`}
            onClick={() => toggleSubMenu("create")}
          >
            {isClosed 
              ? <i className={`bi bi-people-fill ${isCreateActive ? "active-color" : ""}`}></i>
              : <><i className={`bi bi-people-fill ${isCreateActive ? "active-color" : ""}`}></i>
              <span className={`${isCreateActive ? "active-color" : ""}`}>Create</span>
              <i className={`bi bi-chevron-down fs-6 ${openSubMenu === "create" ? "open" : ""} ${isCreateActive ? "active-color" : ""}`}></i></>
            }
          </button>

          <ul className={`sub-menu ${openSubMenu === "create" ? "show" : ""}`}>
            <div>
              <li>
                <NavLink
                  to="/invoice"
                  className={({ isActive }) => (isActive ? "sub-active" : "")}
                >
                  Folder
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/create/document"
                  className={({ isActive }) => (isActive ? "sub-active" : "")}
                >
                  Document
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/create/project"
                  className={({ isActive }) => (isActive ? "sub-active" : "")}
                >
                  Project
                </NavLink>
              </li>
            </div>
          </ul>
        </li>

        {/* Todo */}
        <li className={`main-li ${isTodoActive ? "active" : ""}`}>
          <button
            className={`dropdown-btn ${openSubMenu === "todo" ? "rotate" : ""}`}
            onClick={() => toggleSubMenu("todo")}
          >
            <span>Todo Lists</span>
            <i
              className={`bi bi-chevron-down fs-6 ${openSubMenu === "todo" ? "open" : ""}`}
            ></i>
          </button>

          <ul className={`sub-menu ${openSubMenu === "todo" ? "show" : ""}`}>
            <div>
              <li>
                <NavLink
                  to="/todo/work"
                  className={({ isActive }) => (isActive ? "sub-active" : "")}
                >
                  Work
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/todo/private"
                  className={({ isActive }) => (isActive ? "sub-active" : "")}
                >
                  Private
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/todo/coding"
                  className={({ isActive }) => (isActive ? "sub-active" : "")}
                >
                  Coding
                </NavLink>
              </li>
            </div>
          </ul>
        </li>

        {/* Profile */}
        <li>
          <NavLink to="/profile" className={({ isActive }) => (isActive ? "active" : "")}>
            <span>Profile</span>
          </NavLink>
        </li>
      </ul>
    </nav>
  );
}
