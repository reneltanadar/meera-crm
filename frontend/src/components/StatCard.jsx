
function StatCard({ title, value, icon: Icon, color, description }) {
  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">

      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h2 className="text-3xl font-bold text-slate-900 mt-3">
            {value}
          </h2>
        </div>

        <div className={`p-3 rounded-xl ${color}`}>
          <Icon size={24} />
        </div>
      </div>

      {description && (
        <p className="text-xs text-slate-400 mt-4">
          {description}
        </p>
      )}

    </div>
  );
}

export default StatCard;
