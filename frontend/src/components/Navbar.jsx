
import { useNavigate } from "react-router-dom";
import { LogOut, LayoutDashboard } from "lucide-react";

function Navbar() {
  const navigate = useNavigate();

  const user = JSON.parse(
    sessionStorage.getItem("user") || "null"
  );

  const handleLogout = () => {
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("user");

    navigate("/", { replace: true });
  };

  return (
    <nav className="bg-white border-b border-slate-200 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">

        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 text-white p-2 rounded-lg">
            <LayoutDashboard size={20} />
          </div>

          <div>
            <h1 className="font-bold text-slate-900">
              Meera AI Tech
            </h1>
            <p className="text-xs text-slate-500">
              CRM Portal
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">
              {user?.name}
            </p>
            <p className="text-xs text-slate-500 capitalize">
              {user?.role}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-red-50 text-red-600 hover:bg-red-100 px-4 py-2 rounded-lg text-sm font-medium transition"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>

      </div>
    </nav>
  );
}

export default Navbar;
