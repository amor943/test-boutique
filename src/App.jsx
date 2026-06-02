import { useState, useMemo } from "react";

// ─── CONFIG ──────────────────────────────────────────────────────
const START_DATE = new Date("2026-06-03");
const GOAL_WEIGHT = 81;
const START_WEIGHT_DEFAULT = 90;
const DEADLINE_WEEK = 12;

const DAY_NAMES = ["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"];
const DAY_SHORT  = ["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"];

const WEIGHT_TARGETS = [89.3,88.6,87.7,86.8,85.9,85.0,84.2,83.4,82.7,82.1,81.5,81.0,80.5];

function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}
function fmtDate(date) {
  return date.toLocaleDateString("fr-FR", { day:"numeric", month:"short" });
}
function buildSchedule(idx) {
  const d = (o) => DAY_NAMES[(idx+o)%7];
  return { reta1:d(0), reta2:d(3), mots1:d(0), mots2:d(2), mots3:d(4) };
}
function buildWeeks(startIdx) {
  const s = buildSchedule(startIdx);
  const SITES = ["Abdomen gauche","Abdomen droit","Cuisse gauche","Cuisse droite","Bras gauche","Bras droit"];
  const raw = [
    { week:1,  phase:"RELANCE",  phaseColor:"#6366f1", phaseBg:"rgba(99,102,241,0.07)",
      reta:{ totalMg:3,  doses:[{day:s.reta1,mg:1.5},{day:s.reta2,mg:1.5}] },
      motsC:{ status:"RAMPE", doses:[{day:s.mots1,mg:5},{day:s.mots3,mg:5}] },
      nad:{ doses:[{day:s.mots1,mg:50},{day:s.mots3,mg:50}] },
      tip:"Reprise douce — 8j d'arrêt derrière toi. Ne force pas la dose, laisse les récepteurs se resensibiliser." },
    { week:2,  phase:"RELANCE",  phaseColor:"#6366f1", phaseBg:"rgba(99,102,241,0.07)",
      reta:{ totalMg:4,  doses:[{day:s.reta1,mg:2},{day:s.reta2,mg:2}] },
      motsC:{ status:"RAMPE", doses:[{day:s.mots1,mg:10},{day:s.mots3,mg:10}] },
      nad:{ doses:[{day:s.mots1,mg:50},{day:s.mots3,mg:50}] },
      tip:"Coupe-faim de retour. Assure tes protéines même sans appétit — 2g/kg minimum pour garder la puissance." },
    { week:3,  phase:"PHASE 2",  phaseColor:"#10b981", phaseBg:"rgba(16,185,129,0.07)",
      reta:{ totalMg:4,  doses:[{day:s.reta1,mg:2},{day:s.reta2,mg:2}] },
      motsC:{ status:"ON", doses:[{day:s.mots1,mg:10},{day:s.mots2,mg:10},{day:s.mots3,mg:10}] },
      nad:{ doses:[{day:s.mots1,mg:50},{day:s.mots2,mg:50},{day:s.mots3,mg:50}] },
      tip:"Stack complet à plein régime. MOTS-C + NAD+ en synergie — énergie en hausse sensible à partir de J4." },
    { week:4,  phase:"PHASE 2",  phaseColor:"#10b981", phaseBg:"rgba(16,185,129,0.07)",
      reta:{ totalMg:4,  doses:[{day:s.reta1,mg:2},{day:s.reta2,mg:2}] },
      motsC:{ status:"ON", doses:[{day:s.mots1,mg:10},{day:s.mots2,mg:10},{day:s.mots3,mg:10}] },
      nad:{ doses:[{day:s.mots1,mg:50},{day:s.mots2,mg:50},{day:s.mots3,mg:50}] },
      tip:"Première pesée de référence. Même heure, à jeun, même jour. Tu dois être autour de 86,8 kg." },
    { week:5,  phase:"PHASE 2",  phaseColor:"#10b981", phaseBg:"rgba(16,185,129,0.07)",
      reta:{ totalMg:4,  doses:[{day:s.reta1,mg:2},{day:s.reta2,mg:2}] },
      motsC:{ status:"ON", doses:[{day:s.mots1,mg:10},{day:s.mots2,mg:10},{day:s.mots3,mg:10}] },
      nad:{ doses:[{day:s.mots1,mg:50},{day:s.mots2,mg:50},{day:s.mots3,mg:50}] },
      tip:"Tu as déjà perdu ~4 kg. Les effets composés des 3 peptides s'installent — ne change rien." },
    { week:6,  phase:"PHASE 2",  phaseColor:"#10b981", phaseBg:"rgba(16,185,129,0.07)",
      reta:{ totalMg:4,  doses:[{day:s.reta1,mg:2},{day:s.reta2,mg:2}] },
      motsC:{ status:"ON", doses:[{day:s.mots1,mg:10},{day:s.mots2,mg:10},{day:s.mots3,mg:10}] },
      nad:{ doses:[{day:s.mots1,mg:50},{day:s.mots2,mg:50},{day:s.mots3,mg:50}] },
      tip:"Bilan sanguin cette semaine : glycémie à jeun, bilan hépatique, NFS, testostérone, ferritine." },
    { week:7,  phase:"PHASE 2",  phaseColor:"#10b981", phaseBg:"rgba(16,185,129,0.07)",
      reta:{ totalMg:4,  doses:[{day:s.reta1,mg:2},{day:s.reta2,mg:2}] },
      motsC:{ status:"ON", doses:[{day:s.mots1,mg:10},{day:s.mots2,mg:10},{day:s.mots3,mg:10}] },
      nad:{ doses:[{day:s.mots1,mg:50},{day:s.mots2,mg:50},{day:s.mots3,mg:50}] },
      tip:"Sem. 5/8 du cycle MOTS-C — pic d'efficacité mitochondriale. C'est maintenant que tu tiens le mieux les rounds." },
    { week:8,  phase:"PHASE 2",  phaseColor:"#10b981", phaseBg:"rgba(16,185,129,0.07)",
      reta:{ totalMg:4,  doses:[{day:s.reta1,mg:2},{day:s.reta2,mg:2}] },
      motsC:{ status:"ON", doses:[{day:s.mots1,mg:10},{day:s.mots2,mg:10},{day:s.mots3,mg:10}] },
      nad:{ doses:[{day:s.mots1,mg:50},{day:s.mots2,mg:50},{day:s.mots3,mg:50}] },
      tip:"Dernière semaine MOTS-C avant 4 semaines de pause. Tu dois être autour de 83,4 kg." },
    { week:9,  phase:"PHASE 3",  phaseColor:"#f59e0b", phaseBg:"rgba(245,158,11,0.07)",
      reta:{ totalMg:6,  doses:[{day:s.reta1,mg:3},{day:s.reta2,mg:3}] },
      motsC:{ status:"OFF", doses:[] },
      nad:{ doses:[{day:s.mots1,mg:50},{day:s.mots2,mg:50},{day:s.mots3,mg:50}] },
      tip:"Montée à 6mg de reta. Surveille les nausées J1–J3. NAD+ continue — il compense la fatigue du déficit." },
    { week:10, phase:"PHASE 3",  phaseColor:"#f59e0b", phaseBg:"rgba(245,158,11,0.07)",
      reta:{ totalMg:6,  doses:[{day:s.reta1,mg:3},{day:s.reta2,mg:3}] },
      motsC:{ status:"OFF", doses:[] },
      nad:{ doses:[{day:s.mots1,mg:50},{day:s.mots2,mg:50},{day:s.mots3,mg:50}] },
      tip:"Attention plateau possible cette semaine — c'est normal, le corps s'adapte. Continue sans modifier." },
    { week:11, phase:"PHASE 3",  phaseColor:"#f59e0b", phaseBg:"rgba(245,158,11,0.07)",
      reta:{ totalMg:6,  doses:[{day:s.reta1,mg:3},{day:s.reta2,mg:3}] },
      motsC:{ status:"OFF", doses:[] },
      nad:{ doses:[{day:s.mots1,mg:50},{day:s.mots2,mg:50},{day:s.mots3,mg:50}] },
      tip:"Bilan mi-protocole. Photos de progression, tour de taille. Objectif septembre dans 2 semaines." },
    { week:12, phase:"PHASE 3",  phaseColor:"#f59e0b", phaseBg:"rgba(245,158,11,0.07)",
      reta:{ totalMg:6,  doses:[{day:s.reta1,mg:3},{day:s.reta2,mg:3}] },
      motsC:{ status:"OFF", doses:[] },
      nad:{ doses:[{day:s.mots1,mg:50},{day:s.mots2,mg:50},{day:s.mots3,mg:50}] },
      tip:"🎯 OBJECTIF SEPTEMBRE ATTEINT — 81 kg. Bilan complet. Décision : maintien ou nouveau cycle." },
    { week:13, phase:"BONUS",    phaseColor:"#8b5cf6", phaseBg:"rgba(139,92,246,0.07)",
      reta:{ totalMg:6,  doses:[{day:s.reta1,mg:3},{day:s.reta2,mg:3}] },
      motsC:{ status:"OFF", doses:[] },
      nad:{ doses:[{day:s.mots1,mg:50},{day:s.mots2,mg:50},{day:s.mots3,mg:50}] },
      tip:"Semaine bonus — objectif dépassé. Consolide à 80,5 kg avant la compétition. Tu es dans la catégorie." },
  ];
  return raw.map((w,i) => ({
    ...w,
    injSite: SITES[i % SITES.length],
    startDate: addDays(START_DATE, i*7),
    endDate:   addDays(START_DATE, i*7+6),
    targetWeight: WEIGHT_TARGETS[i],
  }));
}

function SetupScreen({ onStart }) {
  const [selected, setSelected] = useState(1);
  return (
    <div style={{ minHeight:"100vh", background:"#0a0a0a", display:"flex", alignItems:"center", justifyContent:"center", padding:24, fontFamily:"'Syne',sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:wght@400;500&display=swap'); *{box-sizing:border-box;margin:0;padding:0;}`}</style>
      <div style={{ width:"100%", maxWidth:460 }}>
        <div style={{ textAlign:"center", marginBottom:40 }}>
          <div style={{ width:60, height:60, borderRadius:18, background:"linear-gradient(135deg,#6366f1,#10b981)", margin:"0 auto 16px", display:"flex", alignItems:"center", justifyContent:"center", fontSize:28 }}>🥊</div>
          <div style={{ fontSize:26, fontWeight:800, color:"#fff", letterSpacing:"-0.04em" }}>PeptideTracker</div>
          <div style={{ fontSize:11, color:"#374151", marginTop:4, letterSpacing:"0.08em" }}>RETA · MOTS-C · NAD+ · OBJECTIF 81 KG</div>
        </div>

        <div style={{ background:"#111", borderRadius:20, padding:22, marginBottom:12, border:"1px solid #1a1a1a" }}>
          <div style={{ fontSize:10, fontWeight:700, color:"#374151", letterSpacing:"0.15em", textTransform:"uppercase", marginBottom:14 }}>Jour de démarrage de ta semaine</div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:5 }}>
            {DAY_SHORT.map((d,i) => (
              <button key={i} onClick={() => setSelected(i)} style={{
                padding:"10px 0", borderRadius:10, border:"none",
                background: selected===i ? "#6366f1" : "#1a1a1a",
                color: selected===i ? "#fff" : "#4b5563",
                fontSize:10, fontWeight:800, cursor:"pointer", transition:"all 0.15s",
                transform: selected===i ? "scale(1.05)" : "scale(1)",
              }}>{d}</button>
            ))}
          </div>
          <div style={{ marginTop:16, padding:14, background:"#0d0d0d", borderRadius:12 }}>
            {(() => { const s=buildSchedule(selected); return (
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                <ScheduleRow color="#f97316" label="💉 Reta" days={[s.reta1,s.reta2]} />
                <ScheduleRow color="#10b981" label="🔬 MOTS-C" days={[s.mots1,s.mots2,s.mots3]} note="sem. ON" />
                <ScheduleRow color="#a78bfa" label="⚡ NAD+" days={[s.mots1,s.mots2,s.mots3]} />
              </div>
            );})()}
          </div>
        </div>

        <div style={{ background:"#111", borderRadius:20, padding:20, marginBottom:12, border:"1px solid #1a1a1a" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <div>
              <div style={{ fontSize:10, color:"#374151", letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:4 }}>Poids actuel</div>
              <div style={{ fontSize:28, fontWeight:800, color:"#fff", fontFamily:"'DM Mono',monospace" }}>90 <span style={{ fontSize:14, color:"#4b5563" }}>kg</span></div>
            </div>
            <div style={{ fontSize:20, color:"#374151" }}>→</div>
            <div style={{ textAlign:"right" }}>
              <div style={{ fontSize:10, color:"#374151", letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:4 }}>Objectif</div>
              <div style={{ fontSize:28, fontWeight:800, color:"#10b981", fontFamily:"'DM Mono',monospace" }}>81 <span style={{ fontSize:14, color:"#4b5563" }}>kg</span></div>
            </div>
            <div style={{ fontSize:20, color:"#374151" }}>·</div>
            <div style={{ textAlign:"right" }}>
              <div style={{ fontSize:10, color:"#374151", letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:4 }}>Deadline</div>
              <div style={{ fontSize:16, fontWeight:800, color:"#f59e0b" }}>Sept. 2026</div>
            </div>
          </div>
        </div>

        <button onClick={() => onStart(selected)} style={{
          width:"100%", padding:16, borderRadius:16, border:"none",
          background:"linear-gradient(135deg,#6366f1,#10b981)",
          color:"#fff", fontSize:15, fontWeight:800, cursor:"pointer", letterSpacing:"0.02em",
        }}>Démarrer le protocole →</button>
        <div style={{ textAlign:"center", fontSize:11, color:"#1f1f1f", marginTop:10 }}>
          Semaine 1 démarre le {DAY_NAMES[selected].toLowerCase()} · {fmtDate(START_DATE)}
        </div>
      </div>
    </div>
  );
}

function ScheduleRow({ color, label, days, note }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
      <span style={{ fontSize:11, fontWeight:700, color, minWidth:100 }}>{label}</span>
      <div style={{ display:"flex", gap:4 }}>
        {days.map((d,i) => <span key={i} style={{ padding:"2px 8px", borderRadius:20, background:`${color}18`, color, fontSize:10, fontWeight:700 }}>{d}</span>)}
        {note && <span style={{ fontSize:10, color:"#374151" }}>{note}</span>}
      </div>
    </div>
  );
}

function WeightCurve({ weeks, logs, startWeight }) {
  const sw = parseFloat(startWeight) || START_WEIGHT_DEFAULT;
  const W = 340, H = 140, PAD = { t:16, r:16, b:28, l:36 };
  const iW = W-PAD.l-PAD.r, iH = H-PAD.t-PAD.b;
  const allTargets = [sw, ...weeks.map(w=>w.targetWeight)];
  const allActual = logs.map(l=>l.weight?parseFloat(l.weight):null).filter(Boolean);
  const minV = Math.min(GOAL_WEIGHT-1, ...allActual)-0.5;
  const maxV = sw+0.5;
  const xScale = (i) => PAD.l + (i/(weeks.length))*iW;
  const yScale = (v) => PAD.t + iH - ((v-minV)/(maxV-minV))*iH;

  const targetPts = allTargets.map((v,i)=>`${xScale(i)},${yScale(v)}`).join(" ");
  const actualPts = logs.map((l,i) => l.weight ? `${xScale(i+1)},${yScale(parseFloat(l.weight))}` : null).filter(Boolean).join(" ");

  return (
    <div style={{ background:"#fff", borderRadius:18, border:"1px solid #e5e7eb", padding:"16px 16px 12px", overflow:"hidden" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
        <div style={{ fontSize:11, fontWeight:800, letterSpacing:"0.08em", textTransform:"uppercase", color:"#374151" }}>📈 Courbe de poids</div>
        <div style={{ display:"flex", gap:12 }}>
          <div style={{ display:"flex", alignItems:"center", gap:4 }}>
            <div style={{ width:16, height:2, background:"#e5e7eb", borderRadius:1 }} />
            <span style={{ fontSize:9, color:"#9ca3af" }}>Cible</span>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:4 }}>
            <div style={{ width:16, height:2, background:"#6366f1", borderRadius:1 }} />
            <span style={{ fontSize:9, color:"#9ca3af" }}>Réel</span>
          </div>
        </div>
      </div>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ overflow:"visible" }}>
        {[sw, 87, 85, 83, 81].map(v => (
          <g key={v}>
            <line x1={PAD.l} y1={yScale(v)} x2={W-PAD.r} y2={yScale(v)} stroke="#f3f4f6" strokeWidth="1" />
            <text x={PAD.l-4} y={yScale(v)+4} textAnchor="end" fontSize="8" fill="#d1d5db">{v}</text>
          </g>
        ))}
        <rect x={xScale(12)} y={PAD.t} width={xScale(13)-xScale(12)} height={iH} fill="rgba(16,185,129,0.06)" rx="4" />
        <text x={xScale(12.5)} y={PAD.t+10} textAnchor="middle" fontSize="8" fill="#10b981" fontWeight="700">SEPT.</text>
        <polyline points={targetPts} fill="none" stroke="#e5e7eb" strokeWidth="1.5" strokeDasharray="4,3" />
        {allTargets.map((v,i) => (
          <circle key={i} cx={xScale(i)} cy={yScale(v)} r="2.5" fill={i===0?"#9ca3af":"#d1d5db"} />
        ))}
        <line x1={PAD.l} y1={yScale(GOAL_WEIGHT)} x2={W-PAD.r} y2={yScale(GOAL_WEIGHT)} stroke="#10b981" strokeWidth="1" strokeDasharray="2,3" opacity="0.6" />
        {actualPts && <polyline points={actualPts} fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />}
        {logs.map((l,i) => l.weight ? (
          <g key={i}>
            <circle cx={xScale(i+1)} cy={yScale(parseFloat(l.weight))} r="4" fill="#6366f1" />
            <text x={xScale(i+1)} y={yScale(parseFloat(l.weight))-7} textAnchor="middle" fontSize="8" fill="#6366f1" fontWeight="700">{l.weight}</text>
          </g>
        ) : null)}
        {weeks.map((w,i) => (
          <text key={i} x={xScale(i+1)} y={H-6} textAnchor="middle" fontSize="7" fill="#d1d5db">S{w.week}</text>
        ))}
      </svg>
      <div style={{ display:"flex", gap:8, marginTop:8 }}>
        <StatChip label="Départ" value={`${sw} kg`} color="#9ca3af" />
        <StatChip label="Objectif" value={`${GOAL_WEIGHT} kg`} color="#10b981" />
        <StatChip label="À perdre" value={`−${(sw-GOAL_WEIGHT).toFixed(1)} kg`} color="#6366f1" />
        {allActual.length>0 && <StatChip label="Perdu" value={`−${(sw-allActual[allActual.length-1]).toFixed(1)} kg`} color="#f59e0b" />}
      </div>
    </div>
  );
}
function StatChip({ label, value, color }) {
  return (
    <div style={{ flex:1, background:"#f9fafb", borderRadius:10, padding:"8px 6px", textAlign:"center" }}>
      <div style={{ fontSize:9, color:"#9ca3af", letterSpacing:"0.08em", marginBottom:3 }}>{label}</div>
      <div style={{ fontSize:13, fontWeight:800, color, fontFamily:"'DM Mono',monospace" }}>{value}</div>
    </div>
  );
}

function DrugCard({ title, subtitle, badge, badgeStyle, doses, prefix, log, onToggle, doseColor }) {
  return (
    <div style={{ background:"#fff", borderRadius:18, border:"1px solid #e5e7eb", overflow:"hidden" }}>
      <div style={{ padding:"12px 16px", borderBottom:"1px solid #f3f4f6", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div>
          <div style={{ fontSize:11, fontWeight:800, letterSpacing:"0.1em" }}>{title}</div>
          <div style={{ fontSize:10, color:"#9ca3af", marginTop:2 }}>{subtitle}</div>
        </div>
        <div style={{ padding:"4px 10px", borderRadius:20, fontSize:10, fontWeight:700, ...badgeStyle }}>{badge}</div>
      </div>
      <div style={{ display:"flex" }}>
        {doses.map((d,i) => {
          const key=`${prefix}_${i}`; const done=log.injDone[key];
          return (
            <button key={i} onClick={()=>onToggle(key)} style={{
              flex:1, padding:"14px 12px", border:"none",
              borderRight:i<doses.length-1?"1px solid #f3f4f6":"none",
              background:done?"#f0fdf4":"#fff", textAlign:"left", transition:"background 0.15s",
            }}>
              <div style={{ fontSize:9, fontWeight:700, color:done?"#10b981":"#9ca3af", letterSpacing:"0.08em", textTransform:"uppercase", marginBottom:3 }}>{d.day}</div>
              <div style={{ fontSize:24, fontWeight:800, fontFamily:"'DM Mono',monospace", color:done?"#10b981":doseColor, lineHeight:1 }}>
                {d.mg}<span style={{ fontSize:11, fontWeight:500 }}>mg</span>
              </div>
              <div style={{ marginTop:8, display:"flex", alignItems:"center", gap:5 }}>
                <div style={{ width:18, height:18, borderRadius:"50%", background:done?"#10b981":"#e5e7eb", display:"flex", alignItems:"center", justifyContent:"center", fontSize:9, color:"#fff", fontWeight:700, transition:"all 0.2s" }}>{done?"✓":""}</div>
                <span style={{ fontSize:10, color:done?"#10b981":"#9ca3af", fontWeight:600 }}>{done?"Injecté":"Marquer"}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Tracker({ startDayIdx }) {
  const weeks = useMemo(() => buildWeeks(startDayIdx), [startDayIdx]);
  const [currentWeek, setCurrentWeek] = useState(0);
  const [logs, setLogs] = useState(() => weeks.map(() => ({ weight:"", waist:"", energy:0, nausea:0, notes:"", done:false, injDone:{} })));
  const [startWeight] = useState(String(START_WEIGHT_DEFAULT));
  const [view, setView] = useState("week");

  const w = weeks[currentWeek];
  const log = logs[currentWeek];

  function updateLog(field, val) { setLogs(prev => prev.map((l,i)=>i===currentWeek?{...l,[field]:val}:l)); }
  function toggleInj(key) { setLogs(prev => prev.map((l,i)=>i===currentWeek?{...l,injDone:{...l.injDone,[key]:!l.injDone[key]}}:l)); }
  function markDone() {
    setLogs(prev => prev.map((l,i)=>i===currentWeek?{...l,done:true}:l));
    if (currentWeek<weeks.length-1) setCurrentWeek(v=>v+1);
  }

  const completedCount = logs.filter(l=>l.done).length;
  const lastW = [...logs].reverse().find(l=>l.weight)?.weight;
  const lostKg = lastW ? Math.max(0, START_WEIGHT_DEFAULT-parseFloat(lastW)).toFixed(1) : null;
  const goalPct = lostKg ? Math.min(100,(parseFloat(lostKg)/9)*100) : 0;
  const allInj = w.reta.doses.length + (w.motsC.status!=="OFF"?w.motsC.doses.length:0) + w.nad.doses.length;
  const doneInj = Object.values(log.injDone).filter(Boolean).length;
  const isDeadlineWeek = w.week >= DEADLINE_WEEK;

  return (
    <div style={{ minHeight:"100vh", background:"#f8fafc", fontFamily:"'Syne',sans-serif", color:"#111" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:wght@400;500&display=swap'); *{box-sizing:border-box;margin:0;padding:0;} input,textarea{font-family:'DM Mono',monospace;} button{font-family:'Syne',sans-serif;cursor:pointer;} input:focus,textarea:focus{outline:2px solid #6366f1;outline-offset:1px;}`}</style>

      <header style={{ background:"#fff", borderBottom:"1px solid #e5e7eb", padding:"12px 20px", display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:10 }}>
        <div>
          <div style={{ display:"flex", alignItems:"center", gap:8, fontSize:16, fontWeight:800, letterSpacing:"-0.03em" }}>
            <span style={{ width:10, height:10, borderRadius:"50%", background:"linear-gradient(135deg,#6366f1,#10b981)", display:"inline-block" }}/>
            PeptideTracker
          </div>
          <div style={{ fontSize:10, color:"#9ca3af", marginTop:1 }}>90 kg → 81 kg · Deadline septembre 2026</div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:10, flexWrap:"wrap" }}>
          {lostKg!==null && (
            <div style={{ padding:"5px 12px", borderRadius:20, background:"#f0fdf4", border:"1px solid #bbf7d0" }}>
              <span style={{ color:"#10b981", fontWeight:800, fontSize:13 }}>−{lostKg} kg</span>
              <span style={{ color:"#9ca3af", fontSize:10 }}> / 9</span>
            </div>
          )}
          <div style={{ display:"flex", background:"#f3f4f6", borderRadius:10, padding:3 }}>
            {[["week","Semaine"],["curve","Courbe"],["overview","Global"]].map(([v,l])=>(
              <button key={v} onClick={()=>setView(v)} style={{
                padding:"5px 10px", borderRadius:8, border:"none", fontSize:11, fontWeight:700,
                background:view===v?"#fff":"transparent", color:view===v?"#111":"#9ca3af",
                boxShadow:view===v?"0 1px 4px rgba(0,0,0,0.08)":"none",
              }}>{l}</button>
            ))}
          </div>
        </div>
      </header>

      <div style={{ height:5, background:"#e5e7eb", position:"relative" }}>
        <div style={{ position:"absolute", top:0, left:0, height:"100%", width:`${goalPct}%`, background:"linear-gradient(90deg,#6366f1,#10b981)", transition:"width 0.6s ease" }}/>
        {[25,50,75].map(p=><div key={p} style={{ position:"absolute", top:0, bottom:0, left:`${p}%`, width:1, background:"rgba(255,255,255,0.5)" }}/>)}
      </div>
      <div style={{ display:"flex", justifyContent:"space-between", padding:"3px 16px", background:"#f8fafc" }}>
        {["88 kg","86 kg","83 kg","🎯 81 kg"].map(l=><span key={l} style={{ fontSize:9, color:"#d1d5db" }}>{l}</span>)}
      </div>

      {view==="curve" && (
        <div style={{ maxWidth:640, margin:"0 auto", padding:"20px 16px 60px" }}>
          <WeightCurve weeks={weeks} logs={logs} startWeight={startWeight} />
          <div style={{ marginTop:16, background:"#fff", borderRadius:18, border:"1px solid #e5e7eb", overflow:"hidden" }}>
            <div style={{ padding:"14px 18px", borderBottom:"1px solid #f3f4f6", fontSize:11, fontWeight:800, letterSpacing:"0.08em", textTransform:"uppercase" }}>Tableau des cibles</div>
            <div style={{ overflowX:"auto" }}>
              <table style={{ width:"100%", borderCollapse:"collapse" }}>
                <thead>
                  <tr style={{ background:"#f9fafb" }}>
                    {["Sem.","Dates","Phase","Cible","Réel","Écart"].map(h=>(
                      <th key={h} style={{ padding:"8px 12px", fontSize:9, fontWeight:700, color:"#9ca3af", letterSpacing:"0.1em", textAlign:"left", textTransform:"uppercase", whiteSpace:"nowrap" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {weeks.map((wk,i)=>{
                    const l=logs[i];
                    const actual=l.weight?parseFloat(l.weight):null;
                    const diff=actual?((actual-wk.targetWeight)).toFixed(1):null;
                    return (
                      <tr key={i} style={{ borderTop:"1px solid #f3f4f6", background:wk.week===DEADLINE_WEEK?"rgba(16,185,129,0.04)":"transparent" }}>
                        <td style={{ padding:"8px 12px", fontSize:12, fontWeight:800, color:wk.phaseColor }}>S{wk.week}</td>
                        <td style={{ padding:"8px 12px", fontSize:10, color:"#9ca3af", whiteSpace:"nowrap" }}>{fmtDate(wk.startDate)}</td>
                        <td style={{ padding:"8px 12px", fontSize:10, fontWeight:700, color:wk.phaseColor }}>{wk.phase}</td>
                        <td style={{ padding:"8px 12px", fontSize:12, fontWeight:700, fontFamily:"'DM Mono',monospace", color:"#9ca3af" }}>{wk.targetWeight} kg</td>
                        <td style={{ padding:"8px 12px", fontSize:12, fontWeight:700, fontFamily:"'DM Mono',monospace", color:"#111" }}>{actual?`${actual} kg`:"—"}</td>
                        <td style={{ padding:"8px 12px", fontSize:11, fontWeight:700, fontFamily:"'DM Mono',monospace",
                          color:!diff?"#d1d5db":parseFloat(diff)<=0?"#10b981":"#ef4444" }}>
                          {diff ? (parseFloat(diff)<=0?diff:"+"+diff) : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {view==="week" && (
        <div style={{ maxWidth:640, margin:"0 auto", padding:"18px 16px 60px", display:"flex", flexDirection:"column", gap:14 }}>
          <div style={{ display:"flex", gap:4, flexWrap:"wrap", justifyContent:"center" }}>
            {weeks.map((wk,i)=>{
              const done=logs[i].done; const cur=i===currentWeek;
              return (
                <button key={i} onClick={()=>setCurrentWeek(i)} style={{
                  width:30, height:30, borderRadius:"50%", border:`2px solid ${cur?wk.phaseColor:"transparent"}`,
                  background:done?wk.phaseColor:cur?"#fff":"#f3f4f6",
                  color:done?"#fff":cur?wk.phaseColor:"#9ca3af",
                  fontSize:10, fontWeight:800, transform:cur?"scale(1.12)":"scale(1)", transition:"all 0.15s",
                }}>{done?"✓":wk.week}</button>
              );
            })}
          </div>

          {isDeadlineWeek && (
            <div style={{ padding:"10px 16px", borderRadius:12, background:"linear-gradient(135deg,rgba(16,185,129,0.12),rgba(16,185,129,0.04))", border:"1.5px solid rgba(16,185,129,0.3)", display:"flex", alignItems:"center", gap:10 }}>
              <span style={{ fontSize:20 }}>🎯</span>
              <div>
                <div style={{ fontSize:12, fontWeight:800, color:"#10b981" }}>Zone objectif septembre</div>
                <div style={{ fontSize:11, color:"#6b7280" }}>Tu dois être à {w.targetWeight} kg cette semaine</div>
              </div>
            </div>
          )}

          <div style={{ display:"flex", alignItems:"center", gap:10, flexWrap:"wrap" }}>
            <span style={{ padding:"4px 10px", borderRadius:20, background:w.phaseBg, color:w.phaseColor, border:`1px solid ${w.phaseColor}30`, fontSize:9, fontWeight:800, letterSpacing:"0.12em" }}>{w.phase}</span>
            <span style={{ fontSize:24, fontWeight:800, letterSpacing:"-0.05em" }}>Semaine {w.week}</span>
            <span style={{ fontSize:10, color:"#9ca3af" }}>{fmtDate(w.startDate)} – {fmtDate(w.endDate)}</span>
            <span style={{ marginLeft:"auto", fontSize:10, color:"#9ca3af" }}>{completedCount}/13</span>
          </div>

          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ flex:1, height:3, background:"#e5e7eb", borderRadius:2, overflow:"hidden" }}>
              <div style={{ height:"100%", width:`${(doneInj/allInj)*100}%`, background:w.phaseColor, transition:"width 0.3s" }}/>
            </div>
            <span style={{ fontSize:10, color:"#9ca3af", whiteSpace:"nowrap" }}>{doneInj}/{allInj} inj.</span>
          </div>

          <div style={{ display:"flex", gap:10, padding:"12px 14px", borderRadius:14, background:w.phaseBg, border:`1.5px solid ${w.phaseColor}25` }}>
            <span style={{ fontSize:15 }}>💡</span>
            <p style={{ fontSize:12, lineHeight:1.65, fontWeight:600, color:w.phaseColor }}>{w.tip}</p>
          </div>

          <div style={{ display:"flex", gap:10 }}>
            <div style={{ flex:1, background:"#fff", borderRadius:14, border:"1px solid #e5e7eb", padding:"12px 14px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div>
                <div style={{ fontSize:9, color:"#9ca3af", letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:4 }}>Poids cible semaine</div>
                <div style={{ fontSize:22, fontWeight:800, fontFamily:"'DM Mono',monospace", color:"#9ca3af" }}>{w.targetWeight} <span style={{ fontSize:12 }}>kg</span></div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontSize:9, color:"#9ca3af", letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:4 }}>Ton poids</div>
                <input value={log.weight} onChange={e=>updateLog("weight",e.target.value)} placeholder="—" type="number"
                  style={{ width:80, padding:"4px 8px", border:`1.5px solid ${log.weight&&parseFloat(log.weight)<=w.targetWeight?"#10b981":"#e5e7eb"}`, borderRadius:10, fontSize:20, fontWeight:700, fontFamily:"'DM Mono',monospace", textAlign:"right", background:"#f9fafb", color: log.weight&&parseFloat(log.weight)<=w.targetWeight?"#10b981":"#111" }} />
              </div>
            </div>
            {log.weight && (
              <div style={{ background: parseFloat(log.weight)<=w.targetWeight?"#f0fdf4":"#fff7ed", border:`1px solid ${parseFloat(log.weight)<=w.targetWeight?"#bbf7d0":"#fed7aa"}`, borderRadius:14, padding:"12px 14px", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minWidth:70 }}>
                <div style={{ fontSize:20 }}>{parseFloat(log.weight)<=w.targetWeight?"✅":"⚠️"}</div>
                <div style={{ fontSize:10, fontWeight:700, color:parseFloat(log.weight)<=w.targetWeight?"#10b981":"#f59e0b", marginTop:4 }}>
                  {parseFloat(log.weight)<=w.targetWeight?"En avance":`+${(parseFloat(log.weight)-w.targetWeight).toFixed(1)}kg`}
                </div>
              </div>
            )}
          </div>

          <DrugCard
            title="💉 RETATRUTIDE" subtitle={`${w.reta.totalMg} mg total · 2 injections SC · ${w.injSite}`}
            badge={`${w.reta.doses[0].mg}mg × 2`} badgeStyle={{ background:"#fff7ed", color:"#ea580c", border:"1px solid #fed7aa" }}
            doses={w.reta.doses} prefix="reta" log={log} onToggle={toggleInj} doseColor="#ea580c"
          />

          {w.motsC.status==="OFF" ? (
            <div style={{ background:"#fff", borderRadius:18, border:"1px solid #e5e7eb", overflow:"hidden" }}>
              <div style={{ padding:"14px 18px", borderBottom:"1px solid #f3f4f6", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                  <div style={{ fontSize:11, fontWeight:800, letterSpacing:"0.1em" }}>🔬 MOTS-C</div>
                  <div style={{ fontSize:11, color:"#9ca3af", marginTop:2 }}>Pause — 4 semaines OFF</div>
                </div>
                <div style={{ padding:"4px 10px", borderRadius:20, background:"#f9fafb", color:"#9ca3af", fontSize:11, fontWeight:700, border:"1px solid #e5e7eb" }}>OFF</div>
              </div>
              <div style={{ padding:"16px 18px", display:"flex", alignItems:"center", gap:12, background:"#fafafa" }}>
                <span style={{ fontSize:24 }}>⏸</span>
                <div style={{ fontSize:12, color:"#9ca3af", lineHeight:1.6 }}>Pause mitochondriale 4 semaines. Le reta + NAD+ continuent seuls.</div>
              </div>
            </div>
          ) : (
            <DrugCard
              title="🔬 MOTS-C"
              subtitle={w.motsC.status==="RAMPE"?`Montée progressive · ${w.motsC.doses.reduce((a,d)=>a+d.mg,0)} mg total`:"30 mg total · 3 injections SC · matin à jeun"}
              badge={w.motsC.status} badgeStyle={{ background:w.motsC.status==="RAMPE"?"#fef3c7":"#f0fdf4", color:w.motsC.status==="RAMPE"?"#d97706":"#16a34a", border:`1px solid ${w.motsC.status==="RAMPE"?"#fde68a":"#bbf7d0"}` }}
              doses={w.motsC.doses} prefix="mots" log={log} onToggle={toggleInj} doseColor="#16a34a"
            />
          )}

          <DrugCard
            title="⚡ NAD+"
            subtitle={`${w.nad.doses.reduce((a,d)=>a+d.mg,0)} mg total · ${w.nad.doses.length} injections SC · matin à jeun`}
            badge="50mg × 3" badgeStyle={{ background:"#f5f3ff", color:"#7c3aed", border:"1px solid #ddd6fe" }}
            doses={w.nad.doses} prefix="nad" log={log} onToggle={toggleInj} doseColor="#7c3aed"
          />

          <div style={{ background:"#fff", borderRadius:18, border:"1px solid #e5e7eb", padding:16 }}>
            <div style={{ fontSize:11, fontWeight:800, letterSpacing:"0.08em", textTransform:"uppercase", marginBottom:12 }}>📊 Mesures</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:10 }}>
              <div style={{ background:"#f9fafb", borderRadius:12, padding:12 }}>
                <div style={{ fontSize:9, color:"#9ca3af", letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:6 }}>Tour de taille</div>
                <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                  <input value={log.waist} onChange={e=>updateLog("waist",e.target.value)} placeholder="—" type="number"
                    style={{ flex:1, padding:"6px 8px", border:"1.5px solid #e5e7eb", borderRadius:8, fontSize:18, fontWeight:500, background:"#fff" }}/>
                  <span style={{ fontSize:11, color:"#9ca3af" }}>cm</span>
                </div>
              </div>
              <div style={{ background:"#f9fafb", borderRadius:12, padding:12 }}>
                <div style={{ fontSize:9, color:"#9ca3af", letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:6 }}>Énergie boxe</div>
                <div style={{ display:"flex", gap:3 }}>
                  {[1,2,3,4,5].map(n=>(
                    <button key={n} onClick={()=>updateLog("energy",log.energy===n?0:n)} style={{ flex:1, height:28, borderRadius:7, border:"none", background:log.energy>=n?"#f59e0b":"#e5e7eb", color:log.energy>=n?"#fff":"#9ca3af", fontSize:10, fontWeight:700 }}>{n}</button>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ background:"#f9fafb", borderRadius:12, padding:12, marginBottom:10 }}>
              <div style={{ fontSize:9, color:"#9ca3af", letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:6 }}>Nausées</div>
              <div style={{ display:"flex", gap:3 }}>
                {[1,2,3,4,5].map(n=>(
                  <button key={n} onClick={()=>updateLog("nausea",log.nausea===n?0:n)} style={{ flex:1, height:28, borderRadius:7, border:"none", background:log.nausea>=n?"#ef4444":"#e5e7eb", color:log.nausea>=n?"#fff":"#9ca3af", fontSize:10, fontWeight:700 }}>{n}</button>
                ))}
              </div>
            </div>
            <div style={{ background:"#f9fafb", borderRadius:12, padding:12 }}>
              <div style={{ fontSize:9, color:"#9ca3af", letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:6 }}>Notes</div>
              <textarea value={log.notes} onChange={e=>updateLog("notes",e.target.value)} placeholder="Effets, récupération boxe, observations..." rows={2}
                style={{ width:"100%", padding:"8px 10px", border:"1.5px solid #e5e7eb", borderRadius:10, fontSize:12, lineHeight:1.6, background:"#fff", resize:"vertical", color:"#374151" }}/>
            </div>
          </div>

          <div style={{ display:"flex", gap:10 }}>
            <button onClick={()=>setCurrentWeek(v=>Math.max(0,v-1))} disabled={currentWeek===0}
              style={{ flex:1, padding:14, borderRadius:14, border:"1.5px solid #e5e7eb", background:"#fff", fontSize:12, fontWeight:700, color:"#6b7280", opacity:currentWeek===0?0.4:1 }}>
              ← Préc.
            </button>
            <button onClick={markDone} style={{ flex:2, padding:14, borderRadius:14, border:"none", background:w.phaseColor, color:"#fff", fontSize:14, fontWeight:800 }}>
              {log.done?"✓ Validée":"Valider la semaine →"}
            </button>
          </div>
        </div>
      )}

      {view==="overview" && (
        <div style={{ maxWidth:820, margin:"0 auto", padding:"20px 16px 60px" }}>
          <div style={{ fontSize:18, fontWeight:800, marginBottom:14, letterSpacing:"-0.03em" }}>Vue globale · 13 semaines</div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(120px,1fr))", gap:8 }}>
            {weeks.map((wk,i)=>{
              const l=logs[i];
              const onTarget = l.weight && parseFloat(l.weight)<=wk.targetWeight;
              return (
                <button key={i} onClick={()=>{setCurrentWeek(i);setView("week");}} style={{
                  padding:"12px 10px", borderRadius:14,
                  border:`2px solid ${l.done?wk.phaseColor:wk.week===DEADLINE_WEEK?"#10b981":"#e5e7eb"}`,
                  background:l.done?wk.phaseBg:wk.week===DEADLINE_WEEK?"rgba(16,185,129,0.04)":"#fff",
                  textAlign:"left",
                }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:3 }}>
                    <span style={{ fontSize:16, fontWeight:800, color:wk.phaseColor }}>S{wk.week}</span>
                    {l.done && <span style={{ fontSize:12, color:wk.phaseColor }}>✓</span>}
                    {wk.week===DEADLINE_WEEK && !l.done && <span style={{ fontSize:12 }}>🎯</span>}
                  </div>
                  <div style={{ fontSize:8, fontWeight:700, color:"#9ca3af", letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:5 }}>{wk.phase}</div>
                  <div style={{ fontSize:9, color:"#9ca3af", marginBottom:3 }}>{fmtDate(wk.startDate)}</div>
                  <div style={{ fontSize:10, fontWeight:700, color:"#d1d5db" }}>cible {wk.targetWeight}kg</div>
                  {l.weight
                    ? <div style={{ fontSize:13, fontWeight:800, fontFamily:"'DM Mono',monospace", color:onTarget?"#10b981":"#f59e0b", marginTop:4 }}>{l.weight} kg {onTarget?"✅":"⚠️"}</div>
                    : <div style={{ fontSize:9, color:"#e5e7eb", marginTop:4 }}>{l.done?"—":"À venir"}</div>}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [config, setConfig] = useState(null);
  if (!config) return <SetupScreen onStart={(dayIdx)=>setConfig({dayIdx})} />;
  return <Tracker startDayIdx={config.dayIdx} />;
}
