
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Search, Plus, Pencil, Trash2, X } from "lucide-react";

import api from "../services/api";
import DashboardLayout from "../components/DashboardLayout";

function Clients() {
  const location = useLocation();
  const filter = location.pathname === "/leads" ? "lead" : "client";

  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [user, setUser] = useState(null);
  const [permissionsLoading, setPermissionsLoading] = useState(true);

  const emptyForm = {
    name: "",
    company_name: "",
    email: "",
    phone: "",
    type: filter,
    source: "",
    status: "new",
    follow_up_date: "",
    notes: "",
  };

  const [form, setForm] = useState(emptyForm);

  // Fetch logged-in user's details and permissions
  const fetchUser = async () => {
    try {
      const response = await api.get("/auth/me");
      setUser(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load user permissions."
      );
    } finally {
      setPermissionsLoading(false);
    }
  };

  const fetchClients = async () => {
    try {
      setLoading(true);

      const response = await api.get(
        `/clients/?client_type=${filter}`
      );

      setClients(response.data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load records. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  useEffect(() => {
    setForm({ ...emptyForm, type: filter });
    setShowForm(false);
    setEditingId(null);
    fetchClients();
  }, [filter]);

  // Admin always has full permissions
  const isAdmin = user?.role?.toLowerCase() === "admin";

  const canCreate = isAdmin ||
    user?.[`can_create_${filter === "client" ? "clients" : "leads"}`];

  const canEdit = isAdmin ||
    user?.[`can_edit_${filter === "client" ? "clients" : "leads"}`];

  const canDelete = isAdmin ||
    user?.[`can_delete_${filter === "client" ? "clients" : "leads"}`];

  const filteredClients = clients.filter((client) => {
    const searchText =
      `${client.name} ${client.company_name || ""} ${client.email || ""}`.toLowerCase();

    return searchText.includes(search.toLowerCase());
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm({ ...emptyForm, type: filter });
    setShowForm(true);
    setError("");
  };

  const openEditForm = (client) => {
    setEditingId(client.id);

    setForm({
      name: client.name || "",
      company_name: client.company_name || "",
      email: client.email || "",
      phone: client.phone || "",
      type: client.type,
      source: client.source || "",
      status: client.status || "new",
      follow_up_date: client.follow_up_date || "",
      notes: client.notes || "",
    });

    setShowForm(true);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        ...form,
        company_name: form.company_name || null,
        email: form.email || null,
        phone: form.phone || null,
        source: form.source || null,
        follow_up_date: form.follow_up_date || null,
        notes: form.notes || null,
      };

      if (editingId) {
        await api.put(`/clients/${editingId}`, payload);
      } else {
        await api.post("/clients/", payload);
      }

      setShowForm(false);
      setEditingId(null);
      setForm({ ...emptyForm, type: filter });

      await fetchClients();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to save the record."
      );
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this record?")) {
      return;
    }

    try {
      await api.delete(`/clients/${id}`);
      await fetchClients();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to delete the record."
      );
    }
  };

  const pageTitle = filter === "lead" ? "Leads" : "Clients";

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">

        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {pageTitle}
            </h1>

            <p className="text-slate-500 mt-1">
              Manage your {pageTitle.toLowerCase()} and their details.
            </p>
          </div>

          {!permissionsLoading && canCreate && (
            <button
              onClick={openAddForm}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-lg font-medium"
            >
              <Plus size={18} />
              Add {filter === "lead" ? "Lead" : "Client"}
            </button>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-5">
            {error}
          </div>
        )}

        {/* Search */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6">
          <div className="relative max-w-lg">
            <Search
              className="absolute left-3 top-3 text-slate-400"
              size={18}
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${pageTitle.toLowerCase()}...`}
              className="w-full border border-slate-200 rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>
        </div>

        {/* Records Table */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">

          {loading || permissionsLoading ? (
            <p className="p-8 text-center text-slate-500">
              Loading {pageTitle.toLowerCase()}...
            </p>
          ) : filteredClients.length === 0 ? (
            <p className="p-8 text-center text-slate-500">
              No {pageTitle.toLowerCase()} found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">

                <thead className="bg-slate-50 text-slate-500 text-sm">
                  <tr>
                    <th className="p-4">Name</th>
                    <th className="p-4">Company</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Follow-up</th>

                    {(canEdit || canDelete) && (
                      <th className="p-4">Actions</th>
                    )}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredClients.map((client) => (
                    <tr key={client.id} className="hover:bg-slate-50">

                      <td className="p-4">
                        <p className="font-medium text-slate-900">
                          {client.name}
                        </p>

                        <p className="text-xs text-slate-500">
                          {client.email || "—"}
                        </p>
                      </td>

                      <td className="p-4 text-sm text-slate-600">
                        {client.company_name || "—"}
                      </td>

                      <td className="p-4">
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                          {client.status}
                        </span>
                      </td>

                      <td className="p-4 text-sm text-slate-600">
                        {client.follow_up_date || "—"}
                      </td>

                      {(canEdit || canDelete) && (
                        <td className="p-4">
                          <div className="flex gap-3">

                            {canEdit && (
                              <button
                                onClick={() => openEditForm(client)}
                                className="text-indigo-600 hover:text-indigo-800"
                                title="Edit"
                              >
                                <Pencil size={18} />
                              </button>
                            )}

                            {canDelete && (
                              <button
                                onClick={() => handleDelete(client.id)}
                                className="text-red-500 hover:text-red-700"
                                title="Delete"
                              >
                                <Trash2 size={18} />
                              </button>
                            )}

                          </div>
                        </td>
                      )}

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">
                {editingId
                  ? `Edit ${filter === "lead" ? "Lead" : "Client"}`
                  : `Add New ${filter === "lead" ? "Lead" : "Client"}`}
              </h2>

              <button onClick={() => setShowForm(false)}>
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm mb-1">Name *</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    minLength={2}
                    className="w-full border rounded-lg p-3"
                  />
                </div>

                <div>
                  <label className="block text-sm mb-1">Company</label>
                  <input
                    name="company_name"
                    value={form.company_name}
                    onChange={handleChange}
                    className="w-full border rounded-lg p-3"
                  />
                </div>

                <div>
                  <label className="block text-sm mb-1">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    className="w-full border rounded-lg p-3"
                  />
                </div>

                <div>
                  <label className="block text-sm mb-1">Phone</label>
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    className="w-full border rounded-lg p-3"
                  />
                </div>

                <div>
                  <label className="block text-sm mb-1">Source</label>
                  <input
                    name="source"
                    value={form.source}
                    onChange={handleChange}
                    placeholder="Website, Referral, etc."
                    className="w-full border rounded-lg p-3"
                  />
                </div>

                <div>
                  <label className="block text-sm mb-1">Status</label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className="w-full border rounded-lg p-3"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="qualified">Qualified</option>
                    <option value="converted">Converted</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm mb-1">Follow-up Date</label>
                  <input
                    type="date"
                    name="follow_up_date"
                    value={form.follow_up_date}
                    onChange={handleChange}
                    className="w-full border rounded-lg p-3"
                  />
                </div>

              </div>

              <div>
                <label className="block text-sm mb-1">Notes</label>
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  rows="3"
                  className="w-full border rounded-lg p-3"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-5 py-2.5 border rounded-lg"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
                >
                  {editingId ? "Update Record" : "Save Record"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </DashboardLayout>
  );
}

export default Clients;
