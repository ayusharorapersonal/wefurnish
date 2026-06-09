import { useState } from 'react';
import { Plus, Download } from 'lucide-react';
import Topbar from '../components/Topbar';

const invoices = [
  { id:'INV-001', customer:'Priya Sharma', project:'PRJ-001', amount:42000, paid:15000, due:27000, date:'01 Jun 2026', dueDate:'15 Jun 2026', status:'Partial' },
  { id:'INV-002', customer:'Ramesh Gupta', project:'PRJ-002', amount:28500, paid:28500, due:0, date:'10 Jun 2026', dueDate:'10 Jun 2026', status:'Paid' },
  { id:'INV-003', customer:'Meena Joshi', project:'PRJ-003', amount:95000, paid:30000, due:65000, date:'03 Jun 2026', dueDate:'20 Jun 2026', status:'Partial' },
  { id:'INV-004', customer:'Suresh K.', project:'PRJ-006', amount:22000, paid:0, due:22000, date:'01 Jun 2026', dueDate:'07 Jun 2026', status:'Overdue' },
];

export default function Billing() {
  const totalDue = invoices.reduce((a,b)=>a+b.due,0);
  const totalPaid = invoices.reduce((a,b)=>a+b.paid,0);
  return (
    <div style={{display:'flex',flexDirection:'column',height:'100vh'}}>
      <Topbar title="Billing & Invoices" action="New Invoice" />
      <div style={{flex:1,overflowY:'auto',padding:'20px 24px',background:'var(--bg)'}}>
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:14,marginBottom:20}}>
          {[
            {label:'Total Invoiced',value:`₹${(totalDue+totalPaid).toLocaleString()}`,color:'var(--text)'},
            {label:'Total Collected',value:`₹${totalPaid.toLocaleString()}`,color:'var(--green)'},
            {label:'Outstanding',value:`₹${totalDue.toLocaleString()}`,color:'var(--red)'},
            {label:'Overdue',value:`₹22,000`,color:'var(--red)'},
          ].map(s=>(
            <div key={s.label} style={{background:'#fff',border:'1px solid var(--border)',borderRadius:12,padding:'16px 18px',boxShadow:'var(--shadow)'}}>
              <div style={{fontSize:11,color:'var(--muted)',textTransform:'uppercase',letterSpacing:0.8,marginBottom:6,fontWeight:600}}>{s.label}</div>
              <div className="font-display" style={{fontSize:26,fontWeight:700,color:s.color}}>{s.value}</div>
            </div>
          ))}
        </div>
        <div className="card">
          <table style={{width:'100%',borderCollapse:'collapse'}}>
            <thead><tr>{['Invoice ID','Customer','Project','Amount','Paid','Balance','Invoice Date','Due Date','Status',''].map(h=><th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {invoices.map(inv=>(
                <tr key={inv.id}>
                  <td style={{fontWeight:600,color:'var(--accent)'}}>{inv.id}</td>
                  <td style={{fontWeight:500}}>{inv.customer}</td>
                  <td style={{color:'var(--muted)'}}>{inv.project}</td>
                  <td style={{fontWeight:600}}>₹{inv.amount.toLocaleString()}</td>
                  <td style={{color:'var(--green)',fontWeight:500}}>₹{inv.paid.toLocaleString()}</td>
                  <td style={{color:inv.due>0?'var(--red)':'var(--green)',fontWeight:600}}>{inv.due>0?`₹${inv.due.toLocaleString()}`:'✓ Cleared'}</td>
                  <td style={{color:'var(--muted)'}}>{inv.date}</td>
                  <td style={{color:inv.status==='Overdue'?'var(--red)':'var(--muted)'}}>{inv.dueDate}</td>
                  <td><span className={`badge ${inv.status==='Paid'?'badge-green':inv.status==='Overdue'?'badge-red':'badge-amber'}`}>{inv.status}</span></td>
                  <td><button className="btn-ghost" style={{padding:'4px 10px',fontSize:12}}><Download size={12}/> PDF</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
