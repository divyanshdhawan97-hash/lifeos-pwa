import { useState, useEffect, useRef } from "react";

const COLORS = {
  orange: "#FF6B35", pink: "#FF3CAC", purple: "#784BA0",
  blue: "#2B86C5", green: "#4ADE80", bg: "#080A0F",
  card: "#111318", border: "rgba(255,255,255,0.08)", muted: "#7A7A8A"
};

const defaultState = {
  steps: 0, habits: [], transactions: [], goals: [],
  workouts: [], moods: [], geminiKey: "", finType: "income"
};

function load() {
  try { return { ...defaultState, ...JSON.parse(localStorage.getItem("lifeos2") || "{}") }; }
  catch { return defaultState; }
}

const card = { background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 14, marginBottom: 12 };
const input = { background: "#1A1D25", border: `1px solid ${COLORS.border}`, color: "#F0F0F5", borderRadius: 10, padding: "10px 12px", fontSize: 14, width: "100%", marginBottom: 8, outline: "none" };
const btn = (bg = COLORS.orange) => ({ background: bg, color: bg === COLORS.green ? "#000" : "#fff", border: "none", borderRadius: 10, padding: "10px 18px", fontSize: 14, fontWeight: 600, cursor: "pointer", width: "100%", marginTop: 8 });

export default function App() {
  const [st, setSt] = useState(load);
  const [screen, setScreen] = useState("dashboard");
  const chatRef = useRef(null);

  const update = (patch) => setSt(prev => {
    const next = typeof patch === "function" ? patch(prev) : { ...prev, ...patch };
    localStorage.setItem("lifeos2", JSON.stringify(next));
    return next;
  });

  useEffect(() => { if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight; }, [st.messages]);

  const nav = [
    { id: "dashboard", icon: "🏠", label: "Home" },
    { id: "fitness", icon: "🏃", label: "Fit" },
    { id: "habits", icon: "✅", label: "Habits" },
    { id: "finance", icon: "💰", label: "Finance" },
    { id: "goals", icon: "🎯", label: "Goals" },
    { id: "wellness", icon: "💙", label: "Well" },
    { id: "ai", icon: "🤖", label: "AI" },
  ];

  const root = {
    fontFamily: "'Segoe UI', sans-serif", background: COLORS.bg, color: "#F0F0F5",
    minHeight: "100vh", maxWidth: 420, margin: "0 auto", display: "flex",
    flexDirection: "column", position: "relative", paddingBottom: 70
  };

  return (
    <div style={root}>
      {screen === "dashboard" && <Dashboard st={st} />}
      {screen === "fitness" && <Fitness st={st} update={update} />}
      {screen === "habits" && <Habits st={st} update={update} />}
      {screen === "finance" && <Finance st={st} update={update} />}
      {screen === "goals" && <Goals st={st} update={update} />}
      {screen === "wellness" && <Wellness st={st} update={update} />}
      {screen === "ai" && <AIChat st={st} update={update} chatRef={chatRef} />}
      <nav style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 420, background: "#0D0F15", borderTop: `1px solid ${COLORS.border}`, display: "flex", zIndex: 100 }}>
        {nav.map(n => (
          <button key={n.id} onClick={() => setScreen(n.id)} style={{ flex: 1, padding: "10px 4px 6px", background: "none", border: "none", color: screen === n.id ? COLORS.orange : COLORS.muted, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 2, fontSize: 9, fontWeight: screen === n.id ? 700 : 400 }}>
            <span style={{ fontSize: 18 }}>{n.icon}</span>{n.label}
          </button>
        ))}
      </nav>
    </div>
  );
}

function Dashboard({ st }) {
  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", month: "short", day: "numeric" });
  const income = st.transactions?.filter(t => t.type === "income").reduce((a, t) => a + t.amount, 0) || 0;
  const expense = st.transactions?.filter(t => t.type === "expense").reduce((a, t) => a + t.amount, 0) || 0;
  const bal = income - expense;
  const done = st.habits?.filter(h => h.done).length || 0;
  const avgGoal = st.goals?.length ? Math.round(st.goals.reduce((a, g) => a + (g.current / g.target * 100), 0) / st.goals.length) : 0;
  const lastMood = st.moods?.[0];
  return (
    <div style={{ padding: "16px 16px 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800, background: `linear-gradient(90deg, ${COLORS.orange}, ${COLORS.pink})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>LifeOS</h1>
          <div style={{ fontSize: 12, color: COLORS.muted }}>{today}</div>
        </div>
        <span style={{ fontSize: 30 }}>🌟</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
        <StatCard label="👟 Steps" value={(st.steps || 0).toLocaleString()} color={COLORS.orange} progress={Math.min(100, Math.round((st.steps || 0) / 100))} />
        <StatCard label="💰 Balance" value={"₹" + bal.toLocaleString()} color={bal >= 0 ? COLORS.green : "#E24B4A"} />
        <StatCard label="✅ Habits" value={`${done}/${st.habits?.length || 0}`} color={COLORS.pink} />
        <StatCard label="🎯 Goals" value={avgGoal + "%"} color={COLORS.purple} />
      </div>
      <div style={{ ...card }}>
        <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 4 }}>Today's Mood</div>
        <div style={{ fontSize: 26 }}>{lastMood ? `${lastMood.emoji} ${lastMood.mood}` : "— Log your mood"}</div>
      </div>
      <div style={{ background: "linear-gradient(135deg, rgba(120,75,160,0.3), rgba(43,134,197,0.2))", border: "1px solid rgba(120,75,160,0.3)", borderRadius: 14, padding: 14 }}>
        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 6 }}>AI TIP OF THE DAY</div>
        <div style={{ fontSize: 14, lineHeight: 1.6 }}>Stay consistent — small daily actions compound into massive results. 🚀</div>
      </div>
    </div>
  );
}

function StatCard({ label, value, color, progress }) {
  return (
    <div style={card}>
      <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 800, color }}>{value}</div>
      {progress !== undefined && (
        <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: 99, height: 6, overflow: "hidden", marginTop: 6 }}>
          <div style={{ height: "100%", borderRadius: 99, background: color, width: progress + "%" }} />
        </div>
      )}
    </div>
  );
}

function Fitness({ st, update }) {
  const [type, setType] = useState("🏃 Running");
  const [dur, setDur] = useState(""); const [cal, setCal] = useState("");
  const pct = Math.min(100, Math.round((st.steps || 0) / 100));
  const addSteps = (n) => update(p => ({ ...p, steps: Math.max(0, (p.steps || 0) + n) }));
  const addWorkout = () => {
    if (!dur) return alert("Enter duration!");
    update(p => ({ ...p, workouts: [{ type, dur: parseInt(dur), cal: parseInt(cal) || 0, date: new Date().toLocaleDateString("en-IN") }, ...(p.workouts || [])] }));
    setDur(""); setCal("");
  };
  return (
    <div style={{ padding: 16 }}>
      <h1 style={{ fontSize: 22, fontWeight: 800, color: COLORS.orange, marginBottom: 14 }}>🏃 Fitness</h1>
      <div style={{ ...card, textAlign: "center" }}>
        <div style={{ fontSize: 11, color: COLORS.muted }}>Daily Steps</div>
        <div style={{ fontSize: 52, fontWeight: 900, color: COLORS.orange }}>{(st.steps || 0).toLocaleString()}</div>
        <div style={{ fontSize: 12, color: COLORS.muted }}>Goal: 10,000</div>
        <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: 99, height: 8, overflow: "hidden", margin: "10px 0" }}>
          <div style={{ height: "100%", background: COLORS.orange, borderRadius: 99, width: pct + "%" }} />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {[-500, 500, 1000].map(n => (
            <button key={n} onClick={() => addSteps(n)} style={{ ...btn(n < 0 ? "#1A1D25" : COLORS.orange), flex: 1, marginTop: 0, color: n < 0 ? "#F0F0F5" : "#fff", border: n < 0 ? `1px solid ${COLORS.border}` : "none" }}>{n > 0 ? "+" : ""}{n > 999 ? "+1K" : n}</button>
          ))}
        </div>
      </div>
      <div style={{ fontSize: 11, color: COLORS.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8, fontWeight: 600 }}>Log Workout</div>
      <div style={card}>
        <select value={type} onChange={e => setType(e.target.value)} style={input}>
          {["🏃 Running","🚴 Cycling","🏋️ Gym","🧘 Yoga","🏊 Swimming","⚽ Sports"].map(t => <option key={t}>{t}</option>)}
        </select>
        <input style={input} type="number" placeholder="Duration (minutes)" value={dur} onChange={e => setDur(e.target.value)} />
        <input style={input} type="number" placeholder="Calories burned" value={cal} onChange={e => setCal(e.target.value)} />
        <button style={btn()} onClick={addWorkout}>Log Workout</button>
      </div>
      <div style={{ fontSize: 11, color: COLORS.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8, fontWeight: 600 }}>Recent Workouts</div>
      {(st.workouts || []).slice(0, 5).map((w, i) => (
        <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#1A1D25", borderRadius: 10, padding: "10px 12px", marginBottom: 6 }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600 }}>{w.type}</div>
            <div style={{ fontSize: 11, color: COLORS.muted }}>{w.date} · {w.dur} min · {w.cal} cal</div>
          </div>
          <button onClick={() => update(p => ({ ...p, workouts: p.workouts.filter((_, j) => j !== i) }))} style={{ background: "none", border: "none", color: "#E24B4A", cursor: "pointer", fontSize: 18 }}>🗑</button>
        </div>
      ))}
      {!(st.workouts?.length) && <div style={{ color: COLORS.muted, textAlign: "center", padding: 16, fontSize: 14 }}>No workouts logged yet.</div>}
    </div>
  );
}

function Habits({ st, update }) {
  const [text, setText] = useState("");
  const addHabit = () => { if (!text.trim()) return; update(p => ({ ...p, habits: [...(p.habits || []), { name: text.trim(), done: false, streak: 0 }] })); setText(""); };
  const toggle = (i) => update(p => ({ ...p, habits: p.habits.map((h, j) => j === i ? { ...h, done: !h.done, streak: !h.done ? (h.streak || 0) + 1 : h.streak } : h) }));
  const del = (i) => update(p => ({ ...p, habits: p.habits.filter((_, j) => j !== i) }));
  return (
    <div style={{ padding: 16 }}>
      <h1 style={{ fontSize: 22, fontWeight: 800, color: COLORS.pink, marginBottom: 14 }}>✅ Habits</h1>
      <div style={card}>
        <input style={input} placeholder="Add new habit..." value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === "Enter" && addHabit()} />
        <button style={btn(COLORS.pink)} onClick={addHabit}>Add Habit</button>
      </div>
      <div style={{ fontSize: 11, color: COLORS.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8, fontWeight: 600 }}>Today's Habits</div>
      <div style={card}>
        {!(st.habits?.length) && <div style={{ color: COLORS.muted, textAlign: "center", padding: 20, fontSize: 14 }}>No habits yet. Add one above!</div>}
        {(st.habits || []).map((h, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: i < st.habits.length - 1 ? `1px solid ${COLORS.border}` : "none" }}>
            <button onClick={() => toggle(i)} style={{ width: 28, height: 28, borderRadius: "50%", border: `2px solid ${COLORS.orange}`, background: h.done ? COLORS.orange : "none", color: h.done ? "#fff" : "transparent", cursor: "pointer", flexShrink: 0, fontSize: 14 }}>✓</button>
            <div style={{ flex: 1, margin: "0 10px" }}>
              <div style={{ fontSize: 14, fontWeight: 500, textDecoration: h.done ? "line-through" : "none", color: h.done ? COLORS.muted : "#F0F0F5" }}>{h.name}</div>
              <span style={{ fontSize: 11, background: "rgba(255,107,53,0.15)", color: COLORS.orange, padding: "2px 8px", borderRadius: 99, fontWeight: 700 }}>🔥 {h.streak} streak</span>
            </div>
            <button onClick={() => del(i)} style={{ background: "none", border: "none", color: "#E24B4A", cursor: "pointer", fontSize: 18 }}>🗑</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Finance({ st, update }) {
  const [desc, setDesc] = useState(""); const [amount, setAmount] = useState("");
  const income = (st.transactions || []).filter(t => t.type === "income").reduce((a, t) => a + t.amount, 0);
  const expense = (st.transactions || []).filter(t => t.type === "expense").reduce((a, t) => a + t.amount, 0);
  const net = income - expense;
  const addTx = () => {
    if (!desc.trim() || !amount) return alert("Fill all fields!");
    update(p => ({ ...p, transactions: [{ desc: desc.trim(), amount: parseFloat(amount), type: p.finType || "income", date: new Date().toLocaleDateString("en-IN") }, ...(p.transactions || [])] }));
    setDesc(""); setAmount("");
  };
  return (
    <div style={{ padding: 16 }}>
      <h1 style={{ fontSize: 22, fontWeight: 800, color: COLORS.blue, marginBottom: 14 }}>💰 Finance</h1>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
        <div style={card}><div style={{ fontSize: 12, color: COLORS.muted }}>Income</div><div style={{ fontSize: 24, fontWeight: 800, color: COLORS.green }}>₹{income.toLocaleString()}</div></div>
        <div style={card}><div style={{ fontSize: 12, color: COLORS.muted }}>Expense</div><div style={{ fontSize: 24, fontWeight: 800, color: "#E24B4A" }}>₹{expense.toLocaleString()}</div></div>
      </div>
      <div style={{ ...card, textAlign: "center" }}>
        <div style={{ fontSize: 12, color: COLORS.muted }}>Net Balance</div>
        <div style={{ fontSize: 32, fontWeight: 800, color: net >= 0 ? COLORS.green : "#E24B4A" }}>₹{net.toLocaleString()}</div>
      </div>
      <div style={card}>
        <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
          <button onClick={() => update({ finType: "income" })} style={{ ...btn(st.finType !== "expense" ? COLORS.green : "#1A1D25"), flex: 1, marginTop: 0, color: st.finType !== "expense" ? "#000" : "#F0F0F5", border: st.finType === "expense" ? `1px solid ${COLORS.border}` : "none" }}>Income</button>
          <button onClick={() => update({ finType: "expense" })} style={{ ...btn(st.finType === "expense" ? "#E24B4A" : "#1A1D25"), flex: 1, marginTop: 0, border: st.finType !== "expense" ? `1px solid ${COLORS.border}` : "none" }}>Expense</button>
        </div>
        <input style={input} placeholder="Description" value={desc} onChange={e => setDesc(e.target.value)} />
        <input style={input} type="number" placeholder="Amount (₹)" value={amount} onChange={e => setAmount(e.target.value)} />
        <button style={btn(COLORS.blue)} onClick={addTx}>Add Transaction</button>
      </div>
      <div style={{ fontSize: 11, color: COLORS.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8, fontWeight: 600 }}>Transactions</div>
      <div style={card}>
        {!(st.transactions?.length) && <div style={{ color: COLORS.muted, textAlign: "center", padding: 16, fontSize: 14 }}>No transactions yet.</div>}
        {(st.transactions || []).slice(0, 8).map((t, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: i < Math.min(st.transactions.length, 8) - 1 ? `1px solid ${COLORS.border}` : "none" }}>
            <div><div style={{ fontSize: 14, fontWeight: 500 }}>{t.desc}</div><div style={{ fontSize: 11, color: COLORS.muted }}>{t.date}</div></div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: t.type === "income" ? COLORS.green : "#E24B4A" }}>{t.type === "income" ? "+" : "-"}₹{t.amount.toLocaleString()}</div>
              <button onClick={() => update(p => ({ ...p, transactions: p.transactions.filter((_, j) => j !== i) }))} style={{ background: "none", border: "none", color: "#E24B4A", cursor: "pointer", fontSize: 14 }}>🗑</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Goals({ st, update }) {
  const [title, setTitle] = useState(""); const [target, setTarget] = useState(""); const [current, setCurrent] = useState(""); const [color, setColor] = useState(COLORS.orange);
  const addGoal = () => {
    if (!title.trim()) return;
    update(p => ({ ...p, goals: [...(p.goals || []), { title: title.trim(), target: parseFloat(target) || 100, current: parseFloat(current) || 0, color }] }));
    setTitle(""); setTarget(""); setCurrent("");
  };
  const updateGoal = (i, delta) => update(p => ({ ...p, goals: p.goals.map((g, j) => j === i ? { ...g, current: Math.min(g.target, Math.max(0, g.current + delta)) } : g) }));
  return (
    <div style={{ padding: 16 }}>
      <h1 style={{ fontSize: 22, fontWeight: 800, color: COLORS.purple, marginBottom: 14 }}>🎯 Goals</h1>
      <div style={card}>
        <input style={input} placeholder="Goal title..." value={title} onChange={e => setTitle(e.target.value)} />
        <input style={input} type="number" placeholder="Target (e.g. 100)" value={target} onChange={e => setTarget(e.target.value)} />
        <input style={input} type="number" placeholder="Current progress" value={current} onChange={e => setCurrent(e.target.value)} />
        <select style={input} value={color} onChange={e => setColor(e.target.value)}>
          {[[COLORS.orange,"🟠 Orange"],[COLORS.pink,"🩷 Pink"],[COLORS.purple,"🟣 Purple"],[COLORS.blue,"🔵 Blue"],[COLORS.green,"🟢 Green"]].map(([v,l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <button style={btn(COLORS.purple)} onClick={addGoal}>Add Goal</button>
      </div>
      <div style={{ fontSize: 11, color: COLORS.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8, fontWeight: 600 }}>Your Goals</div>
      <div style={card}>
        {!(st.goals?.length) && <div style={{ color: COLORS.muted, textAlign: "center", padding: 20, fontSize: 14 }}>No goals yet. Dream big!</div>}
        {(st.goals || []).map((g, i) => {
          const pct = Math.round(g.current / g.target * 100);
          return (
            <div key={i} style={{ padding: "12px 0", borderBottom: i < st.goals.length - 1 ? `1px solid ${COLORS.border}` : "none" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <div><div style={{ fontSize: 14, fontWeight: 600 }}>{g.title}</div><div style={{ fontSize: 11, color: COLORS.muted }}>{g.current} / {g.target}</div></div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 16, fontWeight: 700, color: g.color }}>{pct}%</span>
                  <button onClick={() => update(p => ({ ...p, goals: p.goals.filter((_, j) => j !== i) }))} style={{ background: "none", border: "none", color: "#E24B4A", cursor: "pointer", fontSize: 16 }}>🗑</button>
                </div>
              </div>
              <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: 99, height: 8, overflow: "hidden" }}>
                <div style={{ height: "100%", background: g.color, borderRadius: 99, width: pct + "%" }} />
              </div>
              <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                <button onClick={() => updateGoal(i, -10)} style={{ background: "#1A1D25", border: `1px solid ${COLORS.border}`, color: "#F0F0F5", borderRadius: 8, padding: "5px 14px", cursor: "pointer", fontSize: 12 }}>-10</button>
                <button onClick={() => updateGoal(i, 10)} style={{ background: g.color, border: "none", color: "#fff", borderRadius: 8, padding: "5px 14px", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>+10</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const moods = [["😢","Sad"],["😕","Meh"],["😊","Good"],["😄","Happy"],["🤩","Amazing"]];

function Wellness({ st, update }) {
  const [selMood, setSelMood] = useState(null); const [note, setNote] = useState("");
  const logMood = () => {
    if (!selMood) return alert("Select a mood!");
    update(p => ({ ...p, moods: [{ ...selMood, note, date: new Date().toLocaleDateString("en-IN") }, ...(p.moods || [])] }));
    setSelMood(null); setNote("");
  };
  return (
    <div style={{ padding: 16 }}>
      <h1 style={{ fontSize: 22, fontWeight: 800, color: COLORS.pink, marginBottom: 14 }}>💙 Wellness</h1>
      <div style={card}>
        <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 8 }}>How are you feeling today?</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8, marginBottom: 10 }}>
          {moods.map(([emoji, mood]) => (
            <button key={mood} onClick={() => setSelMood({ emoji, mood })} style={{ background: selMood?.mood === mood ? "rgba(255,60,172,0.15)" : COLORS.card, border: `2px solid ${selMood?.mood === mood ? COLORS.pink : "transparent"}`, borderRadius: 12, padding: "10px 0", fontSize: 24, cursor: "pointer", transition: "all 0.2s" }}>{emoji}</button>
          ))}
        </div>
        <textarea style={{ ...input, resize: "none" }} rows={2} placeholder="Journal note (optional)..." value={note} onChange={e => setNote(e.target.value)} />
        <button style={btn(COLORS.pink)} onClick={logMood}>Log Mood</button>
      </div>
      <div style={{ background: "linear-gradient(135deg, rgba(120,75,160,0.3), rgba(43,134,197,0.2))", border: "1px solid rgba(120,75,160,0.3)", borderRadius: 14, padding: 14, marginBottom: 12 }}>
        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 6 }}>WELLNESS TIPS</div>
        <div style={{ fontSize: 13, lineHeight: 1.7 }}>💧 Drink 8 glasses of water today.<br />🧘 Take 5 deep breaths every hour.<br />🌙 Sleep 7–8 hours for peak performance.</div>
      </div>
      <div style={{ fontSize: 11, color: COLORS.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8, fontWeight: 600 }}>Mood History</div>
      <div style={card}>
        {!(st.moods?.length) && <div style={{ color: COLORS.muted, textAlign: "center", padding: 16, fontSize: 14 }}>No moods logged yet.</div>}
        {(st.moods || []).slice(0, 5).map((m, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: i < 4 ? `1px solid ${COLORS.border}` : "none" }}>
            <span style={{ fontSize: 26 }}>{m.emoji}</span>
            <div><div style={{ fontSize: 13, fontWeight: 600 }}>{m.mood} · <span style={{ color: COLORS.muted, fontWeight: 400 }}>{m.date}</span></div>{m.note && <div style={{ fontSize: 12, color: COLORS.muted }}>{m.note}</div>}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AIChat({ st, update, chatRef }) {
  const [msg, setMsg] = useState(""); const [loading, setLoading] = useState(false);
  const [key, setKey] = useState(st.geminiKey || "");
  const messages = st.messages || [{ role: "ai", text: "Hey! I'm your LifeOS AI Coach powered by Gemini. Ask me anything about fitness, habits, finance, or life goals! 🚀" }];
  const send = async () => {
    if (!msg.trim()) return;
    if (!st.geminiKey) return alert("Save your Gemini API key first!");
    const userMsg = msg.trim(); setMsg(""); setLoading(true);
    update(p => ({ ...p, messages: [...(p.messages || messages), { role: "user", text: userMsg }] }));
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${st.geminiKey}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: `You are LifeOS AI Coach. User has ${st.habits?.length || 0} habits, ${st.goals?.length || 0} goals, steps today: ${st.steps || 0}. Be concise and motivating. User says: ${userMsg}` }] }] })
      });
      const data = await res.json();
      const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, couldn't get a response.";
      update(p => ({ ...p, messages: [...(p.messages || []), { role: "ai", text: reply }] }));
    } catch { update(p => ({ ...p, messages: [...(p.messages || []), { role: "ai", text: "Error! Check your API key." }] })); }
    setLoading(false);
  };
  return (
    <div style={{ padding: 16 }}>
      <h1 style={{ fontSize: 22, fontWeight: 800, background: `linear-gradient(90deg, ${COLORS.purple}, ${COLORS.pink})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", marginBottom: 14 }}>🤖 AI Coach</h1>
      <div style={{ ...card, marginBottom: 10 }}>
        <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 6 }}>Gemini API Key (aistudio.google.com)</div>
        <div style={{ display: "flex", gap: 8 }}>
          <input style={{ ...input, marginBottom: 0, flex: 1, fontSize: 12 }} type="password" placeholder="Paste API key..." value={key} onChange={e => setKey(e.target.value)} />
          <button onClick={() => { update({ geminiKey: key }); }} style={{ background: COLORS.purple, color: "#fff", border: "none", borderRadius: 10, padding: "0 14px", cursor: "pointer", fontSize: 12, whiteSpace: "nowrap" }}>Save</button>
        </div>
        {st.geminiKey && <div style={{ fontSize: 11, color: COLORS.green, marginTop: 4 }}>✅ Key saved!</div>}
      </div>
      <div style={card}>
        <div ref={chatRef} style={{ height: 320, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10, paddingBottom: 8 }}>
          {messages.map((m, i) => (
            <div key={i} style={{ maxWidth: "85%", padding: "10px 13px", borderRadius: 14, fontSize: 13, lineHeight: 1.5, alignSelf: m.role === "user" ? "flex-end" : "flex-start", background: m.role === "user" ? COLORS.orange : COLORS.card, border: m.role === "ai" ? `1px solid ${COLORS.border}` : "none", color: "#F0F0F5" }}>{m.text}</div>
          ))}
          {loading && <div style={{ alignSelf: "flex-start", background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: "10px 13px", fontSize: 13, color: COLORS.muted }}>Thinking...</div>}
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <input style={{ ...input, marginBottom: 0, flex: 1 }} placeholder="Ask your coach..." value={msg} onChange={e => setMsg(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} />
          <button onClick={send} disabled={loading} style={{ background: COLORS.orange, color: "#fff", border: "none", borderRadius: 10, padding: "0 16px", cursor: "pointer", fontWeight: 600 }}>Send</button>
        </div>
      </div>
    </div>
  );
}
