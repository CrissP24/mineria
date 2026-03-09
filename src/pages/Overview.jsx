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

export default function Overview() {
  const [year, setYear] = useState('2024');

  const mesData = year === '2024' ? data.siniestrosMes2024 : data.siniestrosMes2021;
  const victimasData = year === '2024' ? data.victimas2024 : data.victimas2021;
  const claseData = year === '2024' ? data.siniestrosClase2024 : data.siniestrosClase2021;
  const causaData = year === '2024' ? data.siniestrosCausa2024 : data.siniestrosCausa2021;
  const indicData = year === '2024' ? data.indicadores2024 : data.indicadores2021;

  const total = mesData.find(r => r.provincia === 'Total Nacional' || r.provincia === 'Total');
  const totalVic = victimasData.find(r => r.provincia === 'Total Nacional' || r.provincia === 'Total');
  const totalClase = claseData.find(r => r.provincia === 'Total Nacional' || r.provincia === 'Total');

  // Tendencia meses
  const mesChartData = MESES.map((m, i) => ({
    name: MESES_SHORT[i],
    siniestros: total?.[m] || 0,
  }));

  // Top 5 provincias
  const topProvs = mesData
    .filter(r => r.provincia !== 'Total Nacional' && r.provincia !== 'Total')
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  // Clases pie
  const clases = data.clases;
  const clasesPie = clases.map((c, i) => ({
    name: c,
    value: totalClase?.[c] || 0,
    fill: COLORS[i],
  }));

  // Causas top
  const causas = year === '2024' ? data.causas2024 : data.causas2021;
  const totalCausas = causaData.find(r => r.provincia === 'Total Nacional' || r.provincia === 'Total');
  const causasData = causas.map((c, i) => ({
    name: c.length > 30 ? c.slice(0, 28) + '…' : c,
    fullName: c,
    valor: totalCausas?.[c] || 0,
    fill: COLORS[i],
  })).sort((a, b) => b.valor - a.valor);

  // Serie histórica nacional
  const serieHist = year === '2024' ? data.serieHistorica2024 : data.serieHistorica2021;
  const serieTotal = serieHist.find(r => r.label === 'Número de siniestros de tránsito' || r.label === 'N\u00FAmero de siniestros de tr\u00E1nsito' || Object.values(r).some(v => typeof v === 'string' && v.includes('siniestros')));
  const anios = year === '2024' ? ['2015','2016','2017','2018','2019','2020','2021','2022','2023','2024'] : ['2012','2013','2014','2015','2016','2017','2018','2019','2020','2021'];

  const serieChartData = serieTotal
    ? anios.map(a => ({ año: a, siniestros: serieTotal[a] || 0 }))
    : [];

  // Indicadores top mortalidad
  const indicSorted = [...indicData].sort((a, b) => (b.tasa_mortalidad || 0) - (a.tasa_mortalidad || 0)).slice(0, 8);

  // Comparativo 2021 vs 2024
  const compData = data.siniestrosMes2021.filter(r => r.provincia !== 'Total').slice(0, 15).map(r21 => {
    const r24 = data.siniestrosMes2024.find(r => r.provincia === r21.provincia);
    return {
      name: r21.provincia?.length > 12 ? r21.provincia.slice(0, 11) + '…' : r21.provincia,
      '2021': r21.total,
      '2024': r24?.total || 0,
    };
  }).filter(r => r.name !== 'Total');

  const pctChange = total && (year === '2024')
    ? pct((data.siniestrosMes2024.find(r=>r.provincia==='Total Nacional')?.total || 0) -
        (data.siniestrosMes2021.find(r=>r.provincia==='Total')?.total || 0),
        data.siniestrosMes2021.find(r=>r.provincia==='Total')?.total || 1)
    : null;

  return (
    <>
      {/* HEADER CONTROLS */}
      <div className="filter-bar" style={{ alignItems: 'center' }}>
        <span className="filter-label">🗓 Año de análisis:</span>
        <div className="year-switcher">
          <button className={`year-btn${year==='2021'?' active':''}`} onClick={()=>setYear('2021')}>2021</button>
          <button className={`year-btn${year==='2024'?' active':''}`} onClick={()=>setYear('2024')}>2024</button>
        </div>
        <span style={{marginLeft:'auto',fontSize:12,color:'#6b7280'}}>
          Fuente: INEC / ANT Ecuador · Datos {year==='2021'?'provisionales (2021)':'provisionales (2024)'}
        </span>
      </div>

      {/* KPIs */}
      <div className="kpi-row">
        <KPICard label="Total Siniestros" value={total?.total} color="blue" icon="🚗"
          sub={`Año ${year}`} />
        <KPICard label="Total Víctimas" value={totalVic?.total_victimas} color="red" icon="⚕️"
          sub={`Año ${year}`} />
        <KPICard label="Fallecidos" value={totalVic?.fallecidos} color="orange" icon="💔"
          sub={`Año ${year}`} />
        <KPICard label="Lesionados" value={totalVic?.lesionados} color="cyan" icon="🏥"
          sub={`Año ${year}`} />
        <KPICard label="Mes Mayor Siniest." value={
          (() => { const mx = mesChartData.reduce((a,b)=>b.siniestros>a.siniestros?b:a,{siniestros:0}); return mx.name })()
        } color="purple" icon="📅" sub="Mayor concentración" />
        <KPICard label="Prov. Mayor Siniestros"
          value={topProvs[0]?.provincia?.split(' ')[0] || '-'}
          color="green" icon="🗺️" sub={`${fmt(topProvs[0]?.total)} total`} />
      </div>

      {/* GRÁFICOS FILA 1 */}
      <div className="chart-grid chart-grid-2-1">
        <ChartCard title="Siniestros por Mes" sub={`Distribución mensual ${year}`}>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={mesChartData} margin={{top:4,right:10,left:-10,bottom:0}}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{fontSize:11}} />
              <YAxis tick={{fontSize:11}} />
              <Tooltip formatter={v => [fmt(v),'Siniestros']} />
              <Bar dataKey="siniestros" fill="#0078d4" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Siniestros por Clase" sub={`Distribución tipo ${year}`}>
          <ResponsiveContainer width="100%" height={230}>
            <PieChart>
              <Pie data={clasesPie} cx="50%" cy="45%" outerRadius={75} dataKey="value"
                label={({name,percent})=>`${(percent*100).toFixed(0)}%`} labelLine={false}>
                {clasesPie.map((e,i)=><Cell key={i} fill={e.fill}/>)}
              </Pie>
              <Tooltip formatter={v=>[fmt(v),'Siniestros']} />
              <Legend wrapperStyle={{fontSize:10}} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* GRÁFICOS FILA 2 */}
      <div className="chart-grid chart-grid-2">
        <ChartCard title="Top Causas de Siniestros" sub={`Total nacional ${year}`}>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={causasData.slice(0,6)} layout="vertical" margin={{top:0,right:20,left:10,bottom:0}}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
              <XAxis type="number" tick={{fontSize:10}} />
              <YAxis dataKey="name" type="category" width={160} tick={{fontSize:10}} />
              <Tooltip formatter={v=>[fmt(v),'Siniestros']} labelFormatter={(l,p)=>p[0]?.payload?.fullName||l} />
              <Bar dataKey="valor" radius={[0,4,4,0]}>
                {causasData.slice(0,6).map((e,i)=><Cell key={i} fill={COLORS[i]}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Top 10 Provincias" sub={`Mayor número de siniestros ${year}`}>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={mesData.filter(r=>r.provincia!=='Total Nacional'&&r.provincia!=='Total').sort((a,b)=>b.total-a.total).slice(0,10).map(r=>({name:r.provincia?.length>14?r.provincia.slice(0,13)+'…':r.provincia, total:r.total}))}
              margin={{top:0,right:10,left:-10,bottom:30}}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{fontSize:9}} angle={-35} textAnchor="end" />
              <YAxis tick={{fontSize:10}} />
              <Tooltip formatter={v=>[fmt(v),'Siniestros']} />
              <Bar dataKey="total" radius={[4,4,0,0]}>
                {mesData.slice(0,10).map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* GRÁFICOS FILA 3 */}
      <div className="chart-grid chart-grid-2">
        <ChartCard title="Comparativo 2021 vs 2024 por Provincia" sub="Cambio en número de siniestros">
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={compData.slice(1)} margin={{top:4,right:10,left:-10,bottom:35}}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{fontSize:8}} angle={-40} textAnchor="end" />
              <YAxis tick={{fontSize:10}} />
              <Tooltip formatter={v=>[fmt(v),'Siniestros']} />
              <Legend />
              <Bar dataKey="2021" fill="#0078d4" radius={[3,3,0,0]} />
              <Bar dataKey="2024" fill="#e91e63" radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Tasa de Mortalidad por 100k hab." sub={`Top 8 provincias ${year}`}
          actions={<span className="badge badge-red">Por 100.000 hab.</span>}>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={indicSorted.map(r=>({name:r.provincia?.length>12?r.provincia.slice(0,10)+'…':r.provincia,tasa:r.tasa_mortalidad}))} layout="vertical" margin={{top:0,right:20,left:10,bottom:0}}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
              <XAxis type="number" tick={{fontSize:10}} />
              <YAxis dataKey="name" type="category" width={100} tick={{fontSize:10}} />
              <Tooltip formatter={v=>[v,'Tasa/100k']} />
              <Bar dataKey="tasa" fill="#e91e63" radius={[0,4,4,0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* TABLA RESUMEN */}
      <div className="table-card">
        <div className="table-card-header">
          <span>📋 Resumen por Provincia — {year}</span>
          <span className="badge badge-blue">{mesData.filter(r=>r.provincia!=='Total Nacional'&&r.provincia!=='Total').length} provincias</span>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Provincia</th>
                <th>Siniestros</th>
                <th>Fallecidos</th>
                <th>Lesionados</th>
                <th>Tasa Mortalidad</th>
                <th>Fallec./100 Sin.</th>
                <th>% del Total</th>
              </tr>
            </thead>
            <tbody>
              {mesData
                .filter(r=>r.provincia!=='Total Nacional'&&r.provincia!=='Total')
                .sort((a,b)=>b.total-a.total)
                .map(r => {
                  const iv = indicData.find(x=>x.provincia===r.provincia);
                  const vic = victimasData.find(x=>x.provincia===r.provincia);
                  return (
                    <tr key={r.provincia}>
                      <td><strong>{r.provincia}</strong></td>
                      <td>{fmt(r.total)}</td>
                      <td>{fmt(vic?.fallecidos)}</td>
                      <td>{fmt(vic?.lesionados)}</td>
                      <td>{iv?.tasa_mortalidad ?? '-'}</td>
                      <td>{iv?.fallecidos_x100 ?? '-'}</td>
                      <td>
                        <div className="progress-bar-wrap">
                          <div className="progress-bar-bg">
                            <div className="progress-bar-fill" style={{width:`${pct(r.total,total?.total)}%`,background:'#0078d4'}}></div>
                          </div>
                          <span>{pct(r.total,total?.total)}%</span>
                        </div>
                      </td>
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
