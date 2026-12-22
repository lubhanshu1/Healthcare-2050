"use client";

import { createContext, useContext, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { HealthSessionProvider } from "@/lib/useHealthSession";
import { supabase } from "@/lib/supabaseClient";
import ParticleView from "./ParticleView";
import { Brand, Icon, MatrixLink } from "./Chrome";

const demoKey = "hc2050.demo";
type Mode = "login" | "register" | "forgot" | "update" | "sent";
const Account = createContext<{user:User|null; leave:()=>Promise<void>}>({user:null,leave:async()=>{}});
export const useAccount = () => useContext(Account);

export default function Workspace({children}:{children:ReactNode}) {
  const [user,setUser] = useState<User|null>(null);
  const [guest,setGuest] = useState(false);
  const [recover,setRecover] = useState(false);
  const [ready,setReady] = useState(false);
  const path = usePathname();
  const matrix = path === "/matrix";

  useEffect(()=>{
    try { setGuest(sessionStorage.getItem(demoKey)==="yes"); } catch {}
    if (!supabase) { setReady(true); return; }
    const {data:{subscription}} = supabase.auth.onAuthStateChange((event,session)=>{
      if (event==="PASSWORD_RECOVERY" || (event==="INITIAL_SESSION" && session?.user &&
          new URLSearchParams(location.search).get("flow")==="recover")) setRecover(true);
      if (session?.user || event==="SIGNED_OUT") {
        setGuest(false);
        try { sessionStorage.removeItem(demoKey); } catch {}
      }
      if (event==="SIGNED_OUT") setRecover(false);
      setUser(session?.user ?? null);
      setReady(true);
    });
    return ()=>subscription.unsubscribe();
  },[]);

  function enterDemo() {
    try { sessionStorage.setItem(demoKey,"yes"); } catch {}
    setGuest(true);
    setReady(true);
  }
  useEffect(()=>{
    if (matrix && ready && !user && !guest) enterDemo();
  },[matrix,ready,user,guest]);

  function clearRecovery() {
    if (new URLSearchParams(location.search).get("flow")==="recover") history.replaceState(null,"",location.pathname);
    setRecover(false);
  }
  async function leave() {
    if (user && supabase) {
      const {error}=await supabase.auth.signOut({scope:"local"});
      if (error) throw error;
    }
    try { sessionStorage.removeItem(demoKey); } catch {}
    setGuest(false); setUser(null); clearRecovery();
  }
  // The existing Matrix is an openly accessible simulation, including via direct links.
  if (!ready || recover || (!matrix && !user && !guest)) {
    return <Gateway key={recover?"recovery":"login"} ready={ready} recovery={recover}
      explore={enterDemo} finish={clearRecovery} cancel={leave}/>;
  }
  const scope = user?.id ?? "demo";
  return <Account.Provider value={{user,leave}}>
    <HealthSessionProvider key={scope} scope={scope}>{children}</HealthSessionProvider>
  </Account.Provider>;
}

function Gateway({ready,recovery,explore,finish,cancel}:{
  ready:boolean; recovery:boolean; explore:()=>void; finish:()=>void; cancel:()=>Promise<void>
}) {
  const [mode,setMode] = useState<Mode>(recovery?"update":"login");
  const [email,setEmail]=useState("");
  const [secret,setSecret]=useState("");
  const [visible,setVisible]=useState(false);
  const [pending,setPending]=useState(false);
  const [notice,setNotice]=useState("");
  const [scene,setScene]=useState("human");
  const demo = ready && !supabase;
  const login=mode==="login", update=mode==="update", sent=mode==="sent";
  const headings = {
    login:["Welcome back",demo?"Use the sample account to explore the simulations.":"Sign in to your simulation workspace.","Sign in"],
    register:["Create account","Use your email to set up your workspace.","Create account"],
    forgot:["Reset password","Enter your account email to request a reset link.","Send reset link"],
    update:["New password","Choose a new password for your account.","Save password"],
    sent:["Check your inbox","If your address is eligible, follow the link in the email to continue.",""],
  };
  function select(next:Mode){ setSecret(""); setVisible(false); setMode(next); setNotice(""); }
  async function submit(e:FormEvent) {
    e.preventDefault();
    if (!ready || pending) return;
    if (!supabase) { explore(); return; }
    setPending(true); setNotice("");
    const auth=supabase.auth, address=email.trim();
    const redirect=window.location.origin+"/";
    try {
      if (mode==="forgot") {
        const {error}=await auth.resetPasswordForEmail(address,{redirectTo:redirect+"?flow=recover"});
        if(error) throw error;
        select("sent");
      } else if (update) {
        const {error}=await auth.updateUser({password:secret});
        if(error) throw error;
        finish();
      } else if (login) {
        const {error}=await auth.signInWithPassword({email:address,password:secret});
        if(error) throw error;
      } else if (mode==="register") {
        const {data,error}=await auth.signUp({email:address,password:secret,options:{emailRedirectTo:redirect}});
        if(error) throw error;
        if (!data.session) select("sent");
      }
    } catch (err) {
      setNotice(login ? "Sign-in failed. Check your details or try again later." :
        err instanceof Error ? err.message : "Unable to complete this request.");
    } finally { setPending(false); }
  }
  async function passkey() {
    if (!supabase || pending) return;
    setPending(true); setNotice("");
    try {
      const {error} = await supabase.auth.signInWithPasskey();
      if(error) throw error;
    } catch {
      setNotice("Passkey sign-in was cancelled or is unavailable. Use your email and password.");
    } finally { setPending(false); }
  }
  const disabled=!ready||pending;
  return <main className="gateway">
    <header className="gateway-bar"><Brand/>{!update &&
      <button disabled={pending} className="hc-button pill" onClick={explore}><Icon name="play"/>Explore demo</button>}
    </header>
    <div className="gate-body">
      <div className="gate-art">
        <ParticleView mode={scene} label={scene==="human"?"Digital human portrait":"DNA double helix"}/>
        <div className="art-caption">
          <span className="eyebrow pulse">{scene==="human"?"Digital human":"Genomic twin"}</span>
          <h2>{scene==="human"?"Biometric simulation":"DNA helix"}</h2>
          <button className="text-btn" onClick={()=>setScene(scene==="human"?"dna":"human")}>
            {scene==="human"?"Show DNA helix":"Show digital human"}
          </button>
        </div>
      </div>
      <div className="auth-area"><div className="auth-panel">
        <div><h1>{headings[mode][0]}</h1><p>{headings[mode][1]}</p></div>
        {!sent && <form className="auth-fields" onSubmit={submit}>
          {!update && <label>Email address
            <span className="input-wrap"><Icon name="mail"/>
              <input type="email" readOnly={demo} required autoComplete={demo?"off":"username"}
                placeholder="you@example.com" value={demo?"demo@example.com":email} onChange={e=>setEmail(e.target.value)}/>
            </span>
          </label>}
          {mode!=="forgot" && <div>
            <div className="row"><label htmlFor="hc-pass">{update?"New password":"Password"}</label>
              {login && !demo && <button className="text-btn" type="button" disabled={disabled} onClick={()=>select("forgot")}>Forgot password?</button>}
            </div>
            <div className="input-wrap"><Icon name="lock"/>
              <input id="hc-pass" type={visible?"text":"password"} readOnly={demo} required
                value={demo?"Demo2050":secret} minLength={login?1:8} placeholder={login?"Enter password":"At least 8 characters"}
                autoComplete={demo?"off":login?"current-password":"new-password"} onChange={e=>setSecret(e.target.value)}/>
              <button className="bare" type="button" onClick={()=>setVisible(!visible)} aria-label={visible?"Hide password":"Show password"}><Icon name={visible?"hidden":"eye"}/></button>
            </div>
          </div>}
          {notice && <p className="error" role="alert">{notice}</p>}
          <button className="hc-button primary" type="submit" disabled={disabled}>{pending?"Please wait…":demo?"Sign in to demo":headings[mode][2]}</button>
        </form>}
        {login && <>
          <div className="divider">or</div>
          {!demo && <button className="hc-button outline" disabled={disabled} onClick={passkey}><Icon name="finger"/>Use a passkey</button>}
          {demo ? <MatrixLink onClick={explore}/> : <p className="center">New here? <button className="text-btn" onClick={()=>select("register")} disabled={disabled}>Create account</button></p>}
        </>}
        {!login && <button className="text-btn" disabled={disabled} onClick={()=>update ?
          cancel().catch(()=>setNotice("Could not sign out. Try again.")) : select("login")}>Back to sign in</button>}
      </div></div>
    </div>
    <footer className="gate-footer">{!demo && !update && <MatrixLink onClick={explore}/>}
      <span>{demo?"Demo mode":"Healthcare Civilization 2050"} &nbsp; / &nbsp; Simulated data</span>
    </footer>
  </main>;
}
