"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Brand, Icon } from "../components/Chrome";
import ParticleView from "../components/ParticleView";
import { CloneTransferProtocol } from "../components/CloneTransferProtocol";
import { BiometricTwinScans } from "../components/BiometricScannerForm";
import QMLScannerForm from "../components/QMLScannerForm";
import SwarmScannerForm from "../components/SwarmScannerForm";
import { findCircuit, neighbors, scaling, stations, twins } from "@/lib/matrix";

type Stage = "gateway" | "handshake" | "verifying" | "granted" | "network" | "module";

export default function CivilizationCore() {
  const [stage,setStage]=useState<Stage>("gateway");
  const [node,setNode]=useState(0);
  const [identity,setIdentity]=useState("HC-2050");
  const [pass,setPass]=useState("");
  const [twin,setTwin]=useState(0);
  const [params,setParams]=useState([10000,5,15]);
  const [logs,setLogs]=useState(["Demo console ready. Try analyze, scan or clear."]);
  const station=stations[node];
  const gate=stage!=="network" && stage!=="module";

  useEffect(()=>{
    if(stage!=="handshake" && stage!=="verifying") return;
    const timer=setTimeout(()=>setStage(stage==="handshake"?"verifying":"granted"),750);
    return ()=>clearTimeout(timer);
  },[stage]);
  function change(next:Stage) {
    setStage(next);
    window.scrollTo(0,0);
  }
  function open(event:FormEvent){
    event.preventDefault();
    if(!identity.trim() || !pass.trim()) return;
    setPass(""); change("handshake");
  }
  return <div className="dashboard matrix">
    <header className="bar matrix-bar">
      <Link href="/"><Brand/></Link>
      <div className="account-tools"><span className="mode">Simulation only</span>
        <Link href="/" className="hc-button outline"><Icon name="back"/>Dashboard</Link></div>
    </header>
    <main className="work">
      {gate ? <section className="gate-matrix panel">
        <ParticleView mode="dna" label="Matrix helix"/>
        <div className="matrix-box">
          <span className="eyebrow pulse">Identity gateway</span><h1>Secure Matrix</h1>
          <p>This handshake is a simulation. Use any demo phrase, never a real password.</p>
          {stage==="gateway" ? <form className="auth-fields" onSubmit={open}>
            <label>Demo node ID<span className="input-wrap"><input value={identity} required maxLength={44} onChange={e=>setIdentity(e.target.value)} autoComplete="off"/></span></label>
            <label>Demo passphrase<span className="input-wrap"><input value={pass} required maxLength={48} placeholder="Try orbit" autoComplete="off" onChange={e=>setPass(e.target.value)}/></span></label>
            <button className="hc-button primary" disabled={!identity.trim()||!pass.trim()}>Initiate Handshake</button>
          </form> : <div className="steps" role="status">
            <span>Node · {identity}</span>
            <h2>{stage==="handshake"?"Connecting to relay…":stage==="verifying"?"Verifying demo node…":"Demo gate complete"}</h2>
            <progress max={3} value={stage==="handshake"?1:stage==="verifying"?2:3}/>
            {stage==="granted" && <button className="hc-button primary" onClick={()=>change("network")}>Enter Network</button>}
          </div>}
        </div>
      </section> : stage==="network" ? <>
        <div className="row heading"><h1>Global Node Network</h1>
          <button className="hc-button outline" onClick={()=>change("gateway")}><Icon name="exit"/>Exit network</button>
        </div>
        <div className="choices planets">{stations.map((s,i)=><button key={s.world} aria-pressed={node===i} onClick={()=>setNode(i)}>{s.world}</button>)}</div>
        <section className="panel gate-matrix">
          <ParticleView key={station.model} mode={station.model} label={station.world+" particle model"}/>
          <div className="matrix-box">
            <span className="eyebrow pulse">{station.state}</span>
            <h2>{station.name}</h2><p>{station.info}</p>
            <button className="hc-button primary" onClick={()=>change("module")}>{station.action}</button>
            <small>Demo node · {identity}</small>
          </div>
        </section>
      </> : <>
        <div className="row heading">
          <div><span className="eyebrow">{station.name}</span><h1>{["5-Scale Multi-Twin Matrix","Quantum Machine Learning Core","Network topology"][node]}</h1></div>
          <button className="hc-button outline" onClick={()=>change("network")}><Icon name="back"/>Return to Network</button>
        </div>
        {node===0 && <Earth twin={twin} choose={setTwin} logs={logs} log={setLogs}/>}
        {node===1 && <Lunar params={params} onChange={setParams}/>}
        {node===2 && <Mars/>}
        <button className="text-btn return" onClick={()=>change("network")}>Return to Network</button>
      </>}
    </main>
    <footer className="work-footer"><span>Healthcare Civilization 2050</span><span>Fictional data only · No security clearance</span></footer>
  </div>;
}

function Earth({twin,choose,logs,log}:{twin:number;choose:(i:number)=>void;logs:string[];log:(lines:string[])=>void}) {
  const [name,scene,caption]=twins[twin];
  const [metrics,setMetrics]=useState([98.4,42.1]);
  const [command,setCommand]=useState("");
  const [live,setLive]=useState(true);
  const box=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if (!live) return;
    const timer=setInterval(()=>setMetrics(([a,b])=>[
      Math.min(99.9,Math.max(90,a+Math.random()-0.5)),
      Math.min(100,Math.max(10,b+4*Math.random()-2))
    ]),1000);
    return ()=>clearInterval(timer);
  },[live]);
  useEffect(()=>{ if(box.current) box.current.scrollTop=box.current.scrollHeight; },[logs]);
  function run(e:FormEvent) {
    e.preventDefault();
    const text=command.trim(), op=text.toLowerCase().split(/\s+/)[0];
    if(!text) return;
    setCommand("");
    if(op==="clear"){log(["Console cleared."]); return;}
    const result=op==="scan" || op==="analyze" ?
      name+" model · "+metrics[0].toFixed(2)+"% coherence · "+metrics[1].toFixed(1)+" TFLOPS (simulated)" :
      "Commands available · analyze, scan, clear";
    log([...logs.slice(-48),"> "+text,result]);
  }
  return <>
    <div className="choices">{twins.map(([n],i)=><button key={n} aria-pressed={i===twin} onClick={()=>choose(i)}>{n} Twin</button>)}</div>
    <section className="panel gate-matrix compact">
      <ParticleView mode={scene} key={scene} label={caption} intensity={metrics[1]/100}/>
      <div className="matrix-box">
        <span className="eyebrow">{name} twin</span><h2>{caption}</h2>
        <div className="readouts">
          <div className="row"><span>Systemic coherence</span><b>{metrics[0].toFixed(2)}%</b></div>
          <div className="row"><span>Optimization flow</span><b>{metrics[1].toFixed(1)} TFLOPS</b></div>
        </div>
        <button className="text-btn" onClick={()=>setLive(!live)}>{live?"Pause":"Resume"} sample readings</button>
      </div>
    </section>
    {twin===0 && <section className="panel form-panel"><h2>Biometric scans</h2><BiometricTwinScans/><CloneTransferProtocol/></section>}
    {twin===3 && <section className="panel form-panel"><SwarmScannerForm/></section>}
    <section className="panel form-panel terminal">
      <h2>Simulation console</h2>
      <div ref={box} className="logs" role="log">{logs.map((s,i)=><div key={i}>{s}</div>)}</div>
      <form className="row" onSubmit={run}>
        <label className="input-wrap"><span aria-hidden="true">&gt;</span><input aria-label="Simulation command" maxLength={100} placeholder="analyze, scan or clear" value={command} onChange={e=>setCommand(e.target.value)}/></label>
        <button className="hc-button primary">Run</button>
      </form>
    </section>
  </>;
}

function Lunar({params,onChange}:{params:number[];onChange:(values:number[])=>void}) {
  const [n,noise,overhead]=params;
  const {classical,quantum,percent}=scaling(n,noise,overhead);
  return <>
    <section className="panel gate-matrix compact">
      <ParticleView mode="atom" intensity={n/100000} label="Quantum orbital illustration"/>
      <div className="matrix-box">
        <h2>Compute settings</h2>
        {["Dataset complexity","QPU noise","Error correction overhead"].map((name,i)=><label className="slider" key={name}>
          <span className="row">{name}<b>{params[i].toLocaleString("en-US")}{i?"%":""}</b></span>
          <input type="range" min={i?0:1000} max={[100000,30,50][i]} step={i?1:1000}
            value={params[i]} onChange={e=>onChange(params.map((v,k)=>k===i?Number(e.target.value):v))}/>
        </label>)}
      </div>
    </section>
    <section className="panel form-panel scales">
      <h2>Illustrative scaling</h2><p>This model uses simulated timings for comparison.</p>
      {[classical,quantum].map((v,i)=><div key={i}>
        <div className="row"><span>{i?"Quantum estimate":"Classical GPU estimate"}</span><b>{v.toFixed(1)} ms</b></div>
        <div className="track"><div style={{width:(100*v/Math.max(classical,quantum))+"%"}}/></div>
      </div>)}
      <p>{percent<0.05?"The estimates are equal.":"Quantum estimate is "+percent.toFixed(1)+"% "+(quantum<classical?"lower":"higher")+" than the classical estimate."}</p>
    </section>
    <section className="panel form-panel"><h2>Personal vitals diagnostics</h2><QMLScannerForm/></section>
  </>;
}

const nodes=Array.from({length:9},(_,i)=>i);
const point=(i:number)=>[52+(i%3)*100,42+Math.floor(i/3)*90];

function Mars(){
  const [start,setStart]=useState(0);
  const [circuit,setCircuit]=useState<number[]>([]);
  const [step,setStep]=useState(0);
  const running=step<circuit.length;
  useEffect(()=>{
    if(!running) return;
    const timer=setTimeout(()=>setStep(s=>s+1),360);
    return ()=>clearTimeout(timer);
  },[step,running]);
  function reset(i:number){ setStep(0);setCircuit([]);setStart(i); }
  const path=circuit.slice(0,step);
  function edge(a:number,b:number){
    const [x,y]=point(a), [u,v]=point(b);
    return "M"+x+" "+y+(Math.abs(b-a)===6?" C-8 "+y+" -8 "+v+" ":" L")+u+" "+v;
  }
  return <>
    <section className="panel gate-matrix compact">
      <ParticleView mode="mars" label="Mars relay sphere"/>
      <div className="matrix-box"><span className="eyebrow">Nine relays</span><h2>Hamiltonian circuit</h2>
        <p>Choose a starting node. The route visits every node once, then uses the available connections to return to its starting point.</p>
        <label className="row">Start node<select disabled={running} value={start} onChange={e=>reset(Number(e.target.value))}>
          {nodes.map(i=><option key={i} value={i}>Node 0{i+1}</option>)}
        </select></label>
        <button className="hc-button primary" onClick={()=>{
          if(running){reset(start);return;}
          setCircuit(findCircuit(start));setStep(1);
        }}>{running?"Stop trace":step?"Replay circuit":"Execute Hamiltonian Hunt"}</button>
      </div>
    </section>
    <section className="panel route-view">
      <svg viewBox="0 0 300 268" aria-label="Relay route with a return link between nodes 1 and 7" role="img">
        {nodes.flatMap(i=>nodes.filter(j=>i<j&&neighbors(i,j)).map(j=><path key={i+"-"+j} d={edge(i,j)}/>))}
        {path.slice(1).map((j,i)=><path key={"hop"+i} d={edge(path[i],j)} className="traced"/>)}
        {nodes.map(i=><g key={i} className={path.includes(i)?"reached":""} transform={"translate("+point(i).join(" ")+")"}>
          <circle r="21"/><text y="5" textAnchor="middle">0{i+1}</text>
        </g>)}
      </svg>
      <div><span className="eyebrow">Signal trace</span>
        <h2 aria-live="polite">{running?"Tracing route…":step?"Circuit complete":"Awaiting connection"}</h2>
        <p>{new Set(path).size} of 9 nodes visited</p>
        <div className="trace-list">{path.map((n,i)=><span key={i}>0{n+1}</span>)}</div>
      </div>
    </section>
  </>;
}
