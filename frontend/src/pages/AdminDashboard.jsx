
import { useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import Dashboard from "./Dashboard";

function AdminDashboard() {
  const navigate = useNavigate();

  return (
    <div>
      <Dashboard />

      <div className="px-6 md:px-8 pb-8">
        <div className="max-w-6xl mx-auto bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Administration
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Manage CRM activities and employee accounts.
              </p>
            </div>

            <button
              onClick={() => navigate("/admin/create-employee")}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-lg font-medium transition"
            >
              <UserPlus size={18} />
              Create Employee
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
