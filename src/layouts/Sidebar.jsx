import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Target,
  ChevronsLeft,
  ChevronsRight,
  X,
} from 'lucide-react';
import { cn } from '../utils/cn';
import './Sidebar.css';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/representatives', label: 'Representatives', icon: UserCheck },
  { to: '/leads', label: 'Leads', icon: Target },
];

export default function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }) {
  return (
    <>
      {mobileOpen ? (
        <div className="sidebar-backdrop" onClick={onMobileClose} />
      ) : null}
      <aside
        className={cn('sidebar', collapsed && 'sidebar--collapsed', mobileOpen && 'sidebar--mobile-open')}
      >
        <div className="sidebar__brand">
          <div className="sidebar__logo">
            <Target size={20} />
          </div>
          <span className="sidebar__brand-name">SalesPulse</span>
          <button
            type="button"
            className="sidebar__mobile-close"
            onClick={onMobileClose}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar__nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => cn('sidebar__link', isActive && 'sidebar__link--active')}
              onClick={onMobileClose}
              title={collapsed ? label : undefined}
            >
              <Icon size={19} />
              <span className="sidebar__link-label">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__footer">
          <button type="button" className="sidebar__collapse" onClick={onToggle}>
            {collapsed ? <ChevronsRight size={18} /> : <ChevronsLeft size={18} />}
            <span className="sidebar__link-label">Collapse</span>
          </button>
        </div>
      </aside>
    </>
  );
}
