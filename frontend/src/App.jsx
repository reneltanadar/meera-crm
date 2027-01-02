
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import CreateEmployee from "./pages/CreateEmployee";
import ManageEmployees from "./pages/ManageEmployees";
import Clients from "./pages/Clients";
import Projects from "./pages/Projects";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Login */}
        <Route path="/" element={<Login />} />

        {/* Admin Routes */}
        <Route element={<ProtectedRoute allowedRole="admin" />}>
          <Route
            path="/admin/dashboard"
            element={<AdminDashboard />}
          />

          <Route
            path="/admin/create-employee"
            element={<CreateEmployee />}
          />

          <Route
            path="/admin/manage-employees"
            element={<ManageEmployees />}
          />
        </Route>

        {/* Employee Routes */}
        <Route element={<ProtectedRoute allowedRole="employee" />}>
          <Route
            path="/employee/dashboard"
            element={<EmployeeDashboard />}
          />
        </Route>

        {/* Shared Routes - Admin and Employee */}
        <Route element={<ProtectedRoute />}>
          <Route path="/clients" element={<Clients />} />
          <Route path="/leads" element={<Clients />} />
          <Route path="/projects" element={<Projects />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
