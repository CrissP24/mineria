import { useState } from 'react';
import { data } from '../data/siniestros';
import { COLORS, MESES_SHORT, fmt, pct } from '../utils';
import KPICard from '../components/KPICard';
import ChartCard from '../components/ChartCard';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, RadarChart, Radar, PolarGrid, PolarAngleAxis,
} from 'recharts';

const MESES = data.meses;

export default function PorProvincia() {
  const [year, setYear] = useState('2024');
  const [prov, setProv] = useState('Guayas');

  const mesData = year === '2024' ? data.siniestrosMes2024 : data.siniestrosMes2021;
  const claseData = year === '2024' ? data.siniestrosClase2024 : data.siniestrosClase2021;
  const causaData = year === '2024' ? data.siniestrosCausa2024 : data.siniestrosCausa2021;
  const victimasData = year === '2024' ? data.victimas2024 : data.victimas2021;
  const indicData = year === '2024' ? data.indicadores2024 : data.indicadores2021;
  const CAUSAS = year === '2024' ? data.causas2024 : data.causas2021;

  const provincias = mesData.filter(r => r.provincia !== 'Total Nacional' && r.provincia !== 'Total').map(r => r.provincia);
  const selectedMes = mesData.find(r => r.provincia === prov) || {};
  const selectedClase = claseData.find(r => r.provincia === prov) || {};
  const selectedCausa = causaData.find(r => r.provincia === prov) || {};
  const selectedVic = victimasData.find(r => r.provincia === prov) || {};
  const selectedInd = indicData.find(r => r.provincia === prov) || {};

  const mesChartData = MESES.map((m, i) => ({ name: MESES_SHORT[i], value: selectedMes[m] || 0 }));
  const claseChartData = data.clases.map((c, i) => ({ name: c.split(' ')[0], value: selectedClase[c] || 0, fill: COLORS[i] }));
  const causaChartData = CAUSAS.map((c, i) => ({ name: c.length > 18 ? c.slice(0, 16) + '…' : c, value: selectedCausa[c] || 0, fill: COLORS[i] })).sort((a, b) => b.value - a.value);

  // Serie histórica de la provincia
  const sh21 = data.serieHistorica2021.find(r => r.label === prov);
  const sh24 = data.serieHistorica2024.find(r => r.label === prov);
  const aniosAll = ['2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024'];
  const serieData = aniosAll.map(a => ({ año: a, siniestros: sh24?.[a] || 0 }));

  const nacMes = mesData.find(r => r.provincia === 'Total Nacional' || r.provincia === 'Total');
  const radarData = MESES.map((m, i) => ({
    mes: MESES_SHORT[i],
    provincial: selectedMes[m] || 0,
    promNac: nacMes ? Math.round((nacMes[m] || 0) / provincias.length) : 0,
  }));

  return (
    <>
      <div className="filter-bar">
        <span className="filter-label">🗺️ Año:</span>
        <div className="year-switcher">
          <button className={`year-btn${year === '2021' ? ' active' : ''}`} onClick={() => setYear('2021')}>2021</button>
          <button className={`year-btn${year === '2024' ? ' active' : ''}`} onClick={() => setYear('2024')}>2024</button>
        </div>
        <span className="filter-label" style={{ marginLeft: 12 }}>📍 Provincia:</span>
        <select className="filter-select" value={prov} onChange={e => setProv(e.target.value)} style={{ maxWidth: 220 }}>
          {provincias.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      <div className="kpi-row">
        <KPICard label="Total Siniestros" value={selectedMes.total} color="blue" icon="🚗" sub={prov} />
        <KPICard label="Víctimas Totales" value={selectedVic.total_victimas} color="red" icon="⚕️" sub={prov} />
        <KPICard label="Fallecidos" value={selectedVic.fallecidos} color="orange" icon="💔" sub={prov} />
        <KPICard label="Lesionados" value={selectedVic.lesionados} color="cyan" icon="🏥" sub={prov} />
        <KPICard label="Tasa Mortalidad" value={selectedInd.tasa_mortalidad} color="purple" icon="📊" sub="por 100k hab." />
        <KPICard label="Fall./100 Siniestros" value={selectedInd.fallecidos_x100} color="red" icon="⚠️" sub="índice" />
      </div>

      <div className="chart-grid chart-grid-2">
        <ChartCard title={`Siniestros por Mes — ${prov}`} sub={year}>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={mesChartData} margin={{ top: 4, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={v => [fmt(v), 'Siniestros']} />
              <Bar dataKey="value" fill="#0078d4" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title={`Causas — ${prov}`} sub={year}>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={causaChartData} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis dataKey="name" type="category" width={140} tick={{ fontSize: 9 }} />
              <Tooltip formatter={v => [fmt(v), 'Siniestros']} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {causaChartData.map((e, i) => <rect key={i} fill={e.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="chart-grid chart-grid-2">
        <ChartCard title={`Clases de Siniestros — ${prov}`} sub={year}>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={claseChartData} margin={{ top: 4, right: 10, left: -10, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-20} textAnchor="end" />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip formatter={v => [fmt(v), 'Siniestros']} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {claseChartData.map((e, i) => <rect key={i} fill={e.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title={`Radar Mensual — ${prov} vs Nacional`} sub={`Comparativa mensual ${year}`}>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData} cx="50%" cy="50%" outerRadius={80}>
              <PolarGrid />
              <PolarAngleAxis dataKey="mes" tick={{ fontSize: 10 }} />
              <Radar name={prov.split(' ')[0]} dataKey="provincial" stroke="#0078d4" fill="#0078d4" fillOpacity={0.3} />
              <Radar name="Prom. Nac." dataKey="promNac" stroke="#e91e63" fill="#e91e63" fillOpacity={0.15} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Tooltip formatter={v => [fmt(v)]} />
            </RadarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <ChartCard title={`Serie Histórica — ${prov} (2015–2024)`} sub="Siniestros anuales">
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={serieData} margin={{ top: 4, right: 20, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="año" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip formatter={v => [fmt(v), 'Siniestros']} />
            <Line type="monotone" dataKey="siniestros" stroke="#0078d4" strokeWidth={2.5} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
    </>
  );
}
