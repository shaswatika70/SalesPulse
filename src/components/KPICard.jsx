import { cn } from '../utils/cn';
import './KPICard.css';

export default function KPICard({ icon, label, value, accent = 'blue', hint }) {
  return (
    <div className={cn('kpi-card', 'kpi-card--' + accent)}>
      <div className="kpi-card__icon">{icon}</div>
      <div className="kpi-card__body">
        <span className="kpi-card__label">{label}</span>
        <span className="kpi-card__value">{value}</span>
        {hint ? <span className="kpi-card__hint">{hint}</span> : null}
      </div>
    </div>
  );
}
