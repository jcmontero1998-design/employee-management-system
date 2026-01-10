import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import "../styles/sidebar.css";
import smallLogo from "../assets/images/react.svg";
import { useAuth } from "../context/AuthContext";

type SubMenuKey = "admintable" | null;

export default function Sidebar() {
  const { logout } = useAuth();
  const location = useLocation();
  const [isClosed, setIsClosed] = useState(false);
  const [openSubMenu, setOpenSubMenu] = useState<SubMenuKey>(null);
  const [activeTab, setActiveTab] = useState(location.pathname);

  const toggleSidebar = () => {
    setIsClosed((prev) => !prev);
    setOpenSubMenu(null);
  };

  const toggleSubMenu = (key: SubMenuKey) => {
    setOpenSubMenu((prev) => (prev === key ? null : key));
    setIsClosed(false);
  };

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
        <li
          className={`${activeTab.startsWith("/dashboard") ? "active" : ""}`}
          onClick={() => {
            setActiveTab("/dashboard");
            toggleSubMenu(null);
          }}
        >
          <NavLink to="/dashboard">
            {isClosed ? (
              <i
                className={`bi bi-speedometer ${
                  activeTab.startsWith("/dashboard") ? "active-color" : ""
                }`}
              ></i>
            ) : (
              <>
                <i
                  className={`bi bi-speedometer ${
                    activeTab.startsWith("/dashboard") ? "active-color" : ""
                  }`}
                ></i>
                <span
                  className={`${
                    activeTab.startsWith("/dashboard") ? "active-color" : ""
                  }`}
                >
                  Dashboard
                </span>
              </>
            )}
          </NavLink>
        </li>

        {/* Applicant */}
        <li
          className={`${activeTab.startsWith("/applicant") ? "active" : ""}`}
          onClick={() => {
            setActiveTab("/applicant");
            toggleSubMenu(null);
          }}
        >
          <NavLink to="/applicant" >
            {isClosed ? (
              <i
                className={`bi bi-person-vcard-fill ${
                  activeTab.startsWith("/applicant") ? "active-color" : ""
                }`}
              ></i>
            ) : (
              <>
                <i
                  className={`bi bi-person-vcard-fill ${
                    activeTab.startsWith("/applicant") ? "active-color" : ""
                  }`}
                ></i>
                <span
                  className={`${
                    activeTab.startsWith("/applicant") ? "active-color" : ""
                  }`}
                >
                  Applicant
                </span>
              </>
            )}
          </NavLink>
        </li>

        {/* Employee */}
        <li
          className={`${activeTab.startsWith("/employee") ? "active" : ""}`}
          onClick={() => {
            setActiveTab("/employee");
            toggleSubMenu(null);
          }}
        >
          <NavLink to="/employee">
            {isClosed ? (
              <i
                className={`bi bi-people-fill ${
                  activeTab.startsWith("/employee") ? "active-color" : ""
                }`}
              ></i>
            ) : (
              <>
                <i
                  className={`bi bi-people-fill ${
                    activeTab.startsWith("/employee") ? "active-color" : ""
                  }`}
                ></i>
                <span
                  className={`${
                    activeTab.startsWith("/employee") ? "active-color" : ""
                  }`}
                >
                  Employee
                </span>
              </>
            )}
          </NavLink>
        </li>

        {/* Admin Table */}
        <li
          className={`main-li ${
            activeTab.startsWith("/admintable") ? "active" : ""
          }`}
          onClick={() => {
            setActiveTab("/admintable");
          }}
        >
          <button
            className={`dropdown-btn ${
              activeTab.startsWith("/admintable") &&
              openSubMenu === "admintable"
                ? "rotate"
                : ""
            }`}
            onClick={() => {
              toggleSubMenu("admintable");
            }}
          >
            {isClosed ? (
              <i
                className={`fa fa-th-list ${
                  activeTab.startsWith("/admintable") ? "active-color" : ""
                }`}
              ></i>
            ) : (
              <>
                <i
                  className={`fa fa-th-list ${
                    activeTab.startsWith("/admintable") ? "active-color" : ""
                  }`}
                ></i>
                <span
                  className={`${
                    activeTab.startsWith("/admintable") ? "active-color" : ""
                  }`}
                >
                  Admin Table
                </span>
                <i
                  className={`bi bi-chevron-down fs-6 ${
                    activeTab.startsWith("/admintable") &&
                    openSubMenu === "admintable"
                      ? "open"
                      : ""
                  } ${
                    activeTab.startsWith("/admintable") ? "active-color" : ""
                  }`}
                ></i>
              </>
            )}
          </button>

          <ul
            className={`sub-menu ${
              activeTab.startsWith("/admintable") &&
              openSubMenu === "admintable"
                ? "show"
                : ""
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
        <li
          className={`${activeTab.startsWith("/user") ? "active" : ""}`}
          onClick={() => {
            setActiveTab("/user");
            toggleSubMenu(null);
          }}
        >
          <NavLink to="/user">
            {isClosed ? (
              <i
                className={`fa fa-users ${
                  activeTab.startsWith("/user") ? "active-color" : ""
                }`}
              ></i>
            ) : (
              <>
                <i
                  className={`fa fa-users ${
                    activeTab.startsWith("/user") ? "active-color" : ""
                  }`}
                ></i>
                <span
                  className={`${
                    activeTab.startsWith("/user") ? "active-color" : ""
                  }`}
                >
                  Users
                </span>
              </>
            )}
          </NavLink>
        </li>

        {/* Profile */}
        <li
          className={`${activeTab.startsWith("/profile") ? "active" : ""}`}
          onClick={() => {
            setActiveTab("/profile");
            toggleSubMenu(null);
          }}
        >
          <NavLink to="/profile">
            {isClosed ? (
              <i
                className={`fa fa-user-circle-o ${
                  activeTab.startsWith("/profile") ? "active-color" : ""
                }`}
              ></i>
            ) : (
              <>
                <i
                  className={`fa fa-user-circle-o ${
                    activeTab.startsWith("/profile") ? "active-color" : ""
                  }`}
                ></i>
                <span
                  className={`${
                    activeTab.startsWith("/profile") ? "active-color" : ""
                  }`}
                >
                  Profile
                </span>
              </>
            )}
          </NavLink>
        </li>

        <li>
          <div className="logout" onClick={logout}>
            {isClosed ? (
              <i className="fa fa-power-off"></i>
            ) : (
              <>
                <i className="fa fa-power-off"></i>
                <span>Logout</span>
              </>
            )}
          </div>
        </li>
      </ul>
    </nav>
  );
}
