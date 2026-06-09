import Topbar from '../components/Topbar';
export default function Placeholder({ title }) {
  return (
    <div style={{display:'flex',flexDirection:'column',height:'100vh'}}>
      <Topbar title={title} />
      <div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column',gap:14,background:'var(--bg)'}}>
        <div style={{fontSize:48,opacity:0.2}}>🚧</div>
        <div className="font-display" style={{fontSize:20,fontWeight:600,color:'var(--muted)'}}>{title}</div>
        <div style={{fontSize:14,color:'var(--muted)'}}>This module is coming soon.</div>
      </div>
    </div>
  );
}
