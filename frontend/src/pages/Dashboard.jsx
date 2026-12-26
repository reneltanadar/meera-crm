
import { useEffect, useState } from "react";

import {
  Users,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  CalendarClock,
  RefreshCw
} from "lucide-react";

import api from "../services/api";
import DashboardLayout from "../components/DashboardLayout";
import StatCard from "../components/StatCard";


function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardStats = async () => {
    try {
      setError("");

      const response = await api.get("/dashboard/stats");

      setStats(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load dashboard statistics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  return (
    <DashboardLayout>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Dashboard
          </h1>

          <p className="text-slate-500 mt-1">
            Here's an overview of your CRM activities.
          </p>
        </div>

        <button
          onClick={fetchDashboardStats}
          className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl p-10 text-center text-slate-500">
          Loading dashboard...
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-5">
          {error}
          <button
            onClick={fetchDashboardStats}
            className="block mt-3 underline font-medium"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

            <StatCard
              title="Total Clients & Leads"
              value={stats.total_clients_and_leads}
              icon={Users}
              color="bg-indigo-100 text-indigo-600"
              description="All CRM contacts"
            />

            <StatCard
              title="Total Projects"
              value={stats.total_projects}
              icon={BriefcaseBusiness}
              color="bg-teal-100 text-teal-600"
              description="All registered projects"
            />

            <StatCard
              title="Ongoing Projects"
              value={stats.ongoing_projects}
              icon={ChartNoAxesCombined}
              color="bg-amber-100 text-amber-600"
              description="Projects currently ongoing"
            />

            <StatCard
              title="Upcoming Follow-ups"
              value={stats.upcoming_followups_count}
              icon={CalendarClock}
              color="bg-pink-100 text-pink-600"
              description="Scheduled today or later"
            />

          </div>

          <div className="mt-8 bg-white border border-slate-200 rounded-xl p-6 shadow-sm">

            <h2 className="text-lg font-semibold text-slate-900">
              Upcoming Follow-ups
            </h2>

            <p className="text-sm text-slate-500 mt-1 mb-5">
              Keep track of your upcoming client and lead follow-ups.
            </p>

            {stats.upcoming_followups.length === 0 ? (
              <div className="py-8 text-center text-slate-400">
                No upcoming follow-ups.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b text-slate-500">
                      <th className="py-3 font-medium">Name</th>
                      <th className="py-3 font-medium">Company</th>
                      <th className="py-3 font-medium">Follow-up Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {stats.upcoming_followups.map((item) => (
                      <tr key={item.id} className="border-b last:border-0">
                        <td className="py-4 font-medium text-slate-800">
                          {item.name}
                        </td>

                        <td className="py-4 text-slate-600">
                          {item.company_name || "—"}
                        </td>

                        <td className="py-4 text-slate-600">
                          {item.follow_up_date}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

          </div>
        </>
      )}

    </DashboardLayout>
  );
}

export default Dashboard;
