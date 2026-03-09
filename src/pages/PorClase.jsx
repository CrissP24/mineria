import { useState } from 'react';
import { data } from '../data/siniestros';
import { COLORS, MESES_SHORT, fmt, pct } from '../utils';
import KPICard from '../components/KPICard';
import ChartCard from '../components/ChartCard';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area,
} from 'recharts';

const MESES = data.meses;
const CLASES = data.clases;

export default function PorClase({ year = '2021' }) {
  const claseData = year === '2024' ? data.siniestrosClase2024 : data.siniestrosClase2021;
  const clasesMes = year === '2024' ? data.clasesMes2024 : data.clasesMes2021;
  const [prov, setProv] = useState('Total');

  const provincias = claseData.map(r => r.provincia);
  const selected = claseData.find(r => r.provincia === prov) || claseData[0];
  const total = claseData.find(r => r.provincia === 'Total Nacional' || r.provincia === 'Total');

  // Pie
  const pieData = CLASES.map((c, i) => ({
    name: c,
    value: selected?.[c] || 0,
    fill: COLORS[i],
  }));

  // Barras por clase
  const barData = CLASES.map((c, i) => ({
    name: c.length > 18 ? c.slice(0, 16) + '…' : c,
    fullName: c,
    valor: selected?.[c] || 0,
    pct: pct(selected?.[c] || 0, selected?.total || 1),
    fill: COLORS[i],
  })).sort((a, b) => b.valor - a.valor);

  // Clases por mes
  const lineData = MESES.map((m, i) => {
    const pt = { name: MESES_SHORT[i] };
    CLASES.forEach(c => {
      const row = clasesMes.find(r => r.clase === c || r.clase?.toLowerCase() === c.toLowerCase());
      pt[c.split(' ')[0]] = row?.[m] || 0;
    });
    return pt;
  });

  // Stacked por provincia  
  const stackData = claseData
    .filter(r => r.provincia !== 'Total Nacional' && r.provincia !== 'Total')
    .sort((a, b) => b.total - a.total).slice(0, 10)
    .map(r => {
      const pt = { name: r.provincia?.length > 12 ? r.provincia.slice(0, 10) + '…' : r.provincia };
      CLASES.forEach(c => { pt[c.split(' ')[0]] = r[c] || 0; });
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
        {CLASES.map((c, i) => (
          <KPICard key={c} label={c}
            value={total?.[c] || 0}
            color={['blue','red','green','orange','purple','cyan','blue','red'][i % 8]}
            sub={`${pct(total?.[c]||0, total?.total||1)}% del total`} />
        ))}
      </div>

      <div className="chart-grid chart-grid-2">
        <ChartCard title={`Distribución por Clase — ${prov}`} sub={`${year}`}>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} innerRadius={30}
                dataKey="value" label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {pieData.map((e, i) => <Cell key={i} fill={e.fill} />)}
              </Pie>
              <Tooltip formatter={v => [fmt(v), 'Siniestros']} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Ranking por Clase" sub={`${prov} — ${year}`}>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={barData} layout="vertical" margin={{ top: 0, right: 30, left: 20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis dataKey="name" type="category" width={130} tick={{ fontSize: 10 }} />
              <Tooltip formatter={(_,n,p) => [fmt(p.payload.valor) + ` (${p.payload.pct}%)`, p.payload.fullName]} />
              <Bar dataKey="valor" radius={[0, 4, 4, 0]}>
                {barData.map((e, i) => <Cell key={i} fill={e.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <ChartCard title="Evolución Mensual por Clase (Nacional)" sub={`Tendencia ${year}`}>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={lineData} margin={{ top: 4, right: 20, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Legend wrapperStyle={{ fontSize: 10 }} />
            {CLASES.map((c, i) => (
              <Line key={c} type="monotone" dataKey={c.split(' ')[0]}
                stroke={COLORS[i]} strokeWidth={2} dot={{ r: 2 }} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Siniestros por Clase — Top 10 Provincias" sub={`Apilado ${year}`}>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={stackData} margin={{ top: 4, right: 10, left: -10, bottom: 40 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 9 }} angle={-35} textAnchor="end" />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Legend wrapperStyle={{ fontSize: 10 }} />
            {CLASES.map((c, i) => (
              <Bar key={c} dataKey={c.split(' ')[0]} stackId="a" fill={COLORS[i]} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="table-card">
        <div className="table-card-header"><span>📋 Detalle por Clase y Provincia — {year}</span></div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Provincia</th>
                <th>Total</th>
                {CLASES.map(c => <th key={c}>{c.split(' ')[0]}</th>)}
              </tr>
            </thead>
            <tbody>
              {claseData.sort((a, b) => (b.total || 0) - (a.total || 0)).map(r => (
                <tr key={r.provincia} className={r.provincia === 'Total Nacional' || r.provincia === 'Total' ? 'total-row' : ''}>
                  <td><strong>{r.provincia}</strong></td>
                  <td><strong>{fmt(r.total)}</strong></td>
                  {CLASES.map(c => <td key={c}>{fmt(r[c])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
