import { useState, useEffect } from 'react';
import { Plus, Check, Trash2, X } from 'lucide-react';
import Topbar from '../components/Topbar';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { ALL_PAGES } from '../config/pages';

// ─── Change Password ──────────────────────────────────────────────────────────
function ChangePasswordSection() {
  const [form, setForm] = useState({ currentPassword:'', newPassword:'', confirm:'' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  const handle = async () => {
    setError(''); setSuccess(false);
    if (!form.currentPassword || !form.newPassword) { setError('All fields required.'); return; }
    if (form.newPassword !== form.confirm) { setError('Passwords do not match.'); return; }
    if (form.newPassword.length < 6) { setError('Min 6 characters.'); return; }
    setSaving(true);
    try {
      await api.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      setSuccess(true);
      setForm({ currentPassword:'', newPassword:'', confirm:'' });
    } catch(e) { setError(e.message); }
    finally { setSaving(false); }
  };

  return (
    <div style={{ maxWidth:420, display:'flex', flexDirection:'column', gap:16 }}>
      {[['currentPassword','Current Password'],['newPassword','New Password'],['confirm','Confirm New Password']].map(([k,l]) => (
        <div key={k}><label>{l}</label><input type="password" value={form[k]} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))} placeholder={l} style={{width:'100%'}}/></div>
      ))}
      {error && <div style={{fontSize:13,color:'var(--red)',background:'#fee2e2',borderRadius:6,padding:'8px 12px'}}>{error}</div>}
      {success && <div style={{fontSize:13,color:'var(--green)',background:'#dcfce7',borderRadius:6,padding:'8px 12px'}}>✓ Password changed successfully!</div>}
      <button className="btn-primary" style={{alignSelf:'flex-start'}} onClick={handle} disabled={saving}>{saving?'Saving...':<><Check size={14}/> Change Password</>}</button>
    </div>
  );
}

// ─── Role Management ──────────────────────────────────────────────────────────
function RolesSection() {
  const [roles, setRoles] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState(null);
  const [showNewRole, setShowNewRole] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const SECTIONS_ORDER = ['Core','Finance','Team','System'];

  const load = () => {
    setLoading(true);
    Promise.all([api.getRoles(), api.getUsers()])
      .then(([r,u]) => { setRoles(r); setUsers(u); })
      .catch(console.error)
      .finally(()=>setLoading(false));
  };

  useEffect(()=>{ load(); },[]);

  const getPerms = (role) => {
    const p = typeof role.permissions==='string' ? JSON.parse(role.permissions) : role.permissions;
    return p || {};
  };

  const togglePage = async (role, pageKey) => {
    if (role.name==='Admin') return;
    const perms = getPerms(role);
    const pages = perms.pages || [];
    const newPages = pages.includes(pageKey) ? pages.filter(p=>p!==pageKey) : [...pages, pageKey];
    const newPerms = { ...perms, pages: newPages };
    setSaving(true);
    try {
      await api.updateRole(role.id, { name: role.name, permissions: newPerms });
      setRoles(prev => prev.map(r => r.id===role.id ? {...r, permissions: JSON.stringify(newPerms)} : r));
      if (selectedRole?.id===role.id) setSelectedRole({...selectedRole, permissions: JSON.stringify(newPerms)});
    } catch(e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const handleCreateRole = async () => {
    setError('');
    if (!newRoleName.trim()) return;
    setSaving(true);
    try {
      await api.createRole({ name: newRoleName, permissions: { pages: ['dashboard'] } });
      load();
      setShowNewRole(false);
      setNewRoleName('');
    } catch(e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const handleDeleteRole = async (role) => {
    if (!confirm(`Delete role "${role.name}"? Any staff with this role must be reassigned first.`)) return;
    try {
      await api.deleteRole(role.id);
      if (selectedRole?.id===role.id) setSelectedRole(null);
      load();
    } catch(e) { alert(e.message); }
  };

  if (loading) return <div style={{color:'var(--muted)'}}>Loading roles...</div>;

  const sel = selectedRole ? roles.find(r=>r.id===selectedRole.id) || selectedRole : null;
  const selPerms = sel ? getPerms(sel) : null;
  const isAdmin = sel?.name==='Admin';

  return (
    <div style={{display:'flex',gap:20,height:'calc(100vh - 180px)'}}>
      {/* Role list */}
      <div style={{width:220,flexShrink:0,display:'flex',flexDirection:'column',gap:8}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:4}}>
          <div style={{fontSize:12,color:'var(--muted)',fontWeight:600,textTransform:'uppercase',letterSpacing:0.7}}>Roles</div>
          <button className="btn-ghost" style={{fontSize:11,padding:'4px 10px'}} onClick={()=>setShowNewRole(true)}><Plus size={12}/> New Role</button>
        </div>

        {showNewRole && (
          <div style={{display:'flex',gap:6,marginBottom:4}}>
            <input value={newRoleName} onChange={e=>setNewRoleName(e.target.value)} placeholder="Role name" style={{flex:1,fontSize:13}} autoFocus onKeyDown={e=>e.key==='Enter'&&handleCreateRole()}/>
            <button className="btn-primary" style={{padding:'6px 10px',fontSize:12}} onClick={handleCreateRole} disabled={saving}><Check size={13}/></button>
            <button className="btn-ghost" style={{padding:'6px 10px'}} onClick={()=>{setShowNewRole(false);setNewRoleName('')}}><X size={13}/></button>
          </div>
        )}

        {roles.map(role => {
          const staffCount = users.filter(u=>u.role===role.name).length;
          const isSelected = selectedRole?.id===role.id;
          return (
            <div key={role.id} onClick={()=>setSelectedRole(role)} style={{padding:'10px 14px',borderRadius:8,cursor:'pointer',border:`1.5px solid ${isSelected?'var(--accent)':'var(--border)'}`,background:isSelected?'#fef9c3':'#fff',display:'flex',alignItems:'center',gap:8,transition:'all 0.15s'}}>
              <div style={{flex:1}}>
                <div style={{fontSize:14,fontWeight:600,color:isSelected?'var(--accent)':'var(--text)'}}>{role.name}</div>
                <div style={{fontSize:11,color:'var(--muted)'}}>{staffCount} staff</div>
              </div>
              {role.name!=='Admin' && (
                <button onClick={e=>{e.stopPropagation();handleDeleteRole(role);}} style={{background:'none',border:'none',cursor:'pointer',color:'var(--muted)',padding:2}} title="Delete role">
                  <Trash2 size={13}/>
                </button>
              )}
            </div>
          );
        })}
        {error && <div style={{fontSize:12,color:'var(--red)',marginTop:4}}>{error}</div>}
      </div>

      {/* Page permissions */}
      <div style={{flex:1,overflowY:'auto'}}>
        {!sel ? (
          <div style={{padding:40,textAlign:'center',color:'var(--muted)',fontSize:14}}>Select a role to manage its permissions</div>
        ) : (
          <div style={{display:'flex',flexDirection:'column',gap:20}}>
            <div style={{display:'flex',alignItems:'center',gap:12}}>
              <div className="font-display" style={{fontSize:18,fontWeight:700}}>{sel.name}</div>
              {isAdmin && <span className="badge badge-gold">Full Access — Cannot be restricted</span>}
            </div>

            {isAdmin ? (
              <div style={{background:'#fef9c3',border:'1px solid var(--accent)',borderRadius:10,padding:16,fontSize:14}}>
                Admin role has access to all pages and features. This cannot be changed.
              </div>
            ) : (
              <>
                <div style={{fontSize:13,color:'var(--muted)'}}>
                  Toggle which pages this role can access. Staff with this role will only see allowed pages in their sidebar and will be blocked if they try to access restricted URLs directly.
                </div>
                {SECTIONS_ORDER.map(section => {
                  const sectionPages = ALL_PAGES.filter(p=>p.section===section && p.key!=='settings');
                  return (
                    <div key={section}>
                      <div style={{fontSize:11,textTransform:'uppercase',letterSpacing:1,color:'var(--muted)',fontWeight:600,marginBottom:8}}>{section}</div>
                      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8}}>
                        {sectionPages.map(page => {
                          const allowed = (selPerms?.pages||[]).includes(page.key);
                          return (
                            <div key={page.key} onClick={()=>togglePage(sel,page.key)} style={{padding:'12px 14px',borderRadius:8,cursor:'pointer',border:`1.5px solid ${allowed?'var(--green)':'var(--border)'}`,background:allowed?'#dcfce7':'#fff',display:'flex',alignItems:'center',gap:10,transition:'all 0.15s',opacity:saving?0.6:1}}>
                              <div style={{width:18,height:18,borderRadius:4,border:`1.5px solid ${allowed?'var(--green)':'var(--border)'}`,background:allowed?'var(--green)':'#fff',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                                {allowed && <Check size={11} color="#fff" strokeWidth={3}/>}
                              </div>
                              <span style={{fontSize:13,fontWeight:allowed?600:400,color:allowed?'var(--green)':'var(--text)'}}>{page.label}</span>
                            </div>
                          );
                        })}
                        {/* Settings always visible */}
                        {section==='System' && (
                          <div style={{padding:'12px 14px',borderRadius:8,border:'1.5px solid var(--green)',background:'#dcfce7',display:'flex',alignItems:'center',gap:10,opacity:0.6}}>
                            <div style={{width:18,height:18,borderRadius:4,background:'var(--green)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                              <Check size={11} color="#fff" strokeWidth={3}/>
                            </div>
                            <span style={{fontSize:13,fontWeight:600,color:'var(--green)'}}>Settings</span>
                            <span style={{fontSize:10,color:'var(--muted)',marginLeft:'auto'}}>Always on</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </>
            )}

            {/* Staff in this role */}
            <div>
              <div style={{fontSize:11,textTransform:'uppercase',letterSpacing:1,color:'var(--muted)',fontWeight:600,marginBottom:8}}>Staff with this role ({users.filter(u=>u.role===sel.name).length})</div>
              <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                {users.filter(u=>u.role===sel.name).map(u=>(
                  <div key={u.id} style={{padding:'6px 12px',background:'#fff',border:'1px solid var(--border)',borderRadius:20,fontSize:13,display:'flex',alignItems:'center',gap:8}}>
                    <div style={{width:24,height:24,borderRadius:'50%',background:'#fef9c3',color:'var(--accent)',fontSize:9,fontWeight:700,display:'flex',alignItems:'center',justifyContent:'center'}}>
                      {u.name.split(' ').map(n=>n[0]).join('')}
                    </div>
                    {u.name}
                  </div>
                ))}
                {users.filter(u=>u.role===sel.name).length===0 && <span style={{fontSize:13,color:'var(--muted)'}}>No staff assigned to this role yet.</span>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Users Management ─────────────────────────────────────────────────────────
function UsersSection() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name:'', email:'', password:'', phone:'', role_id:'' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [resetModal, setResetModal] = useState(null);
  const [newPassword, setNewPassword] = useState('');

  const load = () => {
    Promise.all([api.getUsers(), api.getRoles()])
      .then(([u,r])=>{ setUsers(u); setRoles(r); })
      .catch(console.error)
      .finally(()=>setLoading(false));
  };

  useEffect(()=>{ load(); },[]);

  const handleCreate = async () => {
    setError('');
    if (!form.name||!form.email||!form.password||!form.role_id) { setError('All fields are required.'); return; }
    setSaving(true);
    try {
      await api.createUser(form);
      load(); setShowModal(false);
      setForm({ name:'', email:'', password:'', phone:'', role_id:'' });
    } catch(e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (u) => {
    if (!confirm(`Delete ${u.name}? This cannot be undone.`)) return;
    try { await api.deleteUser(u.id); load(); }
    catch(e) { alert(e.message); }
  };

  const handleToggleActive = async (u) => {
    await api.updateUser(u.id, { name:u.name, phone:u.phone, role_id:u.role_id, is_active:!u.is_active });
    setUsers(prev=>prev.map(x=>x.id===u.id?{...x,is_active:!x.is_active}:x));
  };

  const handleResetPassword = async () => {
    if (!newPassword||newPassword.length<6) { alert('Min 6 characters'); return; }
    await api.resetPassword(resetModal.id, { newPassword });
    setResetModal(null); setNewPassword('');
  };

  if (loading) return <div style={{color:'var(--muted)'}}>Loading staff...</div>;

  return (
    <div style={{display:'flex',flexDirection:'column',gap:12}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
        <div style={{fontSize:14,color:'var(--muted)'}}>{users.length} staff members</div>
        <button className="btn-primary" onClick={()=>setShowModal(true)}><Plus size={14}/> Add Staff</button>
      </div>

      {users.map(u=>(
        <div key={u.id} style={{display:'flex',alignItems:'center',gap:14,padding:'14px 18px',background:'#fff',border:'1px solid var(--border)',borderRadius:10,opacity:u.is_active?1:0.55}}>
          <div style={{width:38,height:38,borderRadius:'50%',background:'#fef9c3',border:'1.5px solid var(--accent)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:13,fontWeight:700,color:'var(--accent)',flexShrink:0}}>
            {u.name.split(' ').map(n=>n[0]).join('')}
          </div>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:15,fontWeight:600}}>{u.name} {u.id===currentUser?.id&&<span style={{fontSize:11,color:'var(--muted)'}}>(you)</span>}</div>
            <div style={{fontSize:13,color:'var(--muted)'}}>{u.email}{u.phone?` · ${u.phone}`:''}</div>
          </div>
          <span className="badge badge-gold">{u.role}</span>
          <span className={`badge ${u.is_active?'badge-green':'badge-red'}`}>{u.is_active?'Active':'Inactive'}</span>
          <button className="btn-ghost" style={{fontSize:12}} onClick={()=>{setResetModal(u);setNewPassword('');}}>Reset Password</button>
          {u.id!==currentUser?.id && <>
            <button className="btn-ghost" style={{fontSize:12}} onClick={()=>handleToggleActive(u)}>{u.is_active?'Deactivate':'Activate'}</button>
            <button onClick={()=>handleDelete(u)} style={{background:'none',border:'none',cursor:'pointer',color:'var(--red)',padding:4}} title="Delete user"><Trash2 size={14}/></button>
          </>}
        </div>
      ))}

      {showModal && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.4)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:100}}>
          <div style={{background:'#fff',border:'1px solid var(--border)',borderRadius:14,padding:28,width:480}}>
            <div className="font-display" style={{fontSize:17,fontWeight:700,marginBottom:20}}>Add Staff Member</div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
              {[['name','Full Name','text'],['email','Email','email'],['password','Password','password'],['phone','Phone (optional)','text']].map(([k,p,t])=>(
                <div key={k}><label>{p}</label><input type={t} value={form[k]} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))} placeholder={p} style={{width:'100%'}}/></div>
              ))}
            </div>
            <div style={{marginTop:16}}>
              <label>Role</label>
              <select value={form.role_id} onChange={e=>setForm(f=>({...f,role_id:e.target.value}))} style={{width:'100%'}}>
                <option value="">Select role...</option>
                {roles.filter(r=>r.name!=='Admin').map(r=><option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
            {error&&<div style={{marginTop:12,fontSize:13,color:'var(--red)',background:'#fee2e2',borderRadius:6,padding:'8px 12px'}}>{error}</div>}
            <div style={{display:'flex',gap:10,marginTop:24,justifyContent:'flex-end'}}>
              <button className="btn-ghost" onClick={()=>{setShowModal(false);setError('');}}>Cancel</button>
              <button className="btn-primary" onClick={handleCreate} disabled={saving}>{saving?'Creating...':<><Plus size={14}/> Create Staff</>}</button>
            </div>
          </div>
        </div>
      )}

      {resetModal&&(
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.4)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:100}}>
          <div style={{background:'#fff',border:'1px solid var(--border)',borderRadius:14,padding:28,width:380}}>
            <div className="font-display" style={{fontSize:17,fontWeight:700,marginBottom:6}}>Reset Password</div>
            <div style={{fontSize:13,color:'var(--muted)',marginBottom:16}}>For {resetModal.name}</div>
            <label>New Password</label>
            <input type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} placeholder="Min 6 characters" style={{width:'100%'}}/>
            <div style={{display:'flex',gap:10,marginTop:20,justifyContent:'flex-end'}}>
              <button className="btn-ghost" onClick={()=>setResetModal(null)}>Cancel</button>
              <button className="btn-primary" onClick={handleResetPassword}><Check size={14}/> Reset</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Settings ────────────────────────────────────────────────────────────
export default function Settings() {
  const { user } = useAuth();
  const isAdmin = user?.permissions?.all;

  const sections = isAdmin
    ? ['Users & Roles', 'Page Permissions', 'Change Password']
    : ['Change Password'];

  const [active, setActive] = useState(sections[0]);

  return (
    <div style={{display:'flex',flexDirection:'column',height:'100vh'}}>
      <Topbar title="Settings"/>
      <div style={{flex:1,overflow:'hidden',display:'flex',background:'var(--bg)'}}>
        <div style={{width:200,background:'#fff',borderRight:'1px solid var(--border)',padding:'12px 0',flexShrink:0}}>
          {sections.map(s=>(
            <div key={s} onClick={()=>setActive(s)} style={{padding:'10px 18px',cursor:'pointer',fontSize:14,fontWeight:active===s?600:400,color:active===s?'var(--accent)':'var(--text)',background:active===s?'#fef9c3':'transparent',borderRight:active===s?'2px solid var(--accent)':'2px solid transparent',transition:'all 0.15s'}}>{s}</div>
          ))}
        </div>
        <div style={{flex:1,overflowY:'auto',padding:28}}>
          <div className="font-display" style={{fontSize:18,fontWeight:700,marginBottom:24}}>{active}</div>
          {active==='Users & Roles' && <UsersSection/>}
          {active==='Page Permissions' && <RolesSection/>}
          {active==='Change Password' && <ChangePasswordSection/>}
        </div>
      </div>
    </div>
  );
}
