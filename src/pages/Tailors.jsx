import { useState, useEffect } from 'react';
import { Plus, Check } from 'lucide-react';
import Topbar from '../components/Topbar';
import { api } from '../api';

export default function Tailors() {
  const [tailors, setTailors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name:'', phone:'', speciality:'', daily_rate:'' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    // Use vendors API filtered by type Tailor, or use a dedicated tailors fetch
    fetch('http://localhost:5000/api/tailors', { headers: { Authorization: `Bearer ${localStorage.getItem('wf_token')}` } })
      .then(r => r.json()).then(setTailors).catch(() => setTailors([])).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    setError('');
    if (!form.name || !form.phone) { setError('Name and phone required.'); return; }
    setSaving(true);
    try {
      await fetch('http://localhost:5000/api/tailors', { method:'POST', headers:{ 'Content-Type':'application/json', Authorization:`Bearer ${localStorage.getItem('wf_token')}` }, body: JSON.stringify(form) });
      load(); setShowModal(false); setForm({ name:'', phone:'', speciality:'', daily_rate:'' });
    } catch(e) { setError(e.message); }
    finally { setSaving(false); }
  };

  return (
    <div style={{display:'flex',flexDirection:'column',height:'100vh'}}>
      <Topbar title="Tailors" action="Add Tailor" onAction={()=>setShowModal(true)}/>
      <div style={{flex:1,overflowY:'auto',padding:'20px 24px',background:'var(--bg)'}}>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:14,marginBottom:20}}>
          {[
            {label:'Total Tailors',value:tailors.length,color:'var(--text)'},
            {label:'Active',value:tailors.filter(t=>t.is_active).length,color:'var(--green)'},
            {label:'Inactive',value:tailors.filter(t=>!t.is_active).length,color:'var(--muted)'},
          ].map(s=>(
            <div key={s.label} style={{background:'#fff',border:'1px solid var(--border)',borderRadius:12,padding:'16px 18px',boxShadow:'var(--shadow)'}}>
              <div style={{fontSize:11,color:'var(--muted)',textTransform:'uppercase',letterSpacing:0.8,marginBottom:6,fontWeight:600}}>{s.label}</div>
              <div className="font-display" style={{fontSize:26,fontWeight:700,color:s.color}}>{s.value}</div>
            </div>
          ))}
        </div>
        <div className="card">
          {loading ? <div style={{padding:40,textAlign:'center',color:'var(--muted)'}}>Loading tailors...</div> : (
            <table style={{width:'100%',borderCollapse:'collapse'}}>
              <thead><tr>{['Tailor','Phone','Speciality','Daily Rate','Status'].map(h=><th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {tailors.length===0
                  ? <tr><td colSpan={5} style={{textAlign:'center',color:'var(--muted)',padding:32}}>No tailors added yet.</td></tr>
                  : tailors.map(t=>(
                    <tr key={t.id}>
                      <td><div style={{fontWeight:600}}>{t.name}</div><div style={{fontSize:12,color:'var(--muted)'}}>#{t.id}</div></td>
                      <td>{t.phone}</td>
                      <td style={{color:'var(--muted)'}}>{t.speciality||'—'}</td>
                      <td>{t.daily_rate?`₹${Number(t.daily_rate).toLocaleString('en-IN')}/day`:'—'}</td>
                      <td><span className={`badge ${t.is_active?'badge-green':'badge-red'}`}>{t.is_active?'Active':'Inactive'}</span></td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
          )}
        </div>
      </div>
      {showModal && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.4)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:100}}>
          <div style={{background:'#fff',border:'1px solid var(--border)',borderRadius:14,padding:28,width:440}}>
            <div className="font-display" style={{fontSize:17,fontWeight:700,marginBottom:20}}>Add Tailor</div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
              {[['name','Full Name'],['phone','Phone'],['speciality','Speciality'],['daily_rate','Daily Rate (₹)']].map(([k,l])=>(
                <div key={k}><label>{l}</label><input value={form[k]} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))} placeholder={l} style={{width:'100%'}}/></div>
              ))}
            </div>
            {error && <div style={{marginTop:12,fontSize:13,color:'var(--red)',background:'#fee2e2',borderRadius:6,padding:'8px 12px'}}>{error}</div>}
            <div style={{display:'flex',gap:10,marginTop:24,justifyContent:'flex-end'}}>
              <button className="btn-ghost" onClick={()=>setShowModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleCreate} disabled={saving}>{saving?'Saving...':<><Plus size={14}/> Add Tailor</>}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
