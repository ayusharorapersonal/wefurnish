import { useState } from 'react';
import { Plus, Trash2, Copy, Calculator } from 'lucide-react';
import Topbar from '../components/Topbar';

const ROOMS = ['Master Bedroom', 'Kids Room', 'Kitchen', 'Balcony', 'Hall', 'Dining Room', 'Living Room', 'Lounge', 'Bedroom 2', 'Bedroom 3', 'Others'];
const FABRIC_WIDTHS = [48, 54, 108, 120];
const CURTAIN_TYPES = ['Direct Pipe with Extra Stitch', 'Plane Tape / Rings Style', 'Plane Loop Design (Belt Included)', 'Plane Back Loop Stitching (Belt Included)', 'American Pleats / 3 Pleats', 'Boy Plete with Tape/Ring', 'Loop with Boy Plete', 'Eyelet', 'Ripple Fold', 'Pencil Pleats'];
const LINING = ['None', 'Normal', 'Heavy', 'Blackout'];
const ROD_CHANNEL = ['None', 'Drapery Rod', 'Channel'];
const ROD_TYPE = ['Both side extendable (Final)', 'One side extendable', 'Both side cannot be extended'];

// Length additions per stitching type [customer, tailor]
const LENGTH_ADDON = {
  'Direct Pipe with Extra Stitch': [0.25, 0.20],
  'Plane Tape / Rings Style': [0.25, 0.20],
  'Plane Loop Design (Belt Included)': [0.45, 0.35],
  'Plane Back Loop Stitching (Belt Included)': [0.45, 0.35],
  'American Pleats / 3 Pleats': [0.35, 0.20],
  'Boy Plete with Tape/Ring': [0.35, 0.20],
  'Loop with Boy Plete': [0.40, 0.30],
  'Eyelet': [0.20, 0.30],
  'Ripple Fold': [0.30, 0.40],
  'Pencil Pleats': [0.30, 0.40],
};

function calcPieces(widthCm, fabricWidthIn, curtainType) {
  const widthIn = widthCm / 2.54;
  const fw = fabricWidthIn;
  if (['Eyelet'].includes(curtainType)) {
    const divisor = fw === 48 ? 20 : 22;
    return Math.ceil(widthIn / divisor);
  }
  if (['Ripple Fold'].includes(curtainType)) {
    const divisor = fw === 48 ? 18 : 20;
    return Math.ceil(widthIn / divisor);
  }
  // Standard
  const effective = fw === 54 ? fw * 0.95 : fw;
  return Math.ceil(widthIn / (effective / 2));
}

function calcLength(heightCm, curtainType) {
  const h = heightCm / 100;
  const [cust, tail] = LENGTH_ADDON[curtainType] || [0.25, 0.20];
  return { customer: +(h + cust).toFixed(2), tailor: +(h + tail).toFixed(2) };
}

function calcFabric(pieces, length) {
  return {
    customer: +(pieces * length.customer).toFixed(2),
    tailor: +(pieces * length.tailor).toFixed(2),
  };
}

const emptyWindow = () => ({
  id: Date.now(),
  label: 'Window 1',
  heightCm: '',
  widthCm: '',
  curtainType: CURTAIN_TYPES[0],
  fabricWidth: 54,
  lining: 'None',
  rodChannel: 'None',
  rodType: 'Both side extendable (Final)',
  joint: 'Individual',
  mainSheer: 'Main Only',
});

const emptyRoom = () => ({
  id: Date.now(),
  room: 'Living Room',
  windows: [emptyWindow()],
  expanded: true,
});

export default function Calculations() {
  const [rooms, setRooms] = useState([emptyRoom()]);
  const [activeRoom, setActiveRoom] = useState(null);

  const addRoom = () => {
    const r = emptyRoom();
    r.room = ROOMS[(rooms.length) % ROOMS.length];
    setRooms(prev => [...prev, r]);
  };

  const removeRoom = (rid) => setRooms(prev => prev.filter(r => r.id !== rid));

  const updateRoom = (rid, key, val) => setRooms(prev => prev.map(r => r.id === rid ? { ...r, [key]: val } : r));

  const addWindow = (rid) => setRooms(prev => prev.map(r => {
    if (r.id !== rid) return r;
    const w = emptyWindow();
    w.label = `Window ${r.windows.length + 1}`;
    return { ...r, windows: [...r.windows, w] };
  }));

  const removeWindow = (rid, wid) => setRooms(prev => prev.map(r => r.id === rid ? { ...r, windows: r.windows.filter(w => w.id !== wid) } : r));

  const updateWindow = (rid, wid, key, val) => setRooms(prev => prev.map(r => r.id === rid ? {
    ...r,
    windows: r.windows.map(w => w.id === wid ? { ...w, [key]: val } : w)
  } : r));

  const copyWindow = (rid, wid) => setRooms(prev => prev.map(r => {
    if (r.id !== rid) return r;
    const src = r.windows.find(w => w.id === wid);
    const copy = { ...src, id: Date.now(), label: src.label + ' (Copy)' };
    return { ...r, windows: [...r.windows, copy] };
  }));

  // Compute totals
  const summary = rooms.flatMap(room =>
    room.windows.map(w => {
      const h = parseFloat(w.heightCm);
      const wd = parseFloat(w.widthCm);
      if (!h || !wd) return null;
      const pieces = calcPieces(wd, w.fabricWidth, w.curtainType);
      const length = calcLength(h, w.curtainType);
      const fabric = calcFabric(pieces, length);
      return { room: room.room, window: w.label, pieces, lengthCust: length.customer, lengthTail: length.tailor, fabricCust: fabric.customer, fabricTail: fabric.tailor };
    }).filter(Boolean)
  );

  const totalFabricCust = summary.reduce((a, b) => a + b.fabricCust, 0).toFixed(2);
  const totalFabricTail = summary.reduce((a, b) => a + b.fabricTail, 0).toFixed(2);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <Topbar title="Curtain Calculator" action="Add Room" onAction={addRoom} />

      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 20, alignItems: 'start' }}>

          {/* Left: Room inputs */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {rooms.map((room, ri) => (
              <div key={room.id} className="card fade-in">
                {/* Room header */}
                <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div className="font-display" style={{ fontSize: 13, fontWeight: 600, flex: 1, display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ background: 'rgba(201,169,110,0.15)', color: 'var(--accent)', fontSize: 11, padding: '2px 8px', borderRadius: 4 }}>Room {ri + 1}</span>
                    <select value={room.room} onChange={e => updateRoom(room.id, 'room', e.target.value)} style={{ background: 'transparent', border: 'none', color: 'var(--text)', fontSize: 13, fontFamily: 'Syne, sans-serif', fontWeight: 600, cursor: 'pointer', outline: 'none' }}>
                      {ROOMS.map(r => <option key={r} style={{ background: 'var(--bg3)' }}>{r}</option>)}
                    </select>
                  </div>
                  {rooms.length > 1 && (
                    <button onClick={() => removeRoom(room.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}>
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>

                {/* Windows */}
                <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {room.windows.map((w, wi) => {
                    const h = parseFloat(w.heightCm);
                    const wd = parseFloat(w.widthCm);
                    const hasCalc = h > 0 && wd > 0;
                    const pieces = hasCalc ? calcPieces(wd, w.fabricWidth, w.curtainType) : null;
                    const length = hasCalc ? calcLength(h, w.curtainType) : null;
                    const fabric = hasCalc ? calcFabric(pieces, length) : null;

                    return (
                      <div key={w.id} style={{ background: 'var(--bg3)', borderRadius: 10, padding: 16 }}>
                        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 14 }}>
                          <input value={w.label} onChange={e => updateWindow(room.id, w.id, 'label', e.target.value)}
                            style={{ background: 'transparent', border: 'none', color: 'var(--accent)', fontSize: 12, fontWeight: 600, width: 120, padding: 0, letterSpacing: 0.5 }} />
                          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
                            <button onClick={() => copyWindow(room.id, w.id)} className="btn-ghost" style={{ padding: '4px 8px', fontSize: 11 }}>
                              <Copy size={11} /> Copy
                            </button>
                            {room.windows.length > 1 && (
                              <button onClick={() => removeWindow(room.id, w.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}>
                                <Trash2 size={13} />
                              </button>
                            )}
                          </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 12 }}>
                          <div>
                            <label>Height (cm)</label>
                            <input type="number" placeholder="e.g. 270" value={w.heightCm} onChange={e => updateWindow(room.id, w.id, 'heightCm', e.target.value)} style={{ width: '100%' }} />
                          </div>
                          <div>
                            <label>Width (cm)</label>
                            <input type="number" placeholder="e.g. 150" value={w.widthCm} onChange={e => updateWindow(room.id, w.id, 'widthCm', e.target.value)} style={{ width: '100%' }} />
                          </div>
                          <div>
                            <label>Fabric Width</label>
                            <select value={w.fabricWidth} onChange={e => updateWindow(room.id, w.id, 'fabricWidth', Number(e.target.value))} style={{ width: '100%' }}>
                              {FABRIC_WIDTHS.map(f => <option key={f} value={f}>{f}"</option>)}
                            </select>
                          </div>
                          <div>
                            <label>Lining</label>
                            <select value={w.lining} onChange={e => updateWindow(room.id, w.id, 'lining', e.target.value)} style={{ width: '100%' }}>
                              {LINING.map(l => <option key={l}>{l}</option>)}
                            </select>
                          </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 12, marginBottom: 12 }}>
                          <div>
                            <label>Curtain / Stitching Style</label>
                            <select value={w.curtainType} onChange={e => updateWindow(room.id, w.id, 'curtainType', e.target.value)} style={{ width: '100%' }}>
                              {CURTAIN_TYPES.map(t => <option key={t}>{t}</option>)}
                            </select>
                          </div>
                          <div>
                            <label>Rod / Channel</label>
                            <select value={w.rodChannel} onChange={e => updateWindow(room.id, w.id, 'rodChannel', e.target.value)} style={{ width: '100%' }}>
                              {ROD_CHANNEL.map(r => <option key={r}>{r}</option>)}
                            </select>
                          </div>
                          <div>
                            <label>Joint</label>
                            <select value={w.joint} onChange={e => updateWindow(room.id, w.id, 'joint', e.target.value)} style={{ width: '100%' }}>
                              <option>Individual</option>
                              <option>Joint (OR)</option>
                            </select>
                          </div>
                        </div>

                        {/* Result */}
                        {hasCalc && (
                          <div style={{ marginTop: 8, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
                            {[
                              { label: 'No. of Pieces', value: pieces, color: 'var(--blue)' },
                              { label: 'Length (Cust.)', value: `${length.customer} m`, color: 'var(--accent)' },
                              { label: 'Fabric (Cust.)', value: `${fabric.customer} m`, color: 'var(--green)' },
                              { label: 'Fabric (Tailor)', value: `${fabric.tailor} m`, color: 'var(--amber)' },
                            ].map(r => (
                              <div key={r.label} style={{ background: 'var(--bg4)', borderRadius: 8, padding: '10px 12px', textAlign: 'center' }}>
                                <div style={{ fontSize: 9, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4 }}>{r.label}</div>
                                <div className="font-display" style={{ fontSize: 18, fontWeight: 700, color: r.color }}>{r.value}</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <button onClick={() => addWindow(room.id)} className="btn-ghost" style={{ alignSelf: 'flex-start' }}>
                    <Plus size={13} /> Add Window / Door
                  </button>
                </div>
              </div>
            ))}

            <button onClick={addRoom} className="btn-ghost" style={{ alignSelf: 'flex-start' }}>
              <Plus size={13} /> Add Another Room
            </button>
          </div>

          {/* Right: Summary */}
          <div style={{ position: 'sticky', top: 0 }}>
            <div className="card">
              <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
                <div className="font-display" style={{ fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Calculator size={14} /> Quotation Summary
                </div>
              </div>

              {summary.length === 0 ? (
                <div style={{ padding: 32, textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>
                  Enter measurements to see the summary
                </div>
              ) : (
                <>
                  <div style={{ overflowY: 'auto', maxHeight: 400 }}>
                    {summary.map((s, i) => (
                      <div key={i} style={{ padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <div style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 600, marginBottom: 6 }}>{s.room} — {s.window}</div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                          <div style={{ fontSize: 11 }}>
                            <span style={{ color: 'var(--muted)' }}>Pieces:</span> <strong>{s.pieces}</strong>
                          </div>
                          <div style={{ fontSize: 11 }}>
                            <span style={{ color: 'var(--muted)' }}>Fabric (C):</span> <strong style={{ color: 'var(--green)' }}>{s.fabricCust} m</strong>
                          </div>
                          <div style={{ fontSize: 11 }}>
                            <span style={{ color: 'var(--muted)' }}>Length (C):</span> <strong>{s.lengthCust} m</strong>
                          </div>
                          <div style={{ fontSize: 11 }}>
                            <span style={{ color: 'var(--muted)' }}>Fabric (T):</span> <strong style={{ color: 'var(--amber)' }}>{s.fabricTail} m</strong>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ padding: '14px 16px', background: 'var(--bg3)', borderTop: '1px solid var(--border)' }}>
                    <div className="font-display" style={{ fontSize: 12, fontWeight: 600, marginBottom: 10, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 0.8 }}>
                      Total Fabric Required
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      <div style={{ background: 'var(--bg4)', borderRadius: 8, padding: '10px 14px', textAlign: 'center' }}>
                        <div style={{ fontSize: 9, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4 }}>Customer</div>
                        <div className="font-display" style={{ fontSize: 22, fontWeight: 700, color: 'var(--green)' }}>{totalFabricCust} m</div>
                      </div>
                      <div style={{ background: 'var(--bg4)', borderRadius: 8, padding: '10px 14px', textAlign: 'center' }}>
                        <div style={{ fontSize: 9, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4 }}>Tailor</div>
                        <div className="font-display" style={{ fontSize: 22, fontWeight: 700, color: 'var(--amber)' }}>{totalFabricTail} m</div>
                      </div>
                    </div>
                    <button className="btn-primary" style={{ width: '100%', marginTop: 14, justifyContent: 'center' }}>
                      Generate Quotation PDF
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
