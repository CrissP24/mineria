export default function ChartCard({ title, sub, children, actions, style }) {
  return (
    <div className="chart-card" style={style}>
      <div className="chart-card-header">
        <div>
          <div className="chart-card-title">{title}</div>
          {sub && <div className="chart-card-sub">{sub}</div>}
        </div>
        {actions && <div>{actions}</div>}
      </div>
      {children}
    </div>
  );
}
