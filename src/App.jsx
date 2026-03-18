import { useState, useEffect, useCallback, useMemo } from "react";

const API = "https://leadpilot-production-b6d0.up.railway.app";

const C = {
  bg: "#F1F3F7", card: "#FFFFFF", primary: "#0F2440", accent: "#1A6CF5", accentSoft: "#E8F0FE",
  text: "#1A2332", muted: "#6B7A90", border: "#DFE3EA", green: "#0D9962", greenBg: "#E6F9F0",
  amber: "#C47B0A", amberBg: "#FFF7E6", red: "#D63B3B", redBg: "#FEF0F0", purple: "#6C3FC5",
  purpleBg: "#F3EEFF", teal: "#0891B2", tealBg: "#ECFEFF",
};

const STAGES = [
  { key: "new", label: "New", color: C.accent, bg: C.accentSoft },
  { key: "contacted", label: "Contacted", color: C.amber, bg: C.amberBg },
  { key: "quote_sent", label: "Quote Sent", color: C.purple, bg: C.purpleBg },
  { key: "booked", label: "Booked", color: C.green, bg: C.greenBg },
  { key: "completed", label: "Completed", color: C.teal, bg: C.tealBg },
  { key: "lost", label: "Lost", color: C.red, bg: C.redBg },
];

const SOURCES = { property: { label: "Property Data", icon: "🏠" }, solar: { label: "Solar Detection", icon: "☀️" }, seasonal: { label: "Seasonal Signal", icon: "🍃" }, commercial: { label: "Commercial DB", icon: "🏢" }, intent: { label: "Local Intent", icon: "📣" } };
const VERIFICATION = { verified: { label: "Verified", color: C.green, bg: C.greenBg, icon: "✓" }, likely: { label: "Likely", color: C.amber, bg: C.amberBg, icon: "~" }, unverified: { label: "Unverified", color: C.muted, bg: "#ECEEF2", icon: "?" } };
const SERVICE_NAMES = { window_cleaning: "Window Cleaning", solar_panel_cleaning: "Solar Panel Cleaning", pressure_washing: "Pressure Washing", gutter_cleaning: "Gutter Cleaning" };

const Ico = ({ name, sz = 18, c = C.muted }) => {
  const p = { width: sz, height: sz, fill: "none", stroke: c, strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", style: { display: "block", flexShrink: 0 } };
  const icons = {
    search: <svg {...p} viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
    phone: <svg {...p} viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.362 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>,
    mail: <svg {...p} viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="22,7 12,13 2,7"/></svg>,
    map: <svg {...p} viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>,
    copy: <svg {...p} viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>,
    check: <svg {...p} viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>,
    chevron: <svg {...p} viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>,
    dollar: <svg {...p} viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>,
    zap: <svg {...p} viewBox="0 0 24 24"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
    calendar: <svg {...p} viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
    target: <svg {...p} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>,
    compass: <svg {...p} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>,
    user: <svg {...p} viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    shield: <svg {...p} viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
    alert: <svg {...p} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>,
    refresh: <svg {...p} viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>,
    play: <svg {...p} viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"/></svg>,
  };
  return icons[name] || null;
};

const Badge = ({ label, color, bg }) => <span style={{ background: bg, color, fontWeight: 700, fontSize: 11, padding: "3px 10px", borderRadius: 20, whiteSpace: "nowrap" }}>{label}</span>;
const Score = ({ v }) => { const color = v >= 90 ? C.green : v >= 80 ? C.amber : C.muted; const bg = v >= 90 ? C.greenBg : v >= 80 ? C.amberBg : "#F1F3F7"; return <span style={{ background: bg, color, fontWeight: 800, fontSize: 12, padding: "3px 9px", borderRadius: 20 }}>{v}</span>; };
const VerifyBadge = ({ level }) => { const v = VERIFICATION[level] || VERIFICATION.unverified; return <span style={{ display: "inline-flex", alignItems: "center", gap: 3, background: v.bg, color: v.color, fontWeight: 700, fontSize: 10, padding: "2px 7px", borderRadius: 10 }}><span style={{ fontSize: 11 }}>{v.icon}</span> {v.label}</span>; };
const Stat = ({ icon, label, value, sub, subColor }) => (<div style={{ background: C.card, borderRadius: 14, padding: "20px 22px", border: `1px solid ${C.border}`, flex: "1 1 160px", minWidth: 150 }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}><span style={{ fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.6px" }}>{label}</span><Ico name={icon} sz={15} c={C.muted} /></div><div style={{ fontSize: 28, fontWeight: 800, color: C.primary, lineHeight: 1 }}>{value}</div>{sub && <div style={{ marginTop: 6, fontSize: 11, fontWeight: 600, color: subColor || C.green }}>{sub}</div>}</div>);

const LeadCard = ({ lead, expanded, onToggle, onStatus }) => {
  const [copied, setCopied] = useState(false);
  const stage = STAGES.find(s => s.key === lead.status) || STAGES[0];
  const src = SOURCES[lead.source] || SOURCES.property;
  const services = (lead.services_needed || []).map(s => SERVICE_NAMES[s] || s);
  const phoneV = lead.phone_verified || "unverified";
  const emailV = lead.email_verified || "unverified";
  const allVerified = phoneV === "verified" || phoneV === "likely";
  const doCopy = (e) => { e.stopPropagation(); navigator.clipboard?.writeText(lead.outreach_message || ""); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <div style={{ background: C.card, borderRadius: 14, border: `1px solid ${expanded ? C.accent : C.border}`, marginBottom: 10, overflow: "hidden", transition: "all 0.2s" }}>
      <div onClick={onToggle} style={{ padding: "16px 22px", display: "flex", alignItems: "center", gap: 14, cursor: "pointer" }}>
        <div style={{ width: 44, height: 44, borderRadius: 10, background: C.accentSoft, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{src.icon}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: 15, fontWeight: 700, color: C.primary }}>{lead.name || lead.address}</span>
            <Badge label={stage.label} color={stage.color} bg={stage.bg} />
            <Score v={lead.score || 0} />
          </div>
          <div style={{ fontSize: 12, color: C.muted, marginTop: 3, display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span>{lead.contact_name || "Homeowner"}</span><span style={{ opacity: 0.4 }}>·</span>
            <span>{lead.lead_type || "homeowner"}</span><span style={{ opacity: 0.4 }}>·</span>
            <span>{lead.zip_code || ""}</span>
          </div>
        </div>
        <div style={{ textAlign: "right", flexShrink: 0 }}><div style={{ fontSize: 15, fontWeight: 800, color: C.green }}>{lead.est_value || ""}</div></div>
        <div style={{ transform: expanded ? "rotate(90deg)" : "rotate(0)", transition: "transform 0.2s", flexShrink: 0 }}><Ico name="chevron" sz={16} c={C.muted} /></div>
      </div>
      {expanded && (
        <div style={{ padding: "0 22px 20px", borderTop: `1px solid ${C.border}` }} onClick={e => e.stopPropagation()}>
          <div style={{ paddingTop: 16 }}>
            <div style={{ display: "flex", gap: 6, marginBottom: 14, flexWrap: "wrap" }}>
              {services.map(s => <span key={s} style={{ background: C.accentSoft, color: C.accent, fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 6 }}>{s}</span>)}
              <span style={{ background: "#F1F3F7", color: C.muted, fontSize: 11, fontWeight: 600, padding: "4px 10px", borderRadius: 6 }}>via {src.label}</span>
            </div>
            {lead.reason && (<><div style={{ fontSize: 12, fontWeight: 700, color: C.primary, marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.5px" }}>Why this lead</div><p style={{ fontSize: 13, color: C.text, lineHeight: 1.65, margin: "0 0 16px", background: C.bg, padding: "12px 14px", borderRadius: 10 }}>{lead.reason}</p></>)}
            <div style={{ fontSize: 12, fontWeight: 700, color: C.primary, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.5px" }}>Contact Info</div>
            <div style={{ background: C.bg, borderRadius: 10, padding: "14px 16px", marginBottom: 16, display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}><Ico name="phone" sz={13} c={C.accent} /> {lead.phone || "Not available"} <VerifyBadge level={phoneV} /></div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}><Ico name="mail" sz={13} c={C.accent} /> {lead.email || "Not available"} <VerifyBadge level={emailV} /></div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}><Ico name="map" sz={13} c={C.accent} /> {lead.address || "Not available"} <VerifyBadge level="verified" /></div>
            </div>
            {lead.outreach_message && (<><div style={{ fontSize: 12, fontWeight: 700, color: C.primary, marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.5px" }}>Ready-to-send message</div><div style={{ background: C.bg, borderRadius: 10, padding: "14px 14px", marginBottom: 16, position: "relative" }}><p style={{ fontSize: 13, color: C.text, lineHeight: 1.7, margin: 0, paddingRight: 70 }}>{lead.outreach_message}</p><button onClick={doCopy} style={{ position: "absolute", top: 10, right: 10, background: copied ? C.greenBg : C.card, border: `1px solid ${copied ? C.green : C.border}`, borderRadius: 8, padding: "5px 10px", cursor: "pointer", display: "flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 700, color: copied ? C.green : C.muted, fontFamily: "inherit" }}><Ico name={copied ? "check" : "copy"} sz={12} c={copied ? C.green : C.muted} />{copied ? "Copied!" : "Copy"}</button></div></>)}
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {STAGES.map(s => (<button key={s.key} onClick={() => onStatus(lead.id, s.key)} style={{ padding: "6px 14px", borderRadius: 8, border: lead.status === s.key ? `2px solid ${s.color}` : `1px solid ${C.border}`, background: lead.status === s.key ? s.bg : C.card, color: lead.status === s.key ? s.color : C.muted, fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>{s.label}</button>))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const Dashboard = () => {
  const [leads, setLeads] = useState([]);
  const [unverifiedLeads, setUnverifiedLeads] = useState([]);
  const [stats, setStats] = useState({});
  const [tip, setTip] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("verified");
  const [loading, setLoading] = useState(false);
  const [engineRunning, setEngineRunning] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [leadsRes, unvRes, statsRes, tipRes] = await Promise.all([
        fetch(`${API}/api/leads?verified_only=true`).then(r => r.json()),
        fetch(`${API}/api/leads/unverified`).then(r => r.json()),
        fetch(`${API}/api/stats`).then(r => r.json()),
        fetch(`${API}/api/seasonal-tip`).then(r => r.json()),
      ]);
      setLeads(leadsRes.leads || []);
      setUnverifiedLeads(unvRes.leads || []);
      setStats(statsRes);
      setTip(tipRes);
      setError(null);
    } catch (e) { setError("Couldn't connect to LeadPilot engine."); }
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const runEngine = async () => {
    setEngineRunning(true);
    setError(null);
    try {
      const res = await fetch(`${API}/api/engine/run`);
      const data = await res.json();
      if (data.success) { await fetchData(); }
      else { setError(data.error || "Engine run failed."); }
    } catch (e) { setError("Engine request failed. Try again in a moment."); }
    setEngineRunning(false);
  };

  const onStatus = useCallback(async (id, status) => {
    try {
      await fetch(`${API}/api/leads/${id}/status?new_status=${status}`);
      setLeads(p => p.map(l => l.id === id ? { ...l, status } : l));
      setUnverifiedLeads(p => p.map(l => l.id === id ? { ...l, status } : l));
    } catch (e) { console.error(e); }
  }, []);

  const currentLeads = view === "unverified" ? unverifiedLeads : leads;
  const filtered = useMemo(() => currentLeads.filter(l => {
    if (filter !== "all" && l.status !== filter) return false;
    if (search && !`${l.name} ${l.contact_name} ${l.lead_type} ${l.address}`.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }), [currentLeads, filter, search]);

  const pipelineValue = stats.pipeline_value || 0;

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "'Outfit', 'Helvetica Neue', sans-serif" }}>
      <div style={{ background: C.primary, padding: "0 28px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, background: `linear-gradient(135deg, ${C.accent}, #3B82F6)`, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}><Ico name="compass" sz={17} c="#fff" /></div>
          <span style={{ fontSize: 18, fontWeight: 800, color: "#fff" }}>LeadPilot</span>
          <span style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginLeft: 8 }}>San Diego Metro</span>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#22C55E", marginLeft: 4, animation: "pulse 2s infinite" }}></span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={runEngine} disabled={engineRunning} style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", background: "rgba(255,255,255,0.15)", border: "none", borderRadius: 8, color: "#fff", fontSize: 12, fontWeight: 700, cursor: engineRunning ? "wait" : "pointer", fontFamily: "inherit", opacity: engineRunning ? 0.6 : 1 }}>
            <Ico name={engineRunning ? "refresh" : "play"} sz={14} c="#fff" />
            {engineRunning ? "Finding leads..." : "Run Engine Now"}
          </button>
          <button onClick={fetchData} style={{ background: "none", border: "none", cursor: "pointer", padding: 4 }}><Ico name="refresh" sz={16} c="rgba(255,255,255,0.6)" /></button>
        </div>
      </div>

      <div style={{ maxWidth: 1060, margin: "0 auto", padding: "24px 20px" }}>
        {error && <div style={{ background: C.redBg, border: `1px solid ${C.red}`, borderRadius: 10, padding: "12px 16px", marginBottom: 16, fontSize: 13, color: C.red }}>{error}</div>}

        {tip && (
          <div style={{ background: `linear-gradient(135deg, ${C.amberBg}, #FFF3D6)`, border: "1px solid #F5D98C", borderRadius: 14, padding: "16px 20px", marginBottom: 20, display: "flex", gap: 14 }}>
            <span style={{ fontSize: 26 }}>☀️</span>
            <div><div style={{ fontSize: 14, fontWeight: 700, color: C.primary }}>{tip.title}</div><p style={{ fontSize: 13, color: C.text, margin: "4px 0 0", lineHeight: 1.55 }}>{tip.body}</p></div>
          </div>
        )}

        <div style={{ display: "flex", gap: 14, marginBottom: 20, flexWrap: "wrap" }}>
          <Stat icon="zap" label="Verified Leads" value={stats.total_verified || 0} sub={`+ ${stats.total_unverified || 0} unverified`} subColor={C.muted} />
          <Stat icon="calendar" label="Booked" value={stats.booked || 0} sub={stats.booked > 0 ? "Jobs scheduled" : "Run engine to find leads"} subColor={C.teal} />
          <Stat icon="dollar" label="Pipeline Value" value={`$${pipelineValue.toLocaleString()}`} sub="Active opportunities" subColor={C.purple} />
          <Stat icon="target" label="Avg Score" value={stats.avg_score || 0} sub="Lead quality" subColor={C.green} />
        </div>

        {leads.length === 0 && unverifiedLeads.length === 0 && !loading && (
          <div style={{ background: C.card, borderRadius: 14, border: `1px solid ${C.border}`, padding: "48px 24px", textAlign: "center", marginBottom: 20 }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🚀</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: C.primary, marginBottom: 8 }}>Ready to find your first real leads!</div>
            <p style={{ fontSize: 14, color: C.muted, marginBottom: 20, maxWidth: 400, margin: "0 auto 20px" }}>Click "Find My Leads" to search San Diego for real properties using your RentCast API.</p>
            <button onClick={runEngine} disabled={engineRunning} style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "12px 24px", background: `linear-gradient(135deg, ${C.accent}, #3B82F6)`, border: "none", borderRadius: 10, color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
              <Ico name="play" sz={18} c="#fff" /> {engineRunning ? "Finding leads..." : "Find My Leads"}
            </button>
          </div>
        )}

        {(leads.length > 0 || unverifiedLeads.length > 0) && (
          <>
            <div style={{ display: "flex", gap: 0, marginBottom: 16, background: C.card, borderRadius: 10, border: `1px solid ${C.border}`, overflow: "hidden", width: "fit-content" }}>
              <button onClick={() => setView("verified")} style={{ padding: "10px 20px", background: view === "verified" ? C.primary : "transparent", color: view === "verified" ? "#fff" : C.muted, border: "none", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 6 }}>
                <Ico name="shield" sz={14} c={view === "verified" ? "#fff" : C.muted} /> Verified ({leads.length})
              </button>
              <button onClick={() => setView("unverified")} style={{ padding: "10px 20px", background: view === "unverified" ? C.primary : "transparent", color: view === "unverified" ? "#fff" : C.muted, border: "none", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 6 }}>
                <Ico name="alert" sz={14} c={view === "unverified" ? "#fff" : C.muted} /> Unverified ({unverifiedLeads.length})
              </button>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
              <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
                <div style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }}><Ico name="search" sz={15} c={C.muted} /></div>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search leads..." style={{ width: "100%", padding: "10px 14px 10px 36px", border: `1.5px solid ${C.border}`, borderRadius: 10, fontSize: 13, outline: "none", boxSizing: "border-box", fontFamily: "inherit", background: C.card }} />
              </div>
              <div style={{ display: "flex", gap: 5 }}>
                {[{ key: "all", label: "All" }, ...STAGES.slice(0, 4)].map(s => (
                  <button key={s.key} onClick={() => setFilter(s.key)} style={{ padding: "8px 14px", borderRadius: 8, border: `1.5px solid ${filter === s.key ? C.accent : C.border}`, background: filter === s.key ? C.accentSoft : C.card, color: filter === s.key ? C.accent : C.muted, fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>{s.label}</button>
                ))}
              </div>
            </div>
            {filtered.length === 0 ? (<div style={{ textAlign: "center", padding: "44px 0", color: C.muted }}><p>No leads match your filters.</p></div>) : filtered.map(lead => (
              <LeadCard key={lead.id} lead={lead} expanded={expandedId === lead.id} onToggle={() => setExpandedId(expandedId === lead.id ? null : lead.id)} onStatus={onStatus} />
            ))}
          </>
        )}
        {loading && <div style={{ textAlign: "center", padding: "32px 0", color: C.muted }}>Loading...</div>}
      </div>
      <style>{`@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }`}</style>
    </div>
  );
};

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  useEffect(() => { const l = document.createElement("link"); l.href = "https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap"; l.rel = "stylesheet"; document.head.appendChild(l); }, []);
  if (!loggedIn) return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(145deg, #0F2440, #081627)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Outfit', sans-serif" }}>
      <div style={{ width: 400, background: "#fff", borderRadius: 18, padding: "44px 38px", boxShadow: "0 30px 80px rgba(0,0,0,0.35)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
          <div style={{ width: 38, height: 38, background: "linear-gradient(135deg, #1A6CF5, #3B82F6)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}><Ico name="compass" sz={20} c="#fff" /></div>
          <span style={{ fontSize: 24, fontWeight: 800, color: "#0F2440" }}>LeadPilot</span>
        </div>
        <p style={{ color: "#6B7A90", fontSize: 14, margin: "8px 0 30px" }}>Your San Diego leads are ready. Sign in to start.</p>
        {["Email", "Password"].map((l, i) => (<div key={l} style={{ marginBottom: 16 }}><label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#1A2332", marginBottom: 5 }}>{l}</label><input type={i ? "password" : "email"} placeholder={i ? "••••••••" : "jason@squeegex.com"} style={{ width: "100%", padding: "11px 14px", border: "1.5px solid #DFE3EA", borderRadius: 10, fontSize: 14, outline: "none", boxSizing: "border-box", fontFamily: "inherit" }} /></div>))}
        <button onClick={() => setLoggedIn(true)} style={{ width: "100%", padding: "13px 0", marginTop: 8, background: "linear-gradient(135deg, #1A6CF5, #3B82F6)", color: "#fff", border: "none", borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>Sign In</button>
        <div style={{ marginTop: 20, background: "#E6F9F0", borderRadius: 10, padding: "12px 14px", display: "flex", alignItems: "center", gap: 8 }}><Ico name="shield" sz={16} c="#0D9962" /><span style={{ fontSize: 12, color: "#0D9962", fontWeight: 600 }}>Connected to live engine</span></div>
      </div>
    </div>
  );
  return <Dashboard />;
}
