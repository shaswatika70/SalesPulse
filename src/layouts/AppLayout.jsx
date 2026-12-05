import { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import './AppLayout.css';

export default function AppLayout({ title, children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="app-layout">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />
      <div className={'app-layout__main' + (collapsed ? ' app-layout__main--collapsed' : '')}>
        <Header title={title} onMenuClick={() => setMobileOpen(true)} />
        <main className="app-layout__content">{children}</main>
      </div>
    </div>
  );
}
