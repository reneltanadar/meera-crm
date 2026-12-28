
import { useNavigate } from "react-router-dom";
import { UserPlus, Users } from "lucide-react";
import Dashboard from "./Dashboard";

function AdminDashboard() {
  const navigate = useNavigate();

  return (
    <div>
      {/* Dashboard */}
      <Dashboard />

      {/* Admin Quick Actions */}
      <div className="px-6 md:px-8 pb-8">
        <div className="max-w-6xl mx-auto bg-white border border-slate-200 rounded-xl px-5 py-4 shadow-sm">

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

            <div>
              <h2 className="text-base font-semibold text-slate-800">
                Administration
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Manage employee accounts and permissions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">

              <button
                onClick={() => navigate("/admin/manage-employees")}
                className="flex items-center gap-2 border border-slate-300 hover:bg-slate-50 text-slate-700 px-3 py-2 rounded-lg text-sm font-medium transition"
              >
                <Users size={16} />
                Manage Employees
              </button>

              <button
                onClick={() => navigate("/admin/create-employee")}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition"
              >
                <UserPlus size={16} />
                Create Employee
              </button>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
