import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import Topbar from '../components/Topbar';

const BASE = 'http://localhost:5000/api';
const h = () => ({ 'Content-Type':'application/json', Authorization:`Bearer ${localStorage.getItem('wf_token')}` });

export default function Labour() {
  const [labour, setLabour] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name:'', phone:'', role:'' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    fetch(`${BASE}/labour`, { headers: h() }).then(r=>r.json()).then(setLabour).catch(()=>setLabour([])).finally(()=>setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    if (!form.name) return;
    setSaving(true);
    try {
      await fetch(`${BASE}/labour`, { method:'POST', headers:h(), body:JSON.stringify(form) });
      load(); setShowModal(false); setForm({ name:'', phone:'', role:'' });
    } finally { setSaving(false); }
  };

  return (
    <div style={{display:'flex',flexDirection:'column',height:'100vh'}}>
      <Topbar title="Labour" action="Add Labour" onAction={()=>setShowModal(true)}/>
      <div style={{flex:1,overflowY:'auto',padding:'20px 24px',background:'var(--bg)'}}>
        <div className="card">
          {loading ? <div style={{padding:40,textAlign:'center',color:'var(--muted)'}}>Loading...</div> : (
            <table style={{width:'100%',borderCollapse:'collapse'}}>
              <thead><tr>{['Name','Phone','Role','Status'].map(h=><th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {labour.length===0
                  ? <tr><td colSpan={4} style={{textAlign:'center',color:'var(--muted)',padding:32}}>No labour added yet.</td></tr>
                  : labour.map(l=>(
                    <tr key={l.id}>
                      <td style={{fontWeight:600}}>{l.name}</td>
                      <td>{l.phone||'—'}</td>
                      <td>{l.role||'—'}</td>
                      <td><span className={`badge ${l.is_active?'badge-green':'badge-red'}`}>{l.is_active?'Active':'Inactive'}</span></td>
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
          <div style={{background:'#fff',border:'1px solid var(--border)',borderRadius:14,padding:28,width:400}}>
            <div className="font-display" style={{fontSize:17,fontWeight:700,marginBottom:20}}>Add Labour</div>
            {[['name','Full Name'],['phone','Phone'],['role','Role (e.g. Installation)']].map(([k,l])=>(
              <div key={k} style={{marginBottom:14}}><label>{l}</label><input value={form[k]} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))} placeholder={l} style={{width:'100%'}}/></div>
            ))}
            <div style={{display:'flex',gap:10,justifyContent:'flex-end'}}>
              <button className="btn-ghost" onClick={()=>setShowModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleCreate} disabled={saving}>{saving?'Saving...':<><Plus size={14}/> Add</>}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
