
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  UserRound,
  BriefcaseBusiness,
  LogOut,
  Building2
} from "lucide-react";

function Sidebar() {
  const navigate = useNavigate();

  const user = JSON.parse(
    sessionStorage.getItem("user") || "null"
  );

  const role = user?.role;

  const menuItems = [
    {
      name: "Dashboard",
      path: role === "admin"
        ? "/admin/dashboard"
        : "/employee/dashboard",
      icon: LayoutDashboard
    },
    {
      name: "Clients",
      path: "/clients",
      icon: Users
    },
    {
      name: "Leads",
      path: "/leads",
      icon: UserRound
    },
    {
      name: "Projects",
      path: "/projects",
      icon: BriefcaseBusiness
    }
  ];

  const handleLogout = () => {
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("user");
    navigate("/");
  };

  return (
    <aside className="w-64 min-h-screen bg-slate-900 text-white flex flex-col">

      <div className="px-6 py-7 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Building2 size={22} />
          </div>

          <div>
            <h1 className="text-xl font-bold">Meera CRM</h1>
            <p className="text-xs text-slate-400">
              Management Portal
            </p>
          </div>
        </div>
      </div>

      <div className="px-4 py-6 flex-1">

        <p className="text-xs uppercase tracking-wider text-slate-500 px-3 mb-4">
          Main Menu
        </p>

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                    isActive
                      ? "bg-indigo-600 text-white"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon size={19} />
                <span className="text-sm font-medium">
                  {item.name}
                </span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-700">
        <div className="mb-4 px-3">
          <p className="text-sm font-semibold">
            {user?.name || "User"}
          </p>
          <p className="text-xs text-slate-400 capitalize">
            {role || "Employee"}
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-slate-300 hover:bg-red-500/10 hover:text-red-400 transition"
        >
          <LogOut size={19} />
          <span className="text-sm font-medium">Logout</span>
        </button>
      </div>

    </aside>
  );
}

export default Sidebar;
