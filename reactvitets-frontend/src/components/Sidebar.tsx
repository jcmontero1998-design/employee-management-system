import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import "../styles/sidebar.css";
import smallLogo from "../assets/images/react.svg";
import { useAuth } from "../context/AuthContext";

type SubMenuKey = "create" | "todo" | "admintable" | null;

export default function Sidebar() {
  const { logout } = useAuth();
  const [isClosed, setIsClosed] = useState(false);
  const [openSubMenu, setOpenSubMenu] = useState<SubMenuKey>(null);

  const location = useLocation();

  const toggleSidebar = () => {
    setIsClosed((prev) => !prev);
    setOpenSubMenu(null);
  };

  const toggleSubMenu = (key: SubMenuKey) => {
    setOpenSubMenu((prev) => (prev === key ? null : key));
    setIsClosed(false);
  };

  // Determine if parent should be active based on current path
  const isDashboardActive = location.pathname.startsWith("/dashboard");
  const isEmployeeActive = location.pathname.startsWith("/employee");
  const isApplicantActive = location.pathname.startsWith("/applicant");
  const isAdminTable =
    location.pathname.startsWith("/department") ||
    location.pathname.startsWith("/position");
  const isProfileActive = location.pathname.startsWith("/profile");
  const isUserActive = location.pathname.startsWith("/user");

  return (
    <nav id="sidebar" className={isClosed ? "close" : ""}>
      <ul>
        {/* Header */}
        <li className="logo">
          <span className="logo">
            {isClosed ? (
              ""
            ) : (
              <>
                <img src={smallLogo} alt="Logo" width={28} />
                <span className="logo-text">EMS</span>
              </>
            )}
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
            {isClosed ? (
              <i
                className={`bi bi-speedometer ${
                  isDashboardActive ? "active-color" : ""
                }`}
              ></i>
            ) : (
              <>
                <i
                  className={`bi bi-speedometer ${
                    isDashboardActive ? "active-color" : ""
                  }`}
                ></i>
                <span className={`${isDashboardActive ? "active-color" : ""}`}>
                  Dashboard
                </span>
              </>
            )}
          </NavLink>
        </li>

        {/* Applicant */}
        <li className={`${isApplicantActive ? "active" : ""}`}>
          <NavLink to="/applicant">
            {isClosed ? (
              <i
                className={`bi bi-person-vcard-fill ${
                  isApplicantActive ? "active-color" : ""
                }`}
              ></i>
            ) : (
              <>
                <i
                  className={`bi bi-person-vcard-fill ${
                    isApplicantActive ? "active-color" : ""
                  }`}
                ></i>
                <span className={`${isApplicantActive ? "active-color" : ""}`}>
                  Applicant
                </span>
              </>
            )}
          </NavLink>
        </li>

        {/* Employee */}
        <li className={`${isEmployeeActive ? "active" : ""}`}>
          <NavLink to="/employee">
            {isClosed ? (
              <i
                className={`bi bi-people-fill ${
                  isEmployeeActive ? "active-color" : ""
                }`}
              ></i>
            ) : (
              <>
                <i
                  className={`bi bi-people-fill ${
                    isEmployeeActive ? "active-color" : ""
                  }`}
                ></i>
                <span className={`${isEmployeeActive ? "active-color" : ""}`}>
                  Employee
                </span>
              </>
            )}
          </NavLink>
        </li>

        {/* Admin Table */}
        <li className={`main-li ${isAdminTable ? "active" : ""}`}>
          <button
            className={`dropdown-btn ${
              isAdminTable || openSubMenu === "admintable" ? "rotate" : ""
            }`}
            onClick={() => toggleSubMenu("admintable")}
          >
            {isClosed ? (
              <i
                className={`fa fa-th-list ${
                  isAdminTable ? "active-color" : ""
                }`}
              ></i>
            ) : (
              <>
                <i
                  className={`fa fa-th-list ${
                    isAdminTable ? "active-color" : ""
                  }`}
                ></i>
                <span className={`${isAdminTable ? "active-color" : ""}`}>
                  Admin Table
                </span>
                <i
                  className={`bi bi-chevron-down fs-6 ${
                    isAdminTable || openSubMenu === "admintable" ? "open" : ""
                  } ${isAdminTable ? "active-color" : ""}`}
                ></i>
              </>
            )}
          </button>

          <ul
            className={`sub-menu ${
              isAdminTable || openSubMenu === "admintable" ? "show" : ""
            }`}
          >
            <div>
              <li>
                <NavLink
                  to="/department"
                  className={({ isActive }) => (isActive ? "sub-active" : "")}
                >
                  Department
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/position"
                  className={({ isActive }) => (isActive ? "sub-active" : "")}
                >
                  Position
                </NavLink>
              </li>
            </div>
          </ul>
        </li>

        {/* Users */}
        <li className={`${isUserActive ? "active" : ""}`}>
          <NavLink to="/user">
            {isClosed ? (
              <i
                className={`fa fa-users ${
                  isUserActive ? "active-color" : ""
                }`}
              ></i>
            ) : (
              <>
                <i
                  className={`fa fa-users ${
                    isUserActive ? "active-color" : ""
                  }`}
                ></i>
                <span className={`${isUserActive ? "active-color" : ""}`}>
                  Users
                </span>
              </>
            )}
          </NavLink>
        </li>

        {/* Profile */}
        <li className={`${isProfileActive ? "active" : ""}`}>
          <NavLink to="/profile">
            {isClosed ? (
              <i
                className={`fa fa-user-circle-o ${
                  isProfileActive ? "active-color" : ""
                }`}
              ></i>
            ) : (
              <>
                <i
                  className={`fa fa-user-circle-o ${
                    isProfileActive ? "active-color" : ""
                  }`}
                ></i>
                <span className={`${isProfileActive ? "active-color" : ""}`}>
                  Profile
                </span>
              </>
            )}
          </NavLink>
        </li>

        <li>
          <div className="logout" onClick={logout}>
            <i className="fa fa-power-off"></i>
            <span>Logout</span>
          </div>
        </li>
      </ul>
    </nav>
  );
}
