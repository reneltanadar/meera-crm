
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import CreateEmployee from "./pages/CreateEmployee";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public route */}
        <Route path="/" element={<Login />} />

        {/* Admin routes */}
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

        {/* Employee routes */}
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
