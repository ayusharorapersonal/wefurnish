import { useState, useEffect } from 'react';
import { CheckSquare, Check, TrendingUp, Filter, Bell, Award } from 'lucide-react';
import Topbar from '../components/Topbar';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

const accentMap = { gold: 'var(--accent)', green: 'var(--green)', amber: 'var(--amber)', blue: 'var(--blue)', red: 'var(--red)' };
const accentBg  = { gold: '#fef9c3', green: '#dcfce7', amber: '#fef3c7', blue: '#dbeafe', red: '#fee2e2' };

function StatCard({ label, value, delta, deltaType, accent }) {
  return (
    <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 12, padding: '16px 18px', position: 'relative', overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: accentMap[accent] }} />
      <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: 8, background: accentBg[accent], marginBottom: 10 }}>
        <div style={{ width: 12, height: 12, borderRadius: '50%', background: accentMap[accent] }} />
      </div>
      <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--muted)', marginBottom: 6, fontWeight: 600 }}>{label}</div>
      <div className="font-display" style={{ fontSize: 26, fontWeight: 700, color: 'var(--text)' }}>{value}</div>
      <div style={{ fontSize: 12, marginTop: 4, color: deltaType === 'up' ? 'var(--green)' : deltaType === 'down' ? 'var(--red)' : 'var(--muted)', fontWeight: 500 }}>{delta}</div>
    </div>
  );
}

function TasksCard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const isAdmin = user?.permissions?.all;

  useEffect(() => {
    api.getMyTasks().then(setTasks).catch(console.error).finally(() => setLoading(false));
  }, []);

  const toggle = async (task) => {
    const newStatus = task.status === 'Done' ? 'Pending' : 'Done';
    await api.updateTask(task.id, { status: newStatus });
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: newStatus } : t));
  };

  const priorityClass = { normal: 'badge-blue', high: 'badge-amber', urgent: 'badge-red', low: 'badge-muted' };
  const doneCount = tasks.filter(t => t.status === 'Done').length;

  return (
    <div className="card">
      <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="font-display" style={{ fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}><CheckSquare size={15} /> {isAdmin ? "All Tasks — Today" : "My Tasks — Today"}</div>
        <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 500 }}>{doneCount}/{tasks.length} done</div>
      </div>
      <div style={{ overflowY: 'auto', maxHeight: 300 }}>
        {loading ? (
          <div style={{ padding: 32, textAlign: 'center', color: 'var(--muted)' }}>Loading tasks...</div>
        ) : tasks.length === 0 ? (
          <div style={{ padding: 32, textAlign: 'center', color: 'var(--muted)' }}>No tasks for today! 🎉</div>
        ) : tasks.map(t => {
          const isDone = t.status === 'Done';
          return (
            <div key={t.id} style={{ padding: '11px 18px', borderBottom: '1px solid rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <div onClick={() => toggle(t)} style={{ width: 18, height: 18, borderRadius: 4, flexShrink: 0, border: `1.5px solid ${isDone ? 'var(--green)' : 'var(--border)'}`, background: isDone ? 'var(--green)' : '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {isDone && <Check size={11} color="#fff" strokeWidth={3} />}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, color: isDone ? 'var(--muted)' : 'var(--text)', textDecoration: isDone ? 'line-through' : 'none' }}>{t.title}</div>
                <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>
                  {t.customer_name && `${t.customer_name} · `}{t.due_date}
                </div>
              </div>
              {isAdmin && t.assigned_to_name && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'var(--bg3)', borderRadius: 20, padding: '2px 8px 2px 4px', fontSize: 11, color: 'var(--muted)', flexShrink: 0 }}>
                  <div style={{ width: 16, height: 16, borderRadius: '50%', background: '#fef9c3', color: 'var(--accent)', fontSize: 8, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {t.assigned_to_name.split(' ').map(n => n[0]).join('')}
                  </div>
                  {t.assigned_to_name.split(' ')[0]}
                </div>
              )}
              <span className={`badge ${isDone ? 'badge-green' : priorityClass[t.priority] || 'badge-blue'}`}>
                {isDone ? 'Done' : t.priority}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.dashboard().then(setData).catch(console.error).finally(() => setLoading(false));
  }, []);

  const stats = data ? [
    { label: 'Active Projects',   value: data.stats.activeProjects,    delta: 'live projects',    deltaType: 'neutral', accent: 'gold' },
    { label: 'Revenue (This Month)', value: `₹${Number(data.stats.revenueThisMonth).toLocaleString('en-IN')}`, delta: 'confirmed payments', deltaType: 'up', accent: 'green' },
    { label: 'Pending Payments',  value: `₹${Number(data.stats.pendingPayments).toLocaleString('en-IN')}`, delta: 'outstanding dues', deltaType: 'down', accent: 'amber' },
    { label: 'Open Inquiries',    value: data.stats.openInquiries,     delta: 'need follow-up',   deltaType: 'neutral', accent: 'blue' },
    { label: 'Material Pending',  value: data.stats.pendingMaterial,   delta: 'orders not received', deltaType: 'down', accent: 'red' },
  ] : [];

  const STAGE_COLORS = { inquiry:'var(--blue)', material:'var(--accent)', measurement:'var(--amber)', quotation:'var(--accent)', advance:'var(--green)', order:'var(--amber)', stitching:'var(--accent)', installation:'var(--blue)', payment:'var(--green)' };

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <Topbar title="Dashboard" />
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)' }}>Loading dashboard...</div>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <Topbar title="Dashboard" action="New Inquiry" />
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', background: 'var(--bg)' }}>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 14, marginBottom: 20 }}>
          {stats.map(s => <StatCard key={s.label} {...s} />)}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr 1fr', gap: 16, marginBottom: 16 }}>
          {/* Recent Projects */}
          <div className="card">
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="font-display" style={{ fontSize: 15, fontWeight: 600 }}>Recent Projects</div>
              <span style={{ fontSize: 12, color: 'var(--accent)', cursor: 'pointer', fontWeight: 500 }}>View all →</span>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr>{['Customer','Stage','Amount','Balance'].map(h => <th key={h}>{h}</th>)}</tr></thead>
                <tbody>
                  {(data?.recentProjects || []).map(p => {
                    const balance = p.total_amount - p.advance_paid;
                    const color = STAGE_COLORS[p.current_stage] || 'var(--muted)';
                    return (
                      <tr key={p.id} style={{ cursor: 'pointer' }}>
                        <td><div style={{ fontWeight: 500 }}>{p.customer_name}</div><div style={{ fontSize: 12, color: 'var(--muted)' }}>{p.phone}</div></td>
                        <td><span className="badge" style={{ background: `${color}20`, color }}>{p.current_stage}</span></td>
                        <td style={{ fontWeight: 500 }}>₹{Number(p.total_amount).toLocaleString('en-IN')}</td>
                        <td style={{ color: balance > 0 ? 'var(--red)' : 'var(--green)', fontWeight: 500 }}>
                          {balance > 0 ? `₹${Number(balance).toLocaleString('en-IN')}` : '✓'}
                        </td>
                      </tr>
                    );
                  })}
                  {(!data?.recentProjects?.length) && (
                    <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--muted)', padding: 24 }}>No projects yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pipeline */}
          <div className="card">
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)' }}>
              <div className="font-display" style={{ fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}><Filter size={14} /> Pipeline</div>
            </div>
            {(data?.pipeline || []).length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>No active projects</div>
            ) : (data?.pipeline || []).map(p => {
              const color = STAGE_COLORS[p.stage] || 'var(--muted)';
              return (
                <div key={p.stage} style={{ padding: '10px 18px', borderBottom: '1px solid rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: color, flexShrink: 0 }} />
                  <div style={{ flex: 1, fontSize: 14, textTransform: 'capitalize' }}>{p.stage}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 500 }}>{p.count}</div>
                </div>
              );
            })}
          </div>

          {/* Alerts */}
          <div className="card">
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="font-display" style={{ fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}><Bell size={14} /> Alerts</div>
            </div>
            {(data?.alerts || []).length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>No alerts 🎉</div>
            ) : (data?.alerts || []).map((a, i) => (
              <div key={i} style={{ padding: '11px 18px', borderBottom: '1px solid rgba(0,0,0,0.05)', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <div style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--red)', marginTop: 6, flexShrink: 0 }} />
                <div style={{ fontSize: 13, lineHeight: 1.5 }}>{a.message}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Tasks + KPI placeholder */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <TasksCard />
          <div className="card">
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)' }}>
              <div className="font-display" style={{ fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}><Award size={14} /> KPI / KRA</div>
            </div>
            <div style={{ padding: 24, textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>
              KPI tracking will populate as staff complete tasks.
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
