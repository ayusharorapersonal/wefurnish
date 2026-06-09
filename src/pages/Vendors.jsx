import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import Topbar from '../components/Topbar';

const BASE = 'http://localhost:5000/api';
const h = () => ({ 'Content-Type':'application/json', Authorization:`Bearer ${localStorage.getItem('wf_token')}` });

export default function Vendors() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name:'', type:'Supplier', contact_person:'', phone:'', email:'', products:'' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    fetch(`${BASE}/vendors`, { headers: h() }).then(r=>r.json()).then(setVendors).catch(()=>setVendors([])).finally(()=>setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    if (!form.name) return;
    setSaving(true);
    try {
      await fetch(`${BASE}/vendors`, { method:'POST', headers:h(), body:JSON.stringify(form) });
      load(); setShowModal(false); setForm({ name:'', type:'Supplier', contact_person:'', phone:'', email:'', products:'' });
    } finally { setSaving(false); }
  };

  return (
    <div style={{display:'flex',flexDirection:'column',height:'100vh'}}>
      <Topbar title="Vendors" action="Add Vendor" onAction={()=>setShowModal(true)}/>
      <div style={{flex:1,overflowY:'auto',padding:'20px 24px',background:'var(--bg)'}}>
        <div className="card">
          {loading ? <div style={{padding:40,textAlign:'center',color:'var(--muted)'}}>Loading...</div> : (
            <table style={{width:'100%',borderCollapse:'collapse'}}>
              <thead><tr>{['Vendor','Type','Contact','Phone','Products','Status'].map(h=><th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {vendors.length===0
                  ? <tr><td colSpan={6} style={{textAlign:'center',color:'var(--muted)',padding:32}}>No vendors added yet.</td></tr>
                  : vendors.map(v=>(
                    <tr key={v.id}>
                      <td style={{fontWeight:600}}>{v.name}</td>
                      <td><span className={`badge ${v.type==='Supplier'?'badge-blue':'badge-gold'}`}>{v.type}</span></td>
                      <td>{v.contact_person||'—'}</td>
                      <td>{v.phone||'—'}</td>
                      <td style={{color:'var(--muted)',fontSize:13}}>{v.products||'—'}</td>
                      <td><span className={`badge ${v.is_active?'badge-green':'badge-red'}`}>{v.is_active?'Active':'Inactive'}</span></td>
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
          <div style={{background:'#fff',border:'1px solid var(--border)',borderRadius:14,padding:28,width:480}}>
            <div className="font-display" style={{fontSize:17,fontWeight:700,marginBottom:20}}>Add Vendor</div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
              <div><label>Vendor Name</label><input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} style={{width:'100%'}}/></div>
              <div><label>Type</label><select value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))} style={{width:'100%'}}><option>Supplier</option><option>Tailor</option><option>Both</option></select></div>
              <div><label>Contact Person</label><input value={form.contact_person} onChange={e=>setForm(f=>({...f,contact_person:e.target.value}))} style={{width:'100%'}}/></div>
              <div><label>Phone</label><input value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))} style={{width:'100%'}}/></div>
            </div>
            <div style={{marginTop:14}}><label>Products / Services</label><input value={form.products} onChange={e=>setForm(f=>({...f,products:e.target.value}))} placeholder="What do they supply?" style={{width:'100%'}}/></div>
            <div style={{display:'flex',gap:10,marginTop:24,justifyContent:'flex-end'}}>
              <button className="btn-ghost" onClick={()=>setShowModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleCreate} disabled={saving}>{saving?'Saving...':<><Plus size={14}/> Add Vendor</>}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
