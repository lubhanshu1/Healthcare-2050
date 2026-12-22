"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useAccount } from "./components/Workspace";
import { Brand, Icon, MatrixLink } from "./components/Chrome";
import ParticleView from "./components/ParticleView";

const DigitalHuman = dynamic(()=>import("./components/DigitalHumanHologram"));
const Quantum = dynamic(()=>import("./components/QuantumDiagnostics"));
const Swarm = dynamic(()=>import("./components/SwarmAutomaton"));
const Topology = dynamic(()=>import("./components/FederatedTopology"));
const Triage = dynamic(()=>import("./components/PatientFollowUp"));
const Access = dynamic(()=>import("./components/RoleFilteredRecords"));
const Report = dynamic(()=>import("./components/PatientSummaryReport"));
const Architect = dynamic(()=>import("./components/SystemArchitectID"));

const sections = ["Overview","Simulations","Clinical","Research"];
const tools = [
  {slug:"humans", title:"Digital Humans", group:1, scene:"human", component:DigitalHuman},
  {slug:"qml", title:"QML Diagnostics", group:1, scene:"atom", component:Quantum},
  {slug:"swarm", title:"Swarm Medicine", group:1, scene:"swarm", component:Swarm},
  {slug:"infrastructure", title:"Infrastructure", group:1, scene:"earth", component:Topology},
  {slug:"triage", title:"Clinical Triage", group:2, scene:"", component:Triage},
  {slug:"access", title:"Role Access", group:2, scene:"", component:Access},
  {slug:"reports", title:"Patient Report", group:2, scene:"", component:Report},
  {slug:"architect", title:"System Architect", group:3, scene:"", component:Architect},
];
const links = ["overview","simulations","triage","research"];
const samples = [[72,98,36.7],[106,97,37.1],[81,98,36.9]];
const scenarios = ["At rest","Active","Recovery"];

function Vitals({index}:{index:number}) {
  const series = [
    {name:"heart",label:"Heart rate",unit:"bpm",d:"M0 20h9l4-4 4 4h5l2 4 4-20 3 27 4-11h5l4-5 4 5h10l4-4 4 4h5l2 4 4-20 3 27 4-11h5l4-5 4 5h10l4-4 4 4h5l2 4 4-20 3 27 4-11h6"},
    {name:"lungs",label:"Oxygen",unit:"%",d:"M0 24C11 24 13 10 24 10S36 24 47 24 60 10 71 10 83 24 94 24 107 10 118 10 130 24 141 24"},
    {name:"temp",label:"Temperature",unit:"°C",d:"M0 22Q13 13 25 18T49 18 73 18 97 18 121 18 145 18"},
  ] as const;
  return <section className="panel vitals">
    <div className="row"><h2>Vitals</h2><span className="pulse subtle">Simulated</span></div>
    {series.map(({name,label,unit,d},i)=><div className={"metric "+name} key={name}>
      <span><Icon name={name}/>{label}</span>
      <b>{samples[index][i]}<small> {unit}</small></b>
      <svg viewBox="0 0 139 36" aria-hidden="true"><path d={d}/></svg>
    </div>)}
  </section>;
}

function Labs() {
  return <section><h2>Simulation labs</h2><div className="labs">
    {tools.slice(1,4).map((item,i)=><a key={item.slug} href={"#"+item.slug} className="panel lab">
      <span aria-hidden="true" style={{backgroundImage:"url(/particles/"+["atom","swarm","globe"][i]+".jpg)"}}/>
      <strong>{item.title}</strong>
    </a>)}
  </div></section>;
}

function Research() {
  return <div className="papers">
    {[
      ["Healthcare Civilization 2050","The design behind the digital twins, simulation labs and planetary network.","Healthcare-2050-Research-Metaplan.pdf"],
      ["Inclusion–Exclusion Principle","A study of overlapping sets and their applications to network routing.","inclusion-exclusion-report.pdf"]
    ].map(([title,description,path])=><article className="panel paper" key={path}>
      <Icon name="book"/><h2>{title}</h2><p>{description}</p>
      <a className="hc-button outline" href={"/"+path} target="_blank" rel="noopener noreferrer">Read publication (PDF)</a>
    </article>)}
    <a className="panel author" href="#architect"><span className="eyebrow">System Architect</span><h2>Lubhanshu</h2><span>View profile</span></a>
  </div>;
}

function Profile() {
  const {user,leave}=useAccount();
  const [message,setMessage]=useState("");
  const [pending,setPending]=useState(false);
  async function execute(register:boolean) {
    setPending(true);
    try {
      if (register && supabase && user) {
        const {error}=await supabase.auth.registerPasskey();
        if (error) throw error;
        setMessage("Passkey added to your account.");
      } else {
        await leave();
        history.replaceState(null,"",location.pathname);
      }
    } catch {
      setMessage(register?"Passkey registration was cancelled or is unavailable.":"Could not sign out. Please try again.");
    } finally { setPending(false); }
  }
  return <section className="panel paper profile">
    <span className="eyebrow">{user?"Signed in":"Demo mode"}</span><h2>{user?.email || "Simulation explorer"}</h2>
    <p>Use fictional measurements only. The simulation keeps its entries in this browser.</p>
    {user && <button disabled={pending} className="hc-button outline" onClick={()=>execute(true)}><Icon name="finger"/>Add a passkey</button>}
    {message && <p role="status">{message}</p>}
    <button className="hc-button primary" disabled={pending} onClick={()=>execute(false)}><Icon name="exit"/>Sign out</button>
  </section>;
}

export default function Home() {
  const {user}=useAccount();
  const [view,setView]=useState("overview");
  const [scenario,setScenario]=useState(0);
  const [sound,setSound]=useState(false);
  const audio=useRef<AudioContext|null>(null);
  useEffect(()=>{
    function route(){
      const slug=window.location.hash.slice(1);
      setView([...links,"profile",...tools.map(tool=>tool.slug)].includes(slug)?slug:"overview");
      window.scrollTo(0,0);
    }
    route();
    window.addEventListener("hashchange",route);
    return ()=>{ window.removeEventListener("hashchange",route); void audio.current?.close(); };
  },[]);
  function tone(){
    try {
      const ctx=audio.current??(audio.current=new AudioContext());
      if (ctx.state==="suspended") void ctx.resume();
      const osc=ctx.createOscillator(), gain=ctx.createGain();
      osc.frequency.value=620;
      gain.gain.setValueAtTime(0.025,ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+0.12);
      osc.connect(gain).connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime+0.12);
    } catch { setSound(false); }
  }
  const tool=tools.find(item=>item.slug===view);
  const group=tool?.group??links.indexOf(view);
  const title=tool?.title??(view==="profile"?"Account":view==="research"?"Research & publications":view==="simulations"?"Simulations":"Simulation overview");
  const feature=view==="overview"||view==="simulations";
  const initials=user?.email?.slice(0,2).toUpperCase()||"LS";
  const Module=tool?.component;
  return <div className="dashboard" onClick={e=>{
    if(sound && (e.target as Element).closest("a")) tone();
  }}>
    <header className="bar">
      <a href="#overview" aria-label="Healthcare 2050 overview"><Brand/></a>
      <nav aria-label="Workspace">{sections.map((n,i)=>
        <a key={n} href={"#"+links[i]} aria-current={group===i?"page":undefined}>{n}</a>)}</nav>
      <div className="account-tools">
        <button className="bare" aria-label={sound?"Mute interface sounds":"Enable interface sounds"} aria-pressed={sound}
          onClick={()=>{ setSound(!sound); if(!sound) tone(); }}><Icon name={sound?"audio":"mute"}/></button>
        <span className="mode">{user?"Signed in":"Demo mode"}</span>
        <a className="avatar" aria-label="Account and sign out" href="#profile">{initials}</a>
      </div>
    </header>
    <main className="work">
      <div className="row heading"><h1>{title}</h1><MatrixLink/></div>
      {feature && <>
        <div className="feature-grid">
          <section className="panel feature">
            <ParticleView mode="twin" label="Digital twin" intensity={scenario===1?1:0.45}/>
            <div className="feature-copy"><span className="eyebrow">Digital humans</span><h2>Digital twin</h2>
              <p>Model HC-01</p><a className="hc-button primary" href="#humans">View twin</a>
            </div>
          </section>
          <Vitals index={scenario}/>
        </div>
        <Labs/>
      </>}
      {view==="research" && <Research/>}
      {view==="profile" && <Profile/>}
      {tool && Module && <>
        <div className="choices" aria-label="Related tools">
          {group===3 && <a href="#research">Publications</a>}
          {tools.filter(t=>t.group===group).map(t=><a key={t.slug} href={"#"+t.slug} aria-current={view===t.slug?"page":undefined}>{t.title}</a>)}
        </div>
        {tool.scene && <section className="panel workspace-art">
          <ParticleView key={tool.scene} mode={tool.scene} label={tool.title} intensity={scenario===1?1:0.5}/>
          <div className="model-copy">
            <span className="eyebrow">Interactive 3D</span>
            <h2>{["Model HC-01","Quantum orbitals","Swarm dynamics","Relay network"][tools.indexOf(tool)]}</h2>
            <p>Drag to rotate the particles. Use the controls to pause or reset the view.</p>
            {view==="humans" && <>
              <div className="choices">{scenarios.map((name,i)=><button key={name} aria-pressed={scenario===i} onClick={()=>setScenario(i)}>{name}</button>)}</div>
              <p aria-live="polite">Sample pulse · {samples[scenario][0]} bpm</p>
            </>}
          </div>
        </section>}
        <div className="module" key={view}><Module/></div>
      </>}
    </main>
    <footer className="work-footer"><span>Healthcare Civilization 2050 · Simulation only</span>
      <a href={view==="profile"?"#overview":"#architect"}>{view==="profile"?"Return to overview":"Curated by Lubhanshu"}</a></footer>
  </div>;
}
