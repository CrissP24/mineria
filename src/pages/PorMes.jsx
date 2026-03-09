import { useState } from 'react';
import { data } from '../data/siniestros';
import { COLORS, MESES_SHORT, fmt, pct } from '../utils';
import KPICard from '../components/KPICard';
import ChartCard from '../components/ChartCard';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, AreaChart, Area,
} from 'recharts';

const MESES = data.meses;

export default function PorMes({ year = '2021' }) {
  const mesData = year === '2024' ? data.siniestrosMes2024 : data.siniestrosMes2021;
  const [prov, setProv] = useState('Total');

  const provincias = mesData.map(r => r.provincia);
  const selected = mesData.find(r => r.provincia === prov) || mesData[0];

  const chartData = MESES.map((m, i) => ({
    name: MESES_SHORT[i],
    mes: m,
    siniestros: selected?.[m] || 0,
  }));

  // Heatmap data: top provincias por mes
  const provSinTotal = mesData.filter(r => r.provincia !== 'Total Nacional' && r.provincia !== 'Total')
    .sort((a, b) => b.total - a.total).slice(0, 8);

  const topMes = chartData.reduce((a, b) => b.siniestros > a.siniestros ? b : a, { siniestros: 0 });
  const botMes = chartData.reduce((a, b) => b.siniestros < a.siniestros ? b : a, { siniestros: Infinity });

  // Línea comparativa top 5 provincias
  const top5 = mesData.filter(r => r.provincia !== 'Total Nacional' && r.provincia !== 'Total')
    .sort((a, b) => b.total - a.total).slice(0, 5);

  const lineData = MESES.map((m, i) => {
    const pt = { name: MESES_SHORT[i] };
    top5.forEach(r => { pt[r.provincia?.split(' ')[0]] = r[m] || 0; });
    return pt;
  });

  const total = mesData.find(r => r.provincia === 'Total Nacional' || r.provincia === 'Total');

  return (
    <>
      <div className="filter-bar">
        <span className="filter-label">📍 Provincia:</span>
        <select className="filter-select" value={prov} onChange={e => setProv(e.target.value)}
          style={{ maxWidth: 200 }}>
          {provincias.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        <span style={{ marginLeft: 'auto', fontSize: 12, color: '#6b7280' }}>
          Año {year} · Fuente: INEC/ANT Ecuador
        </span>
      </div>

      <div className="kpi-row">
        <KPICard label="Total Anual" value={selected?.total} color="blue" icon="📊" sub={`${prov} — ${year}`} />
        <KPICard label="Mes Pico" value={topMes.name} color="red" icon="⬆️" sub={`${fmt(topMes.siniestros)} siniestros`} />
        <KPICard label="Mes Menor" value={botMes.name} color="green" icon="⬇️" sub={`${fmt(botMes.siniestros)} siniestros`} />
        <KPICard label="Promedio Mensual" value={Math.round((selected?.total || 0) / 12)} color="orange" icon="📅" sub="por mes" />
      </div>

      <div className="chart-grid chart-grid-2">
        <ChartCard title={`Siniestros por Mes — ${prov}`} sub={`Distribución mensual ${year}`}>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData} margin={{ top: 4, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={v => [fmt(v), 'Siniestros']} labelFormatter={(_,p) => p?.[0]?.payload?.mes} />
              <Bar dataKey="siniestros" radius={[4, 4, 0, 0]}>
                {chartData.map((e, i) => (
                  <rect key={i} fill={e.siniestros === topMes.siniestros ? '#e91e63' : '#0078d4'} />
                ))}
              </Bar>
              <Bar dataKey="siniestros" fill="#0078d4" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Tendencia Mensual" sub={`Área − ${prov} ${year}`}>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={chartData} margin={{ top: 4, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSin" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0078d4" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#0078d4" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={v => [fmt(v), 'Siniestros']} />
              <Area type="monotone" dataKey="siniestros" stroke="#0078d4" fill="url(#colorSin)" strokeWidth={2} dot={{ r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Top 5 provincias líneas */}
      <ChartCard title="Comparativa Top 5 Provincias por Mes" sub={`Tendencia mensual individual ${year}`}>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={lineData} margin={{ top: 4, right: 20, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip formatter={v => [fmt(v), 'Siniestros']} />
            <Legend />
            {top5.map((r, i) => (
              <Line key={r.provincia} type="monotone"
                dataKey={r.provincia?.split(' ')[0]}
                stroke={COLORS[i]} strokeWidth={2} dot={{ r: 3 }} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Tabla */}
      <div className="table-card">
        <div className="table-card-header">
          <span>📋 Detalle Mensual por Provincia — {year}</span>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Provincia</th>
                <th>Total</th>
                {MESES.map(m => <th key={m}>{m.slice(0, 3)}</th>)}
              </tr>
            </thead>
            <tbody>
              {mesData.sort((a, b) => (b.total || 0) - (a.total || 0)).map(r => (
                <tr key={r.provincia} className={r.provincia === 'Total Nacional' || r.provincia === 'Total' ? 'total-row' : ''}>
                  <td><strong>{r.provincia}</strong></td>
                  <td><strong>{fmt(r.total)}</strong></td>
                  {MESES.map(m => <td key={m}>{fmt(r[m])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
