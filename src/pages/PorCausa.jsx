import { useState } from 'react';
import { data } from '../data/siniestros';
import { COLORS, MESES_SHORT, fmt, pct } from '../utils';
import KPICard from '../components/KPICard';
import ChartCard from '../components/ChartCard';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, RadarChart, Radar, PolarGrid, PolarAngleAxis,
} from 'recharts';

const MESES = data.meses;

export default function PorCausa({ year = '2021' }) {
  const causaData = year === '2024' ? data.siniestrosCausa2024 : data.siniestrosCausa2021;
  const causasMes = year === '2024' ? data.causasMes2024 : data.causasMes2021;
  const CAUSAS = year === '2024' ? data.causas2024 : data.causas2021;
  const [prov, setProv] = useState('Total');

  const provincias = causaData.map(r => r.provincia);
  const selected = causaData.find(r => r.provincia === prov) || causaData[0];
  const total = causaData.find(r => r.provincia === 'Total Nacional' || r.provincia === 'Total');

  const barData = CAUSAS.map((c, i) => ({
    name: c.length > 22 ? c.slice(0, 20) + '…' : c,
    fullName: c,
    valor: selected?.[c] || 0,
    fill: COLORS[i],
  })).sort((a, b) => b.valor - a.valor);

  const pieData = CAUSAS.map((c, i) => ({
    name: c.length > 22 ? c.slice(0, 20) + '…' : c,
    value: total?.[c] || 0,
    fill: COLORS[i],
  }));

  const lineData = MESES.map((m, i) => {
    const pt = { name: MESES_SHORT[i] };
    causasMes.forEach(r => {
      pt[r.causa?.length > 12 ? r.causa.slice(0, 10) + '…' : r.causa] = r[m] || 0;
    });
    return pt;
  });

  const topCausas = [...causasMes].sort((a, b) => (b.total || 0) - (a.total || 0)).slice(0, 5);

  const radarData = MESES.map((m, i) => {
    const pt = { mes: MESES_SHORT[i] };
    topCausas.forEach(r => {
      pt[r.causa?.split(' ')[0]] = r[m] || 0;
    });
    return pt;
  });

  return (
    <>
      <div className="filter-bar">
        <span className="filter-label">📍 Provincia:</span>
        <select className="filter-select" value={prov} onChange={e => setProv(e.target.value)} style={{ maxWidth: 220 }}>
          {provincias.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        <span style={{ marginLeft: 'auto', fontSize: 12, color: '#6b7280' }}>Año {year}</span>
      </div>

      <div className="kpi-row">
        {CAUSAS.slice(0, 5).map((c, i) => (
          <KPICard key={c} label={c.length > 20 ? c.slice(0, 18) + '…' : c}
            value={total?.[c] || 0}
            color={['blue', 'red', 'orange', 'purple', 'green'][i]}
            sub={`${pct(total?.[c] || 0, total?.total || 1)}% del total`} />
        ))}
      </div>

      <div className="chart-grid chart-grid-2">
        <ChartCard title={`Ranking de Causas — ${prov}`} sub={year}>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData} layout="vertical" margin={{ top: 0, right: 30, left: 20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis dataKey="name" type="category" width={170} tick={{ fontSize: 9 }} />
              <Tooltip formatter={(_, n, p) => [fmt(p.payload.valor), p.payload.fullName]} />
              <Bar dataKey="valor" radius={[0, 4, 4, 0]}>
                {barData.map((e, i) => <Cell key={i} fill={e.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Distribución de Causas (Nacional)" sub={year}>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={95} innerRadius={35}
                dataKey="value" label={({ percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {pieData.map((e, i) => <Cell key={i} fill={e.fill} />)}
              </Pie>
              <Tooltip formatter={v => [fmt(v), 'Siniestros']} />
              <Legend wrapperStyle={{ fontSize: 9 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <ChartCard title="Evolución Mensual de Causas" sub={`Top 5 causas — ${year}`}>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={lineData} margin={{ top: 4, right: 20, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Legend wrapperStyle={{ fontSize: 9 }} />
            {topCausas.map((r, i) => (
              <Line key={r.causa} type="monotone"
                dataKey={r.causa?.length > 12 ? r.causa.slice(0, 10) + '…' : r.causa}
                stroke={COLORS[i]} strokeWidth={2} dot={{ r: 2 }} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="table-card">
        <div className="table-card-header"><span>📋 Detalle por Causa y Provincia — {year}</span></div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Provincia</th>
                <th>Total</th>
                {CAUSAS.map(c => <th key={c} title={c}>{c.split(' ')[0]}</th>)}
              </tr>
            </thead>
            <tbody>
              {causaData.sort((a, b) => (b.total || 0) - (a.total || 0)).map(r => (
                <tr key={r.provincia} className={r.provincia === 'Total Nacional' || r.provincia === 'Total' ? 'total-row' : ''}>
                  <td><strong>{r.provincia}</strong></td>
                  <td><strong>{fmt(r.total)}</strong></td>
                  {CAUSAS.map(c => <td key={c}>{fmt(r[c])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
