import { useState, useEffect } from 'react';
import { Plus, Search, Phone, Mail, MapPin } from 'lucide-react';
import Topbar from '../components/Topbar';
import { api } from '../api';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name:'', phone:'', email:'', address:'', city:'', source:'Walk-in' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getCustomers().then(setCustomers).catch(console.error).finally(() => setLoading(false));
  }, []);

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search)
  );

  const handleCreate = async () => {
    setError('');
    if (!form.name || !form.phone) { setError('Name and phone are required.'); return; }
    setSaving(true);
    try {
      await api.createCustomer(form);
      const updated = await api.getCustomers();
      setCustomers(updated);
      setShowModal(false);
      setForm({ name:'', phone:'', email:'', address:'', city:'', source:'Walk-in' });
    } catch(e) { setError(e.message); }
    finally { setSaving(false); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <Topbar title="Customers" action="Add Customer" onAction={() => setShowModal(true)} />
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', background: 'var(--bg)' }}>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 20 }}>
          {[
            { label: 'Total Customers', value: customers.length, color: 'var(--blue)' },
            { label: 'Active', value: customers.filter(c => Number(c.project_count) > 0).length, color: 'var(--green)' },
            { label: 'Total Business', value: `₹${customers.reduce((a,b) => a + Number(b.total_business||0), 0).toLocaleString('en-IN')}`, color: 'var(--accent)' },
            { label: 'New This Month', value: customers.filter(c => new Date(c.created_at).getMonth() === new Date().getMonth()).length, color: 'var(--amber)' },
          ].map(s => (
            <div key={s.label} style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:12, padding:'16px 18px', boxShadow:'var(--shadow)' }}>
              <div style={{ fontSize:11, color:'var(--muted)', textTransform:'uppercase', letterSpacing:0.8, marginBottom:6, fontWeight:600 }}>{s.label}</div>
              <div className="font-display" style={{ fontSize:26, fontWeight:700, color:s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        <div style={{ position:'relative', marginBottom:16, maxWidth:380 }}>
          <Search size={15} style={{ position:'absolute', left:11, top:'50%', transform:'translateY(-50%)', color:'var(--muted)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or phone..." style={{ width:'100%', paddingLeft:34 }} />
        </div>

        <div className="card">
          {loading ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>Loading customers...</div>
          ) : (
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead><tr>{['Customer','Contact','Address','Projects','Total Business','Status'].map(h => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={6} style={{ textAlign:'center', color:'var(--muted)', padding:32 }}>
                    {search ? 'No customers found.' : 'No customers yet. Add your first one!'}
                  </td></tr>
                ) : filtered.map(c => (
                  <tr key={c.id} style={{ cursor:'pointer' }}>
                    <td>
                      <div style={{ fontWeight:600 }}>{c.name}</div>
                      <div style={{ fontSize:12, color:'var(--muted)' }}>#{c.id}</div>
                    </td>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:13 }}><Phone size={12}/>{c.phone}</div>
                      {c.email && <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:12, color:'var(--muted)', marginTop:2 }}><Mail size={11}/>{c.email}</div>}
                    </td>
                    <td>
                      {c.address ? <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:13, color:'var(--muted)' }}><MapPin size={12}/>{c.city || c.address}</div> : <span style={{ color:'var(--muted)' }}>—</span>}
                    </td>
                    <td style={{ textAlign:'center', fontWeight:600 }}>{c.project_count || 0}</td>
                    <td style={{ fontWeight:600, color:'var(--accent)' }}>
                      {Number(c.total_business) > 0 ? `₹${Number(c.total_business).toLocaleString('en-IN')}` : '—'}
                    </td>
                    <td>
                      <span className={`badge ${Number(c.project_count) > 0 ? 'badge-green' : 'badge-blue'}`}>
                        {Number(c.project_count) > 0 ? 'Active' : 'New'}
                      </span>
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
          <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:14, padding:28, width:480 }}>
            <div className="font-display" style={{ fontSize:17, fontWeight:700, marginBottom:20 }}>Add Customer</div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              {[['name','Full Name','text'],['phone','Phone Number','text'],['email','Email (optional)','email'],['city','City','text']].map(([k,p,t]) => (
                <div key={k}><label>{p}</label><input type={t} value={form[k]} onChange={e => setForm(f => ({...f,[k]:e.target.value}))} placeholder={p} style={{width:'100%'}}/></div>
              ))}
            </div>
            <div style={{ marginTop:16 }}><label>Full Address</label><input value={form.address} onChange={e => setForm(f => ({...f,address:e.target.value}))} placeholder="Street, area" style={{width:'100%'}}/></div>
            <div style={{ marginTop:16 }}>
              <label>Source</label>
              <select value={form.source} onChange={e => setForm(f => ({...f,source:e.target.value}))} style={{width:'100%'}}>
                {['Walk-in','Referral','Instagram','WhatsApp','Other'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            {error && <div style={{ marginTop:12, fontSize:13, color:'var(--red)', background:'#fee2e2', borderRadius:6, padding:'8px 12px' }}>{error}</div>}
            <div style={{ display:'flex', gap:10, marginTop:24, justifyContent:'flex-end' }}>
              <button className="btn-ghost" onClick={() => { setShowModal(false); setError(''); }}>Cancel</button>
              <button className="btn-primary" onClick={handleCreate} disabled={saving}>{saving ? 'Saving...' : <><Plus size={14}/> Add Customer</>}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
