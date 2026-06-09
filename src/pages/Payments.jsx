import { useState, useEffect } from 'react';
import { Plus, Check } from 'lucide-react';
import Topbar from '../components/Topbar';
import { api } from '../api';

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ project_id:'', type:'Advance', amount:'', method:'Cash', payment_date:'', notes:'' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([api.getPayments(), api.getProjects()])
      .then(([p, proj]) => { setPayments(p); setProjects(proj.filter(p => p.status === 'Project')); })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    setError('');
    if (!form.project_id || !form.amount) { setError('Project and amount are required.'); return; }
    setSaving(true);
    try {
      await api.createPayment(form);
      load();
      setShowModal(false);
      setForm({ project_id:'', type:'Advance', amount:'', method:'Cash', payment_date:'', notes:'' });
    } catch(e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const handleConfirm = async (id) => {
    await api.confirmPayment(id);
    setPayments(prev => prev.map(p => p.id === id ? { ...p, is_confirmed: 1 } : p));
  };

  const totalCollected = payments.filter(p => p.is_confirmed).reduce((a,b) => a + Number(b.amount), 0);
  const totalPending = payments.filter(p => !p.is_confirmed).reduce((a,b) => a + Number(b.amount), 0);

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100vh' }}>
      <Topbar title="Payments" action="Record Payment" onAction={() => setShowModal(true)} />
      <div style={{ flex:1, overflowY:'auto', padding:'20px 24px', background:'var(--bg)' }}>

        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14, marginBottom:20 }}>
          {[
            { label:'Total Collected', value:`₹${totalCollected.toLocaleString('en-IN')}`, color:'var(--green)' },
            { label:'Pending Confirmation', value:`₹${totalPending.toLocaleString('en-IN')}`, color:'var(--amber)' },
            { label:'Total Transactions', value:payments.length, color:'var(--blue)' },
          ].map(s => (
            <div key={s.label} style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:12, padding:'16px 18px', boxShadow:'var(--shadow)' }}>
              <div style={{ fontSize:11, color:'var(--muted)', textTransform:'uppercase', letterSpacing:0.8, marginBottom:6, fontWeight:600 }}>{s.label}</div>
              <div className="font-display" style={{ fontSize:26, fontWeight:700, color:s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        <div className="card">
          {loading ? <div style={{ padding:40, textAlign:'center', color:'var(--muted)' }}>Loading payments...</div> : (
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead><tr>{['Customer','Type','Amount','Method','Date','Confirmed By','Status'].map(h => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {payments.length === 0 ? (
                  <tr><td colSpan={7} style={{ textAlign:'center', color:'var(--muted)', padding:32 }}>No payments recorded yet.</td></tr>
                ) : payments.map(p => (
                  <tr key={p.id}>
                    <td style={{ fontWeight:500 }}>{p.customer_name}</td>
                    <td><span className="badge badge-gold">{p.type}</span></td>
                    <td style={{ fontWeight:700, color:'var(--green)' }}>₹{Number(p.amount).toLocaleString('en-IN')}</td>
                    <td>{p.method}</td>
                    <td style={{ color:'var(--muted)' }}>{p.payment_date ? new Date(p.payment_date).toLocaleDateString('en-IN') : '—'}</td>
                    <td style={{ color:'var(--muted)' }}>{p.confirmed_by_name || '—'}</td>
                    <td>
                      {p.is_confirmed
                        ? <span className="badge badge-green">✓ Confirmed</span>
                        : <button className="btn-ghost" style={{ fontSize:11 }} onClick={() => handleConfirm(p.id)}><Check size={12}/> Confirm</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showModal && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.4)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:100 }}>
          <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:14, padding:28, width:460 }}>
            <div className="font-display" style={{ fontSize:17, fontWeight:700, marginBottom:20 }}>Record Payment</div>
            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
              <div>
                <label>Project</label>
                <select value={form.project_id} onChange={e => setForm(f => ({...f,project_id:e.target.value}))} style={{width:'100%'}}>
                  <option value="">Select project...</option>
                  {projects.map(p => <option key={p.id} value={p.id}>{p.customer_name} — ₹{Number(p.total_amount).toLocaleString('en-IN')}</option>)}
                </select>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                <div>
                  <label>Payment Type</label>
                  <select value={form.type} onChange={e => setForm(f => ({...f,type:e.target.value}))} style={{width:'100%'}}>
                    {['Advance','Partial','Full Payment','Refund'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div><label>Amount (₹)</label><input type="number" value={form.amount} onChange={e => setForm(f => ({...f,amount:e.target.value}))} placeholder="0" style={{width:'100%'}}/></div>
                <div>
                  <label>Payment Method</label>
                  <select value={form.method} onChange={e => setForm(f => ({...f,method:e.target.value}))} style={{width:'100%'}}>
                    {['Cash','UPI','Bank Transfer','Cheque'].map(m => <option key={m}>{m}</option>)}
                  </select>
                </div>
                <div><label>Payment Date</label><input type="date" value={form.payment_date} onChange={e => setForm(f => ({...f,payment_date:e.target.value}))} style={{width:'100%'}}/></div>
              </div>
              <div><label>Notes (optional)</label><input value={form.notes} onChange={e => setForm(f => ({...f,notes:e.target.value}))} placeholder="Any notes..." style={{width:'100%'}}/></div>
            </div>
            {error && <div style={{ marginTop:12, fontSize:13, color:'var(--red)', background:'#fee2e2', borderRadius:6, padding:'8px 12px' }}>{error}</div>}
            <div style={{ display:'flex', gap:10, marginTop:24, justifyContent:'flex-end' }}>
              <button className="btn-ghost" onClick={() => { setShowModal(false); setError(''); }}>Cancel</button>
              <button className="btn-primary" onClick={handleCreate} disabled={saving}>{saving ? 'Saving...' : <><Plus size={14}/> Record Payment</>}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
