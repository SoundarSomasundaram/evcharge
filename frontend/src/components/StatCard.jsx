export default function StatCard({ label, value, subtext, accent = 'default' }) {
  return (
    <div className={`stat-card accent-${accent}`}>
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value ?? '—'}</span>
      {subtext && <span className="stat-subtext">{subtext}</span>}
    </div>
  );
}
