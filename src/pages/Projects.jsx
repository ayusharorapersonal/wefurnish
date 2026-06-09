import { useState, useEffect } from 'react';
import { Search, ArrowLeft, ChevronRight, Check, Upload, Trash2, AlertCircle, MessageSquare, Plus } from 'lucide-react';
import Topbar from '../components/Topbar';
import { api } from '../api';

const STAGES = [
  { key:'order',        label:'Material Order' },
  { key:'stitching',    label:'Stitching' },
  { key:'installation', label:'Installation' },
  { key:'payment',      label:'Final Payment' },
];

const STAGE_COLORS = {
  order:'var(--amber)', stitching:'var(--accent)',
  installation:'var(--blue)', payment:'var(--green)',
};

const Field = ({ label, children }) => <div><label>{label}</label>{children}</div>;

// ─── Material Order Stage ─────────────────────────────────────────────────────
function MaterialOrderStage({ project, onNext }) {
  const [items, setItems] = useState(
    project.purchase_orders?.length ? project.purchase_orders
    : [{ id: Date.now(), material_name:'', quantity:'', unit:'meters', vendor:'', status:'Pending', received:false, delay_reason:'' }]
  );
  const toggle = (id) => setItems(p => p.map(i => i.id===id ? {...i, received:!i.received, status:!i.received?'Received':'Ordered'} : i));
  const update = (id, k, v) => setItems(p => p.map(i => i.id===id ? {...i,[k]:v} : i));
  const allReceived = items.every(i => i.received);

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div style={{ fontSize:13, color:'var(--muted)' }}>Track all materials needed for this project.</div>
        <button className="btn-ghost" onClick={() => setItems(p => [...p, { id:Date.now(), material_name:'', quantity:'', unit:'meters', vendor:'', status:'Pending', received:false, delay_reason:'' }])}><Plus size={13}/> Add Item</button>
      </div>
      <div className="card">
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead><tr>{['Material','Qty','Unit','Vendor','Received?','Status','Reason if Late/Rejected'].map(h=><th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id}>
                <td><input value={item.material_name} onChange={e=>update(item.id,'material_name',e.target.value)} placeholder="e.g. Beige Linen" style={{fontSize:13,width:160}}/></td>
                <td><input value={item.quantity} onChange={e=>update(item.id,'quantity',e.target.value)} placeholder="22" style={{fontSize:13,width:70}}/></td>
                <td>
                  <select value={item.unit} onChange={e=>update(item.id,'unit',e.target.value)} style={{fontSize:12,padding:'4px 8px'}}>
                    {['meters','pcs','rolls','sets'].map(u=><option key={u}>{u}</option>)}
                  </select>
                </td>
                <td><input value={item.vendor} onChange={e=>update(item.id,'vendor',e.target.value)} placeholder="Vendor name" style={{fontSize:13,width:120}}/></td>
                <td>
                  <div onClick={()=>toggle(item.id)} style={{width:22,height:22,borderRadius:4,border:`1.5px solid ${item.received?'var(--green)':'var(--border)'}`,background:item.received?'var(--green)':'#fff',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>
                    {item.received && <Check size={13} color="#fff" strokeWidth={3}/>}
                  </div>
                </td>
                <td><span className={`badge ${item.status==='Received'?'badge-green':item.status==='Ordered'?'badge-blue':'badge-amber'}`}>{item.status}</span></td>
                <td>{!item.received && <input value={item.delay_reason} onChange={e=>update(item.id,'delay_reason',e.target.value)} placeholder="Reason..." style={{fontSize:12,width:150}}/>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{display:'flex',justifyContent:'flex-end',gap:10}}>
        <button className="btn-ghost">Send PO to Vendor</button>
        <button className="btn-primary" onClick={onNext} disabled={!allReceived} style={{opacity:allReceived?1:0.5}}>
          {allReceived ? <>All Received → Start Stitching <ChevronRight size={14}/></> : 'Mark all items received to continue'}
        </button>
      </div>
    </div>
  );
}

// ─── Stitching Stage ──────────────────────────────────────────────────────────
function StitchingStage({ project, onNext }) {
  const [tailors, setTailors] = useState([
    { id:1, name:'', task:'', status:'Pending', checkin:'', checkout:'', qualityOk:false }
  ]);
  const update = (id, k, v) => setTailors(p => p.map(t => t.id===id ? {...t,[k]:v} : t));
  const allDone = tailors.every(t => t.status==='Done' && t.qualityOk);

  return (
    <div style={{display:'flex',flexDirection:'column',gap:16}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <div style={{fontSize:13,color:'var(--muted)'}}>Assign tailors and track their progress.</div>
        <button className="btn-primary" onClick={()=>setTailors(p=>[...p,{id:Date.now(),name:'',task:'',status:'Pending',checkin:'',checkout:'',qualityOk:false}])}><Plus size={13}/> Assign Tailor</button>
      </div>
      <div className="card">
        <table style={{width:'100%',borderCollapse:'collapse'}}>
          <thead><tr>{['Tailor Name','Task','Status','Check In','Check Out','Quality OK'].map(h=><th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {tailors.map(t=>(
              <tr key={t.id}>
                <td><input value={t.name} onChange={e=>update(t.id,'name',e.target.value)} placeholder="Tailor name" style={{fontSize:13,width:140}}/></td>
                <td><input value={t.task} onChange={e=>update(t.id,'task',e.target.value)} placeholder="e.g. Main curtains - Hall" style={{fontSize:13,width:180}}/></td>
                <td>
                  <select value={t.status} onChange={e=>update(t.id,'status',e.target.value)} style={{fontSize:12,padding:'4px 8px'}}>
                    {['Pending','In Progress','Done'].map(s=><option key={s}>{s}</option>)}
                  </select>
                </td>
                <td><input type="time" value={t.checkin} onChange={e=>update(t.id,'checkin',e.target.value)} style={{fontSize:12,width:100}}/></td>
                <td><input type="time" value={t.checkout} onChange={e=>update(t.id,'checkout',e.target.value)} style={{fontSize:12,width:100}}/></td>
                <td>
                  <div onClick={()=>update(t.id,'qualityOk',!t.qualityOk)} style={{width:22,height:22,borderRadius:4,border:`1.5px solid ${t.qualityOk?'var(--green)':'var(--border)'}`,background:t.qualityOk?'var(--green)':'#fff',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>
                    {t.qualityOk && <Check size={13} color="#fff" strokeWidth={3}/>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{display:'flex',justifyContent:'flex-end'}}>
        <button className="btn-primary" onClick={onNext}>
          Stitching Done → Schedule Installation <ChevronRight size={14}/>
        </button>
      </div>
    </div>
  );
}

// ─── Installation Stage ───────────────────────────────────────────────────────
function InstallationStage({ project, onNext }) {
  const [form, setForm] = useState({ date:'', time:'', labour:'', confirmation:'Pending', notes:'' });
  const [workDone, setWorkDone] = useState(null);
  const [reason, setReason] = useState('');

  return (
    <div style={{display:'flex',flexDirection:'column',gap:20}}>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,maxWidth:520}}>
        <Field label="Installation Date"><input type="date" value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))} style={{width:'100%'}}/></Field>
        <Field label="Installation Time"><input type="time" value={form.time} onChange={e=>setForm(f=>({...f,time:e.target.value}))} style={{width:'100%'}}/></Field>
        <Field label="Assigned Labour"><input value={form.labour} onChange={e=>setForm(f=>({...f,labour:e.target.value}))} placeholder="Labour name" style={{width:'100%'}}/></Field>
        <Field label="Customer Confirmation">
          <select value={form.confirmation} onChange={e=>setForm(f=>({...f,confirmation:e.target.value}))} style={{width:'100%'}}>
            <option>Pending</option><option>Confirmed</option>
          </select>
        </Field>
      </div>
      <Field label="Notes for Installation Team">
        <textarea value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))} placeholder="Any special instructions..." style={{width:'100%',maxWidth:520,background:'var(--bg3)',border:'1px solid var(--border)',color:'var(--text)',borderRadius:7,padding:'8px 12px',fontSize:14,fontFamily:'DM Sans, sans-serif',minHeight:70,resize:'vertical',outline:'none'}}/>
      </Field>

      {/* Post installation check */}
      <div style={{background:'#fff',border:'1px solid var(--border)',borderRadius:12,padding:20,maxWidth:520}}>
        <div style={{fontSize:15,fontWeight:600,marginBottom:14}}>Post-Installation Check</div>
        <div style={{display:'flex',gap:12,marginBottom:16,alignItems:'center'}}>
          <span style={{fontSize:14,color:'var(--muted)'}}>Work Done?</span>
          {['Yes','No'].map(opt=>(
            <button key={opt} onClick={()=>setWorkDone(opt)} style={{padding:'7px 22px',borderRadius:7,fontSize:13,cursor:'pointer',border:`1.5px solid ${workDone===opt?(opt==='Yes'?'var(--green)':'var(--red)'):'var(--border)'}`,background:workDone===opt?(opt==='Yes'?'#dcfce7':'#fee2e2'):'transparent',color:workDone===opt?(opt==='Yes'?'var(--green)':'var(--red)'):'var(--muted)',fontFamily:'DM Sans, sans-serif',fontWeight:600}}>{opt}</button>
          ))}
        </div>

        {workDone==='Yes' && (
          <div style={{display:'flex',flexDirection:'column',gap:12}}>
            <div style={{display:'flex',gap:12,alignItems:'center',padding:14,background:'var(--bg3)',borderRadius:8}}>
              <Upload size={16} style={{color:'var(--accent)'}}/>
              <div>
                <div style={{fontSize:13,fontWeight:500}}>Upload Installation Photo</div>
                <div style={{fontSize:12,color:'var(--muted)'}}>Sales exec confirms before sending feedback link to customer</div>
              </div>
              <button className="btn-ghost" style={{marginLeft:'auto',fontSize:12}}>Upload</button>
            </div>
            <div style={{display:'flex',gap:10}}>
              <button className="btn-ghost"><MessageSquare size={13}/> Send Feedback Link to Customer</button>
              <button className="btn-primary" onClick={onNext}>Mark Complete → Final Payment <ChevronRight size={14}/></button>
            </div>
          </div>
        )}

        {workDone==='No' && (
          <div style={{display:'flex',flexDirection:'column',gap:12}}>
            <div style={{display:'flex',gap:10,alignItems:'center',padding:12,background:'#fee2e2',borderRadius:8,border:'1px solid #fca5a5'}}>
              <AlertCircle size={16} style={{color:'var(--red)',flexShrink:0}}/>
              <div style={{fontSize:13,color:'var(--red)'}}>Material will be returned for repair. A re-visit will be scheduled.</div>
            </div>
            <Field label="Reason for Rejection"><input value={reason} onChange={e=>setReason(e.target.value)} placeholder="Describe the issue..." style={{width:'100%',maxWidth:520}}/></Field>
            <button className="btn-ghost" style={{alignSelf:'flex-start'}}>Schedule Re-visit</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Final Payment Stage ──────────────────────────────────────────────────────
function FinalPaymentStage({ project, onRefresh }) {
  const balance = Number(project.total_amount) - Number(project.advance_paid);
  const [payments, setPayments] = useState(project.payments || []);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ type:'Full Payment', amount: balance > 0 ? balance : '', method:'Cash', payment_date:'', notes:'' });
  const [saving, setSaving] = useState(false);

  const handleRecord = async () => {
    if (!form.amount) { alert('Enter payment amount'); return; }
    setSaving(true);
    try {
      await api.createPayment({ project_id: project.id, ...form });
      onRefresh?.();
      setShowForm(false);
    } catch(e) { alert(e.message); }
    finally { setSaving(false); }
  };

  const handleConfirm = async (id) => {
    await api.confirmPayment(id);
    setPayments(prev => prev.map(p => p.id===id ? {...p,is_confirmed:1} : p));
  };

  return (
    <div style={{display:'flex',flexDirection:'column',gap:20}}>
      {/* Balance summary */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:14}}>
        {[
          {label:'Total Amount',value:`₹${Number(project.total_amount).toLocaleString('en-IN')}`,color:'var(--text)'},
          {label:'Advance Paid',value:`₹${Number(project.advance_paid).toLocaleString('en-IN')}`,color:'var(--green)'},
          {label:'Balance Due',value:`₹${balance.toLocaleString('en-IN')}`,color:balance>0?'var(--red)':'var(--green)'},
        ].map(s=>(
          <div key={s.label} style={{background:'#fff',border:'1px solid var(--border)',borderRadius:12,padding:'16px 18px',textAlign:'center',boxShadow:'var(--shadow)'}}>
            <div style={{fontSize:11,color:'var(--muted)',textTransform:'uppercase',letterSpacing:0.8,marginBottom:6,fontWeight:600}}>{s.label}</div>
            <div className="font-display" style={{fontSize:24,fontWeight:700,color:s.color}}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Payment table */}
      <div className="card">
        <div style={{padding:'14px 18px',borderBottom:'1px solid var(--border)',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <div className="font-display" style={{fontSize:15,fontWeight:600}}>Payment History</div>
          <button className="btn-primary" style={{fontSize:12}} onClick={()=>setShowForm(p=>!p)}><Plus size={13}/> Record Payment</button>
        </div>

        {showForm && (
          <div style={{padding:16,borderBottom:'1px solid var(--border)',background:'var(--bg3)'}}>
            <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12,marginBottom:12}}>
              <Field label="Type">
                <select value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))} style={{width:'100%'}}>
                  {['Advance','Partial','Full Payment','Refund'].map(t=><option key={t}>{t}</option>)}
                </select>
              </Field>
              <Field label="Amount (₹)"><input type="number" value={form.amount} onChange={e=>setForm(f=>({...f,amount:e.target.value}))} style={{width:'100%'}}/></Field>
              <Field label="Method">
                <select value={form.method} onChange={e=>setForm(f=>({...f,method:e.target.value}))} style={{width:'100%'}}>
                  {['Cash','UPI','Bank Transfer','Cheque'].map(m=><option key={m}>{m}</option>)}
                </select>
              </Field>
              <Field label="Date"><input type="date" value={form.payment_date} onChange={e=>setForm(f=>({...f,payment_date:e.target.value}))} style={{width:'100%'}}/></Field>
            </div>
            <div style={{display:'flex',justifyContent:'flex-end',gap:10}}>
              <button className="btn-ghost" onClick={()=>setShowForm(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleRecord} disabled={saving}>{saving?'Saving...':<><Check size={13}/> Record Payment</>}</button>
            </div>
          </div>
        )}

        <table style={{width:'100%',borderCollapse:'collapse'}}>
          <thead><tr>{['Type','Amount','Method','Date','Confirmed By','Status'].map(h=><th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {payments.length===0
              ? <tr><td colSpan={6} style={{textAlign:'center',color:'var(--muted)',padding:28}}>No payments recorded yet.</td></tr>
              : payments.map(p=>(
                <tr key={p.id}>
                  <td><span className="badge badge-gold">{p.type}</span></td>
                  <td style={{fontWeight:700,color:'var(--green)'}}>₹{Number(p.amount).toLocaleString('en-IN')}</td>
                  <td>{p.method}</td>
                  <td style={{color:'var(--muted)'}}>{p.payment_date?new Date(p.payment_date).toLocaleDateString('en-IN'):'—'}</td>
                  <td style={{color:'var(--muted)'}}>{p.confirmed_by_name||'—'}</td>
                  <td>{p.is_confirmed?<span className="badge badge-green">✓ Confirmed</span>:<button className="btn-ghost" style={{fontSize:12}} onClick={()=>handleConfirm(p.id)}><Check size={12}/> Confirm</button>}</td>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>

      <div style={{display:'flex',gap:10,justifyContent:'flex-end'}}>
        <button className="btn-ghost"><MessageSquare size={13}/> Send Receipt via WhatsApp</button>
        <button className="btn-ghost">Download Invoice PDF</button>
        {balance<=0 && <button className="btn-primary"><Check size={13}/> Mark Project Complete</button>}
      </div>
    </div>
  );
}

// ─── Project Detail ───────────────────────────────────────────────────────────
function ProjectDetail({ projectId, onBack }) {
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeStage, setActiveStage] = useState('order');

  const load = () => {
    setLoading(true);
    api.getProject(projectId)
      .then(p => { setProject(p); })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [projectId]);

  if (loading||!project) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',color:'var(--muted)'}}>Loading project...</div>;

  const stageIdx = STAGES.findIndex(s=>s.key===activeStage);

  const renderStage = () => {
    switch(activeStage) {
      case 'order':        return <MaterialOrderStage project={project} onNext={()=>setActiveStage('stitching')}/>;
      case 'stitching':    return <StitchingStage project={project} onNext={()=>setActiveStage('installation')}/>;
      case 'installation': return <InstallationStage project={project} onNext={()=>setActiveStage('payment')}/>;
      case 'payment':      return <FinalPaymentStage project={project} onRefresh={load}/>;
      default:             return null;
    }
  };

  const balance = Number(project.total_amount) - Number(project.advance_paid);

  // Also show inquiry summary at top
  const totalFabric = project.rooms?.flatMap(r=>r.measurements||[]).reduce((a,b)=>a+Number(b.fabric_customer||0),0).toFixed(2);

  return (
    <div style={{display:'flex',flexDirection:'column',height:'100vh'}}>
      {/* Header */}
      <div style={{background:'#fff',borderBottom:'1px solid var(--border)',padding:'0 24px',height:58,display:'flex',alignItems:'center',gap:14,flexShrink:0,boxShadow:'var(--shadow)'}}>
        <button onClick={onBack} style={{background:'none',border:'none',cursor:'pointer',color:'var(--muted)',display:'flex',alignItems:'center',gap:6,fontSize:14}}>
          <ArrowLeft size={16}/> Projects
        </button>
        <ChevronRight size={14} style={{color:'var(--muted)'}}/>
        <div className="font-display" style={{fontSize:16,fontWeight:700}}>{project.customer_name}</div>
        <span className="badge badge-gold">Project #{project.id}</span>
        <span className={`badge ${project.status==='Completed'?'badge-green':'badge-blue'}`}>{project.status}</span>
        <div style={{marginLeft:'auto',display:'flex',gap:20,fontSize:13}}>
          <span style={{color:'var(--muted)'}}>📞 {project.phone}</span>
          <span style={{color:'var(--accent)',fontWeight:600}}>₹{Number(project.total_amount).toLocaleString('en-IN')}</span>
          <span style={{color:balance>0?'var(--red)':'var(--green)',fontWeight:600}}>
            {balance>0?`₹${balance.toLocaleString('en-IN')} due`:'✓ Cleared'}
          </span>
        </div>
      </div>

      {/* Quick summary from inquiry */}
      {project.materials?.length>0 && (
        <div style={{background:'var(--bg3)',borderBottom:'1px solid var(--border)',padding:'10px 24px',display:'flex',gap:24,fontSize:13}}>
          <span><strong>Fabric:</strong> {project.materials[0].fabric_name} ({project.materials[0].colour||project.materials[0].color}) — {project.materials[0].fabric_width_inches}"</span>
          <span><strong>Catalogue:</strong> {project.materials[0].catalogue}</span>
          {totalFabric>0 && <span><strong>Total Fabric Needed:</strong> {totalFabric}m</span>}
          <span><strong>Rooms:</strong> {project.rooms?.length||0}</span>
        </div>
      )}

      {/* Stage tabs */}
      <div style={{background:'#fff',borderBottom:'1px solid var(--border)',flexShrink:0}}>
        <div style={{display:'flex',padding:'0 24px'}}>
          {STAGES.map((stage,i)=>{
            const isActive = activeStage===stage.key;
            const isDone = i < stageIdx;
            const color = STAGE_COLORS[stage.key];
            return (
              <button key={stage.key} onClick={()=>setActiveStage(stage.key)} style={{padding:'13px 20px',background:'none',border:'none',cursor:'pointer',borderBottom:isActive?`2px solid ${color}`:'2px solid transparent',color:isActive?color:isDone?'var(--green)':'var(--muted)',fontSize:13,fontWeight:isActive?600:400,fontFamily:'DM Sans, sans-serif',display:'flex',alignItems:'center',gap:8,whiteSpace:'nowrap',transition:'all 0.15s'}}>
                <div style={{width:20,height:20,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',background:isDone?'var(--green)':isActive?color:'var(--bg4)',fontSize:10,flexShrink:0}}>
                  {isDone?<Check size={11} color="#fff" strokeWidth={3}/>:<span style={{color:isActive?'#fff':'var(--muted)',fontWeight:700}}>{i+1}</span>}
                </div>
                {stage.label}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{flex:1,overflowY:'auto',padding:24,background:'var(--bg)'}} className="fade-in">
        {renderStage()}
      </div>
    </div>
  );
}

// ─── Projects List ────────────────────────────────────────────────────────────
export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState('');

  const load = () => {
    setLoading(true);
    api.getProjects()
      .then(all => setProjects(all.filter(p => p.status==='Project'||p.status==='Completed')))
      .catch(console.error)
      .finally(()=>setLoading(false));
  };

  useEffect(()=>{load();},[]);

  if (selectedId) return <ProjectDetail projectId={selectedId} onBack={()=>{setSelectedId(null);load();}}/>;

  const filtered = projects.filter(p=>
    p.customer_name?.toLowerCase().includes(search.toLowerCase())||String(p.id).includes(search)
  );

  const STAGE_LABELS = { order:'Material Order', stitching:'Stitching', installation:'Installation', payment:'Final Payment', advance:'Advance', inquiry:'Inquiry', material:'Material', measurement:'Measurement', quotation:'Quotation' };
  const STAGE_CLR = { order:'var(--amber)', stitching:'var(--accent)', installation:'var(--blue)', payment:'var(--green)' };

  return (
    <div style={{display:'flex',flexDirection:'column',height:'100vh'}}>
      <Topbar title="Projects"/>
      <div style={{flex:1,overflowY:'auto',padding:'20px 24px',background:'var(--bg)'}}>

        {/* Stats */}
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:14,marginBottom:20}}>
          {[
            {label:'Active Projects',value:projects.filter(p=>p.status==='Project').length,color:'var(--accent)'},
            {label:'Completed',value:projects.filter(p=>p.status==='Completed').length,color:'var(--green)'},
            {label:'Total Value',value:`₹${projects.reduce((a,b)=>a+Number(b.total_amount||0),0).toLocaleString('en-IN')}`,color:'var(--blue)'},
            {label:'Outstanding',value:`₹${projects.reduce((a,b)=>a+(Number(b.total_amount||0)-Number(b.advance_paid||0)),0).toLocaleString('en-IN')}`,color:'var(--red)'},
          ].map(s=>(
            <div key={s.label} style={{background:'#fff',border:'1px solid var(--border)',borderRadius:12,padding:'16px 18px',boxShadow:'var(--shadow)'}}>
              <div style={{fontSize:11,color:'var(--muted)',textTransform:'uppercase',letterSpacing:0.8,marginBottom:6,fontWeight:600}}>{s.label}</div>
              <div className="font-display" style={{fontSize:26,fontWeight:700,color:s.color}}>{s.value}</div>
            </div>
          ))}
        </div>

        <div style={{position:'relative',marginBottom:16,maxWidth:360}}>
          <Search size={14} style={{position:'absolute',left:10,top:'50%',transform:'translateY(-50%)',color:'var(--muted)'}}/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search projects..." style={{width:'100%',paddingLeft:32}}/>
        </div>

        <div className="card">
          {loading ? <div style={{padding:40,textAlign:'center',color:'var(--muted)'}}>Loading projects...</div> : (
            <table style={{width:'100%',borderCollapse:'collapse'}}>
              <thead><tr>{['#','Customer','Current Stage','Amount','Balance','Assigned To','Date',''].map(h=><th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {filtered.length===0
                  ? <tr><td colSpan={8} style={{textAlign:'center',color:'var(--muted)',padding:40}}>No projects yet. Inquiries become projects after advance payment is received.</td></tr>
                  : filtered.map(p=>{
                    const balance = Number(p.total_amount)-Number(p.advance_paid);
                    const stageLabel = STAGE_LABELS[p.current_stage]||p.current_stage;
                    const stageColor = STAGE_CLR[p.current_stage]||'var(--muted)';
                    return (
                      <tr key={p.id} style={{cursor:'pointer'}} onClick={()=>setSelectedId(p.id)}>
                        <td style={{color:'var(--muted)',fontSize:12}}>#{p.id}</td>
                        <td>
                          <div style={{fontWeight:600}}>{p.customer_name}</div>
                          <div style={{fontSize:12,color:'var(--muted)'}}>{p.phone}</div>
                        </td>
                        <td><span className="badge" style={{background:`${stageColor}20`,color:stageColor}}>{stageLabel}</span></td>
                        <td style={{fontWeight:600}}>₹{Number(p.total_amount).toLocaleString('en-IN')}</td>
                        <td style={{color:balance>0?'var(--red)':'var(--green)',fontWeight:600}}>
                          {balance>0?`₹${balance.toLocaleString('en-IN')} due`:'✓ Cleared'}
                        </td>
                        <td style={{fontSize:13}}>{p.assigned_to_name||'—'}</td>
                        <td style={{color:'var(--muted)',fontSize:12}}>{new Date(p.created_at).toLocaleDateString('en-IN')}</td>
                        <td><ChevronRight size={14} style={{color:'var(--muted)'}}/></td>
                      </tr>
                    );
                  })
                }
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
