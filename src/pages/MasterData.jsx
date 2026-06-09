import { useState } from 'react';
import { Plus } from 'lucide-react';
import Topbar from '../components/Topbar';

const sections = {
  'Curtain Types': ['Direct Pipe with Extra Stitch','Plane Tape / Rings Style','Plane Loop Design','American Pleats / 3 Pleats','Eyelet','Ripple Fold','Pencil Pleats','Roman Blind'],
  'Fabric Widths': ['48"','54"','108"','120"'],
  'Lining Types': ['None','Normal','Heavy','Blackout'],
  'Room Types': ['Master Bedroom','Kids Room','Kitchen','Balcony','Hall','Dining Room','Living Room','Lounge','Bedroom 2','Bedroom 3'],
  'Payment Methods': ['Cash','UPI','Bank Transfer','Cheque'],
  'Lead Sources': ['Walk-in','Referral','Instagram','WhatsApp','Other'],
  'Order Statuses': ['New','Advance Paid','Material Ordered','Stitching','Installation','Completed','Cancelled'],
  'Employee Roles': ['Admin','Sales','Measurement','Tailor','Installation','Accounts'],
};

export default function MasterData() {
  const [active, setActive] = useState('Curtain Types');
  return (
    <div style={{display:'flex',flexDirection:'column',height:'100vh'}}>
      <Topbar title="Master Data" />
      <div style={{flex:1,overflow:'hidden',display:'flex',background:'var(--bg)'}}>
        <div style={{width:220,background:'#fff',borderRight:'1px solid var(--border)',overflowY:'auto',padding:'12px 0'}}>
          {Object.keys(sections).map(k=>(
            <div key={k} onClick={()=>setActive(k)} style={{padding:'10px 18px',cursor:'pointer',fontSize:14,fontWeight:active===k?600:400,color:active===k?'var(--accent)':'var(--text)',background:active===k?'#fef9c3':'transparent',borderRight:active===k?'2px solid var(--accent)':'2px solid transparent',transition:'all 0.15s'}}>
              {k}
            </div>
          ))}
        </div>
        <div style={{flex:1,overflowY:'auto',padding:24}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
            <div className="font-display" style={{fontSize:18,fontWeight:700}}>{active}</div>
            <button className="btn-primary"><Plus size={14}/> Add Item</button>
          </div>
          <div className="card" style={{overflow:'visible'}}>
            {sections[active].map((item,i)=>(
              <div key={i} style={{padding:'13px 18px',borderBottom:'1px solid rgba(0,0,0,0.05)',display:'flex',alignItems:'center',justifyContent:'space-between',background:'#fff'}}>
                <div style={{fontSize:15}}>{item}</div>
                <div style={{display:'flex',gap:8}}>
                  <button className="btn-ghost" style={{padding:'4px 10px',fontSize:12}}>Edit</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
