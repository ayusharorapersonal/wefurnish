import { useState, useEffect } from 'react';
import Topbar from '../components/Topbar';
import { api } from '../api';

export default function KPI() {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getAllTasks(), api.getUsers()])
      .then(([t, u]) => { setTasks(t); setUsers(u); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const kpi = users.map(u => {
    const userTasks = tasks.filter(t => t.assigned_to === u.id);
    const done = userTasks.filter(t => t.status === 'Done').length;
    const total = userTasks.length;
    const score = total > 0 ? Math.round((done / total) * 100) : 0;
    return { ...u, total, done, pending: total - done, score };
  }).filter(u => u.role !== 'Admin');

  if (loading) return (
    <div style={{display:'flex',flexDirection:'column',height:'100vh'}}>
      <Topbar title="KPI / KRA"/>
      <div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',color:'var(--muted)'}}>Loading KPI data...</div>
    </div>
  );

  return (
    <div style={{display:'flex',flexDirection:'column',height:'100vh'}}>
      <Topbar title="KPI / KRA"/>
      <div style={{flex:1,overflowY:'auto',padding:'20px 24px',background:'var(--bg)'}}>
        {kpi.length === 0 ? (
          <div style={{padding:60,textAlign:'center',color:'var(--muted)'}}>
            <div style={{fontSize:40,marginBottom:12}}>📊</div>
            <div style={{fontSize:16,fontWeight:600,marginBottom:8}}>No data yet</div>
            <div style={{fontSize:14}}>KPI scores will appear here as tasks are assigned and completed.</div>
          </div>
        ) : (
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
            {kpi.map(k => (
              <div key={k.id} className="card" style={{padding:22}}>
                <div style={{display:'flex',alignItems:'center',gap:14,marginBottom:18}}>
                  <div style={{width:46,height:46,borderRadius:'50%',background:'#fef9c3',border:'1.5px solid var(--accent)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:15,fontWeight:700,color:'var(--accent)',flexShrink:0}}>
                    {k.name.split(' ').map(n=>n[0]).join('')}
                  </div>
                  <div style={{flex:1}}>
                    <div style={{fontSize:16,fontWeight:700}}>{k.name}</div>
                    <div style={{fontSize:13,color:'var(--muted)'}}>{k.role}</div>
                  </div>
                  <div style={{textAlign:'right'}}>
                    <div className="font-display" style={{fontSize:30,fontWeight:700,color:k.score>=80?'var(--green)':k.score>=60?'var(--amber)':'var(--red)'}}>{k.score}%</div>
                    <div style={{fontSize:11,color:'var(--muted)'}}>completion rate</div>
                  </div>
                </div>

                <div style={{height:6,background:'var(--bg4)',borderRadius:3,marginBottom:18}}>
                  <div style={{height:6,borderRadius:3,background:k.score>=80?'var(--green)':k.score>=60?'var(--accent)':'var(--red)',width:`${k.score}%`,transition:'width 0.5s'}}/>
                </div>

                <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10}}>
                  {[
                    {label:'Total Tasks',value:k.total,color:'var(--text)'},
                    {label:'Done',value:k.done,color:'var(--green)'},
                    {label:'Pending',value:k.pending,color:k.pending>0?'var(--amber)':'var(--muted)'},
                  ].map(s=>(
                    <div key={s.label} style={{background:'var(--bg3)',borderRadius:8,padding:'10px 12px',textAlign:'center'}}>
                      <div style={{fontSize:10,color:'var(--muted)',textTransform:'uppercase',letterSpacing:0.7,marginBottom:4,fontWeight:600}}>{s.label}</div>
                      <div className="font-display" style={{fontSize:20,fontWeight:700,color:s.color}}>{s.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
