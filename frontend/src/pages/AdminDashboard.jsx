
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

function AdminDashboard() {
  const user = JSON.parse(sessionStorage.getItem("user") || "null");
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-100">

      {/* Navbar */}
      <Navbar />

      {/* Dashboard Content */}
      <div className="max-w-6xl mx-auto p-8">

        <h1 className="text-3xl font-bold text-slate-900">
          Admin Dashboard
        </h1>

        <p className="text-slate-500 mt-2">
          Welcome, {user?.name}
        </p>

        <div className="mt-8 bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold">
            Administration
          </h2>

          <p className="text-slate-500 mt-2">
            Manage CRM activities and employee accounts.
          </p>

          <button
            onClick={() => navigate("/admin/create-employee")}
            className="mt-6 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-lg font-medium"
          >
            + Create Employee
          </button>
        </div>

      </div>
    </div>
  );
}

export default AdminDashboard;
