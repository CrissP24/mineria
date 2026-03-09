export default function KPICard({ label, value, sub, color = 'blue', icon, trend }) {
  return (
    <div className={`kpi-card ${color}`}>
      <div className="kpi-label">{icon && <span style={{ marginRight: 4 }}>{icon}</span>}{label}</div>
      <div className="kpi-value">{typeof value === 'number' ? value.toLocaleString('es-EC') : value}</div>
      {(sub || trend !== undefined) && (
        <div className="kpi-sub">
          {trend !== undefined && (
            <span className={trend >= 0 ? 'up' : 'down'}>
              {trend >= 0 ? '▲' : '▼'} {Math.abs(trend).toFixed(1)}%
            </span>
          )}
          {sub && <span>{sub}</span>}
        </div>
      )}
    </div>
  );
}
