import { Inbox } from 'lucide-react';
import './EmptyState.css';

export default function EmptyState({ icon, title, message, action }) {
  const Icon = icon || Inbox;
  return (
    <div className="empty-state">
      <div className="empty-state__icon">
        <Icon size={28} />
      </div>
      <h3>{title}</h3>
      {message ? <p>{message}</p> : null}
      {action || null}
    </div>
  );
}
