import { NavLink, useLocation } from 'react-router-dom';

const NAV = [
  { section: 'Principal', items: [
    { to: '/', icon: '📊', label: 'Resumen General' },
  ]},
  { section: 'Análisis 2021', items: [
    { to: '/mes-2021', icon: '📅', label: 'Por Mes' },
    { to: '/clase-2021', icon: '🚗', label: 'Por Clase' },
    { to: '/causa-2021', icon: '⚠️', label: 'Por Causa' },
    { to: '/victimas-2021', icon: '🏥', label: 'Víctimas' },
    { to: '/indicadores-2021', icon: '📈', label: 'Indicadores' },
  ]},
  { section: 'Análisis 2024', items: [
    { to: '/mes-2024', icon: '📅', label: 'Por Mes' },
    { to: '/clase-2024', icon: '🚗', label: 'Por Clase' },
    { to: '/causa-2024', icon: '⚠️', label: 'Por Causa' },
    { to: '/victimas-2024', icon: '🏥', label: 'Víctimas' },
    { to: '/indicadores-2024', icon: '📈', label: 'Indicadores' },
  ]},
  { section: 'Comparativo', items: [
    { to: '/serie-historica', icon: '📉', label: 'Serie Histórica' },
    { to: '/comparativo', icon: '⚖️', label: 'Comparar Años' },
    { to: '/provincias', icon: '🗺️', label: 'Por Provincia' },
  ]},
];

export default function Sidebar({ collapsed, setCollapsed }) {
  return (
    <nav className={`sidebar${collapsed ? ' collapsed' : ''}`}>
      <div className="sidebar-logo" onClick={() => setCollapsed(c => !c)}>
        <span className="sidebar-logo-icon">🚦</span>
        <span className="sidebar-logo-text">Siniestros EC</span>
      </div>
      {NAV.map(sec => (
        <div key={sec.section} className="sidebar-section">
          <div className="sidebar-section-label">{sec.section}</div>
          {sec.items.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}
            >
              <span className="sidebar-item-icon">{item.icon}</span>
              <span className="sidebar-item-label">{item.label}</span>
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  );
}
