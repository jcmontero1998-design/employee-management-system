import "./App.css";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import RequirePermission from "./components/RequirePermission";
import MainLayout from "./components/MainLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Employee from "./pages/Employee/Index";
import EmployeeForm from "./pages/Employee/Form";
import Applicant from "./pages/Applicant/Index";
import ApplicantForm from "./pages/Applicant/Form";
import Department from "./pages/Department";
import Position from "./pages/Position";
import User from "./pages/User";
import UserPermission from "./pages/UserPermission/Index";
import UserPermissionForm from "./pages/UserPermission/Form";

function App() {
  const { user } = useAuth();

  return (
    <Routes>
      {/* 1. The Root Redirect Logic */}
      <Route
        path="/"
        element={
          user ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* 2. Public route */}
      <Route path="/login" element={<Login />} />

      {/* 3. Protected routes */}
      <Route element={<ProtectedRoute />}>
        {/* We nest the Layout inside the Protection */}
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />

          {/* Applicant */}
          <Route
            path="/applicant"
            element={
              <RequirePermission permission="viewApplicant">
                <Applicant />
              </RequirePermission>
            }
          />
          <Route
            path="/applicant/create"
            element={
              <RequirePermission permission="createApplicant">
                <ApplicantForm />
              </RequirePermission>
            }
          />
          <Route
            path="/applicant/edit/:id"
            element={
              <RequirePermission permission="updateApplicant">
                <ApplicantForm />
              </RequirePermission>
            }
          />

          {/* Employee */}
          <Route
            path="/employee"
            element={
              <RequirePermission permission="viewEmployee">
                <Employee />
              </RequirePermission>
            }
          />
          <Route
            path="/employee/create"
            element={
              <RequirePermission permission="createEmployee">
                <EmployeeForm />
              </RequirePermission>
            }
          />
          <Route
            path="/employee/edit/:id"
            element={
              <RequirePermission permission="updateEmployee">
                <EmployeeForm />
              </RequirePermission>
            }
          />

          {/* Department */}
          <Route
            path="/department"
            element={
              <RequirePermission permission="viewDepartment">
                <Department />
              </RequirePermission>
            }
          />
          {/* Position */}
          <Route
            path="/position"
            element={
              <RequirePermission permission="viewPosition">
                <Position />
              </RequirePermission>
            }
          />
          {/* Users */}
          <Route
            path="/user"
            element={
              <RequirePermission permission="viewUser">
                <User />
              </RequirePermission>
            }
          />

          {/* Profile */}
          <Route
            path="/profile"
            element={
              <RequirePermission permission="viewProfile">
                <Profile />
              </RequirePermission>
            }
          />
          {/* User Permission */}
          <Route
            path="/userpermission"
            element={
              <RequirePermission permission="viewPermission">
                <UserPermission />
              </RequirePermission>
            }
          />
          <Route
            path="/userpermission/create"
            element={
              <RequirePermission permission="createPermission">
                <UserPermissionForm />
              </RequirePermission>
            }
          />
          <Route
            path="/userpermission/edit/:id"
            element={
              <RequirePermission permission="updatePermission">
                <UserPermissionForm />
              </RequirePermission>
            }
          />
        </Route>
      </Route>

      {/* 4. Catch-all: Redirect unknown routes to login or dashboard */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
