import { data } from '../data/siniestros';
import { COLORS, fmt } from '../utils';
import KPICard from '../components/KPICard';
import ChartCard from '../components/ChartCard';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ScatterChart, Scatter, ZAxis,
} from 'recharts';

export default function Indicadores({ year = '2021' }) {
  const indicData = year === '2024' ? data.indicadores2024 : data.indicadores2021;
  const sinData = year === '2024' ? data.siniestrosMes2024 : data.siniestrosMes2021;

  const nac = indicData.find(r => r.provincia === 'Total Nacional' || r.provincia === 'Total');
  const provs = indicData.filter(r => r.provincia !== 'Total Nacional' && r.provincia !== 'Total');

  const tasaData = [...provs].sort((a, b) => (b.tasa_mortalidad || 0) - (a.tasa_mortalidad || 0)).map(r => ({
    name: r.provincia?.length > 14 ? r.provincia.slice(0, 12) + '…' : r.provincia,
    tasa: r.tasa_mortalidad || 0,
    fallX100: r.fallecidos_x100 || 0,
    lesX100: r.lesionados_x100 || 0,
    fill: r.tasa_mortalidad > 20 ? '#e91e63' : r.tasa_mortalidad > 12 ? '#f59e0b' : '#22c55e',
  }));

  const scatterData = provs.map(r => ({
    x: r.siniestros || 0,
    y: r.tasa_mortalidad || 0,
    z: r.poblacion ? Math.sqrt(r.poblacion / 10000) : 10,
    name: r.provincia,
  }));

  return (
    <>
      <div className="filter-bar">
        <span className="filter-label">📈 Indicadores por Provincia</span>
        <span className="badge badge-blue">{year}</span>
        <span style={{ marginLeft: 'auto', fontSize: 12, color: '#6b7280' }}>* Tasa por 100,000 habitantes</span>
      </div>

      <div className="kpi-row">
        <KPICard label="Tasa Mortalidad Nac." value={nac?.tasa_mortalidad} color="red" icon="📊" sub="por 100k hab." />
        <KPICard label="Fallec. / 100 Siniestros" value={nac?.fallecidos_x100} color="orange" icon="⚠️" sub="Índice letalidad" />
        <KPICard label="Lesion. / 100 Siniestros" value={nac?.lesionados_x100} color="cyan" icon="🏥" sub="Índice daño" />
        <KPICard label="Mayor Tasa Mort." value={tasaData[0]?.name?.split(' ')[0]} color="purple" icon="⬆️"
          sub={`${tasaData[0]?.tasa}/100k`} />
        <KPICard label="Menor Tasa Mort." value={[...tasaData].reverse()[0]?.name?.split(' ')[0]} color="green" icon="⬇️"
          sub={`${[...tasaData].reverse()[0]?.tasa}/100k`} />
      </div>

      <div className="chart-grid chart-grid-2">
        <ChartCard title="Tasa de Mortalidad por Provincia" sub={`Fallecidos × 100,000 habitantes — ${year}`}>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={tasaData} margin={{ top: 4, right: 10, left: -10, bottom: 35 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 8 }} angle={-40} textAnchor="end" />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip formatter={v => [v, 'Tasa/100k']} />
              <Bar dataKey="tasa" radius={[4, 4, 0, 0]}>
                {tasaData.map((e, i) => <Bar key={i} fill={e.fill} />)}
                {tasaData.map((e, i) => (
                  <rect key={i} fill={e.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Fallecidos y Lesionados por 100 Siniestros" sub={year}>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={tasaData.slice(0, 12)} margin={{ top: 4, right: 10, left: -10, bottom: 35 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 8 }} angle={-40} textAnchor="end" />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip formatter={v => [v, 'por 100 siniestros']} />
              <Legend />
              <Bar dataKey="fallX100" name="Fall./100 sin." fill="#e91e63" radius={[3, 3, 0, 0]} />
              <Bar dataKey="lesX100" name="Les./100 sin." fill="#0078d4" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="table-card">
        <div className="table-card-header"><span>📋 Indicadores Completos — {year}</span></div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Provincia</th>
                <th>Siniestros</th>
                <th>Fallecidos</th>
                <th>Lesionados</th>
                <th>Población</th>
                <th>Tasa Mortalidad*</th>
                <th>Fall./100 Sin.</th>
                <th>Les./100 Sin.</th>
                <th>Riesgo</th>
              </tr>
            </thead>
            <tbody>
              {indicData.sort((a, b) => (b.tasa_mortalidad || 0) - (a.tasa_mortalidad || 0)).map(r => {
                const riesgo = !r.tasa_mortalidad ? '-'
                  : r.tasa_mortalidad > 20 ? '🔴 Alto'
                  : r.tasa_mortalidad > 12 ? '🟡 Medio'
                  : '🟢 Bajo';
                return (
                  <tr key={r.provincia} className={r.provincia === 'Total Nacional' || r.provincia === 'Total' ? 'total-row' : ''}>
                    <td><strong>{r.provincia}</strong></td>
                    <td>{fmt(r.siniestros)}</td>
                    <td>{fmt(r.fallecidos)}</td>
                    <td>{fmt(r.lesionados)}</td>
                    <td>{fmt(r.poblacion)}</td>
                    <td><strong>{r.tasa_mortalidad ?? '-'}</strong></td>
                    <td>{r.fallecidos_x100 ?? '-'}</td>
                    <td>{r.lesionados_x100 ?? '-'}</td>
                    <td>{riesgo}</td>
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
