import { useState } from 'react';
import { data } from '../data/siniestros';
import { COLORS, fmt, pct } from '../utils';
import KPICard from '../components/KPICard';
import ChartCard from '../components/ChartCard';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, ScatterChart, Scatter, ZAxis,
} from 'recharts';

export default function Victimas({ year = '2021' }) {
  const victimasData = year === '2024' ? data.victimas2024 : data.victimas2021;
  const mesData = year === '2024' ? data.siniestrosMes2024 : data.siniestrosMes2021;
  const indicData = year === '2024' ? data.indicadores2024 : data.indicadores2021;

  const total = victimasData.find(r => r.provincia === 'Total Nacional' || r.provincia === 'Total');
  const sinTotal = mesData.find(r => r.provincia === 'Total Nacional' || r.provincia === 'Total');

  const sorted = [...victimasData]
    .filter(r => r.provincia !== 'Total Nacional' && r.provincia !== 'Total')
    .sort((a, b) => (b.total_victimas || 0) - (a.total_victimas || 0));

  const topFall = [...sorted].sort((a, b) => (b.fallecidos || 0) - (a.fallecidos || 0)).slice(0, 8);

  const pieData = [
    { name: 'Lesionados', value: total?.lesionados || 0, fill: '#0078d4' },
    { name: 'Fallecidos', value: total?.fallecidos || 0, fill: '#e91e63' },
  ];

  const barData = sorted.slice(0, 10).map(r => ({
    name: r.provincia?.length > 12 ? r.provincia.slice(0, 10) + '…' : r.provincia,
    fullName: r.provincia,
    fallecidos: r.fallecidos || 0,
    lesionados: r.lesionados || 0,
  }));

  const tasaData = indicData
    .filter(r => r.provincia !== 'Total Nacional' && r.provincia !== 'Total' && r.tasa_mortalidad)
    .sort((a, b) => (b.tasa_mortalidad || 0) - (a.tasa_mortalidad || 0))
    .map(r => ({
      name: r.provincia?.length > 12 ? r.provincia.slice(0, 10) + '…' : r.provincia,
      tasa: r.tasa_mortalidad,
      fallecidosX100: r.fallecidos_x100,
      fill: r.tasa_mortalidad > 20 ? '#e91e63' : r.tasa_mortalidad > 15 ? '#f59e0b' : '#22c55e',
    }));

  // GAD data para 2024
  const gadData = year === '2024' && data.victimasGAD2024
    ? data.victimasGAD2024.filter(r => r.canton !== 'Total Nacional')
        .sort((a, b) => (b.fallecidos || 0) - (a.fallecidos || 0)).slice(0, 10)
    : [];

  const letalidad = total?.fallecidos && sinTotal?.total
    ? ((total.fallecidos / sinTotal.total) * 100).toFixed(2)
    : '-';

  return (
    <>
      <div className="filter-bar">
        <span className="filter-label">📊 Análisis de víctimas:</span>
        <span className="badge badge-red">Fallecidos y Lesionados</span>
        <span style={{ marginLeft: 'auto', fontSize: 12, color: '#6b7280' }}>Año {year}</span>
      </div>

      <div className="kpi-row">
        <KPICard label="Total Víctimas" value={total?.total_victimas} color="blue" icon="⚕️" sub={`${year}`} />
        <KPICard label="Fallecidos" value={total?.fallecidos} color="red" icon="💔" sub={`${pct(total?.fallecidos || 0, total?.total_victimas || 1)}% víctimas`} />
        <KPICard label="Lesionados" value={total?.lesionados} color="cyan" icon="🏥" sub={`${pct(total?.lesionados || 0, total?.total_victimas || 1)}% víctimas`} />
        <KPICard label="Índice Letalidad" value={`${letalidad}%`} color="orange" icon="⚠️" sub="Fall. / Siniestros" />
        <KPICard label="Víct. / Siniestro" value={((total?.total_victimas || 0) / (sinTotal?.total || 1)).toFixed(2)} color="purple" icon="📈" sub="Promedio" />
      </div>

      <div className="chart-grid chart-grid-2">
        <ChartCard title="Fallecidos vs Lesionados por Provincia" sub={`Top 10 − ${year}`}>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData} margin={{ top: 4, right: 10, left: -10, bottom: 35 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 9 }} angle={-35} textAnchor="end" />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip formatter={v => [fmt(v)]} />
              <Legend />
              <Bar dataKey="lesionados" stackId="a" fill="#0078d4" />
              <Bar dataKey="fallecidos" stackId="a" fill="#e91e63" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Composición de Víctimas" sub={`Nacional — ${year}`}>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={100}
                dataKey="value"
                label={({ name, value, percent }) => `${name}: ${fmt(value)} (${(percent * 100).toFixed(1)}%)`}>
                {pieData.map((e, i) => <Cell key={i} fill={e.fill} />)}
              </Pie>
              <Tooltip formatter={v => [fmt(v), 'Víctimas']} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <ChartCard title="Tasa de Mortalidad por Provincia" sub={`Fallecidos por cada 100,000 hab. — ${year}`}>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={tasaData} margin={{ top: 4, right: 10, left: -10, bottom: 35 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 9 }} angle={-35} textAnchor="end" />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip formatter={v => [v, 'Tasa/100k hab.']} />
            <Bar dataKey="tasa" radius={[4, 4, 0, 0]}>
              {tasaData.map((e, i) => <Cell key={i} fill={e.fill} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {gadData.length > 0 && (
        <ChartCard title="Víctimas por Cantón Principal (2024)" sub="Guayaquil, Quito y otros GAD">
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={gadData.map(r => ({
              name: r.canton?.length > 18 ? r.canton.slice(0, 16) + '…' : r.canton,
              fallecidos: r.fallecidos || 0,
              lesionados: r.lesionados || 0,
            }))} margin={{ top: 4, right: 10, left: -10, bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 9 }} angle={-40} textAnchor="end" />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip formatter={v => [fmt(v)]} />
              <Legend />
              <Bar dataKey="lesionados" stackId="a" fill="#0078d4" />
              <Bar dataKey="fallecidos" stackId="a" fill="#e91e63" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

      <div className="table-card">
        <div className="table-card-header"><span>📋 Víctimas por Provincia — {year}</span></div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Provincia</th>
                <th>Total Víctimas</th>
                <th>Fallecidos</th>
                <th>% Fallecidos</th>
                <th>Lesionados</th>
                <th>% Lesionados</th>
                <th>Tasa Mortalidad</th>
              </tr>
            </thead>
            <tbody>
              {victimasData.sort((a, b) => (b.total_victimas || 0) - (a.total_victimas || 0)).map(r => {
                const iv = indicData.find(x => x.provincia === r.provincia);
                return (
                  <tr key={r.provincia} className={r.provincia === 'Total Nacional' || r.provincia === 'Total' ? 'total-row' : ''}>
                    <td><strong>{r.provincia}</strong></td>
                    <td>{fmt(r.total_victimas)}</td>
                    <td><span className="badge badge-red">{fmt(r.fallecidos)}</span></td>
                    <td>{pct(r.fallecidos || 0, r.total_victimas || 1)}%</td>
                    <td><span className="badge badge-blue">{fmt(r.lesionados)}</span></td>
                    <td>{pct(r.lesionados || 0, r.total_victimas || 1)}%</td>
                    <td>{iv?.tasa_mortalidad ?? '-'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
