
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import CreateEmployee from "./pages/CreateEmployee";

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
        </Route>

        {/* Employee Routes */}
        <Route element={<ProtectedRoute allowedRole="employee" />}>
          <Route
            path="/employee/dashboard"
            element={<EmployeeDashboard />}
          />
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
