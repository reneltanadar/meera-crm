
import Navbar from "../components/Navbar";

function EmployeeDashboard() {
  const user = JSON.parse(sessionStorage.getItem("user") || "null");

  return (
    <div className="min-h-screen bg-slate-100">

      {/* Navbar */}
      <Navbar />

      {/* Dashboard Content */}
      <div className="max-w-6xl mx-auto p-8">

        <h1 className="text-3xl font-bold text-slate-900">
          Employee Dashboard
        </h1>

        <p className="text-slate-500 mt-2">
          Welcome, {user?.name}
        </p>

        <div className="mt-8 bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold">
            Your Workspace
          </h2>

          <p className="text-slate-500 mt-2">
            Access your assigned CRM activities here.
          </p>
        </div>

      </div>
    </div>
  );
}

export default EmployeeDashboard;
