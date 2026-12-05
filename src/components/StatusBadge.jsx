import { cn } from '../utils/cn';
import './StatusBadge.css';

const STATUS_CLASS = {
  New: 'new',
  Contacted: 'contacted',
  Qualified: 'qualified',
  Converted: 'converted',
  Lost: 'lost',
  Active: 'active',
  Inactive: 'inactive',
};

export default function StatusBadge({ status }) {
  return (
    <span className={cn('status-badge', 'status-badge--' + (STATUS_CLASS[status] || 'new'))}>
      {status}
    </span>
  );
}
