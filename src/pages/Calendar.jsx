import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Topbar from '../components/Topbar';

const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const events = [
  { date: '2026-06-08', label: 'Measurement — Ajay Pillai', color: 'var(--blue)', bg: '#dbeafe' },
  { date: '2026-06-09', label: 'Installation — Priya Sharma', color: 'var(--green)', bg: '#dcfce7' },
  { date: '2026-06-10', label: 'Follow-up — Meena Joshi', color: 'var(--amber)', bg: '#fef3c7' },
  { date: '2026-06-12', label: 'Delivery — Sunita Rao', color: 'var(--accent)', bg: '#fef9c3' },
  { date: '2026-06-14', label: 'Measurement — Vikram Shah', color: 'var(--blue)', bg: '#dbeafe' },
  { date: '2026-06-15', label: 'Payment due — Suresh K.', color: 'var(--red)', bg: '#fee2e2' },
];

export default function Calendar() {
  const [current, setCurrent] = useState(new Date(2026, 5, 1));
  const year = current.getFullYear(), month = current.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prev = () => setCurrent(new Date(year, month - 1, 1));
  const next = () => setCurrent(new Date(year, month + 1, 1));
  const getEvents = (d) => events.filter(e => e.date === `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`);

  return (
    <div style={{ display:'flex',flexDirection:'column',height:'100vh' }}>
      <Topbar title="Calendar" action="Add Event" />
      <div style={{ flex:1,overflowY:'auto',padding:'20px 24px',background:'var(--bg)' }}>
        <div style={{ display:'grid',gridTemplateColumns:'1fr 300px',gap:20,alignItems:'start' }}>
          <div className="card">
            <div style={{ padding:'16px 20px',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'space-between' }}>
              <button className="btn-ghost" onClick={prev} style={{padding:'6px 10px'}}><ChevronLeft size={16}/></button>
              <div className="font-display" style={{fontSize:18,fontWeight:700}}>{MONTHS[month]} {year}</div>
              <button className="btn-ghost" onClick={next} style={{padding:'6px 10px'}}><ChevronRight size={16}/></button>
            </div>
            <div style={{ padding:16 }}>
              <div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:4,marginBottom:8}}>
                {DAYS.map(d=><div key={d} style={{textAlign:'center',fontSize:12,fontWeight:600,color:'var(--muted)',padding:'6px 0'}}>{d}</div>)}
              </div>
              <div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:4}}>
                {Array(firstDay).fill(null).map((_,i)=><div key={`e${i}`}/>)}
                {Array.from({length:daysInMonth},(_,i)=>i+1).map(d=>{
                  const dayEvents = getEvents(d);
                  const isToday = d===8 && month===5 && year===2026;
                  return (
                    <div key={d} style={{ minHeight:72,background:isToday?'#fef9c3':'#fff',border:`1px solid ${isToday?'var(--accent)':'var(--border)'}`,borderRadius:8,padding:'6px 8px',cursor:'pointer' }}
                      onMouseEnter={e=>!isToday&&(e.currentTarget.style.background='var(--bg3)')}
                      onMouseLeave={e=>!isToday&&(e.currentTarget.style.background='#fff')}>
                      <div style={{fontSize:13,fontWeight:isToday?700:400,color:isToday?'var(--accent)':'var(--text)',marginBottom:4}}>{d}</div>
                      {dayEvents.map((ev,i)=><div key={i} style={{fontSize:10,background:ev.bg,color:ev.color,borderRadius:4,padding:'2px 5px',marginBottom:2,fontWeight:500,overflow:'hidden',whiteSpace:'nowrap',textOverflow:'ellipsis'}}>{ev.label}</div>)}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="card">
            <div style={{padding:'14px 18px',borderBottom:'1px solid var(--border)'}}>
              <div className="font-display" style={{fontSize:15,fontWeight:600}}>Upcoming Events</div>
            </div>
            {events.map((ev,i)=>(
              <div key={i} style={{padding:'12px 18px',borderBottom:'1px solid rgba(0,0,0,0.05)',display:'flex',gap:12,alignItems:'flex-start'}}>
                <div style={{width:6,height:6,borderRadius:'50%',background:ev.color,marginTop:6,flexShrink:0}}/>
                <div>
                  <div style={{fontSize:14,fontWeight:500}}>{ev.label}</div>
                  <div style={{fontSize:12,color:'var(--muted)',marginTop:2}}>{ev.date}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
