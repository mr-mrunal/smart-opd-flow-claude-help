import React, { useEffect, useState } from 'react';
import {
  Activity, AlertTriangle, ArrowUpRight, Building2, Check, ChevronRight,
  HeartPulse, LayoutDashboard, Monitor, Phone, Plus, RefreshCw, ShieldCheck,
  SkipForward, Ticket, TrendingUp, UserRound, Users, Wifi, Zap
} from 'lucide-react';

const DEPTS = ['Medicine', 'Orthopedics', 'ENT'];
const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'kiosk', label: 'Patient kiosk', icon: Ticket },
  { id: 'board', label: 'Display board', icon: Monitor }
];

async function api(url, body) {
  const response = await fetch(url, body ? {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  } : undefined);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Request failed. Please try again.');
  return data;
}

function useQueue() {
  const [departments, setDepartments] = useState([]);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const result = await api('/api/queue/status');
        if (active) {
          setDepartments(result.departments || []);
          setLastUpdated(new Date());
          setError('');
        }
      } catch {
        if (active) setError('Live connection unavailable. Start the backend server to see queue data.');
      }
    };
    load();
    const timer = setInterval(load, 3000);
    return () => { active = false; clearInterval(timer); };
  }, [refreshKey]);
  return { departments, error, lastUpdated, refresh: () => setRefreshKey(v => v + 1) };
}

function Metric({ label, value, detail, icon: Icon, tone }) {
  return <article className="metric-card">
    <div className={`metric-icon ${tone}`}><Icon size={19} /></div>
    <p className="metric-label">{label}</p>
    <strong className="metric-value">{value}</strong>
    <p className="metric-detail">{detail}</p>
  </article>;
}

function DepartmentCard({ item, busy, onAdvance, onCounter, onSurge }) {
  const pressure = Math.min(100, Math.round(item.waiting / (item.activeCounters * 15) * 100));
  return <section className="department-card">
    <div className="department-head">
      <div><span className="eyebrow">DEPARTMENT</span><h3>{item.department}</h3></div>
      <span className={`status-pill ${item.level || 'normal'}`}>{item.level === 'critical' ? 'Critical' : item.level === 'warning' ? 'Attention' : 'Normal'}</span>
    </div>
    {item.alert && item.level !== 'normal' && <div className={`alert-strip ${item.level}`}><AlertTriangle size={15}/>{item.alert}</div>}
    <div className="department-stats">
      <div><span>Waiting</span><b>{item.waiting}</b></div>
      <div><span>Avg. wait</span><b>{item.avgWaitMinutes}<small> min</small></b></div>
      <div><span>Now serving</span><b className="serving-number">{item.nowServing || '—'}</b></div>
    </div>
    <div className="load-row"><span>Queue pressure</span><b>{pressure}%</b></div>
    <div className="progress-track"><div className={`progress-fill ${item.level}`} style={{width:`${pressure}%`}}/></div>
    <div className="department-footer"><span><Users size={14}/>{item.activeCounters}/{item.maxCounters} counters active</span><span>{item.served || 0} served</span></div>
    <div className="action-row">
      <button className="btn btn-primary" disabled={busy} onClick={() => onAdvance(item.department)}><SkipForward size={14}/>Call next</button>
      <button className="btn btn-soft" disabled={busy || item.activeCounters >= item.maxCounters} onClick={() => onCounter(item.department,item.activeCounters+1)}><Plus size={14}/>Open counter</button>
      <button className="btn btn-quiet" disabled={busy} onClick={() => onSurge(item.department)}><Zap size={14}/>+30 demo</button>
    </div>
  </section>;
}

function Overview({ departments, forecast, forecastError, busy, actions }) {
  const waiting = departments.reduce((sum, d) => sum + d.waiting, 0);
  const served = departments.reduce((sum, d) => sum + (d.served || 0), 0);
  const attention = departments.filter(d => d.level !== 'normal').length;
  return <div className="page-stack">
    <div className="welcome-row">
      <div><span className="eyebrow">HOSPITAL OPERATIONS / LIVE VIEW</span><h2>Good day, care team.</h2><p>Here’s what’s happening across your OPD departments.</p></div>
      <div className="live-indicator"><i/>Live queue monitoring</div>
    </div>
    <div className="metric-grid">
      <Metric label="Patients waiting" value={waiting} detail="Across all departments" icon={Users} tone="blue"/>
      <Metric label="Patients served" value={served} detail="Completed consultations" icon={Check} tone="green"/>
      <Metric label="Departments active" value={departments.length} detail="Currently monitored" icon={Building2} tone="violet"/>
      <Metric label="Needs attention" value={attention} detail={attention ? 'Review queue pressure' : 'All queues within limits'} icon={AlertTriangle} tone="amber"/>
    </div>
    <div className="section-heading"><div><span className="eyebrow">OPERATIONAL SNAPSHOT</span><h3>Department performance</h3></div><span className="section-note">Refreshes every 3 seconds</span></div>
    <div className="department-grid">{departments.map(item => <DepartmentCard key={item.department} item={item} busy={busy} {...actions}/>)}</div>
    <div className="bottom-grid">
      <section className="panel">
        <div className="panel-heading"><div className="panel-icon"><TrendingUp size={18}/></div><div><h3>Patient inflow forecast</h3><p>Estimated peak arrival window by department</p></div></div>
        {forecastError ? <p className="muted">{forecastError}</p> : forecast?.peaks ? <div className="forecast-list">{Object.entries(forecast.peaks).map(([dept,peak]) => <div className="forecast-item" key={dept}><span>{dept}</span><b>{peak.hour}:00</b><small>~{Math.round(peak.patients)} patients / hour</small></div>)}</div> : <p className="muted">Loading forecast…</p>}
        <div className="demo-note"><ShieldCheck size={14}/>Prototype forecast uses synthetic sample data.</div>
      </section>
      <section className="panel">
        <div className="panel-heading"><div className="panel-icon green"><Activity size={18}/></div><div><h3>Designed for smoother flow</h3><p>One connected view of patient movement</p></div></div>
        {['Register|Issue a token at the patient kiosk','Coordinate|Monitor queues and counter capacity','Respond|Adjust counters when demand rises'].map((step,i) => {const [title,desc]=step.split('|');return <div className="workflow-step" key={title}><span>0{i+1}</span><div><b>{title}</b><small>{desc}</small></div><ChevronRight size={16}/></div>;})}
      </section>
    </div>
  </div>;
}

function Kiosk() {
  const [department,setDepartment] = useState('Medicine');
  const [complaint,setComplaint] = useState('');
  const [phone,setPhone] = useState('');
  const [ticket,setTicket] = useState(null);
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState('');
  async function submit(e) {
    e.preventDefault(); setLoading(true); setError('');
    try { setTicket(await api('/api/tokens',{department:complaint.trim()?undefined:department,complaint,phone})); }
    catch(err) { setError(err.message); }
    finally { setLoading(false); }
  }
  if (ticket) return <div className="kiosk-wrap"><section className="ticket-success">
    <div className="success-mark"><Check size={26}/></div><span className="eyebrow">TOKEN GENERATED</span><h2>You’re in the queue.</h2>
    <p className="muted">Keep this token handy and watch the display board.</p><div className="ticket-number">{ticket.token}</div>
    <div className="ticket-details"><div><span>Department</span><b>{ticket.department}</b></div><div><span>Your position</span><b>{ticket.position}</b></div><div><span>Estimated wait</span><b>{ticket.etaMinutes} min</b></div></div>
    {phone && <p className="demo-note"><Phone size={14}/>Notification simulation is logged by the demo server.</p>}
    <button className="btn btn-primary btn-wide" onClick={()=>{setTicket(null);setComplaint('');setPhone('');}}>Issue another token</button>
  </section></div>;
  return <div className="kiosk-wrap"><form className="kiosk-card" onSubmit={submit}>
    <div className="kiosk-brand"><div className="brand-symbol"><HeartPulse size={22}/></div><b>SMART OPD FLOW</b></div>
    <span className="eyebrow">PATIENT SELF-SERVICE</span><h2>Get your OPD token</h2><p className="muted">Choose a department to join the queue. Hospital staff can guide you if needed.</p>
    <label className="field-label">Select department</label>
    <div className="dept-select">{DEPTS.map(d=><button type="button" key={d} onClick={()=>{setDepartment(d);setComplaint('');}} className={department===d&&!complaint?'selected':''}>{d}</button>)}</div>
    <div className="or-divider"><span>OR</span></div>
    <label className="field-label" htmlFor="complaint">Describe your concern <small>(optional)</small></label>
    <input id="complaint" value={complaint} onChange={e=>setComplaint(e.target.value)} placeholder="e.g. knee pain, ear infection"/>
    <label className="field-label" htmlFor="phone">Mobile number <small>(optional)</small></label>
    <input id="phone" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+91 98XXXXXXXX" inputMode="tel"/>
    {error && <div className="form-error"><AlertTriangle size={15}/>{error}</div>}
    <button className="btn btn-primary btn-wide submit-token" type="submit" disabled={loading}>{loading?'Generating token…':'Generate my token'}<ArrowUpRight size={16}/></button>
    <p className="privacy-note"><ShieldCheck size={14}/>Demo prototype. Do not enter real patient or personal information.</p>
  </form></div>;
}

function Board({departments}) {
  return <div className="board-page">
    <div className="board-top"><div className="kiosk-brand"><div className="brand-symbol"><HeartPulse size={21}/></div><b>SMART OPD FLOW</b></div><div className="live-indicator"><i/>LIVE QUEUE</div></div>
    <div className="board-title"><span className="eyebrow">PATIENT INFORMATION DISPLAY</span><h2>OPD queue status</h2><p>Please keep your token ready when your number is called.</p></div>
    <div className="board-grid">{departments.map(d=><article className="board-card" key={d.department}><b className="board-dept">{d.department}</b><span className="board-caption">NOW SERVING</span><strong className="board-token">{d.nowServing||'—'}</strong><div className="board-divider"/><div className="board-wait"><div><span>Estimated wait</span><b>{d.avgWaitMinutes} <small>min</small></b></div><div><span>People waiting</span><b>{d.waiting}</b></div></div></article>)}</div>
    <div className="board-footer"><Wifi size={14}/>Queue information refreshes automatically. Follow hospital staff instructions.</div>
  </div>;
}

export default function App() {
  const [tab,setTab] = useState('overview');
  const [forecast,setForecast] = useState(null);
  const [forecastError,setForecastError] = useState('');
  const [busy,setBusy] = useState(false);
  const [toast,setToast] = useState('');
  const {departments,error,lastUpdated,refresh} = useQueue();
  useEffect(()=>{api('/api/forecast').then(setForecast).catch(()=>setForecastError('Forecast is currently unavailable.'));},[]);
  useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(''),3000);return()=>clearTimeout(t);},[toast]);
  const run = async (fn,message) => {setBusy(true);try{await fn();refresh();setToast(message);}catch(e){setToast(e.message);}finally{setBusy(false);}};
  const actions = {
    onAdvance: d=>run(()=>api('/api/queue/advance',{department:d}),`Next patient called for ${d}.`),
    onCounter: (d,c)=>run(()=>api('/api/queue/counters',{department:d,counters:c}),`Counter opened for ${d}.`),
    onSurge: d=>run(()=>api('/api/simulate/surge',{department:d,count:30}),`Added 30 demo patients to ${d}.`)
  };
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand-lockup"><div className="brand-symbol"><HeartPulse size={23}/></div><div><b>Smart OPD Flow</b><small>Hospital operations</small></div></div>
      <div className="side-label">WORKSPACE</div>
      <nav className="side-nav">{TABS.map(({id,label,icon:Icon})=><button key={id} onClick={()=>setTab(id)} className={tab===id?'active':''}><Icon size={17}/>{label}</button>)}</nav>
      <div className="sidebar-bottom"><div className="sidebar-help"><div className="help-icon"><ShieldCheck size={17}/></div><b>Care, coordinated.</b><p>One view to help teams manage patient flow.</p></div><div className="profile-row"><div className="avatar"><UserRound size={16}/></div><div><b>OPD Administrator</b><small>Demo workspace</small></div></div></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="breadcrumb">Workspace <ChevronRight size={14}/><b>{TABS.find(t=>t.id===tab)?.label}</b></div><div className="topbar-right"><span className="connection"><i/> {error?'Offline':'System online'}</span><button className="icon-button" onClick={refresh} title="Refresh queue"><RefreshCw size={16}/></button><div className="top-avatar">OA</div></div></header>
      {error && <div className="connection-banner"><AlertTriangle size={15}/>{error}</div>}
      {tab==='overview' && <Overview departments={departments} forecast={forecast} forecastError={forecastError} busy={busy} actions={actions}/>}
      {tab==='kiosk' && <div className="page-stack"><div className="welcome-row"><div><span className="eyebrow">PATIENT EXPERIENCE</span><h2>Patient registration</h2><p>A simple token flow for walk-in patients.</p></div></div><Kiosk/></div>}
      {tab==='board' && <div className="page-stack"><div className="welcome-row"><div><span className="eyebrow">PUBLIC DISPLAY</span><h2>Live queue board</h2><p>Designed for a waiting-area screen.</p></div></div><Board departments={departments}/></div>}
      <footer className="app-footer"><span>Smart OPD Flow · Prototype environment</span><span>{lastUpdated? `Last synced ${lastUpdated.toLocaleTimeString()}`:'Connecting…'}</span></footer>
    </main>
    {toast && <div className="toast"><Check size={16}/>{toast}</div>}
  </div>;
}
