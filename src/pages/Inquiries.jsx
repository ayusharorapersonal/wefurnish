import { useState, useEffect } from 'react';
import { Plus, Search, ArrowLeft, ChevronRight, Check, Trash2, Copy, MessageSquare, ChevronDown } from 'lucide-react';
import Topbar from '../components/Topbar';
import { api } from '../api';

// ─── Constants ────────────────────────────────────────────────────────────────
const INQ_STAGES = [
  { key: 'inquiry',     label: 'Customer Details' },
  { key: 'material',    label: 'Material Selection' },
  { key: 'measurement', label: 'Measurement' },
  { key: 'quotation',   label: 'Quotation' },
  { key: 'advance',     label: 'Advance Payment' },
];

const CURTAIN_TYPES = [
  'Direct Pipe with Extra Stitch','Plane Tape / Rings Style',
  'Plane Loop Design (Belt Included)','Plane Back Loop Stitching (Belt Included)',
  'American Pleats / 3 Pleats','Boy Plete with Tape/Ring',
  'Loop with Boy Plete','Eyelet','Ripple Fold','Pencil Pleats',
];
const FABRIC_WIDTHS = [48, 54, 108, 120];
const LENGTH_ADDON = {
  'Direct Pipe with Extra Stitch':[0.25,0.20],'Plane Tape / Rings Style':[0.25,0.20],
  'Plane Loop Design (Belt Included)':[0.45,0.35],'Plane Back Loop Stitching (Belt Included)':[0.45,0.35],
  'American Pleats / 3 Pleats':[0.35,0.20],'Boy Plete with Tape/Ring':[0.35,0.20],
  'Loop with Boy Plete':[0.40,0.30],'Eyelet':[0.20,0.30],'Ripple Fold':[0.30,0.40],'Pencil Pleats':[0.30,0.40],
};

function calcPieces(widthCm, fw, type) {
  const widthIn = widthCm / 2.54;
  if (type === 'Eyelet') return Math.ceil(widthIn / (fw === 48 ? 20 : 22));
  if (type === 'Ripple Fold') return Math.ceil(widthIn / (fw === 48 ? 18 : 20));
  const effective = fw === 54 ? fw * 0.95 : fw;
  return Math.ceil(widthIn / (effective / 2));
}
function calcLength(heightCm, type) {
  const h = heightCm / 100;
  const [c, t] = LENGTH_ADDON[type] || [0.25, 0.20];
  return { customer: +(h + c).toFixed(2), tailor: +(h + t).toFixed(2) };
}

const Field = ({ label, children }) => (
  <div><label>{label}</label>{children}</div>
);

// ─── Stage 1: Customer Details ────────────────────────────────────────────────
function CustomerDetailsStage({ inquiry, users, onNext }) {
  const [form, setForm] = useState({
    product_interest: inquiry.product_interest || '',
    notes: inquiry.notes || '',
    follow_up_date: inquiry.follow_up_date ? inquiry.follow_up_date.split('T')[0] : '',
    assigned_to: inquiry.assigned_to || '',
  });
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await api.updateInquiry(inquiry.id, { ...form, status: inquiry.status });
      onNext();
    } catch(e) { alert(e.message); }
    finally { setSaving(false); }
  };

  return (
    <div style={{ maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 12, padding: 20 }}>
        <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 14, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.8 }}>Customer</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 3 }}>NAME</div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>{inquiry.customer_name}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 3 }}>PHONE</div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>{inquiry.phone}</div>
          </div>
          {inquiry.email && <div>
            <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 3 }}>EMAIL</div>
            <div style={{ fontSize: 14 }}>{inquiry.email}</div>
          </div>}
        </div>
      </div>

      <Field label="Product Interest">
        <input value={form.product_interest} onChange={e => setForm(f => ({...f, product_interest: e.target.value}))} placeholder="e.g. Curtains for 3 BHK" style={{ width: '100%' }}/>
      </Field>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <Field label="Assign To">
          <select value={form.assigned_to} onChange={e => setForm(f => ({...f, assigned_to: e.target.value}))} style={{ width: '100%' }}>
            <option value="">Unassigned</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
          </select>
        </Field>
        <Field label="Follow-up Date">
          <input type="date" value={form.follow_up_date} onChange={e => setForm(f => ({...f, follow_up_date: e.target.value}))} style={{ width: '100%' }}/>
        </Field>
      </div>
      <Field label="Notes">
        <textarea value={form.notes} onChange={e => setForm(f => ({...f, notes: e.target.value}))} placeholder="Any additional notes..." style={{ width: '100%', background: 'var(--bg3)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: 7, padding: '8px 12px', fontSize: 14, fontFamily: 'DM Sans, sans-serif', minHeight: 70, resize: 'vertical', outline: 'none' }}/>
      </Field>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button className="btn-primary" onClick={save} disabled={saving}>
          {saving ? 'Saving...' : <>Save & Next: Material Selection <ChevronRight size={14}/></>}
        </button>
      </div>
    </div>
  );
}

// ─── Stage 2: Material Selection ──────────────────────────────────────────────
function MaterialStage({ inquiry, onNext }) {
  const [items, setItems] = useState(
    inquiry.materials?.length
      ? inquiry.materials.map(m => ({ ...m, id: m.id || Date.now() }))
      : [{ id: Date.now(), catalogue: '', fabric_name: '', color: '', fabric_width_inches: 54, price_per_meter: '' }]
  );
  const [saving, setSaving] = useState(false);

  const add = () => setItems(p => [...p, { id: Date.now(), catalogue: '', fabric_name: '', color: '', fabric_width_inches: 54, price_per_meter: '' }]);
  const remove = (id) => setItems(p => p.filter(i => i.id !== id));
  const update = (id, k, v) => setItems(p => p.map(i => i.id === id ? {...i, [k]: v} : i));

  const save = async () => {
    setSaving(true);
    try {
      await api.saveMaterials(inquiry.id, { materials: items });
      onNext();
    } catch(e) { alert(e.message); }
    finally { setSaving(false); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {items.map((item, idx) => (
        <div key={item.id} style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 12, padding: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 14 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent)' }}>Material {idx + 1}</span>
            {items.length > 1 && <button onClick={() => remove(item.id)} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}><Trash2 size={14}/></button>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
            <Field label="Catalogue Name"><input value={item.catalogue} onChange={e => update(item.id, 'catalogue', e.target.value)} placeholder="e.g. Summer 2026" style={{ width: '100%' }}/></Field>
            <Field label="Fabric Name"><input value={item.fabric_name} onChange={e => update(item.id, 'fabric_name', e.target.value)} placeholder="e.g. Beige Linen" style={{ width: '100%' }}/></Field>
            <Field label="Color"><input value={item.color} onChange={e => update(item.id, 'color', e.target.value)} placeholder="e.g. Cream" style={{ width: '100%' }}/></Field>
            <Field label="Fabric Width">
              <select value={item.fabric_width_inches} onChange={e => update(item.id, 'fabric_width_inches', Number(e.target.value))} style={{ width: '100%' }}>
                {FABRIC_WIDTHS.map(w => <option key={w} value={w}>{w}"</option>)}
              </select>
            </Field>
            <Field label="Price per Meter (₹)"><input type="number" value={item.price_per_meter} onChange={e => update(item.id, 'price_per_meter', e.target.value)} placeholder="0" style={{ width: '100%' }}/></Field>
          </div>
        </div>
      ))}
      <button className="btn-ghost" onClick={add} style={{ alignSelf: 'flex-start' }}><Plus size={13}/> Add Another Material</button>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button className="btn-primary" onClick={save} disabled={saving}>
          {saving ? 'Saving...' : <>Save & Next: Measurements <ChevronRight size={14}/></>}
        </button>
      </div>
    </div>
  );
}

// ─── Stage 3: Measurement ─────────────────────────────────────────────────────
function MeasurementStage({ inquiry, onNext }) {
  const [rooms, setRooms] = useState(
    inquiry.rooms?.length
      ? inquiry.rooms.map(r => ({
          id: r.id, name: r.room_name,
          windows: r.measurements?.map(m => ({
            id: m.id, label: m.window_label, height: String(m.height_cm || ''), width: String(m.width_cm || ''),
            type: m.curtain_type || 'Eyelet', fabricWidth: m.fabric_width_in || 54, lining: m.lining || 'None', notes: m.notes || ''
          })) || [{ id: Date.now(), label: 'W1', height: '', width: '', type: 'Eyelet', fabricWidth: 54, lining: 'None', notes: '' }]
        }))
      : [{ id: Date.now(), name: 'Living Room', windows: [{ id: Date.now()+1, label: 'W1', height: '', width: '', type: 'Eyelet', fabricWidth: 54, lining: 'None', notes: '' }] }]
  );
  const [saving, setSaving] = useState(false);
  const ROOMS_LIST = ['Living Room','Master Bedroom','Kids Room','Kitchen','Balcony','Hall','Dining Room','Bedroom 2','Others'];
  const LINING = ['None','Normal','Heavy','Blackout'];

  const addRoom = () => setRooms(p => [...p, { id: Date.now(), name: 'Bedroom', windows: [{ id: Date.now()+1, label: 'W1', height: '', width: '', type: 'Eyelet', fabricWidth: 54, lining: 'None', notes: '' }] }]);
  const removeRoom = (rid) => setRooms(p => p.filter(r => r.id !== rid));
  const updateRoom = (rid, k, v) => setRooms(p => p.map(r => r.id === rid ? {...r, [k]: v} : r));
  const addWindow = (rid) => setRooms(p => p.map(r => r.id !== rid ? r : { ...r, windows: [...r.windows, { id: Date.now(), label: `W${r.windows.length+1}`, height: '', width: '', type: 'Eyelet', fabricWidth: 54, lining: 'None', notes: '' }] }));
  const removeWindow = (rid, wid) => setRooms(p => p.map(r => r.id !== rid ? r : { ...r, windows: r.windows.filter(w => w.id !== wid) }));
  const updateWindow = (rid, wid, k, v) => setRooms(p => p.map(r => r.id !== rid ? r : { ...r, windows: r.windows.map(w => w.id !== wid ? w : {...w, [k]: v}) }));
  const copyWindow = (rid, wid) => setRooms(p => p.map(r => {
    if (r.id !== rid) return r;
    const src = r.windows.find(w => w.id === wid);
    return { ...r, windows: [...r.windows, {...src, id: Date.now(), label: src.label + "'"}] };
  }));

  const save = async () => {
    setSaving(true);
    try {
      const payload = rooms.map(room => ({
        room_name: room.name,
        windows: room.windows.map(w => {
          const h = parseFloat(w.height), wd = parseFloat(w.width);
          const ok = h > 0 && wd > 0;
          const pieces = ok ? calcPieces(wd, w.fabricWidth, w.type) : null;
          const len = ok ? calcLength(h, w.type) : null;
          return {
            label: w.label, height_cm: h || null, width_cm: wd || null,
            curtain_type: w.type, fabric_width_in: w.fabricWidth, lining: w.lining, notes: w.notes || null,
            pieces, fabric_customer: ok ? +(pieces * len.customer).toFixed(2) : null,
            fabric_tailor: ok ? +(pieces * len.tailor).toFixed(2) : null,
          };
        })
      }));
      await api.saveMeasurements(inquiry.id, { rooms: payload });
      onNext();
    } catch(e) { alert(e.message); }
    finally { setSaving(false); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 13, color: 'var(--muted)' }}>Enter measurements per room. Staff can update from mobile on site.</div>
        <button className="btn-ghost" onClick={addRoom}><Plus size={13}/> Add Room</button>
      </div>
      {rooms.map((room, ri) => (
        <div key={room.id} style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
          <div style={{ padding: '12px 16px', background: 'var(--bg3)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ background: '#fef9c3', color: 'var(--accent)', fontSize: 11, padding: '2px 8px', borderRadius: 4, fontWeight: 700 }}>Room {ri+1}</span>
            <select value={room.name} onChange={e => updateRoom(room.id, 'name', e.target.value)} style={{ background: 'transparent', border: 'none', color: 'var(--text)', fontSize: 14, fontWeight: 600, fontFamily: 'Syne, sans-serif', outline: 'none', cursor: 'pointer', flex: 1 }}>
              {ROOMS_LIST.map(r => <option key={r} style={{ background: '#fff' }}>{r}</option>)}
            </select>
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>{room.windows.length} window(s)</span>
            {rooms.length > 1 && <button onClick={() => removeRoom(room.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}><Trash2 size={13}/></button>}
          </div>
          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {room.windows.map(w => {
              const h = parseFloat(w.height), wd = parseFloat(w.width);
              const ok = h > 0 && wd > 0;
              const pieces = ok ? calcPieces(wd, w.fabricWidth, w.type) : null;
              const len = ok ? calcLength(h, w.type) : null;
              return (
                <div key={w.id} style={{ background: 'var(--bg3)', borderRadius: 8, padding: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                    <input value={w.label} onChange={e => updateWindow(room.id, w.id, 'label', e.target.value)} style={{ background: 'transparent', border: 'none', color: 'var(--accent)', fontSize: 13, fontWeight: 700, width: 80, padding: 0, outline: 'none' }}/>
                    <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
                      <button onClick={() => copyWindow(room.id, w.id)} className="btn-ghost" style={{ padding: '3px 8px', fontSize: 11 }}><Copy size={11}/> Copy</button>
                      {room.windows.length > 1 && <button onClick={() => removeWindow(room.id, w.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}><Trash2 size={13}/></button>}
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, marginBottom: ok ? 10 : 0 }}>
                    <Field label="Height (cm)"><input type="number" value={w.height} onChange={e => updateWindow(room.id, w.id, 'height', e.target.value)} placeholder="270" style={{ width: '100%' }}/></Field>
                    <Field label="Width (cm)"><input type="number" value={w.width} onChange={e => updateWindow(room.id, w.id, 'width', e.target.value)} placeholder="150" style={{ width: '100%' }}/></Field>
                    <Field label="Style">
                      <select value={w.type} onChange={e => updateWindow(room.id, w.id, 'type', e.target.value)} style={{ width: '100%' }}>
                        {CURTAIN_TYPES.map(t => <option key={t}>{t}</option>)}
                      </select>
                    </Field>
                    <Field label="Fabric Width">
                      <select value={w.fabricWidth} onChange={e => updateWindow(room.id, w.id, 'fabricWidth', Number(e.target.value))} style={{ width: '100%' }}>
                        {FABRIC_WIDTHS.map(fw => <option key={fw} value={fw}>{fw}"</option>)}
                      </select>
                    </Field>
                    <Field label="Lining">
                      <select value={w.lining} onChange={e => updateWindow(room.id, w.id, 'lining', e.target.value)} style={{ width: '100%' }}>
                        {LINING.map(l => <option key={l}>{l}</option>)}
                      </select>
                    </Field>
                  </div>
                  {ok && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                      {[
                        { label: 'Pieces', value: pieces, color: 'var(--blue)' },
                        { label: 'Length (Cust)', value: `${len.customer}m`, color: 'var(--accent)' },
                        { label: 'Fabric (Cust)', value: `${+(pieces*len.customer).toFixed(2)}m`, color: 'var(--green)' },
                        { label: 'Fabric (Tailor)', value: `${+(pieces*len.tailor).toFixed(2)}m`, color: 'var(--amber)' },
                      ].map(r => (
                        <div key={r.label} style={{ background: '#fff', borderRadius: 6, padding: '8px 10px', textAlign: 'center' }}>
                          <div style={{ fontSize: 9, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 3, fontWeight: 600 }}>{r.label}</div>
                          <div className="font-display" style={{ fontSize: 17, fontWeight: 700, color: r.color }}>{r.value}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            <button onClick={() => addWindow(room.id)} className="btn-ghost" style={{ alignSelf: 'flex-start', fontSize: 12 }}><Plus size={12}/> Add Window / Door</button>
          </div>
        </div>
      ))}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button className="btn-primary" onClick={save} disabled={saving}>
          {saving ? 'Saving...' : <>Save & Next: Quotation <ChevronRight size={14}/></>}
        </button>
      </div>
    </div>
  );
}

// ─── Stage 4: Quotation ───────────────────────────────────────────────────────
function QuotationStage({ inquiry, onNext }) {
  const allMeasurements = inquiry.rooms?.flatMap(room =>
    (room.measurements || []).map(m => ({
      room: room.room_name, window: m.window_label,
      type: m.curtain_type, pieces: m.pieces,
      fabricCust: Number(m.fabric_customer), fabricTail: Number(m.fabric_tailor),
    }))
  ) || [];
  const pricePerMeter = Number(inquiry.materials?.[0]?.price_per_meter || 0);
  const items = allMeasurements.filter(m => m.fabricCust);
  const total = items.reduce((a, b) => a + (b.fabricCust * pricePerMeter), 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {items.length === 0 ? (
        <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)', background: '#fff', borderRadius: 12, border: '1px solid var(--border)' }}>
          Complete measurements first to generate the quotation.
        </div>
      ) : (
        <>
          <div className="card">
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr>{['Room','Window','Style','Pieces','Fabric (m)','Rate/m','Total'].map(h => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {items.map((item, i) => {
                  const rowTotal = item.fabricCust * pricePerMeter;
                  return (
                    <tr key={i}>
                      <td style={{ fontWeight: 500 }}>{item.room}</td>
                      <td style={{ color: 'var(--muted)' }}>{item.window}</td>
                      <td style={{ fontSize: 12 }}>{item.type}</td>
                      <td style={{ textAlign: 'center', fontWeight: 600 }}>{item.pieces}</td>
                      <td style={{ color: 'var(--green)', fontWeight: 500 }}>{item.fabricCust}m</td>
                      <td>₹{pricePerMeter.toLocaleString('en-IN')}</td>
                      <td style={{ fontWeight: 700, color: 'var(--accent)' }}>₹{rowTotal.toLocaleString('en-IN')}</td>
                    </tr>
                  );
                })}
                <tr>
                  <td colSpan={6} style={{ textAlign: 'right', fontWeight: 700, fontSize: 15, background: 'var(--bg3)', padding: '14px 16px' }}>Grand Total</td>
                  <td style={{ fontWeight: 700, fontSize: 18, color: 'var(--accent)', background: 'var(--bg3)', padding: '14px 16px' }}>₹{total.toLocaleString('en-IN')}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn-ghost"><MessageSquare size={13}/> Send via WhatsApp</button>
              <button className="btn-ghost">Download PDF</button>
            </div>
            <button className="btn-primary" onClick={onNext}>
              Customer Approved → Collect Advance <ChevronRight size={14}/>
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Stage 5: Advance Payment ─────────────────────────────────────────────────
function AdvanceStage({ inquiry, onConverted }) {
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('Cash');
  const [date, setDate] = useState('');
  const [confirmedByAccountant, setConfirmedByAccountant] = useState(false);
  const [saving, setSaving] = useState(false);

  const handle = async () => {
    if (!amount) { alert('Enter advance amount'); return; }
    if (!confirmedByAccountant) { alert('Accountant must confirm before converting.'); return; }
    setSaving(true);
    try {
      // Record payment
      await api.createPayment({ project_id: inquiry.id, type: 'Advance', amount, method, payment_date: date });
      // Convert to project
      await api.convertInquiry(inquiry.id, { total_amount: amount, advance_paid: amount, assigned_to: inquiry.assigned_to });
      onConverted();
    } catch(e) { alert(e.message); }
    finally { setSaving(false); }
  };

  return (
    <div style={{ maxWidth: 500, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ background: '#dcfce7', border: '1px solid #86efac', borderRadius: 10, padding: 16, fontSize: 14, lineHeight: 1.6 }}>
        Once the accountant confirms the advance payment, this inquiry will automatically become an active <strong>Project</strong> and appear in the Projects section.
      </div>
      <Field label="Advance Amount (₹)">
        <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="e.g. 15000" style={{ width: '100%' }}/>
      </Field>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <Field label="Payment Method">
          <select value={method} onChange={e => setMethod(e.target.value)} style={{ width: '100%' }}>
            {['Cash','UPI','Bank Transfer','Cheque'].map(m => <option key={m}>{m}</option>)}
          </select>
        </Field>
        <Field label="Payment Date">
          <input type="date" value={date} onChange={e => setDate(e.target.value)} style={{ width: '100%' }}/>
        </Field>
      </div>
      <div onClick={() => setConfirmedByAccountant(p => !p)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 16, background: confirmedByAccountant ? '#dcfce7' : 'var(--bg3)', border: `1px solid ${confirmedByAccountant ? '#86efac' : 'var(--border)'}`, borderRadius: 10, cursor: 'pointer', transition: 'all 0.15s' }}>
        <div style={{ width: 22, height: 22, borderRadius: 5, border: `2px solid ${confirmedByAccountant ? 'var(--green)' : 'var(--border)'}`, background: confirmedByAccountant ? 'var(--green)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          {confirmedByAccountant && <Check size={13} color="#fff" strokeWidth={3}/>}
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600 }}>Confirmed by Accountant</div>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>Accountant has verified the payment was received</div>
        </div>
      </div>
      <button className="btn-primary" style={{ justifyContent: 'center', padding: '12px', fontSize: 15, opacity: (!amount || !confirmedByAccountant) ? 0.5 : 1 }}
        onClick={handle} disabled={saving || !amount || !confirmedByAccountant}>
        {saving ? 'Converting...' : '✓ Confirm & Convert to Project'}
      </button>
    </div>
  );
}

// ─── Inquiry Detail ───────────────────────────────────────────────────────────
function InquiryDetail({ inquiryId, users, onBack, onConverted }) {
  const [inquiry, setInquiry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeStage, setActiveStage] = useState('inquiry');

  const load = () => {
    setLoading(true);
    api.getProject(inquiryId)
      .then(data => { setInquiry(data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [inquiryId]);

  if (loading || !inquiry) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: 'var(--muted)' }}>Loading...</div>
  );

  const stageIndex = INQ_STAGES.findIndex(s => s.key === activeStage);

  const renderStage = () => {
    switch(activeStage) {
      case 'inquiry':     return <CustomerDetailsStage inquiry={inquiry} users={users} onNext={() => setActiveStage('material')}/>;
      case 'material':    return <MaterialStage inquiry={inquiry} onNext={() => { load(); setActiveStage('measurement'); }}/>;
      case 'measurement': return <MeasurementStage inquiry={inquiry} onNext={() => { load(); setActiveStage('quotation'); }}/>;
      case 'quotation':   return <QuotationStage inquiry={inquiry} onNext={() => setActiveStage('advance')}/>;
      case 'advance':     return <AdvanceStage inquiry={inquiry} onConverted={onConverted}/>;
      default:            return null;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {/* Header */}
      <div style={{ background: '#fff', borderBottom: '1px solid var(--border)', padding: '0 24px', height: 58, display: 'flex', alignItems: 'center', gap: 14, flexShrink: 0, boxShadow: 'var(--shadow)' }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
          <ArrowLeft size={16}/> Inquiries
        </button>
        <ChevronRight size={14} style={{ color: 'var(--muted)' }}/>
        <div className="font-display" style={{ fontSize: 16, fontWeight: 700 }}>{inquiry.customer_name}</div>
        <span className="badge badge-blue">Inquiry #{inquiry.id}</span>
        <div style={{ marginLeft: 'auto', fontSize: 13, color: 'var(--muted)' }}>
          📞 {inquiry.phone}
          {inquiry.assigned_to_name && <span style={{ marginLeft: 16 }}>👤 {inquiry.assigned_to_name}</span>}
        </div>
      </div>

      {/* Progress steps */}
      <div style={{ background: '#fff', borderBottom: '1px solid var(--border)', padding: '16px 24px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
          {INQ_STAGES.map((stage, i) => {
            const isDone = i < stageIndex;
            const isActive = i === stageIndex;
            return (
              <div key={stage.key} style={{ display: 'flex', alignItems: 'center', flex: i < INQ_STAGES.length - 1 ? 1 : 0 }}>
                <div onClick={() => setActiveStage(stage.key)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer', minWidth: 80 }}>
                  <div style={{ width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: isDone ? 'var(--green)' : isActive ? 'var(--accent)' : 'var(--bg4)', border: `2px solid ${isDone ? 'var(--green)' : isActive ? 'var(--accent)' : 'var(--border)'}`, marginBottom: 6, transition: 'all 0.2s' }}>
                    {isDone ? <Check size={14} color="#fff" strokeWidth={3}/> : <span style={{ fontSize: 12, fontWeight: 700, color: isActive ? '#fff' : 'var(--muted)' }}>{i+1}</span>}
                  </div>
                  <div style={{ fontSize: 11, fontWeight: isActive ? 700 : 400, color: isActive ? 'var(--accent)' : isDone ? 'var(--green)' : 'var(--muted)', textAlign: 'center', whiteSpace: 'nowrap' }}>{stage.label}</div>
                </div>
                {i < INQ_STAGES.length - 1 && (
                  <div style={{ flex: 1, height: 2, background: isDone ? 'var(--green)' : 'var(--bg4)', margin: '0 8px', marginBottom: 24, transition: 'background 0.2s' }}/>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Stage title */}
      <div style={{ padding: '16px 24px 0', flexShrink: 0 }}>
        <div className="font-display" style={{ fontSize: 18, fontWeight: 700 }}>{INQ_STAGES[stageIndex]?.label}</div>
        <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>Step {stageIndex + 1} of {INQ_STAGES.length}</div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', background: 'var(--bg)' }} className="fade-in">
        {renderStage()}
      </div>
    </div>
  );
}

// ─── Inquiries List ───────────────────────────────────────────────────────────
export default function Inquiries() {
  const [inquiries, setInquiries] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [showNewCust, setShowNewCust] = useState(false);
  const [form, setForm] = useState({ customer_id: '', assigned_to: '', product_interest: '', notes: '', follow_up_date: '' });
  const [newCust, setNewCust] = useState({ name: '', phone: '', email: '', source: 'Walk-in' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([api.getInquiries(), api.getCustomers(), api.getUsers()])
      .then(([i, c, u]) => { setInquiries(i); setCustomers(c); setUsers(u); })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  // Open selected inquiry
  if (selectedId) {
    return <InquiryDetail
      inquiryId={selectedId}
      users={users}
      onBack={() => { setSelectedId(null); load(); }}
      onConverted={() => { setSelectedId(null); load(); }}
    />;
  }

  const filtered = inquiries.filter(i => {
    const matchSearch = i.customer_name?.toLowerCase().includes(search.toLowerCase()) || i.phone?.includes(search);
    const matchStatus = statusFilter === 'All' || i.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleCreate = async () => {
    setError('');
    let custId = form.customer_id;
    setSaving(true);
    try {
      if (showNewCust) {
        if (!newCust.name || !newCust.phone) { setError('Customer name and phone required.'); setSaving(false); return; }
        const res = await api.createCustomer(newCust);
        custId = res.id;
      }
      if (!custId) { setError('Please select or add a customer.'); setSaving(false); return; }
      await api.createInquiry({ ...form, customer_id: custId });
      load();
      setShowModal(false);
      setForm({ customer_id: '', assigned_to: '', product_interest: '', notes: '', follow_up_date: '' });
      setShowNewCust(false);
      setNewCust({ name: '', phone: '', email: '', source: 'Walk-in' });
    } catch(e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const STATUS_COLORS = { 'New':'badge-blue','Follow-up':'badge-amber','Quotation Sent':'badge-gold','Converted':'badge-green','Lost':'badge-red' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <Topbar title="Inquiries" action="New Inquiry" onAction={() => setShowModal(true)}/>
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', background: 'var(--bg)' }}>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 20 }}>
          {[
            { label: 'Total', value: inquiries.length, color: 'var(--text)' },
            { label: 'New', value: inquiries.filter(i=>i.status==='New').length, color: 'var(--blue)' },
            { label: 'Follow-up Due', value: inquiries.filter(i=>i.status==='Follow-up').length, color: 'var(--amber)' },
            { label: 'Converted to Project', value: inquiries.filter(i=>i.status==='Converted').length, color: 'var(--green)' },
          ].map(s => (
            <div key={s.label} style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 12, padding: '14px 18px', boxShadow: 'var(--shadow)' }}>
              <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6, fontWeight: 600 }}>{s.label}</div>
              <div className="font-display" style={{ fontSize: 26, fontWeight: 700, color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center' }}>
          <div style={{ flex: 1, position: 'relative', maxWidth: 360 }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }}/>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by customer or phone..." style={{ width: '100%', paddingLeft: 32 }}/>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {['All','New','Follow-up','Quotation Sent','Converted'].map(s => (
              <button key={s} onClick={() => setStatusFilter(s)} style={{ padding: '6px 12px', borderRadius: 6, fontSize: 12, cursor: 'pointer', border: `1px solid ${statusFilter===s?'var(--accent)':'var(--border)'}`, background: statusFilter===s?'#fef9c3':'transparent', color: statusFilter===s?'var(--accent)':'var(--muted)', fontFamily: 'DM Sans, sans-serif', fontWeight: statusFilter===s?600:400 }}>{s}</button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="card">
          {loading ? <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>Loading...</div> : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr>{['Customer','Product Interest','Assigned To','Follow-up','Status',''].map(h => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--muted)', padding: 40 }}>No inquiries yet. Add your first one!</td></tr>
                ) : filtered.map(i => (
                  <tr key={i.id} onClick={() => setSelectedId(i.id)} style={{ cursor: 'pointer' }}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{i.customer_name}</div>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{i.phone}</div>
                    </td>
                    <td style={{ fontSize: 13, color: 'var(--muted)' }}>{i.product_interest || '—'}</td>
                    <td style={{ fontSize: 13 }}>{i.assigned_to_name || '—'}</td>
                    <td style={{ color: i.follow_up_date ? 'var(--amber)' : 'var(--muted)', fontSize: 13 }}>
                      {i.follow_up_date ? new Date(i.follow_up_date).toLocaleDateString('en-IN') : '—'}
                    </td>
                    <td><span className={`badge ${STATUS_COLORS[i.status]||'badge-blue'}`}>{i.status}</span></td>
                    <td><ChevronRight size={14} style={{ color: 'var(--muted)' }}/></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* New Inquiry Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 14, padding: 28, width: 520, maxHeight: '85vh', overflowY: 'auto' }}>
            <div className="font-display" style={{ fontSize: 17, fontWeight: 700, marginBottom: 4 }}>New Inquiry</div>
            <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 20 }}>Capture a new customer inquiry. It becomes a project once advance is received.</div>

            <div style={{ marginBottom: 16 }}>
              <label>Customer</label>
              <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <button onClick={() => setShowNewCust(false)} style={{ padding: '5px 12px', borderRadius: 6, fontSize: 12, cursor: 'pointer', border: `1px solid ${!showNewCust?'var(--accent)':'var(--border)'}`, background: !showNewCust?'#fef9c3':'transparent', color: !showNewCust?'var(--accent)':'var(--muted)', fontFamily: 'DM Sans, sans-serif' }}>Existing Customer</button>
                <button onClick={() => setShowNewCust(true)} style={{ padding: '5px 12px', borderRadius: 6, fontSize: 12, cursor: 'pointer', border: `1px solid ${showNewCust?'var(--accent)':'var(--border)'}`, background: showNewCust?'#fef9c3':'transparent', color: showNewCust?'var(--accent)':'var(--muted)', fontFamily: 'DM Sans, sans-serif' }}>+ New Customer</button>
              </div>
              {!showNewCust ? (
                <select value={form.customer_id} onChange={e => setForm(f => ({...f, customer_id: e.target.value}))} style={{ width: '100%' }}>
                  <option value="">Select customer...</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.name} — {c.phone}</option>)}
                </select>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, background: 'var(--bg3)', borderRadius: 8, padding: 14 }}>
                  {[['name','Full Name'],['phone','Phone'],['email','Email (opt)']].map(([k,p]) => (
                    <div key={k}><label>{p}</label><input value={newCust[k]} onChange={e => setNewCust(n => ({...n,[k]:e.target.value}))} placeholder={p} style={{ width: '100%' }}/></div>
                  ))}
                  <div><label>Source</label>
                    <select value={newCust.source} onChange={e => setNewCust(n => ({...n, source: e.target.value}))} style={{ width: '100%' }}>
                      {['Walk-in','Referral','Instagram','WhatsApp','Other'].map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
              )}
            </div>

            <div style={{ marginBottom: 16 }}><label>Product Interest</label><input value={form.product_interest} onChange={e => setForm(f => ({...f, product_interest: e.target.value}))} placeholder="e.g. Curtains for 3 BHK" style={{ width: '100%' }}/></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
              <div><label>Assign To</label>
                <select value={form.assigned_to} onChange={e => setForm(f => ({...f, assigned_to: e.target.value}))} style={{ width: '100%' }}>
                  <option value="">Unassigned</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
                </select>
              </div>
              <div><label>Follow-up Date</label><input type="date" value={form.follow_up_date} onChange={e => setForm(f => ({...f, follow_up_date: e.target.value}))} style={{ width: '100%' }}/></div>
            </div>
            <div style={{ marginBottom: 16 }}><label>Notes</label>
              <textarea value={form.notes} onChange={e => setForm(f => ({...f, notes: e.target.value}))} placeholder="Any additional notes..." style={{ width: '100%', background: 'var(--bg3)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: 7, padding: '8px 12px', fontSize: 14, fontFamily: 'DM Sans, sans-serif', minHeight: 60, resize: 'vertical', outline: 'none' }}/>
            </div>
            {error && <div style={{ marginBottom: 12, fontSize: 13, color: 'var(--red)', background: '#fee2e2', borderRadius: 6, padding: '8px 12px' }}>{error}</div>}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button className="btn-ghost" onClick={() => { setShowModal(false); setError(''); }}>Cancel</button>
              <button className="btn-primary" onClick={handleCreate} disabled={saving}>{saving ? 'Saving...' : <><Plus size={14}/> Add Inquiry</>}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
