import { Link, useLocation } from 'react-router-dom';
import { Menu, ChevronRight } from 'lucide-react';
import './Header.css';

const CRUMBS = [
  { path: '/', label: 'Dashboard' },
  { path: '/customers', label: 'Customers' },
  { path: '/representatives', label: 'Representatives' },
  { path: '/leads', label: 'Leads' },
];

export default function Header({ title, onMenuClick }) {
  const { pathname } = useLocation();
  const current = CRUMBS.find((c) => c.path === pathname) || { label: title };
  const isHome = current.path === '/';

  return (
    <header className="header">
      <div className="header__left">
        <button type="button" className="header__menu" onClick={onMenuClick} aria-label="Open menu">
          <Menu size={20} />
        </button>
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          {isHome ? (
            <span className="breadcrumbs__item breadcrumbs__item--current">Dashboard</span>
          ) : (
            <>
              <Link to="/" className="breadcrumbs__item breadcrumbs__link">
                Dashboard
              </Link>
              <ChevronRight size={14} className="breadcrumbs__sep" />
              <span className="breadcrumbs__item breadcrumbs__item--current">{current.label}</span>
            </>
          )}
        </nav>
      </div>
      <div className="header__right">
        <span className="header__date">
          {new Date().toLocaleDateString('en-IN', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
        </span>
      </div>
    </header>
  );
}
