import { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";
import {
  Plus,
  FolderKanban,
  CalendarDays,
  Users,
  X,
  Search,
  RefreshCw,
  BriefcaseBusiness,
  Clock3,
  Pencil,
  Trash2,
} from "lucide-react";

const initialForm = {
  project_name: "",
  client_id: "",
  description: "",
  status: "planning",
  start_date: "",
  end_date: "",
  team_lead_id: "",
  team_member_ids: [],
};

const statusStyles = {
  planning: "bg-amber-50 text-amber-700 border-amber-200",
  ongoing: "bg-blue-50 text-blue-700 border-blue-200",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  on_hold: "bg-slate-100 text-slate-600 border-slate-200",
};

function Projects() {
  const user = JSON.parse(sessionStorage.getItem("user") || "null");
  const isAdmin = user?.role === "admin";

  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showMemberDropdown, setShowMemberDropdown] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Manage Team states (3.1)
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [availableEmployees, setAvailableEmployees] = useState([]);
  const [selectedTeamMemberIds, setSelectedTeamMemberIds] = useState([]);
  const [teamLoading, setTeamLoading] = useState(false);
  const [teamSaving, setTeamSaving] = useState(false);
  const [teamError, setTeamError] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");
      const projectResponse = await api.get("/projects/");
      setProjects(projectResponse.data);

      if (isAdmin) {
        const [clientResponse, employeeResponse] = await Promise.all([
          api.get("/clients/"),
          api.get("/users"),
        ]);
        setClients(
          clientResponse.data.filter((item) => item.type === "client")
        );
        setEmployees(
          employeeResponse.data.filter(
            (item) => item.is_active !== false && item.role === "employee"
          )
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to load project information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleCreateProject = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!form.project_name.trim()) {
      setError("Please enter a project name.");
      return;
    }
    if (!form.client_id || !form.team_lead_id) {
      setError("Please select a client and Team Lead.");
      return;
    }
    if (form.start_date && form.end_date && form.end_date < form.start_date) {
      setError("End date cannot be before start date.");
      return;
    }
    if (form.team_member_ids.includes(Number(form.team_lead_id))) {
      setError("Team Lead cannot also be a Team Member.");
      return;
    }

    try {
      setSaving(true);
      const payload = {
        ...form,
        client_id: Number(form.client_id),
        team_lead_id: Number(form.team_lead_id),
        team_member_ids: form.team_member_ids,
      };

      if (editingProject) {
        await api.put(`/projects/${editingProject.id}`, {
          project_name: payload.project_name,
          client_id: payload.client_id,
          description: payload.description,
          status: payload.status,
          start_date: payload.start_date || null,
          end_date: payload.end_date || null,
        });

        setMessage("Project updated successfully.");
      } else {
        await api.post("/projects/", payload);
        setMessage("Project created successfully.");
      }

      setEditingProject(null);
      setForm(initialForm);
      setShowMemberDropdown(false);
      setShowForm(false);
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.detail || "Could not create the project.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async (projectId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await api.delete(`/projects/${projectId}`);

      setMessage("Project deleted successfully.");
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.detail || "Could not delete project.");
    }
  };

  const handleEditProject = (project) => {
    setEditingProject(project);

    setForm({
      project_name: project.project_name || "",
      client_id: String(project.client_id),
      description: project.description || "",
      status: project.status || "planning",
      start_date: project.start_date || "",
      end_date: project.end_date || "",
      team_lead_id: String(project.team_lead_id),
      team_member_ids: project.team_member_ids || [],
    });

    setShowMemberDropdown(false);
    setShowForm(true);
    setError("");
    setMessage("");
  };

  // Manage Team functions (3.2 - 3.4)
  const openManageTeam = async (project) => {
    setSelectedProject(project);
    setSelectedTeamMemberIds(project.team_member_ids || []);
    setAvailableEmployees([]);
    setTeamError("");
    setShowTeamModal(true);
    setTeamLoading(true);

    try {
      const response = await api.get(
        `/projects/${project.id}/available-members`
      );

      setAvailableEmployees(response.data);
    } catch (error) {
      setTeamError(
        error.response?.data?.detail || "Unable to load employees."
      );
    } finally {
      setTeamLoading(false);
    }
  };

  const toggleTeamMember = (employeeId) => {
    setSelectedTeamMemberIds((previous) =>
      previous.includes(employeeId)
        ? previous.filter((id) => id !== employeeId)
        : [...previous, employeeId]
    );
  };

  const handleSaveTeam = async () => {
    if (!selectedProject) return;

    setTeamSaving(true);
    setTeamError("");

    try {
      await api.put(`/projects/${selectedProject.id}/team`, {
        team_member_ids: selectedTeamMemberIds,
      });

      setShowTeamModal(false);
      setSelectedProject(null);

      setMessage("Project team updated successfully.");
      await fetchData();
    } catch (error) {
      setTeamError(
        error.response?.data?.detail || "Unable to update project team."
      );
    } finally {
      setTeamSaving(false);
    }
  };

  const filteredProjects = projects.filter((project) =>
    project.project_name.toLowerCase().includes(search.toLowerCase())
  );

  const getClientName = (clientId) => {
    return (
      clients.find((client) => client.id === clientId)?.name ||
      `Client #${clientId}`
    );
  };

  const getEmployeeName = (employeeId) => {
    return (
      employees.find((employee) => employee.id === employeeId)?.name ||
      `Employee #${employeeId}`
    );
  };

  const ongoingCount = projects.filter(
    (project) => project.status === "ongoing"
  ).length;
  const completedCount = projects.filter(
    (project) => project.status === "completed"
  ).length;

  return (
    <DashboardLayout>
      <div className="space-y-7">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-indigo-600 mb-1">
              WORKSPACE
            </p>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
              Project Management
            </h1>
            <p className="text-slate-500 mt-2">
              Organize projects, teams and project timelines.
            </p>
          </div>
          {isAdmin && (
            <button
              onClick={() => {
                setError("");
                setMessage("");
                setEditingProject(null);
                setForm(initialForm);
                setShowMemberDropdown(false);
                setShowForm(true);
              }}
              className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-semibold shadow-lg shadow-indigo-200 transition-all hover:-translate-y-0.5"
            >
              <Plus size={19} /> Create Project
            </button>
          )}
        </div>

        {/* Messages */}
        {message && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-5 py-3 rounded-xl">
            {message}
          </div>
        )}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-5 py-3 rounded-xl">
            {error}
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-gradient-to-br from-indigo-600 to-violet-600 rounded-2xl p-6 text-white shadow-lg shadow-indigo-200">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-indigo-100 text-sm">Total Projects</p>
                <h2 className="text-3xl font-bold mt-2">{projects.length}</h2>
              </div>
              <div className="bg-white/20 p-3 rounded-xl">
                <FolderKanban size={25} />
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-slate-500 text-sm">Ongoing Projects</p>
                <h2 className="text-3xl font-bold text-slate-800 mt-2">
                  {ongoingCount}
                </h2>
              </div>
              <div className="bg-blue-50 text-blue-600 p-3 rounded-xl">
                <Clock3 size={25} />
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-slate-500 text-sm">Completed Projects</p>
                <h2 className="text-3xl font-bold text-slate-800 mt-2">
                  {completedCount}
                </h2>
              </div>
              <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl">
                <BriefcaseBusiness size={25} />
              </div>
            </div>
          </div>
        </div>

        {/* Search and Refresh */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search projects..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition"
            />
          </div>
          <button
            onClick={fetchData}
            className="flex items-center justify-center gap-2 px-5 py-3 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition"
          >
            <RefreshCw size={17} /> Refresh
          </button>
        </div>

        {/* Projects List */}
        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
            <RefreshCw className="animate-spin mx-auto text-indigo-600 mb-3" />
            <p className="text-slate-500">Loading projects...</p>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-14 text-center">
            <div className="bg-indigo-50 text-indigo-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FolderKanban size={30} />
            </div>
            <h3 className="text-lg font-bold text-slate-800">
              {search ? "No matching projects" : "No projects yet"}
            </h3>
            <p className="text-slate-500 text-sm mt-2">
              {search
                ? "Try searching with a different project name."
                : "Projects assigned to your team will appear here."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-lg hover:border-indigo-200 transition-all duration-200"
              >
                <div className="flex justify-between items-start gap-3">
                  <div className="flex items-start gap-3">
                    <div className="bg-indigo-50 text-indigo-600 p-3 rounded-xl">
                      <FolderKanban size={23} />
                    </div>

                    <div>
                      <h3 className="font-bold text-lg text-slate-800">
                        {project.project_name}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">
                        Project #{project.id}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <span
                      className={`text-xs font-semibold px-3 py-1.5 rounded-full border capitalize ${
                        statusStyles[project.status] ||
                        "bg-slate-100 text-slate-600 border-slate-200"
                      }`}
                    >
                      {project.status.replace("_", " ")}
                    </span>

                    {isAdmin && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditProject(project)}
                          className="p-2 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition"
                          title="Edit Project"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => handleDeleteProject(project.id)}
                          className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition"
                          title="Delete Project"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <p className="text-sm text-slate-500 mt-5 leading-relaxed">
                  {project.description || "No project description provided."}
                </p>

                <div className="grid grid-cols-2 gap-4 mt-6 pt-5 border-t border-slate-100">
                  <div>
                    <p className="text-xs text-slate-400 mb-1">CLIENT</p>
                    <p className="text-sm font-semibold text-slate-700">
                      {isAdmin
                        ? getClientName(project.client_id)
                        : `Client #${project.client_id}`}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 mb-1">TEAM LEAD</p>
                    <p className="text-sm font-semibold text-slate-700">
                      {isAdmin
                        ? getEmployeeName(project.team_lead_id)
                        : `Employee #${project.team_lead_id}`}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 mb-1">START DATE</p>
                    <p className="text-sm font-medium text-slate-700 flex items-center gap-2">
                      <CalendarDays size={15} className="text-indigo-500" />
                      {project.start_date || "Not set"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 mb-1">END DATE</p>
                    <p className="text-sm font-medium text-slate-700 flex items-center gap-2">
                      <CalendarDays size={15} className="text-indigo-500" />
                      {project.end_date || "Not set"}
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2 text-sm text-slate-500">
                  <Users size={16} className="text-indigo-500" />
                  {project.team_member_ids?.length || 0} Team Members
                </div>

                {(isAdmin ||
                  Number(user?.id) === Number(project.team_lead_id)) && (
                  <button
                    onClick={() => openManageTeam(project)}
                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
                  >
                    <Users size={17} />
                    Manage Team
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Create / Edit Project Modal */}
        {showForm && isAdmin && (
          <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl">
              <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-5 flex items-center justify-between z-10">
                <div>
                  <p className="text-xs font-bold text-indigo-600 tracking-wider">
                    PROJECT SETUP
                  </p>
                  <h2 className="text-xl font-bold text-slate-900 mt-1">
                    {editingProject ? "Edit Project" : "Create New Project"}
                  </h2>
                </div>
                <button
                  onClick={() => {
                    setShowForm(false);
                    setEditingProject(null);
                    setForm(initialForm);
                    setShowMemberDropdown(false);
                  }}
                  className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
                >
                  <X size={21} />
                </button>
              </div>

              <form onSubmit={handleCreateProject} className="p-6 space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Project Name *
                  </label>
                  <input
                    name="project_name"
                    value={form.project_name}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Website Development"
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Project Description
                  </label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Describe the project..."
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition resize-none"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Select Client *
                    </label>
                    <select
                      name="client_id"
                      value={form.client_id}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
                    >
                      <option value="">Choose a client</option>
                      {clients.map((client) => (
                        <option key={client.id} value={client.id}>
                          {client.name}
                          {client.company_name
                            ? ` - ${client.company_name}`
                            : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Project Status
                    </label>
                    <select
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
                    >
                      <option value="planning">Planning</option>
                      <option value="ongoing">Ongoing</option>
                      <option value="on_hold">On Hold</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Start Date
                    </label>
                    <input
                      type="date"
                      name="start_date"
                      value={form.start_date}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      End Date
                    </label>
                    <input
                      type="date"
                      name="end_date"
                      value={form.end_date}
                      onChange={handleChange}
                      min={form.start_date || undefined}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
                    />
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-5">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-4">
                    <Users size={18} className="text-indigo-600" /> Project Team
                  </h3>

                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Team Lead *
                      </label>
                      <select
                        name="team_lead_id"
                        value={form.team_lead_id}
                        onChange={(event) => {
                          setForm((previous) => ({
                            ...previous,
                            team_lead_id: event.target.value,
                            team_member_ids: previous.team_member_ids.filter(
                              (id) => id !== Number(event.target.value)
                            ),
                          }));
                        }}
                        required
                        className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
                      >
                        <option value="">Select Team Lead</option>
                        {employees.map((employee) => (
                          <option key={employee.id} value={employee.id}>
                            {employee.name} ({employee.email})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Team Members
                      </label>

                      <div className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            setShowMemberDropdown(!showMemberDropdown)
                          }
                          className="w-full flex items-center justify-between px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 hover:bg-white focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition text-left"
                        >
                          <span className="text-sm text-slate-600">
                            {form.team_member_ids.length > 0
                              ? `${form.team_member_ids.length} employee(s) selected`
                              : "Select team members"}
                          </span>
                          <Users size={18} className="text-indigo-500" />
                        </button>

                        {showMemberDropdown && (
                          <div className="absolute z-20 mt-2 w-full bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
                            <div className="px-4 py-3 bg-slate-50 border-b border-slate-100">
                              <p className="text-xs font-semibold text-slate-500">
                                SELECT PROJECT MEMBERS
                              </p>
                            </div>

                            <div className="max-h-52 overflow-y-auto p-2">
                              {employees
                                .filter(
                                  (employee) =>
                                    employee.id !== Number(form.team_lead_id)
                                )
                                .map((employee) => {
                                  const selected =
                                    form.team_member_ids.includes(employee.id);

                                  return (
                                    <label
                                      key={employee.id}
                                      className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition ${
                                        selected
                                          ? "bg-indigo-50"
                                          : "hover:bg-slate-50"
                                      }`}
                                    >
                                      <input
                                        type="checkbox"
                                        checked={selected}
                                        onChange={() => {
                                          setForm((previous) => ({
                                            ...previous,
                                            team_member_ids: selected
                                              ? previous.team_member_ids.filter(
                                                  (id) => id !== employee.id
                                                )
                                              : [
                                                  ...previous.team_member_ids,
                                                  employee.id,
                                                ],
                                          }));
                                        }}
                                        className="w-4 h-4 accent-indigo-600"
                                      />
                                      <div>
                                        <p className="text-sm font-medium text-slate-700">
                                          {employee.name}
                                        </p>
                                        <p className="text-xs text-slate-400">
                                          {employee.email}
                                        </p>
                                      </div>
                                    </label>
                                  );
                                })}
                            </div>

                            <div className="p-3 border-t border-slate-100 flex justify-between items-center">
                              <span className="text-xs text-slate-500">
                                {form.team_member_ids.length} selected
                              </span>
                              <button
                                type="button"
                                onClick={() => setShowMemberDropdown(false)}
                                className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                              >
                                Done
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {form.team_member_ids.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {form.team_member_ids.map((id) => {
                            const employee = employees.find(
                              (item) => item.id === id
                            );
                            return (
                              <span
                                key={id}
                                className="flex items-center gap-2 bg-indigo-50 text-indigo-700 border border-indigo-100 px-3 py-1.5 rounded-full text-xs font-medium"
                              >
                                {employee?.name}
                                <button
                                  type="button"
                                  onClick={() =>
                                    setForm((previous) => ({
                                      ...previous,
                                      team_member_ids:
                                        previous.team_member_ids.filter(
                                          (memberId) => memberId !== id
                                        ),
                                    }))
                                  }
                                  className="hover:text-red-600"
                                >
                                  <X size={14} />
                                </button>
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                    {error}
                  </div>
                )}

                <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setEditingProject(null);
                      setForm(initialForm);
                      setShowMemberDropdown(false);
                    }}
                    className="px-5 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold shadow-lg shadow-indigo-200 transition"
                  >
                    {saving
                      ? "Saving..."
                      : editingProject
                        ? "Save Changes"
                        : "Create Project"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Manage Team Modal (Step 5) */}
        {showTeamModal && selectedProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-slate-200 p-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-800">
                    Manage Project Team
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {selectedProject.project_name}
                  </p>
                </div>

                <button
                  onClick={() => {
                    setShowTeamModal(false);
                    setSelectedProject(null);
                    setTeamError("");
                  }}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6">
                <div className="mb-4">
                  <h3 className="font-semibold text-slate-800">
                    Select Team Members
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Tick employees to add them. Untick employees to remove them.
                  </p>
                </div>

                {teamError && (
                  <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    {teamError}
                  </div>
                )}

                {teamLoading ? (
                  <p className="py-8 text-center text-slate-500">
                    Loading employees...
                  </p>
                ) : (
                  <div className="max-h-64 space-y-2 overflow-y-auto rounded-xl border border-slate-200 p-3">
                    {availableEmployees.filter(
                      (employee) =>
                        employee.id !== Number(selectedProject.team_lead_id)
                    ).length === 0 ? (
                      <p className="py-5 text-center text-sm text-slate-500">
                        No other active employees available.
                      </p>
                    ) : (
                      availableEmployees
                        .filter(
                          (employee) =>
                            employee.id !== Number(selectedProject.team_lead_id)
                        )
                        .map((employee) => (
                          <label
                            key={employee.id}
                            className="flex cursor-pointer items-center gap-3 rounded-lg p-3 transition hover:bg-indigo-50"
                          >
                            <input
                              type="checkbox"
                              checked={selectedTeamMemberIds.includes(
                                employee.id
                              )}
                              onChange={() => toggleTeamMember(employee.id)}
                              className="h-4 w-4 accent-indigo-600"
                            />

                            <div>
                              <p className="text-sm font-semibold text-slate-800">
                                {employee.name}
                              </p>
                              <p className="text-xs text-slate-500">
                                {employee.email}
                              </p>
                            </div>
                          </label>
                        ))
                    )}
                  </div>
                )}

                <p className="mt-3 text-sm text-slate-500">
                  {selectedTeamMemberIds.length} team member(s) selected
                </p>
              </div>

              {/* Modal Footer */}
              <div className="flex justify-end gap-3 border-t border-slate-200 p-6">
                <button
                  onClick={() => {
                    setShowTeamModal(false);
                    setSelectedProject(null);
                    setTeamError("");
                  }}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  onClick={handleSaveTeam}
                  disabled={teamSaving || teamLoading}
                  className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {teamSaving ? "Saving..." : "Save Team"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default Projects;
