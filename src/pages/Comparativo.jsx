import { useState } from 'react';
import { data } from '../data/siniestros';
import { COLORS, fmt, pct } from '../utils';
import KPICard from '../components/KPICard';
import ChartCard from '../components/ChartCard';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
} from 'recharts';

export default function Comparativo() {
  const [metric, setMetric] = useState('siniestros');

  const mes21 = data.siniestrosMes2021;
  const mes24 = data.siniestrosMes2024;
  const vic21 = data.victimas2021;
  const vic24 = data.victimas2024;

  const total21 = mes21.find(r => r.provincia === 'Total') || {};
  const total24 = mes24.find(r => r.provincia === 'Total Nacional') || {};
  const tvic21 = vic21.find(r => r.provincia === 'Total') || {};
  const tvic24 = vic24.find(r => r.provincia === 'Total Nacional') || {};

  const chg = (a, b) => a && b ? (((b - a) / a) * 100).toFixed(1) : null;

  const compProv = mes21
    .filter(r => r.provincia !== 'Total')
    .map(r => {
      const r24 = mes24.find(x => x.provincia === r.provincia);
      const v21 = vic21.find(x => x.provincia === r.provincia);
      const v24 = vic24.find(x => x.provincia === r.provincia);
      return {
        prov: r.provincia?.length > 14 ? r.provincia.slice(0, 12) + '…' : r.provincia,
        fullProv: r.provincia,
        sin21: r.total || 0, sin24: r24?.total || 0,
        fall21: v21?.fallecidos || 0, fall24: v24?.fallecidos || 0,
        les21: v21?.lesionados || 0, les24: v24?.lesionados || 0,
        chgSin: Number(chg(r.total, r24?.total)),
      };
    }).filter(r => r.sin21 > 0);

  const barData = compProv.sort((a, b) => b.sin24 - a.sin24).slice(0, 15);

  const radarData = compProv.slice(0, 8).map(r => ({
    prov: r.prov,
    '2021': r.sin21,
    '2024': r.sin24,
  }));

  const meses21T = data.meses.map((m, i) => ({
    name: m.slice(0, 3),
    '2021': total21?.[m] || 0,
    '2024': total24?.[m] || 0,
  }));

  const gains = compProv.filter(r => r.chgSin > 0).sort((a, b) => b.chgSin - a.chgSin).slice(0, 5);
  const drops = compProv.filter(r => r.chgSin < 0).sort((a, b) => a.chgSin - b.chgSin).slice(0, 5);

  return (
    <>
      <div className="filter-bar">
        <span className="filter-label">⚖️ Comparativo 2021 vs 2024</span>
        <div className="tabs">
          {['siniestros', 'fallecidos', 'lesionados'].map(m => (
            <button key={m} className={`tab${metric === m ? ' active' : ''}`} onClick={() => setMetric(m)}>
              {m.charAt(0).toUpperCase() + m.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="kpi-row">
        <KPICard label="Siniestros 2021" value={total21?.total} color="blue" icon="🚗" />
        <KPICard label="Siniestros 2024" value={total24?.total} color="blue" icon="🚗" />
        <KPICard label="Variación Siniestros"
          value={`${chg(total21?.total, total24?.total) >= 0 ? '+' : ''}${chg(total21?.total, total24?.total)}%`}
          color={Number(chg(total21?.total, total24?.total)) < 0 ? 'green' : 'red'} icon="📊" />
        <KPICard label="Fallecidos 2021" value={tvic21?.fallecidos} color="red" icon="💔" />
        <KPICard label="Fallecidos 2024" value={tvic24?.fallecidos} color="red" icon="💔" />
        <KPICard label="Variación Fallecidos"
          value={`${chg(tvic21?.fallecidos, tvic24?.fallecidos) >= 0 ? '+' : ''}${chg(tvic21?.fallecidos, tvic24?.fallecidos)}%`}
          color={Number(chg(tvic21?.fallecidos, tvic24?.fallecidos)) < 0 ? 'green' : 'red'} icon="📊" />
      </div>

      <div className="chart-grid chart-grid-2">
        <ChartCard title="Siniestros por Mes: 2021 vs 2024" sub="Comparativa mensual nacional">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={meses21T} margin={{ top: 4, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip formatter={v => [fmt(v), 'Siniestros']} />
              <Legend />
              <Bar dataKey="2021" fill="#0078d4" radius={[3, 3, 0, 0]} />
              <Bar dataKey="2024" fill="#e91e63" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Top Mayores Incrementos" sub="Provincias con más aumento 2021→2024">
          <div style={{ padding: '8px 0' }}>
            {gains.map(r => (
              <div key={r.fullProv} className="progress-bar-wrap" style={{ marginBottom: 8, gap: 12 }}>
                <span style={{ width: 90, fontSize: 12, flexShrink: 0 }}>{r.prov}</span>
                <div className="progress-bar-bg">
                  <div className="progress-bar-fill" style={{ width: `${Math.min(r.chgSin, 200) / 2}%`, background: '#e91e63' }} />
                </div>
                <span className="badge badge-red">+{r.chgSin}%</span>
              </div>
            ))}
            <div style={{ marginTop: 16, fontWeight: 700, fontSize: 12 }}>Mayores Reducciones</div>
            {drops.map(r => (
              <div key={r.fullProv} className="progress-bar-wrap" style={{ marginBottom: 8, gap: 12, marginTop: 6 }}>
                <span style={{ width: 90, fontSize: 12, flexShrink: 0 }}>{r.prov}</span>
                <div className="progress-bar-bg">
                  <div className="progress-bar-fill" style={{ width: `${Math.min(Math.abs(r.chgSin), 100)}%`, background: '#22c55e' }} />
                </div>
                <span className="badge badge-green">{r.chgSin}%</span>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      <ChartCard title="Comparativo por Provincia — 2021 vs 2024" sub="Top 15 provincias por siniestros 2024">
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={barData} margin={{ top: 4, right: 10, left: -10, bottom: 40 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="prov" tick={{ fontSize: 9 }} angle={-40} textAnchor="end" />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip formatter={v => [fmt(v), 'Siniestros']} labelFormatter={(_, p) => p?.[0]?.payload?.fullProv} />
            <Legend />
            <Bar dataKey="sin21" name="2021" fill="#0078d4" radius={[3, 3, 0, 0]} />
            <Bar dataKey="sin24" name="2024" fill="#e91e63" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="table-card">
        <div className="table-card-header"><span>📋 Tabla Comparativa 2021 vs 2024 por Provincia</span></div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Provincia</th>
                <th>Sin. 2021</th>
                <th>Sin. 2024</th>
                <th>Var. %</th>
                <th>Fall. 2021</th>
                <th>Fall. 2024</th>
                <th>Var. Fall. %</th>
                <th>Les. 2021</th>
                <th>Les. 2024</th>
              </tr>
            </thead>
            <tbody>
              {compProv.sort((a, b) => b.sin24 - a.sin24).map(r => {
                const vf = Number(chg(r.fall21, r.fall24));
                return (
                  <tr key={r.fullProv}>
                    <td><strong>{r.fullProv}</strong></td>
                    <td>{fmt(r.sin21)}</td>
                    <td>{fmt(r.sin24)}</td>
                    <td>
                      <span className={`badge ${r.chgSin > 0 ? 'badge-red' : 'badge-green'}`}>
                        {r.chgSin > 0 ? '+' : ''}{r.chgSin}%
                      </span>
                    </td>
                    <td>{fmt(r.fall21)}</td>
                    <td>{fmt(r.fall24)}</td>
                    <td>
                      <span className={`badge ${vf > 0 ? 'badge-red' : 'badge-green'}`}>
                        {vf > 0 ? '+' : ''}{vf}%
                      </span>
                    </td>
                    <td>{fmt(r.les21)}</td>
                    <td>{fmt(r.les24)}</td>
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
