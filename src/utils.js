// Colores del dashboard
export const COLORS = [
  '#0078d4','#e91e63','#22c55e','#f59e0b','#8b5cf6',
  '#06b6d4','#ef4444','#10b981','#f97316','#3b82f6',
  '#ec4899','#84cc16','#14b8a6','#a855f7','#fb923c',
];

export const CHART_COLORS = {
  blue:   '#0078d4',
  red:    '#e91e63',
  green:  '#22c55e',
  orange: '#f59e0b',
  purple: '#8b5cf6',
  cyan:   '#06b6d4',
};

export function pct(val, total) {
  if (!total) return 0;
  return ((val / total) * 100).toFixed(1);
}

export function fmt(n) {
  if (n == null) return '-';
  return Number(n).toLocaleString('es-EC');
}

export const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
export const MESES_SHORT = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
