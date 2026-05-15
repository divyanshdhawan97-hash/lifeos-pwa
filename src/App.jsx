import { useState, useRef, useEffect, useCallback } from "react";

/* ═══════════════════════════════════════════════
   DESIGN TOKENS
═══════════════════════════════════════════════ */
const T = {
  // Backgrounds — rich indigo-navy, NOT black
  bg0: "#070B18",
  bg1: "#0C1228",
  bg2: "#111830",
  surface: "#161D35",
  surfaceHi: "#1C253F",
  card: "rgba(22,29,53,0.85)",
  cardHi: "rgba(28,37,63,0.9)",
  // Accents
  violet: "#7C6AF7",
  cyan: "#22D4FF",
  emerald: "#10E8A0",
  amber: "#FFB547",
  rose: "#FF5B8D",
  red: "#FF4757",
  // Text
  text: "#EDF0FF",
  textSub: "#A0A8CC",
  textMuted: "#5A6285",
  // Borders
  border: "rgba(124,106,247,0.12)",
  borderHi: "rgba(124,106,247,0.28)",
};

const G = {
  primary:  "linear-gradient(135deg,#7C6AF7 0%,#22D4FF 100%)",
  secondary:"linear-gradient(135deg,#FF5B8D 0%,#FFB547 100%)",
  emerald:  "linear-gradient(135deg,#10E8A0 0%,#22D4FF 100%)",
  card:     "linear-gradient(145deg,rgba(22,29,53,0.95) 0%,rgba(11,16,38,0.95) 100%)",
  hero:     "linear-gradient(135deg,#070B18 0%,#0C1228 50%,#111830 100%)",
};

/* ═══════════════════════════════════════════════
   STORAGE
═══════════════════════════════════════════════ */
const DB = {
  get: (k, d=null) => { try { const v=localStorage.getItem(k); return v?JSON.parse(v):d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k,JSON.stringify(v)); } catch {} },
  del: (k) => { try { localStorage.removeItem(k); } catch {} },
};

/* ═══════════════════════════════════════════════
   GLOBAL CSS
═══════════════════════════════════════════════ */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Clash+Display:wght@400;500;600;700&family=Satoshi:wght@300;400;500;600;700&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400&display=swap');

*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;}
html,body{
  background:#070B18;
  font-family:'Plus Jakarta Sans',sans-serif;
  color:#EDF0FF;
  overscroll-behavior:none;
  -webkit-font-smoothing:antialiased;
}
::-webkit-scrollbar{width:2px;}
::-webkit-scrollbar-thumb{background:rgba(124,106,247,0.3);border-radius:99px;}
input,select,textarea,button{font-family:'Plus Jakarta Sans',sans-serif;}
input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none;}
input::placeholder,textarea::placeholder{color:#3A4265;}

@keyframes fadeUp{
  from{opacity:0;transform:translateY(18px);}
  to{opacity:1;transform:translateY(0);}
}
@keyframes fadeIn{
  from{opacity:0;}to{opacity:1;}
}
@keyframes slideUp{
  from{opacity:0;transform:translateY(30px);}
  to{opacity:1;transform:translateY(0);}
}
@keyframes float{
  0%,100%{transform:translateY(0px);}
  50%{transform:translateY(-8px);}
}
@keyframes spin{
  from{transform:rotate(0deg);}to{transform:rotate(360deg);}
}
@keyframes pulse{
  0%,100%{opacity:1;}50%{opacity:0.4;}
}
@keyframes shimmer{
  0%{background-position:-400px 0;}
  100%{background-position:400px 0;}
}
@keyframes glow{
  0%,100%{box-shadow:0 0 20px rgba(124,106,247,0.3);}
  50%{box-shadow:0 0 40px rgba(124,106,247,0.6);}
}
@keyframes orb{
  0%{transform:translate(-50%,-50%) scale(1);}
  50%{transform:translate(-50%,-50%) scale(1.15);}
  100%{transform:translate(-50%,-50%) scale(1);}
}

.fade-up{animation:fadeUp 0.4s cubic-bezier(0.22,1,0.36,1) forwards;}
.fade-in{animation:fadeIn 0.3s ease forwards;}
.slide-up{animation:slideUp 0.5s cubic-bezier(0.22,1,0.36,1) forwards;}
.float{animation:float 4s ease-in-out infinite;}
.pulse{animation:pulse 1.8s ease infinite;}
.spin{animation:spin 1s linear infinite;}
.glow{animation:glow 2s ease-in-out infinite;}

.glass{
  background:rgba(22,29,53,0.6);
  backdrop-filter:blur(20px);
  -webkit-backdrop-filter:blur(20px);
  border:1px solid rgba(124,106,247,0.12);
}
.glass-hi{
  background:rgba(28,37,63,0.7);
  backdrop-filter:blur(24px);
  -webkit-backdrop-filter:blur(24px);
  border:1px solid rgba(124,106,247,0.22);
}
.btn-press:active{transform:scale(0.96)!important;}
.hover-lift{transition:transform 0.2s,box-shadow 0.2s;}
.hover-lift:hover{transform:translateY(-2px);}

.mesh-bg{
  background:
    radial-gradient(ellipse 80% 60% at 20% 10%,rgba(124,106,247,0.12) 0%,transparent 50%),
    radial-gradient(ellipse 60% 50% at 80% 80%,rgba(34,212,255,0.08) 0%,transparent 50%),
    radial-gradient(ellipse 50% 40% at 50% 50%,rgba(16,232,160,0.04) 0%,transparent 60%),
    linear-gradient(135deg,#070B18 0%,#0C1228 50%,#0A1020 100%);
}
`;

/* ═══════════════════════════════════════════════
   SHARED UI COMPONENTS
═══════════════════════════════════════════════ */
function Orb({color,size,top,left,opacity=0.5}){
  return(
    <div style={{position:"absolute",top,left,width:size,height:size,borderRadius:"50%",
      background:`radial-gradient(circle,${color} 0%,transparent 70%)`,
      opacity,pointerEvents:"none",animation:"orb 6s ease-in-out infinite",
      transform:"translate(-50%,-50%)"}}/>
  );
}

function GradText({children,g=G.primary,size=28,weight=800,style={}}){
  return(
    <span style={{fontSize:size,fontWeight:weight,
      background:g,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",
      backgroundClip:"text",lineHeight:1.1,...style}}>
      {children}
    </span>
  );
}

function Card({children,style={},glow=false,glass=false,onClick}){
  const base = glass
    ? {background:"rgba(22,29,53,0.6)",backdropFilter:"blur(20px)",WebkitBackdropFilter:"blur(20px)"}
    : {background:G.card};
  return(
    <div onClick={onClick} style={{
      ...base,
      border:`1px solid ${glow?T.borderHi:T.border}`,
      borderRadius:20,padding:18,marginBottom:12,
      cursor:onClick?"pointer":"default",
      boxShadow:glow?"0 8px 32px rgba(124,106,247,0.15)":"0 4px 20px rgba(0,0,0,0.3)",
      transition:"all 0.2s",...style}}>
      {children}
    </div>
  );
}

function Label({children,color,style={}}){
  return(
    <div style={{fontSize:10,fontWeight:600,letterSpacing:1.2,
      textTransform:"uppercase",color:color||T.textMuted,marginBottom:10,...style}}>
      {children}
    </div>
  );
}

function Field({label,placeholder,value,onChange,type="text",icon,style={}}){
  const [focus,setFocus]=useState(false);
  return(
    <div style={{marginBottom:12}}>
      {label&&<div style={{fontSize:12,fontWeight:500,color:T.textSub,marginBottom:6}}>{label}</div>}
      <div style={{position:"relative"}}>
        {icon&&<span style={{position:"absolute",left:14,top:"50%",transform:"translateY(-50%)",
          fontSize:16,pointerEvents:"none"}}>{icon}</span>}
        <input type={type} placeholder={placeholder} value={value} onChange={onChange}
          onFocus={()=>setFocus(true)} onBlur={()=>setFocus(false)}
          style={{width:"100%",background:focus?"rgba(124,106,247,0.08)":"rgba(255,255,255,0.04)",
            border:`1.5px solid ${focus?T.violet:"rgba(255,255,255,0.08)"}`,
            color:T.text,borderRadius:14,padding:icon?"13px 14px 13px 44px":"13px 16px",
            fontSize:14,outline:"none",transition:"all 0.2s",...style}}/>
      </div>
    </div>
  );
}

function Textarea({placeholder,value,onChange,rows=2}){
  const [focus,setFocus]=useState(false);
  return(
    <textarea placeholder={placeholder} value={value} onChange={onChange} rows={rows}
      onFocus={()=>setFocus(true)} onBlur={()=>setFocus(false)}
      style={{width:"100%",background:focus?"rgba(124,106,247,0.08)":"rgba(255,255,255,0.04)",
        border:`1.5px solid ${focus?T.violet:"rgba(255,255,255,0.08)"}`,
        color:T.text,borderRadius:14,padding:"13px 16px",fontSize:14,
        resize:"none",outline:"none",marginBottom:12,transition:"all 0.2s"}}/>
  );
}

function Dropdown({value,onChange,options}){
  return(
    <select value={value} onChange={onChange} style={{
      width:"100%",background:"rgba(255,255,255,0.04)",
      border:`1.5px solid rgba(255,255,255,0.08)`,color:T.text,
      borderRadius:14,padding:"13px 16px",fontSize:14,marginBottom:12,
      outline:"none",cursor:"pointer"}}>
      {options.map(o=><option key={o.value||o} value={o.value||o}
        style={{background:T.bg2}}>{o.label||o}</option>)}
    </select>
  );
}

function Btn({children,onClick,g=G.primary,outline=false,small=false,disabled=false,style={},icon}){
  return(
    <button className="btn-press" onClick={onClick} disabled={disabled} style={{
      background:outline?"transparent":g,
      border:outline?`1.5px solid ${T.borderHi}`:"none",
      color:T.text,borderRadius:small?10:14,
      padding:small?"9px 16px":"14px 20px",
      fontSize:small?13:15,fontWeight:600,
      cursor:disabled?"not-allowed":"pointer",
      width:"100%",opacity:disabled?0.5:1,
      display:"flex",alignItems:"center",justifyContent:"center",gap:8,
      boxShadow:outline?"none":"0 4px 24px rgba(0,0,0,0.4)",
      transition:"all 0.15s",...style}}>
      {icon&&<span style={{fontSize:18}}>{icon}</span>}
      {children}
    </button>
  );
}

function ProgBar({pct,g=G.primary,h=6,style={}}){
  return(
    <div style={{background:"rgba(255,255,255,0.06)",borderRadius:99,height:h,overflow:"hidden",...style}}>
      <div style={{height:"100%",background:g,borderRadius:99,
        width:Math.min(100,Math.max(0,pct))+"%",transition:"width 0.6s cubic-bezier(0.22,1,0.36,1)"}}/>
    </div>
  );
}

function Badge({children,color=T.violet}){
  return(
    <span style={{background:`${color}20`,color,border:`1px solid ${color}40`,
      borderRadius:99,padding:"3px 10px",fontSize:11,fontWeight:600}}>
      {children}
    </span>
  );
}

function Avatar({name,size=40,style={}}){
  const initials=(name||"?").split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase();
  return(
    <div style={{width:size,height:size,borderRadius:size*0.35,
      background:G.primary,display:"flex",alignItems:"center",justifyContent:"center",
      fontSize:size*0.35,fontWeight:700,color:"#fff",flexShrink:0,...style}}>
      {initials}
    </div>
  );
}

function Toggle({on,onChange}){
  return(
    <div onClick={()=>onChange(!on)} style={{
      width:44,height:24,borderRadius:99,cursor:"pointer",flexShrink:0,
      background:on?G.primary:"rgba(255,255,255,0.1)",
      position:"relative",transition:"all 0.3s",
      boxShadow:on?"0 0 12px rgba(124,106,247,0.5)":"none"}}>
      <div style={{position:"absolute",top:3,left:on?22:3,width:18,height:18,
        borderRadius:"50%",background:"#fff",transition:"left 0.3s",
        boxShadow:"0 2px 6px rgba(0,0,0,0.4)"}}/>
    </div>
  );
}

function Stat({label,value,sub,color=T.violet,icon,style={}}){
  return(
    <div style={{background:G.card,border:`1px solid ${T.border}`,borderRadius:18,
      padding:"14px 14px",flex:1,minWidth:0,...style}}>
      {icon&&<div style={{fontSize:22,marginBottom:8}}>{icon}</div>}
      <div style={{fontSize:11,color:T.textMuted,fontWeight:500,marginBottom:5,
        overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{label}</div>
      <div style={{fontSize:22,fontWeight:800,color,overflow:"hidden",
        textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{value}</div>
      {sub&&<div style={{fontSize:11,color:T.textMuted,marginTop:3}}>{sub}</div>}
    </div>
  );
}

/* ═══════════════════════════════════════════════
   AUTH SCREEN
═══════════════════════════════════════════════ */
function AuthScreen({onLogin}){
  const [mode,setMode]=useState("login"); // login | signup
  const [name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [pass,setPass]=useState("");
  const [err,setErr]=useState("");
  const [loading,setLoading]=useState(false);

  const submit=async()=>{
    setErr(""); setLoading(true);
    await new Promise(r=>setTimeout(r,800));

    if(mode==="signup"){
      if(!name.trim()||!email.trim()||!pass.trim()){setErr("Fill all fields!");setLoading(false);return;}
      if(pass.length<6){setErr("Password must be 6+ characters");setLoading(false);return;}
      const users=DB.get("los_users",{});
      if(users[email]){setErr("Account already exists!");setLoading(false);return;}
      const user={name:name.trim(),email:email.trim(),pass,joined:new Date().toLocaleDateString("en-IN"),
        avatar:null,geminiKey:"",notifications:true,darkMode:true,units:"metric"};
      users[email]=user;
      DB.set("los_users",users);
      DB.set("los_session",{email,name:user.name});
      onLogin({email,name:user.name});
    } else {
      if(!email.trim()||!pass.trim()){setErr("Fill all fields!");setLoading(false);return;}
      const users=DB.get("los_users",{});
      const user=users[email];
      if(!user||user.pass!==pass){setErr("Wrong email or password");setLoading(false);return;}
      DB.set("los_session",{email,name:user.name});
      onLogin({email,name:user.name});
    }
    setLoading(false);
  };

  return(
    <div className="mesh-bg" style={{minHeight:"100dvh",display:"flex",flexDirection:"column",
      alignItems:"center",justifyContent:"center",padding:24,position:"relative",overflow:"hidden"}}>

      {/* Decorative orbs */}
      <Orb color="rgba(124,106,247,0.6)" size={300} top="10%" left="85%" opacity={0.25}/>
      <Orb color="rgba(34,212,255,0.5)" size={200} top="75%" left="10%" opacity={0.2}/>
      <Orb color="rgba(255,91,141,0.4)" size={150} top="40%" left="50%" opacity={0.1}/>

      <div className="slide-up" style={{width:"100%",maxWidth:380}}>
        {/* Logo */}
        <div style={{textAlign:"center",marginBottom:40}}>
          <div className="float" style={{display:"inline-block",marginBottom:16}}>
            <div style={{width:70,height:70,borderRadius:22,background:G.primary,
              display:"flex",alignItems:"center",justifyContent:"center",fontSize:32,
              boxShadow:"0 12px 40px rgba(124,106,247,0.4)"}}>⚡</div>
          </div>
          <GradText size={36} weight={800}>LifeOS</GradText>
          <div style={{fontSize:14,color:T.textSub,marginTop:6}}>Your life, supercharged.</div>
        </div>

        {/* Tab switcher */}
        <div style={{display:"flex",background:"rgba(255,255,255,0.05)",
          borderRadius:14,padding:4,marginBottom:24,border:`1px solid ${T.border}`}}>
          {["login","signup"].map(m=>(
            <button key={m} onClick={()=>{setMode(m);setErr("");}} style={{
              flex:1,padding:"10px",borderRadius:10,border:"none",cursor:"pointer",
              background:mode===m?G.primary:"transparent",
              color:mode===m?T.text:T.textMuted,
              fontWeight:600,fontSize:14,transition:"all 0.25s",
              fontFamily:"'Plus Jakarta Sans',sans-serif",
              boxShadow:mode===m?"0 4px 16px rgba(124,106,247,0.35)":"none"}}>
              {m==="login"?"Sign In":"Create Account"}
            </button>
          ))}
        </div>

        {/* Form */}
        <div className="glass" style={{borderRadius:24,padding:24}}>
          {mode==="signup"&&(
            <Field label="Full Name" placeholder="Divyansh Dhawan" value={name}
              onChange={e=>setName(e.target.value)} icon="👤"/>
          )}
          <Field label="Email" placeholder="you@example.com" value={email}
            onChange={e=>setEmail(e.target.value)} type="email" icon="✉️"/>
          <Field label="Password" placeholder="••••••••" value={pass}
            onChange={e=>setPass(e.target.value)} type="password" icon="🔒"/>

          {err&&(
            <div style={{background:"rgba(255,71,87,0.1)",border:"1px solid rgba(255,71,87,0.3)",
              borderRadius:10,padding:"10px 14px",fontSize:13,color:T.red,marginBottom:12}}>
              ⚠️ {err}
            </div>
          )}

          <Btn onClick={submit} disabled={loading} icon={loading?"":"✨"}>
            {loading?(
              <span className="spin" style={{display:"inline-block",width:18,height:18,
                border:"2px solid rgba(255,255,255,0.3)",borderTopColor:"#fff",borderRadius:"50%"}}/>
            ): mode==="login"?"Sign In":"Create My Account"}
          </Btn>
        </div>

        <div style={{textAlign:"center",marginTop:20,fontSize:12,color:T.textMuted}}>
          By continuing you agree to our Terms & Privacy Policy
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   MAIN APP
═══════════════════════════════════════════════ */
const NAV=[
  {id:"dashboard",icon:"⌂",label:"Home"},
  {id:"fitness",  icon:"◈",label:"Fit"},
  {id:"habits",   icon:"◉",label:"Habits"},
  {id:"finance",  icon:"◆",label:"Finance"},
  {id:"goals",    icon:"◎",label:"Goals"},
  {id:"wellness", icon:"♡",label:"Well"},
  {id:"settings", icon:"⚙",label:"Settings"},
];

function MainApp({session,onLogout}){
  const [screen,setScreen]=useState("dashboard");
  const key = `los_data_${session.email}`;
  const [data,setData]=useState(()=>DB.get(key,{
    steps:0,habits:[],transactions:[],goals:[],workouts:[],moods:[],messages:[]
  }));

  const update=(patch)=>setData(prev=>{
    const next=typeof patch==="function"?patch(prev):{...prev,...patch};
    DB.set(key,next); return next;
  });

  const screens={
    dashboard:<Dashboard data={data} session={session}/>,
    fitness:  <Fitness data={data} update={update}/>,
    habits:   <Habits data={data} update={update}/>,
    finance:  <Finance data={data} update={update}/>,
    goals:    <Goals data={data} update={update}/>,
    wellness: <Wellness data={data} update={update}/>,
    settings: <Settings session={session} onLogout={onLogout}/>,
  };

  return(
    <div style={{maxWidth:430,margin:"0 auto",minHeight:"100dvh",
      background:T.bg0,display:"flex",flexDirection:"column",position:"relative",overflow:"hidden"}}>

      {/* Ambient mesh */}
      <div style={{position:"fixed",inset:0,pointerEvents:"none",zIndex:0,
        background:`
          radial-gradient(ellipse 70% 50% at 15% 5%,rgba(124,106,247,0.07) 0%,transparent 50%),
          radial-gradient(ellipse 50% 40% at 85% 85%,rgba(34,212,255,0.06) 0%,transparent 50%),
          linear-gradient(180deg,#070B18 0%,#0A1020 100%)`}}/>

      {/* Screen */}
      <div key={screen} className="fade-up"
        style={{flex:1,overflowY:"auto",paddingBottom:90,position:"relative",zIndex:1}}>
        {screens[screen]}
      </div>

      {/* Bottom Nav */}
      <nav style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",
        width:"100%",maxWidth:430,zIndex:100,
        background:"rgba(7,11,24,0.9)",backdropFilter:"blur(28px)",
        WebkitBackdropFilter:"blur(28px)",
        borderTop:"1px solid rgba(124,106,247,0.12)",
        padding:"8px 4px 12px",display:"flex"}}>
        {NAV.map(n=>{
          const on=screen===n.id;
          return(
            <button key={n.id} onClick={()=>setScreen(n.id)} style={{
              flex:1,padding:"4px 2px",background:"none",border:"none",
              display:"flex",flexDirection:"column",alignItems:"center",gap:3,
              cursor:"pointer",transition:"all 0.2s",
              color:on?T.violet:T.textMuted,
              fontFamily:"'Plus Jakarta Sans',sans-serif"}}>
              <div style={{width:34,height:34,borderRadius:11,display:"flex",
                alignItems:"center",justifyContent:"center",fontSize:15,
                background:on?"rgba(124,106,247,0.15)":"transparent",
                border:on?`1px solid rgba(124,106,247,0.25)`:"1px solid transparent",
                boxShadow:on?"0 0 14px rgba(124,106,247,0.25)":"none",
                transition:"all 0.2s"}}>
                {n.icon}
              </div>
              <span style={{fontSize:9,fontWeight:on?600:400,letterSpacing:0.3}}>{n.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   DASHBOARD
═══════════════════════════════════════════════ */
function Dashboard({data,session}){
  const txs=data.transactions||[];
  const income=txs.filter(t=>t.type==="income").reduce((a,t)=>a+t.amount,0);
  const expense=txs.filter(t=>t.type==="expense").reduce((a,t)=>a+t.amount,0);
  const bal=income-expense;
  const habits=data.habits||[];
  const done=habits.filter(h=>h.done).length;
  const goals=data.goals||[];
  const avgGoal=goals.length?Math.round(goals.reduce((a,g)=>a+(g.current/g.target*100),0)/goals.length):0;
  const mood=(data.moods||[])[0];
  const steps=data.steps||0;
  const stepsPct=Math.min(100,Math.round(steps/100));
  const hour=new Date().getHours();
  const greet=hour<12?"Good morning":"hour<17"?"Good afternoon":"Good evening";
  const tod=hour<12?"🌅":"☀️";

  return(
    <div>
      {/* Header */}
      <div style={{padding:"32px 20px 8px",position:"relative",overflow:"hidden"}}>
        <Orb color="rgba(124,106,247,0.7)" size={250} top="0%" left="100%" opacity={0.15}/>
        <div style={{fontSize:13,color:T.textSub,marginBottom:4}}>{tod} {greet},</div>
        <GradText size={30} weight={800}>{session.name.split(" ")[0]} 👋</GradText>
        <div style={{fontSize:13,color:T.textMuted,marginTop:6}}>
          {new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"})}
        </div>
      </div>

      <div style={{padding:"8px 16px"}}>
        {/* Steps Hero */}
        <Card glow style={{padding:20,marginBottom:12,
          background:"linear-gradient(135deg,rgba(124,106,247,0.15) 0%,rgba(34,212,255,0.08) 100%)",
          border:"1px solid rgba(124,106,247,0.25)"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
            <div>
              <Label color="rgba(124,106,247,0.8)">Daily Steps 👟</Label>
              <div style={{fontSize:44,fontWeight:800,color:"#fff",lineHeight:1,
                fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{steps.toLocaleString()}</div>
              <div style={{fontSize:12,color:T.textMuted,marginTop:5}}>Goal: 10,000 steps</div>
            </div>
            <div style={{background:"rgba(124,106,247,0.2)",border:"1px solid rgba(124,106,247,0.35)",
              borderRadius:12,padding:"6px 12px",fontSize:13,fontWeight:700,color:T.violet}}>
              {stepsPct}%
            </div>
          </div>
          <ProgBar pct={stepsPct} h={6}/>
        </Card>

        {/* Quick Stats */}
        <div style={{display:"flex",gap:8,marginBottom:12}}>
          <Stat label="💰 Balance" value={"₹"+Math.abs(bal).toLocaleString()}
            color={bal>=0?T.emerald:T.red} sub={bal>=0?"In profit":"Deficit"}/>
          <Stat label="✅ Habits" value={`${done}/${habits.length}`}
            color={T.rose} sub="Today"/>
          <Stat label="🎯 Goals" value={avgGoal+"%"}
            color={T.cyan} sub="Avg progress"/>
        </div>

        {/* Mood + Finance */}
        <div style={{display:"flex",gap:8,marginBottom:12}}>
          <Card style={{flex:1,margin:0,padding:14}}>
            <Label>Mood 💙</Label>
            <div style={{fontSize:26}}>{mood?mood.emoji:"—"}</div>
            <div style={{fontSize:12,color:T.textMuted,marginTop:4}}>
              {mood?mood.mood:"Not logged"}
            </div>
          </Card>
          <Card style={{flex:1,margin:0,padding:14}}>
            <Label>Income 📥</Label>
            <div style={{fontSize:18,fontWeight:700,color:T.emerald}}>₹{income.toLocaleString()}</div>
            <div style={{fontSize:12,color:T.textMuted,marginTop:4}}>₹{expense.toLocaleString()} spent</div>
          </Card>
        </div>

        {/* AI Tip */}
        <Card glass glow style={{padding:18}}>
          <div style={{display:"flex",gap:12,alignItems:"flex-start"}}>
            <div style={{width:36,height:36,borderRadius:10,background:G.primary,
              display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>⚡</div>
            <div>
              <Label color={T.violet} style={{marginBottom:6}}>AI Coach Insight</Label>
              <div style={{fontSize:13,color:T.textSub,lineHeight:1.7}}>
                You're doing great! Consistency beats intensity every time. Log your habits today and keep that streak alive. Small wins = massive results. 🚀
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   FITNESS
═══════════════════════════════════════════════ */
function Fitness({data,update}){
  const [wType,setWType]=useState("🏃 Running");
  const [dur,setDur]=useState(""); const [cal,setCal]=useState("");
  const steps=data.steps||0; const pct=Math.min(100,Math.round(steps/100));

  const addSteps=n=>update(p=>({...p,steps:Math.max(0,(p.steps||0)+n)}));
  const logWorkout=()=>{
    if(!dur)return;
    update(p=>({...p,workouts:[{type:wType,dur:+dur,cal:+cal||0,
      date:new Date().toLocaleDateString("en-IN"),id:Date.now()},...(p.workouts||[])]}));
    setDur(""); setCal("");
  };

  return(
    <div>
      <div style={{padding:"28px 20px 8px",position:"relative"}}>
        <Orb color="rgba(34,212,255,0.5)" size={200} top="0" left="100%" opacity={0.15}/>
        <GradText g={G.emerald} size={28} weight={800}>Fitness</GradText>
        <div style={{fontSize:13,color:T.textMuted,marginTop:4}}>Move, track, improve</div>
      </div>

      <div style={{padding:"0 16px"}}>
        {/* Steps */}
        <Card style={{padding:20,textAlign:"center",
          background:"linear-gradient(135deg,rgba(16,232,160,0.1),rgba(34,212,255,0.07))",
          border:"1px solid rgba(16,232,160,0.2)"}}>
          <Label color="rgba(16,232,160,0.7)">Steps Today</Label>
          <div style={{fontSize:58,fontWeight:800,color:T.emerald,lineHeight:1,
            fontFamily:"'Plus Jakarta Sans',sans-serif",marginBottom:4}}>
            {steps.toLocaleString()}
          </div>
          <div style={{fontSize:12,color:T.textMuted,marginBottom:14}}>of 10,000 goal</div>
          <ProgBar pct={pct} g={G.emerald} h={8}/>
          <div style={{display:"flex",gap:8,marginTop:14}}>
            {[[-500,"-500"],[500,"+500"],[1000,"+1K"]].map(([n,l])=>(
              <button key={n} onClick={()=>addSteps(n)} style={{flex:1,padding:"10px 0",
                background:n<0?"rgba(255,255,255,0.05)":"rgba(16,232,160,0.12)",
                border:`1px solid ${n<0?T.border:"rgba(16,232,160,0.25)"}`,
                color:n<0?T.textMuted:T.emerald,borderRadius:10,cursor:"pointer",
                fontSize:13,fontWeight:600}}>
                {l}
              </button>
            ))}
          </div>
        </Card>

        {/* Workout Logger */}
        <Label style={{marginTop:4}}>Log Workout</Label>
        <Card>
          <Dropdown value={wType} onChange={e=>setWType(e.target.value)}
            options={["🏃 Running","🚴 Cycling","🏋️ Gym","🧘 Yoga","🏊 Swimming","⚽ Sports","🥊 Boxing"]}/>
          <div style={{display:"flex",gap:8}}>
            <Field placeholder="Duration (min)" value={dur} onChange={e=>setDur(e.target.value)}
              type="number" style={{marginBottom:0}}/>
            <Field placeholder="Calories" value={cal} onChange={e=>setCal(e.target.value)}
              type="number" style={{marginBottom:0}}/>
          </div>
          <div style={{marginTop:12}}><Btn onClick={logWorkout} g={G.emerald}>Log Workout</Btn></div>
        </Card>

        {/* History */}
        {(data.workouts||[]).length>0&&<>
          <Label style={{marginTop:4}}>Recent Workouts</Label>
          {(data.workouts||[]).slice(0,6).map((w,i)=>(
            <Card key={w.id||i} style={{padding:"12px 16px"}}>
              <div style={{display:"flex",alignItems:"center",gap:12}}>
                <div style={{width:40,height:40,borderRadius:12,
                  background:"rgba(16,232,160,0.1)",border:"1px solid rgba(16,232,160,0.2)",
                  display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>
                  {w.type.split(" ")[0]}
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:14,fontWeight:600,overflow:"hidden",
                    textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{w.type.split(" ").slice(1).join(" ") || w.type}</div>
                  <div style={{fontSize:11,color:T.textMuted,marginTop:2}}>
                    {w.date} · {w.dur} min · {w.cal} kcal
                  </div>
                </div>
                <button onClick={()=>update(p=>({...p,workouts:p.workouts.filter((_,j)=>j!==i)}))}
                  style={{background:"rgba(255,71,87,0.1)",border:"1px solid rgba(255,71,87,0.2)",
                    color:T.red,borderRadius:8,padding:"5px 10px",cursor:"pointer",fontSize:12}}>✕</button>
              </div>
            </Card>
          ))}
        </>}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   HABITS
═══════════════════════════════════════════════ */
function Habits({data,update}){
  const [text,setText]=useState("");
  const habits=data.habits||[];
  const done=habits.filter(h=>h.done).length;
  const pct=habits.length?Math.round(done/habits.length*100):0;

  const add=()=>{
    if(!text.trim())return;
    update(p=>({...p,habits:[...(p.habits||[]),
      {name:text.trim(),done:false,streak:0,id:Date.now()}]}));
    setText("");
  };
  const toggle=i=>update(p=>({...p,habits:p.habits.map((h,j)=>j===i?
    {...h,done:!h.done,streak:!h.done?(h.streak||0)+1:h.streak}:h)}));
  const del=i=>update(p=>({...p,habits:p.habits.filter((_,j)=>j!==i)}));

  return(
    <div>
      <div style={{padding:"28px 20px 8px",position:"relative"}}>
        <Orb color="rgba(255,91,141,0.5)" size={180} top="0" left="90%" opacity={0.15}/>
        <GradText g={G.secondary} size={28} weight={800}>Habits</GradText>
        <div style={{fontSize:13,color:T.textMuted,marginTop:4}}>Build daily momentum</div>
      </div>

      <div style={{padding:"0 16px"}}>
        {habits.length>0&&(
          <Card style={{background:"linear-gradient(135deg,rgba(255,91,141,0.08),rgba(255,181,71,0.05))",
            border:"1px solid rgba(255,91,141,0.18)",marginBottom:12,padding:16}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
              <span style={{fontSize:13,color:T.textSub}}>Today's progress</span>
              <span style={{fontSize:13,fontWeight:700,color:T.rose}}>{done}/{habits.length} done</span>
            </div>
            <ProgBar pct={pct} g={G.secondary} h={7}/>
            {pct===100&&(
              <div style={{fontSize:13,color:T.amber,marginTop:10,fontWeight:600}}>
                🎉 All habits done! Incredible!
              </div>
            )}
          </Card>
        )}

        <Card>
          <Field placeholder="New habit (e.g. Meditate 10 min)" value={text}
            onChange={e=>setText(e.target.value)} icon="✨"
            style={{marginBottom:8}}/>
          <Btn onClick={add} g={G.secondary}>+ Add Habit</Btn>
        </Card>

        {!habits.length&&(
          <div style={{textAlign:"center",padding:"48px 0",color:T.textMuted}}>
            <div style={{fontSize:48,marginBottom:12}}>✅</div>
            <div style={{fontSize:15,fontWeight:600,color:T.textSub}}>No habits yet</div>
            <div style={{fontSize:13,marginTop:4}}>Add one above to start building streaks!</div>
          </div>
        )}

        {habits.map((h,i)=>(
          <div key={h.id||i} style={{
            background:h.done
              ?"linear-gradient(135deg,rgba(16,232,160,0.07),rgba(34,212,255,0.04))"
              :G.card,
            border:`1px solid ${h.done?"rgba(16,232,160,0.2)":T.border}`,
            borderRadius:18,padding:"14px 16px",marginBottom:8,
            display:"flex",alignItems:"center",gap:12,transition:"all 0.3s"}}>
            <button onClick={()=>toggle(i)} style={{
              width:32,height:32,borderRadius:10,flexShrink:0,cursor:"pointer",border:"none",
              background:h.done?G.emerald:"rgba(255,255,255,0.07)",
              color:"#fff",fontSize:15,display:"flex",alignItems:"center",
              justifyContent:"center",transition:"all 0.25s",
              boxShadow:h.done?"0 0 12px rgba(16,232,160,0.4)":"none"}}>
              {h.done?"✓":""}
            </button>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:14,fontWeight:500,
                textDecoration:h.done?"line-through":"none",
                color:h.done?T.textMuted:T.text,
                overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                {h.name}
              </div>
              <div style={{marginTop:4}}>
                <Badge color={T.amber}>🔥 {h.streak} day streak</Badge>
              </div>
            </div>
            <button onClick={()=>del(i)} style={{background:"rgba(255,71,87,0.1)",
              border:"1px solid rgba(255,71,87,0.2)",color:T.red,
              borderRadius:8,padding:"5px 10px",cursor:"pointer",fontSize:12,flexShrink:0}}>✕</button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   FINANCE
═══════════════════════════════════════════════ */
function Finance({data,update}){
  const [desc,setDesc]=useState(""); const [amount,setAmount]=useState("");
  const [cat,setCat]=useState("Other");
  const txs=data.transactions||[];
  const finType=data.finType||"income";
  const income=txs.filter(t=>t.type==="income").reduce((a,t)=>a+t.amount,0);
  const expense=txs.filter(t=>t.type==="expense").reduce((a,t)=>a+t.amount,0);
  const net=income-expense;

  const add=()=>{
    if(!desc.trim()||!amount)return;
    update(p=>({...p,transactions:[{desc:desc.trim(),amount:parseFloat(amount),
      type:finType,cat,date:new Date().toLocaleDateString("en-IN"),id:Date.now()},...(p.transactions||[])]}));
    setDesc(""); setAmount("");
  };

  const typeIconMap={income:"📥",expense:"📤"};

  return(
    <div>
      <div style={{padding:"28px 20px 8px",position:"relative"}}>
        <Orb color="rgba(16,232,160,0.5)" size={180} top="0" left="90%" opacity={0.12}/>
        <GradText g={G.emerald} size={28} weight={800}>Finance</GradText>
        <div style={{fontSize:13,color:T.textMuted,marginTop:4}}>Track every rupee</div>
      </div>

      <div style={{padding:"0 16px"}}>
        {/* Balance card */}
        <Card style={{padding:22,textAlign:"center",
          background:"linear-gradient(135deg,rgba(16,232,160,0.1),rgba(34,212,255,0.07))",
          border:`1px solid ${net>=0?"rgba(16,232,160,0.25)":"rgba(255,71,87,0.25)"}`}}>
          <Label color={net>=0?"rgba(16,232,160,0.7)":"rgba(255,71,87,0.7)"}>Net Balance</Label>
          <div style={{fontSize:46,fontWeight:800,lineHeight:1,
            color:net>=0?T.emerald:T.red}}>
            {net<0?"-":""}₹{Math.abs(net).toLocaleString()}
          </div>
          <div style={{fontSize:12,color:T.textMuted,marginTop:6}}>
            {net>=0?"You're saving money 🟢":"You're overspending 🔴"}
          </div>
        </Card>

        <div style={{display:"flex",gap:8,marginBottom:12}}>
          <Stat label="📥 Total Income" value={"₹"+income.toLocaleString()} color={T.emerald}/>
          <Stat label="📤 Total Expense" value={"₹"+expense.toLocaleString()} color={T.red}/>
        </div>

        {/* Add transaction */}
        <Card>
          <div style={{display:"flex",gap:8,marginBottom:12}}>
            {["income","expense"].map(t=>(
              <button key={t} onClick={()=>update({finType:t})} style={{
                flex:1,padding:"11px",borderRadius:12,cursor:"pointer",fontWeight:600,
                fontSize:13,transition:"all 0.2s",border:"none",
                background:finType===t
                  ?(t==="income"?"rgba(16,232,160,0.15)":"rgba(255,71,87,0.15)")
                  :"rgba(255,255,255,0.05)",
                color:finType===t?(t==="income"?T.emerald:T.red):T.textMuted,
                outline:finType===t?`1.5px solid ${t==="income"?"rgba(16,232,160,0.4)":"rgba(255,71,87,0.4)"}`:
                  "1px solid rgba(255,255,255,0.07)"}}>
                {t==="income"?"+ Income":"− Expense"}
              </button>
            ))}
          </div>
          <Field placeholder="Description (e.g. Salary, Rent)" value={desc}
            onChange={e=>setDesc(e.target.value)} icon={typeIconMap[finType]}/>
          <Field placeholder="Amount (₹)" value={amount}
            onChange={e=>setAmount(e.target.value)} type="number" icon="💵"/>
          <Btn onClick={add} g={G.emerald}>Add Transaction</Btn>
        </Card>

        {/* Transactions */}
        {txs.length>0&&<>
          <Label style={{marginTop:4}}>Recent Transactions</Label>
          <Card style={{padding:"6px 0"}}>
            {txs.slice(0,10).map((t,i)=>(
              <div key={t.id||i} style={{display:"flex",alignItems:"center",gap:12,
                padding:"12px 16px",borderBottom:i<Math.min(txs.length,10)-1?`1px solid ${T.border}`:"none"}}>
                <div style={{width:38,height:38,borderRadius:11,flexShrink:0,
                  display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,
                  background:t.type==="income"?"rgba(16,232,160,0.1)":"rgba(255,71,87,0.1)",
                  border:`1px solid ${t.type==="income"?"rgba(16,232,160,0.2)":"rgba(255,71,87,0.2)"}`}}>
                  {t.type==="income"?"📥":"📤"}
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:13,fontWeight:500,overflow:"hidden",
                    textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{t.desc}</div>
                  <div style={{fontSize:11,color:T.textMuted}}>{t.date}</div>
                </div>
                <div style={{textAlign:"right",flexShrink:0}}>
                  <div style={{fontSize:14,fontWeight:700,
                    color:t.type==="income"?T.emerald:T.red}}>
                    {t.type==="income"?"+":"−"}₹{t.amount.toLocaleString()}
                  </div>
                  <button onClick={()=>update(p=>({...p,transactions:p.transactions.filter((_,j)=>j!==i)}))}
                    style={{background:"none",border:"none",color:"rgba(255,71,87,0.4)",
                      cursor:"pointer",fontSize:12}}>✕</button>
                </div>
              </div>
            ))}
          </Card>
        </>}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   GOALS
═══════════════════════════════════════════════ */
function Goals({data,update}){
  const [title,setTitle]=useState(""); const [target,setTarget]=useState("");
  const [current,setCurrent]=useState(""); const [color,setColor]=useState(T.violet);
  const goals=data.goals||[];

  const add=()=>{
    if(!title.trim())return;
    update(p=>({...p,goals:[...(p.goals||[]),
      {title:title.trim(),target:+target||100,current:+current||0,color,id:Date.now()}]}));
    setTitle(""); setTarget(""); setCurrent("");
  };
  const upd=(i,d)=>update(p=>({...p,goals:p.goals.map((g,j)=>j===i?
    {...g,current:Math.min(g.target,Math.max(0,g.current+d))}:g)}));
  const del=i=>update(p=>({...p,goals:p.goals.filter((_,j)=>j!==i)}));

  const colorOpts=[
    {value:T.violet,label:"🟣 Violet"},{value:T.cyan,label:"🔵 Cyan"},
    {value:T.emerald,label:"🟢 Emerald"},{value:T.rose,label:"🩷 Rose"},
    {value:T.amber,label:"🟡 Amber"}
  ];

  return(
    <div>
      <div style={{padding:"28px 20px 8px",position:"relative"}}>
        <Orb color="rgba(124,106,247,0.5)" size={180} top="0" left="90%" opacity={0.15}/>
        <GradText g={G.primary} size={28} weight={800}>Goals</GradText>
        <div style={{fontSize:13,color:T.textMuted,marginTop:4}}>Dream it, track it, crush it</div>
      </div>

      <div style={{padding:"0 16px"}}>
        <Card>
          <Field placeholder="Goal title (e.g. Learn React)" value={title}
            onChange={e=>setTitle(e.target.value)} icon="🎯"/>
          <div style={{display:"flex",gap:8}}>
            <Field placeholder="Target" value={target} onChange={e=>setTarget(e.target.value)}
              type="number" style={{flex:1,marginBottom:0}}/>
            <Field placeholder="Current" value={current} onChange={e=>setCurrent(e.target.value)}
              type="number" style={{flex:1,marginBottom:0}}/>
          </div>
          <Dropdown value={color} onChange={e=>setColor(e.target.value)} options={colorOpts}/>
          <Btn onClick={add} g={G.primary}>+ Add Goal</Btn>
        </Card>

        {!goals.length&&(
          <div style={{textAlign:"center",padding:"48px 0",color:T.textMuted}}>
            <div style={{fontSize:48,marginBottom:12}}>🎯</div>
            <div style={{fontSize:15,fontWeight:600,color:T.textSub}}>No goals yet</div>
            <div style={{fontSize:13,marginTop:4}}>Set your first goal and chase it!</div>
          </div>
        )}

        {goals.map((g,i)=>{
          const pct=Math.round(g.current/g.target*100);
          return(
            <Card key={g.id||i} style={{padding:18}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
                <div style={{flex:1,minWidth:0,paddingRight:10}}>
                  <div style={{fontSize:15,fontWeight:600,overflow:"hidden",
                    textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{g.title}</div>
                  <div style={{fontSize:12,color:T.textMuted,marginTop:3}}>
                    {g.current} / {g.target}
                  </div>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
                  <div style={{fontSize:20,fontWeight:800,color:g.color}}>{pct}%</div>
                  <button onClick={()=>del(i)} style={{background:"rgba(255,71,87,0.1)",
                    border:"1px solid rgba(255,71,87,0.2)",color:T.red,
                    borderRadius:8,padding:"5px 10px",cursor:"pointer",fontSize:12}}>✕</button>
                </div>
              </div>
              <ProgBar pct={pct} g={`linear-gradient(90deg,${g.color}aa,${g.color})`} h={8}/>
              {pct>=100&&(
                <div style={{fontSize:13,color:T.amber,marginTop:10,fontWeight:600}}>🏆 Goal achieved!</div>
              )}
              <div style={{display:"flex",gap:8,marginTop:12}}>
                <button onClick={()=>upd(i,-10)} style={{flex:1,padding:"9px",
                  background:"rgba(255,255,255,0.05)",border:`1px solid ${T.border}`,
                  color:T.textMuted,borderRadius:10,cursor:"pointer",fontSize:13}}>−10</button>
                <button onClick={()=>upd(i,+1)} style={{flex:1,padding:"9px",
                  background:`${g.color}18`,border:`1px solid ${g.color}44`,
                  color:g.color,borderRadius:10,cursor:"pointer",fontSize:13,fontWeight:600}}>+1</button>
                <button onClick={()=>upd(i,+10)} style={{flex:2,padding:"9px",
                  background:`${g.color}22`,border:`1px solid ${g.color}55`,
                  color:g.color,borderRadius:10,cursor:"pointer",fontSize:13,fontWeight:700}}>+10 Progress</button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   WELLNESS
═══════════════════════════════════════════════ */
const MOODS=[["😢","Sad"],["😕","Meh"],["😊","Good"],["😄","Happy"],["🤩","Amazing"]];

function Wellness({data,update}){
  const [sel,setSel]=useState(null); const [note,setNote]=useState("");
  const moods=data.moods||[];

  const log=()=>{
    if(!sel)return;
    update(p=>({...p,moods:[{...sel,note,date:new Date().toLocaleDateString("en-IN"),
      id:Date.now()},...(p.moods||[])]}));
    setSel(null); setNote("");
  };

  const tips=[
    {icon:"💧",tip:"Drink 8 glasses of water — hydration powers your mind"},
    {icon:"🧘",tip:"5 deep breaths every hour — instant stress reset"},
    {icon:"🌙",tip:"Sleep 7–8 hours — your brain's maintenance window"},
    {icon:"🚶",tip:"10-min walk after meals — metabolism booster"},
    {icon:"📱",tip:"30 min screen-free before bed — deeper sleep guaranteed"},
  ];

  return(
    <div>
      <div style={{padding:"28px 20px 8px",position:"relative"}}>
        <Orb color="rgba(255,91,141,0.5)" size={200} top="0" left="90%" opacity={0.15}/>
        <GradText g={G.secondary} size={28} weight={800}>Wellness</GradText>
        <div style={{fontSize:13,color:T.textMuted,marginTop:4}}>Mind, body & soul</div>
      </div>

      <div style={{padding:"0 16px"}}>
        <Card>
          <Label>How are you feeling today? 💙</Label>
          <div style={{display:"flex",gap:6,marginBottom:14}}>
            {MOODS.map(([emoji,mood])=>(
              <button key={mood} onClick={()=>setSel({emoji,mood})} style={{
                flex:1,padding:"14px 0",
                background:sel?.mood===mood
                  ?"linear-gradient(135deg,rgba(255,91,141,0.15),rgba(255,181,71,0.1))"
                  :"rgba(255,255,255,0.04)",
                border:`2px solid ${sel?.mood===mood?T.rose:"rgba(255,255,255,0.08)"}`,
                borderRadius:16,cursor:"pointer",display:"flex",flexDirection:"column",
                alignItems:"center",gap:6,transition:"all 0.25s",
                boxShadow:sel?.mood===mood?"0 4px 16px rgba(255,91,141,0.2)":"none"}}>
                <span style={{fontSize:26}}>{emoji}</span>
                <span style={{fontSize:9,color:sel?.mood===mood?T.rose:T.textMuted,
                  fontWeight:600}}>{mood}</span>
              </button>
            ))}
          </div>
          <Textarea placeholder="Journal note — what's on your mind?" value={note}
            onChange={e=>setNote(e.target.value)}/>
          <Btn onClick={log} g={G.secondary} disabled={!sel}>
            {sel?`Log ${sel.emoji} Mood`:"Select a mood first"}
          </Btn>
        </Card>

        {/* Tips */}
        <Label style={{marginTop:4}}>Daily Tips</Label>
        <Card glass glow>
          {tips.map((t,i)=>(
            <div key={i} style={{display:"flex",alignItems:"flex-start",gap:12,
              padding:"10px 0",borderBottom:i<tips.length-1?`1px solid ${T.border}`:"none"}}>
              <span style={{fontSize:20,flexShrink:0,marginTop:2}}>{t.icon}</span>
              <div style={{fontSize:13,color:T.textSub,lineHeight:1.6}}>{t.tip}</div>
            </div>
          ))}
        </Card>

        {/* History */}
        {moods.length>0&&<>
          <Label>Mood History</Label>
          <Card>
            {moods.slice(0,7).map((m,i)=>(
              <div key={m.id||i} style={{display:"flex",alignItems:"center",gap:12,
                padding:"10px 0",borderBottom:i<Math.min(moods.length,7)-1?`1px solid ${T.border}`:"none"}}>
                <span style={{fontSize:28,flexShrink:0}}>{m.emoji}</span>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:13,fontWeight:600}}>
                    {m.mood}&nbsp;
                    <span style={{color:T.textMuted,fontWeight:400,fontSize:11}}>· {m.date}</span>
                  </div>
                  {m.note&&<div style={{fontSize:12,color:T.textMuted,marginTop:2,
                    overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{m.note}</div>}
                </div>
              </div>
            ))}
          </Card>
        </>}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   SETTINGS
═══════════════════════════════════════════════ */
function Settings({session,onLogout}){
  const users=DB.get("los_users",{});
  const user=users[session.email]||{};
  const [notifs,setNotifs]=useState(user.notifications!==false);
  const [gemKey,setGemKey]=useState(user.geminiKey||"");
  const [units,setUnits]=useState(user.units||"metric");
  const [theme,setTheme]=useState(user.theme||"indigo");
  const [showKey,setShowKey]=useState(false);
  const [saved,setSaved]=useState(false);

  const saveSettings=()=>{
    const updated={...user,notifications:notifs,geminiKey:gemKey,units,theme};
    const updatedUsers={...users,[session.email]:updated};
    DB.set("los_users",updatedUsers);
    setSaved(true); setTimeout(()=>setSaved(false),2000);
  };

  const features=[
    {icon:"🏃",name:"Fitness Tracker",desc:"Steps & workout logging",on:true},
    {icon:"✅",name:"Habit Builder",desc:"Daily streak tracking",on:true},
    {icon:"💰",name:"Finance Manager",desc:"Income & expense tracking",on:true},
    {icon:"🎯",name:"Goal Tracker",desc:"Progress visualization",on:true},
    {icon:"💙",name:"Wellness Logger",desc:"Mood & journal",on:true},
    {icon:"🤖",name:"AI Coach",desc:"Gemini-powered insights",on:!!gemKey},
  ];

  const Row=({icon,title,right,sub,danger})=>(
    <div style={{display:"flex",alignItems:"center",gap:12,padding:"14px 0",
      borderBottom:`1px solid ${T.border}`}}>
      <div style={{width:36,height:36,borderRadius:10,flexShrink:0,
        display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,
        background:danger?"rgba(255,71,87,0.1)":"rgba(124,106,247,0.1)",
        border:`1px solid ${danger?"rgba(255,71,87,0.2)":"rgba(124,106,247,0.15)"}`}}>
        {icon}
      </div>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:14,fontWeight:500,color:danger?T.red:T.text}}>{title}</div>
        {sub&&<div style={{fontSize:11,color:T.textMuted,marginTop:2}}>{sub}</div>}
      </div>
      {right}
    </div>
  );

  return(
    <div>
      <div style={{padding:"28px 20px 8px"}}>
        <GradText g={G.primary} size={28} weight={800}>Settings</GradText>
        <div style={{fontSize:13,color:T.textMuted,marginTop:4}}>Manage your account & app</div>
      </div>

      <div style={{padding:"0 16px"}}>
        {/* Profile Card */}
        <Card style={{background:"linear-gradient(135deg,rgba(124,106,247,0.12),rgba(34,212,255,0.07))",
          border:"1px solid rgba(124,106,247,0.22)",padding:20,marginBottom:16}}>
          <div style={{display:"flex",alignItems:"center",gap:16}}>
            <Avatar name={user.name||session.name} size={60}/>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:18,fontWeight:700,overflow:"hidden",
                textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{user.name||session.name}</div>
              <div style={{fontSize:13,color:T.textSub,marginTop:3,overflow:"hidden",
                textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{session.email}</div>
              <div style={{marginTop:8}}>
                <Badge color={T.violet}>⚡ Free Plan</Badge>
              </div>
            </div>
          </div>
          {user.joined&&(
            <div style={{fontSize:11,color:T.textMuted,marginTop:12,
              paddingTop:12,borderTop:`1px solid ${T.border}`}}>
              📅 Member since {user.joined}
            </div>
          )}
        </Card>

        {/* Account Settings */}
        <Label>Account</Label>
        <Card>
          <Row icon="👤" title="Full Name" sub={user.name||session.name}
            right={<span style={{fontSize:12,color:T.textMuted}}>→</span>}/>
          <Row icon="✉️" title="Email" sub={session.email}
            right={<span style={{fontSize:12,color:T.textMuted}}>→</span>}/>
          <div style={{borderBottom:"none",paddingBottom:0}}>
            <Row icon="🔔" title="Notifications" sub="Daily reminders & alerts"
              right={<Toggle on={notifs} onChange={setNotifs}/>}/>
          </div>
        </Card>

        {/* AI Coach */}
        <Label style={{marginTop:4}}>AI Coach</Label>
        <Card>
          <div style={{fontSize:13,color:T.textSub,marginBottom:12,lineHeight:1.6}}>
            Connect Gemini AI to unlock personalized coaching. Get your free key at{" "}
            <a href="https://aistudio.google.com" target="_blank"
              style={{color:T.violet,fontWeight:500}}>aistudio.google.com</a>
          </div>
          <div style={{position:"relative",marginBottom:8}}>
            <input type={showKey?"text":"password"} placeholder="Paste Gemini API key..."
              value={gemKey} onChange={e=>setGemKey(e.target.value)}
              style={{width:"100%",background:"rgba(255,255,255,0.05)",
                border:`1.5px solid ${gemKey?T.violet:"rgba(255,255,255,0.08)"}`,
                color:T.text,borderRadius:12,padding:"12px 44px 12px 16px",
                fontSize:13,outline:"none"}}/>
            <button onClick={()=>setShowKey(!showKey)} style={{position:"absolute",right:12,
              top:"50%",transform:"translateY(-50%)",background:"none",border:"none",
              color:T.textMuted,cursor:"pointer",fontSize:16}}>
              {showKey?"🙈":"👁"}
            </button>
          </div>
          {gemKey&&<div style={{fontSize:12,color:T.emerald,marginBottom:8}}>✅ AI Coach connected</div>}
        </Card>

        {/* Preferences */}
        <Label style={{marginTop:4}}>Preferences</Label>
        <Card>
          <div style={{marginBottom:12}}>
            <div style={{fontSize:13,color:T.textSub,marginBottom:8}}>Units System</div>
            <div style={{display:"flex",gap:8}}>
              {["metric","imperial"].map(u=>(
                <button key={u} onClick={()=>setUnits(u)} style={{
                  flex:1,padding:"10px",borderRadius:10,cursor:"pointer",fontWeight:500,
                  fontSize:13,background:units===u?"rgba(124,106,247,0.15)":"rgba(255,255,255,0.04)",
                  border:`1px solid ${units===u?T.violet:"rgba(255,255,255,0.08)"}`,
                  color:units===u?T.violet:T.textMuted}}>
                  {u==="metric"?"🇮🇳 Metric (km)":"🇺🇸 Imperial (mi)"}
                </button>
              ))}
            </div>
          </div>
        </Card>

        {/* App Features */}
        <Label style={{marginTop:4}}>App Features</Label>
        <Card>
          {features.map((f,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:12,
              padding:"12px 0",borderBottom:i<features.length-1?`1px solid ${T.border}`:"none"}}>
              <div style={{width:34,height:34,borderRadius:10,
                display:"flex",alignItems:"center",justifyContent:"center",
                fontSize:16,background:"rgba(124,106,247,0.1)"}}>
                {f.icon}
              </div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:13,fontWeight:500}}>{f.name}</div>
                <div style={{fontSize:11,color:T.textMuted}}>{f.desc}</div>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:6,flexShrink:0}}>
                {f.on
                  ?<Badge color={T.emerald}>Active</Badge>
                  :<Badge color={T.textMuted}>Setup needed</Badge>}
              </div>
            </div>
          ))}
        </Card>

        {/* Save */}
        <Btn onClick={saveSettings} g={G.primary} style={{marginBottom:12}}>
          {saved?"✅ Saved!":"Save Settings"}
        </Btn>

        {/* Danger Zone */}
        <Label style={{marginTop:8}}>Account Actions</Label>
        <Card>
          <Row icon="🚪" title="Sign Out" sub="You'll need to log in again" danger
            right={
              <button onClick={onLogout} style={{background:"rgba(255,71,87,0.12)",
                border:"1px solid rgba(255,71,87,0.3)",color:T.red,
                borderRadius:10,padding:"8px 14px",cursor:"pointer",
                fontSize:13,fontWeight:600}}>Sign Out</button>
            }/>
          <div style={{borderBottom:"none",paddingBottom:0}}>
            <Row icon="🗑" title="Delete Account" sub="Permanently delete all data" danger
              right={
                <button onClick={()=>{
                  if(window.confirm("Delete your account? This cannot be undone!")){
                    const u=DB.get("los_users",{});
                    delete u[session.email];
                    DB.set("los_users",u);
                    DB.del("los_session");
                    DB.del(`los_data_${session.email}`);
                    onLogout();
                  }
                }} style={{background:"rgba(255,71,87,0.12)",
                  border:"1px solid rgba(255,71,87,0.3)",color:T.red,
                  borderRadius:10,padding:"8px 14px",cursor:"pointer",
                  fontSize:13,fontWeight:600}}>Delete</button>
              }/>
          </div>
        </Card>

        <div style={{textAlign:"center",padding:"16px 0 8px",fontSize:11,color:T.textMuted}}>
          LifeOS v3.0 · Made with ❤️ · All data stored locally
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   ROOT
═══════════════════════════════════════════════ */
export default function App(){
  const [session,setSession]=useState(()=>DB.get("los_session",null));

  const handleLogin=(s)=>setSession(s);
  const handleLogout=()=>{DB.del("los_session");setSession(null);};

  return(
    <>
      <style>{CSS}</style>
      {session
        ?<MainApp session={session} onLogout={handleLogout}/>
        :<AuthScreen onLogin={handleLogin}/>}
    </>
  );
}
