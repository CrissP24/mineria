import { useState } from 'react';
import { data } from '../data/siniestros';
import { COLORS, fmt } from '../utils';
import KPICard from '../components/KPICard';
import ChartCard from '../components/ChartCard';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area, BarChart, Bar,
} from 'recharts';

const ANIOS_2021 = ['2012', '2013', '2014', '2015', '2016', '2017', '2018', '2019', '2020', '2021'];
const ANIOS_2024 = ['2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024'];

export default function SerieHistorica() {
  const [serie, setSerie] = useState('2024');
  const serieData = serie === '2024' ? data.serieHistorica2024 : data.serieHistorica2021;
  const anios = serie === '2024' ? ANIOS_2024 : ANIOS_2021;

  // Nacional total de siniestros
  const nacSin = serieData.find(r => r.label === 'Número de siniestros de tránsito'
    || (r.label && r.label.includes('siniestros')));

  // Fallecidos y lesionados
  const nacFall = serieData.find(r => r.label && r.label.includes('fallecidos'));
  const nacLes = serieData.find(r => r.label && r.label.includes('lesionados'));

  const lineData = anios.map(a => ({
    año: a,
    siniestros: nacSin?.[a] || 0,
    fallecidos: nacFall?.[a] || 0,
    lesionados: nacLes?.[a] || 0,
  }));

  // Cambio año a año
  const yoyData = anios.slice(1).map((a, i) => {
    const prev = nacSin?.[anios[i]] || 0;
    const curr = nacSin?.[a] || 0;
    const chg = prev ? ((curr - prev) / prev * 100).toFixed(1) : 0;
    return { año: a, cambio: Number(chg), fill: Number(chg) >= 0 ? '#0078d4' : '#22c55e' };
  });

  // Top provincias serie
  const topProvs = serieData
    .filter(r => r.label && !r.label.includes('siniestros') && !r.label.includes('fallec') && !r.label.includes('lesion'))
    .sort((a, b) => (b[anios[anios.length - 1]] || 0) - (a[anios[anios.length - 1]] || 0))
    .slice(0, 6);

  const provLineData = anios.map(a => {
    const pt = { año: a };
    topProvs.forEach(r => {
      pt[r.label?.split(' ')[0] || r.label] = r[a] || 0;
    });
    return pt;
  });

  const lastYear = anios[anios.length - 1];
  const prevYear = anios[anios.length - 2];
  const pctChange = nacSin?.[prevYear]
    ? (((nacSin[lastYear] || 0) - nacSin[prevYear]) / nacSin[prevYear] * 100).toFixed(1)
    : null;

  return (
    <>
      <div className="filter-bar">
        <span className="filter-label">📉 Serie histórica:</span>
        <div className="year-switcher">
          <button className={`year-btn${serie === '2021' ? ' active' : ''}`} onClick={() => setSerie('2021')}>2012–2021</button>
          <button className={`year-btn${serie === '2024' ? ' active' : ''}`} onClick={() => setSerie('2024')}>2015–2024</button>
        </div>
        <span style={{ marginLeft: 'auto', fontSize: 12, color: '#6b7280' }}>Fuente: INEC/ANT Ecuador</span>
      </div>

      <div className="kpi-row">
        <KPICard label={`Siniestros ${lastYear}`} value={nacSin?.[lastYear]} color="blue" icon="🚗" />
        <KPICard label={`Fallecidos ${lastYear}`} value={nacFall?.[lastYear]} color="red" icon="💔" />
        <KPICard label={`Lesionados ${lastYear}`} value={nacLes?.[lastYear]} color="cyan" icon="🏥" />
        <KPICard label={`Var. vs ${prevYear}`}
          value={`${pctChange >= 0 ? '+' : ''}${pctChange}%`}
          color={Number(pctChange) < 0 ? 'green' : 'red'}
          icon={Number(pctChange) < 0 ? '⬇️' : '⬆️'}
          sub="Siniestros totales" />
        <KPICard label="Pico Histórico"
          value={anios.reduce((best, a) => (nacSin?.[a] || 0) > (nacSin?.[best] || 0) ? a : best, anios[0])}
          color="orange" icon="📊"
          sub={fmt(Math.max(...anios.map(a => nacSin?.[a] || 0)))} />
        <KPICard label="Mín. Histórico"
          value={anios.reduce((best, a) => (nacSin?.[a] || Infinity) < (nacSin?.[best] || Infinity) ? a : best, anios[0])}
          color="green" icon="📉"
          sub={fmt(Math.min(...anios.map(a => nacSin?.[a] || Infinity)))} />
      </div>

      <ChartCard title="Serie Histórica Nacional de Siniestros" sub={`${anios[0]}–${lastYear}`}>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={lineData} margin={{ top: 4, right: 20, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="gSin" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0078d4" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#0078d4" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="año" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip formatter={v => [fmt(v), 'Siniestros']} />
            <Area type="monotone" dataKey="siniestros" stroke="#0078d4" fill="url(#gSin)"
              strokeWidth={2.5} dot={{ r: 4, fill: '#0078d4' }} />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="chart-grid chart-grid-2">
        <ChartCard title="Fallecidos y Lesionados Histórico" sub={`${anios[0]}–${lastYear}`}>
          <ResponsiveContainer width="100%" height={230}>
            <LineChart data={lineData} margin={{ top: 4, right: 20, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="año" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip formatter={v => [fmt(v)]} />
              <Legend />
              <Line type="monotone" dataKey="fallecidos" stroke="#e91e63" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="lesionados" stroke="#0078d4" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Variación Año a Año (%)" sub="Cambio porcentual en siniestros">
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={yoyData} margin={{ top: 4, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="año" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip formatter={v => [`${v}%`, 'Variación']} />
              <Bar dataKey="cambio" radius={[4, 4, 0, 0]}>
                {yoyData.map((e, i) => (
                  <rect key={i} fill={e.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <ChartCard title="Evolución Histórica — Top 6 Provincias" sub={`${anios[0]}–${lastYear}`}>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={provLineData} margin={{ top: 4, right: 20, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="año" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Legend />
            {topProvs.map((r, i) => (
              <Line key={r.label} type="monotone"
                dataKey={r.label?.split(' ')[0] || r.label}
                stroke={COLORS[i]} strokeWidth={2} dot={{ r: 3 }} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="table-card">
        <div className="table-card-header"><span>📋 Datos Históricos — {anios[0]}–{lastYear}</span></div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Indicador / Provincia</th>
                {anios.map(a => <th key={a}>{a}</th>)}
              </tr>
            </thead>
            <tbody>
              {serieData.map((r, idx) => (
                <tr key={idx} className={idx < 3 ? 'total-row' : ''}>
                  <td><strong>{r.label}</strong></td>
                  {anios.map(a => <td key={a}>{fmt(r[a])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
