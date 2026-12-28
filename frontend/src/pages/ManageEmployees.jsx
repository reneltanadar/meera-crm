
import { useEffect, useState } from "react";
import api from "../services/api";
import DashboardLayout from "../components/DashboardLayout";
import { ShieldCheck, Save, RefreshCw } from "lucide-react";

const permissionGroups = [
  {
    title: "Client Permissions",
    permissions: [
      { key: "can_create_clients", label: "Create Clients" },
      { key: "can_edit_clients", label: "Edit Clients" },
      { key: "can_delete_clients", label: "Delete Clients" },
    ],
  },
  {
    title: "Lead Permissions",
    permissions: [
      { key: "can_create_leads", label: "Create Leads" },
      { key: "can_edit_leads", label: "Edit Leads" },
      { key: "can_delete_leads", label: "Delete Leads" },
    ],
  },
];

const permissionKeys = permissionGroups.flatMap(
  (group) => group.permissions.map((permission) => permission.key)
);

function ManageEmployees() {
  const [employees, setEmployees] = useState([]);
  const [permissions, setPermissions] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/users");
      setEmployees(response.data);

      const initialPermissions = {};

      response.data.forEach((employee) => {
        initialPermissions[employee.id] = {};

        permissionKeys.forEach((key) => {
          initialPermissions[employee.id][key] =
            employee[key] ?? false;
        });
      });

      setPermissions(initialPermissions);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Could not load employees."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handlePermissionChange = (employeeId, key, checked) => {
    setPermissions((previous) => ({
      ...previous,
      [employeeId]: {
        ...previous[employeeId],
        [key]: checked,
      },
    }));
  };

  const savePermissions = async (employeeId) => {
    try {
      setSavingId(employeeId);
      setMessage("");
      setError("");

      await api.patch(
        `/users/${employeeId}/permissions`,
        permissions[employeeId]
      );

      setMessage("Permissions updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.detail || "Could not update permissions."
      );
    } finally {
      setSavingId(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Manage Employee Permissions
          </h1>
          <p className="text-slate-500 mt-1">
            Control what each employee can do with Clients and Leads.
          </p>
        </div>

        {message && (
          <div className="bg-green-50 text-green-700 p-3 rounded-lg">
            {message}
          </div>
        )}

        {error && (
          <div className="bg-red-50 text-red-700 p-3 rounded-lg">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-slate-500">Loading employees...</p>
        ) : employees.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center shadow-sm">
            <p className="text-slate-600">No employees found.</p>
          </div>
        ) : (
          <div className="space-y-5">
            {employees.map((employee) => (
              <div
                key={employee.id}
                className="bg-white rounded-xl border border-slate-200 shadow-sm p-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
                  <div>
                    <h2 className="font-semibold text-lg text-slate-800">
                      {employee.name}
                    </h2>
                    <p className="text-sm text-slate-500">
                      {employee.email}
                    </p>
                  </div>

                  <span className="text-xs font-medium bg-blue-50 text-blue-700 px-3 py-1 rounded-full w-fit">
                    Employee
                  </span>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {permissionGroups.map((group) => (
                    <div key={group.title}>
                      <h3 className="font-semibold text-slate-700 mb-3">
                        {group.title}
                      </h3>

                      <div className="space-y-3">
                        {group.permissions.map((permission) => (
                          <label
                            key={permission.key}
                            className="flex items-center gap-3 text-sm text-slate-600 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={
                                permissions[employee.id]?.[
                                  permission.key
                                ] ?? false
                              }
                              onChange={(event) =>
                                handlePermissionChange(
                                  employee.id,
                                  permission.key,
                                  event.target.checked
                                )
                              }
                              className="h-4 w-4 accent-blue-600"
                            />
                            {permission.label}
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    onClick={() => savePermissions(employee.id)}
                    disabled={savingId === employee.id}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-4 py-2 rounded-lg text-sm font-medium"
                  >
                    <Save size={16} />
                    {savingId === employee.id
                      ? "Saving..."
                      : "Save Permissions"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <button
          onClick={fetchEmployees}
          className="flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600"
        >
          <RefreshCw size={15} />
          Refresh employee list
        </button>
      </div>
    </DashboardLayout>
  );
}

export default ManageEmployees;
