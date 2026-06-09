import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ALL_PAGES, hasPageAccess } from '../config/pages';
import {
  LayoutDashboard, FileText, Briefcase, Calendar, Users,
  CreditCard, Receipt, Scissors, Wrench, Building2,
  BarChart3, Database, Settings, LogOut
} from 'lucide-react';

const ICONS = {
  dashboard: LayoutDashboard, inquiries: FileText, projects: Briefcase,
  calendar: Calendar, customers: Users, billing: Receipt, payments: CreditCard,
  tailors: Scissors, labour: Wrench, vendors: Building2, kpi: BarChart3,
  'master-data': Database, settings: Settings,
};

const SECTIONS = ['Core', 'Finance', 'Team', 'System'];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/login'); };
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || '??';

  const visiblePages = ALL_PAGES.filter(p => hasPageAccess(user, p.key));

  return (
    <div style={{ width: 224, minWidth: 224, background: '#fff', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', height: '100vh', overflowY: 'auto' }}>
      <div style={{ padding: '22px 20px 18px', borderBottom: '1px solid var(--border)' }}>
        <div className="font-display" style={{ fontSize: 22, fontWeight: 700, color: 'var(--accent)', letterSpacing: -0.5 }}>
          We<span style={{ color: 'var(--text)' }}>Furnish</span>
        </div>
        <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2, letterSpacing: 1.5, textTransform: 'uppercase' }}>Store Management</div>
      </div>

      {SECTIONS.map(section => {
        const sectionPages = visiblePages.filter(p => p.section === section);
        if (!sectionPages.length) return null;
        return (
          <div key={section} style={{ padding: '12px 0' }}>
            <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.5, color: 'var(--muted)', padding: '0 16px 6px', fontWeight: 600 }}>{section}</div>
            {sectionPages.map(page => {
              const Icon = ICONS[page.key] || Settings;
              return (
                <NavLink key={page.key} to={page.path} end={page.path === '/'} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
                  <Icon size={15}/>
                  <span style={{ flex: 1 }}>{page.label}</span>
                </NavLink>
              );
            })}
          </div>
        );
      })}

      <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border)' }}>
        <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#fef9c3', border: '1.5px solid var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: 'var(--accent)', flexShrink: 0 }}>
            {initials}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
            <div style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 500 }}>{user?.role}</div>
          </div>
          <button onClick={handleLogout} title="Logout" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', padding: 4, display: 'flex', alignItems: 'center' }}>
            <LogOut size={15}/>
          </button>
        </div>
      </div>
    </div>
  );
}
