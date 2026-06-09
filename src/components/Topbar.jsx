import { Plus } from 'lucide-react';

export default function Topbar({ title, action, onAction }) {
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <div style={{ background: '#fff', borderBottom: '1px solid var(--border)', padding: '0 24px', height: 58, display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0, boxShadow: 'var(--shadow)' }}>
      <div className="font-display" style={{ fontSize: 18, fontWeight: 700, flex: 1, color: 'var(--text)' }}>{title}</div>
      <div style={{ fontSize: 13, color: 'var(--muted)' }}>{today}</div>
      {action && <button className="btn-primary" onClick={onAction}><Plus size={14} /> {action}</button>}
      <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#fef9c3', border: '1.5px solid var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'var(--accent)', cursor: 'pointer' }}>AA</div>
    </div>
  );
}
