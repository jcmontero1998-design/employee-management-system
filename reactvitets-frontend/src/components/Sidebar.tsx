import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import "../styles/sidebar.css";
import smallLogo from "../assets/images/react.svg";
import { useAuth } from "../context/AuthContext";

type SubMenuKey = string | null;
const allowedKeys: SubMenuKey[] = ["admintable", "configuration", null];
const groupSidebar = {
  admintable: ["department", "position"],
  configuration: ["user", "profile", "userpermission"],
};

function getGroupKeyBySubItem(subItem: string): string | undefined {
  return Object.entries(groupSidebar).find(([, subItems]) =>
    subItems.includes(subItem)
  )?.[0];
}

export default function Sidebar() {
  const { logout, user } = useAuth(); // assuming user.permissions exists
  const location = useLocation();
  const [isClosed, setIsClosed] = useState(false);

  const activeGroup = getGroupKeyBySubItem(
    location.pathname.split("/").filter(Boolean)[0]
  );
  const [activeTab, setActiveTab] = useState<string>(
    activeGroup !== undefined ? "/" + activeGroup : location.pathname
  );
  const [openSubMenu, setOpenSubMenu] = useState<SubMenuKey>(
    allowedKeys.includes(activeGroup as SubMenuKey)
      ? (activeGroup as SubMenuKey)
      : null
  );

  const toggleSidebar = () => {
    setIsClosed((prev) => !prev);
    setOpenSubMenu(null);
  };

  const toggleSubMenu = (key: SubMenuKey) => {
    setOpenSubMenu((prev) => (prev === key ? null : key));
    setIsClosed(false);
  };

  const hasPermission = (permissionKey: string) => {
    // Check if user has permission
    return user?.permissions?.includes(permissionKey);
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
        {hasPermission("viewApplicant") && (
          <li
            className={`${activeTab.startsWith("/applicant") ? "active" : ""}`}
            onClick={() => {
              setActiveTab("/applicant");
              toggleSubMenu(null);
            }}
          >
            <NavLink to="/applicant">
              {isClosed ? (
                <i
                  className={`bi bi-person-lines-fill ${
                    activeTab.startsWith("/applicant") ? "active-color" : ""
                  }`}
                ></i>
              ) : (
                <>
                  <i
                    className={`bi bi-person-lines-fill ${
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
        )}

        {/* Employee */}
        {hasPermission("viewEmployee") && (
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
        )}

        {/* Admin Table */}
        {(hasPermission("viewDepartment") || hasPermission("viewPosition")) && (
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
                {hasPermission("viewDepartment") && (
                  <li>
                    <NavLink
                      to="/department"
                      className={({ isActive }) =>
                        isActive ? "sub-active" : ""
                      }
                    >
                      <i className="fa fa-circle-o" aria-hidden="true"></i>
                      Department
                    </NavLink>
                  </li>
                )}
                {hasPermission("viewPosition") && (
                  <li>
                    <NavLink
                      to="/position"
                      className={({ isActive }) =>
                        isActive ? "sub-active" : ""
                      }
                    >
                      <i className="fa fa-circle-o" aria-hidden="true"></i>
                      Position
                    </NavLink>
                  </li>
                )}
              </div>
            </ul>
          </li>
        )}

        {/* Configuration */}
        {(hasPermission("viewUser") ||
          hasPermission("viewProfile") ||
          hasPermission("viewPermission")) && (
          <li
            className={`main-li ${
              activeTab.startsWith("/configuration") ? "active" : ""
            }`}
            onClick={() => {
              setActiveTab("/configuration");
            }}
          >
            <button
              className={`dropdown-btn ${
                activeTab.startsWith("/configuration") &&
                openSubMenu === "configuration"
                  ? "rotate"
                  : ""
              }`}
              onClick={() => {
                toggleSubMenu("configuration");
              }}
            >
              {isClosed ? (
                <i
                  className={`fa fa-cogs ${
                    activeTab.startsWith("/configuration") ? "active-color" : ""
                  }`}
                ></i>
              ) : (
                <>
                  <i
                    className={`fa fa-cogs ${
                      activeTab.startsWith("/configuration")
                        ? "active-color"
                        : ""
                    }`}
                  ></i>
                  <span
                    className={`${
                      activeTab.startsWith("/configuration")
                        ? "active-color"
                        : ""
                    }`}
                  >
                    Configuration
                  </span>
                  <i
                    className={`bi bi-chevron-down fs-6 ${
                      activeTab.startsWith("/configuration") &&
                      openSubMenu === "configuration"
                        ? "open"
                        : ""
                    } ${
                      activeTab.startsWith("/configuration")
                        ? "active-color"
                        : ""
                    }`}
                  ></i>
                </>
              )}
            </button>

            <ul
              className={`sub-menu ${
                activeTab.startsWith("/configuration") &&
                openSubMenu === "configuration"
                  ? "show"
                  : ""
              }`}
            >
              <div>
                {hasPermission("viewUser") && (
                  <li>
                    <NavLink
                      to="/user"
                      className={({ isActive }) =>
                        isActive ? "sub-active" : ""
                      }
                    >
                      <i className={`fa fa-users`}></i>
                      <span>Users</span>
                    </NavLink>
                  </li>
                )}
                {hasPermission("viewProfile") && (
                  <li>
                    <NavLink
                      to="/profile"
                      className={({ isActive }) =>
                        isActive ? "sub-active" : ""
                      }
                    >
                      <i className={`fa fa-user-circle-o`}></i>
                      <span>Profile</span>
                    </NavLink>
                  </li>
                )}
                {hasPermission("viewPermission") && (
                  <li>
                    <NavLink
                      to="/userpermission"
                      className={({ isActive }) =>
                        isActive ? "sub-active" : ""
                      }
                    >
                      <i className={`fa fa-key`}></i>
                      <span>User Permission</span>
                    </NavLink>
                  </li>
                )}
              </div>
            </ul>
          </li>
        )}

        {/* Logout */}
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
