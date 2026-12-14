export default function StatCard({ label, value, icon, hint }) {
  return (
    <div className="panel stat-card">
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        <span className="stat-icon">{icon}</span>
      </div>
      <div className="stat-body">
        <span className="stat-value">{value}</span>
        <span className="stat-hint">{hint}</span>
      </div>
    </div>
  );
}
