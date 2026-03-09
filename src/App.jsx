import { useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Overview from './pages/Overview';
import PorMes from './pages/PorMes';
import PorClase from './pages/PorClase';
import PorCausa from './pages/PorCausa';
import Victimas from './pages/Victimas';
import Indicadores from './pages/Indicadores';
import SerieHistorica from './pages/SerieHistorica';
import Comparativo from './pages/Comparativo';
import PorProvincia from './pages/PorProvincia';

const TITLES = {
  '/': { title: 'Resumen General', sub: 'Vista panorámica de indicadores de siniestros' },
  '/mes-2021': { title: 'Siniestros por Mes — 2021', sub: 'Distribución mensual y por provincia' },
  '/mes-2024': { title: 'Siniestros por Mes — 2024', sub: 'Distribución mensual y por provincia' },
  '/clase-2021': { title: 'Siniestros por Clase — 2021', sub: 'Tipo de accidente por provincia' },
  '/clase-2024': { title: 'Siniestros por Clase — 2024', sub: 'Tipo de accidente por provincia' },
  '/causa-2021': { title: 'Siniestros por Causa — 2021', sub: 'Causas de accidentes por provincia' },
  '/causa-2024': { title: 'Siniestros por Causa — 2024', sub: 'Causas de accidentes por provincia' },
  '/victimas-2021': { title: 'Víctimas — 2021', sub: 'Fallecidos y lesionados en siniestros' },
  '/victimas-2024': { title: 'Víctimas — 2024', sub: 'Fallecidos y lesionados en siniestros' },
  '/indicadores-2021': { title: 'Indicadores — 2021', sub: 'Tasas y métricas de seguridad vial' },
  '/indicadores-2024': { title: 'Indicadores — 2024', sub: 'Tasas y métricas de seguridad vial' },
  '/serie-historica': { title: 'Serie Histórica', sub: '2012–2024 · Tendencia nacional y provincial' },
  '/comparativo': { title: 'Comparativo 2021 vs 2024', sub: 'Análisis de cambios y tendencias' },
  '/provincias': { title: 'Análisis por Provincia', sub: 'Perfil completo de cada provincia' },
};

function AppInner({ collapsed, setCollapsed }) {
  const location = useLocation();
  const info = TITLES[location.pathname] || { title: 'Dashboard', sub: '' };

  return (
    <div className="app-layout">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="main-content">
        {/* TOPBAR */}
        <div className="topbar">
          <button className="topbar-toggle" onClick={() => setCollapsed(c => !c)} title="Colapsar menú">
            {collapsed ? '▶' : '☰'}
          </button>
          <div className="topbar-title">
            {info.title}
            {info.sub && <span>— {info.sub}</span>}
          </div>
          <div className="topbar-badge">
            🇪🇨 Ecuador · INEC / ANT
          </div>
        </div>

        {/* PAGE */}
        <div className="page-content">
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/mes-2021" element={<PorMes year="2021" />} />
            <Route path="/mes-2024" element={<PorMes year="2024" />} />
            <Route path="/clase-2021" element={<PorClase year="2021" />} />
            <Route path="/clase-2024" element={<PorClase year="2024" />} />
            <Route path="/causa-2021" element={<PorCausa year="2021" />} />
            <Route path="/causa-2024" element={<PorCausa year="2024" />} />
            <Route path="/victimas-2021" element={<Victimas year="2021" />} />
            <Route path="/victimas-2024" element={<Victimas year="2024" />} />
            <Route path="/indicadores-2021" element={<Indicadores year="2021" />} />
            <Route path="/indicadores-2024" element={<Indicadores year="2024" />} />
            <Route path="/serie-historica" element={<SerieHistorica />} />
            <Route path="/comparativo" element={<Comparativo />} />
            <Route path="/provincias" element={<PorProvincia />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <BrowserRouter>
      <AppInner collapsed={collapsed} setCollapsed={setCollapsed} />
    </BrowserRouter>
  );
}
