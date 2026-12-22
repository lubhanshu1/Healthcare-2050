// Exercise the actual app against a disposable local Supabase instance.
// This test will refuse to submit a registration to a nonlocal host.
import { execFileSync, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
const config = JSON.parse(execFileSync("supabase",["status","-o","json"],{cwd:fileURLToPath(new URL(".",import.meta.url)),encoding:"utf8"}));
const app = "http://127.0.0.1:3161";
const key = config.PUBLISHABLE_KEY || config.ANON_KEY;
assert.ok(key);
assert.ok(["127.0.0.1","localhost"].includes(new URL(config.API_URL).hostname));
const server = spawn(process.execPath,["node_modules/next/dist/bin/next","dev","--hostname","127.0.0.1","--port","3161"],{
  env:{...process.env,NEXT_PUBLIC_SUPABASE_URL:config.API_URL,NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:key},
  stdio:["ignore","ignore","inherit"]
});
let browser;
try {
  let ready=false;
  for(let i=0;i<50;i++) {
    try { if((await fetch(app)).ok){ready=true;break;} } catch {}
    await new Promise(r=>setTimeout(r,1000));
  }
  assert.ok(ready,"Local app did not start");
  browser=await chromium.launch({channel:"chrome"});
  const page=await browser.newPage({viewport:{width:1280,height:800}});
  const button=name=>page.getByRole("button",{name,exact:true});
  const dashboard=()=>page.getByRole("heading",{name:"Simulation overview"}).waitFor();
  const user="portal-"+randomUUID()+"@example.org";
  const secret="Ab9!"+randomUUID();
  async function fill(){
    await page.locator('input[type=email]').fill(user);
    await page.locator("#hc-pass").fill(secret);
  }
  async function out(){
    await page.getByRole("link",{name:"Account and sign out"}).click();
    await page.getByRole("heading",{name:user}).waitFor();
    await button("Sign out").click();
    await button("Create account").waitFor();
  }
  await page.route("**/*",route=>{
    const url=new URL(route.request().url());
    return ["127.0.0.1","localhost"].includes(url.hostname) ? route.continue() : route.abort();
  });
  await page.goto(app);
  await button("Create account").click();
  await fill();
  const signup=page.waitForResponse(r=>r.url().includes("/auth/v1/signup")&&r.request().method()==="POST");
  await button("Create account").click();
  const reply=await signup;
  console.log("::notice::Isolated signup HTTP "+reply.status());
  assert.ok(reply.ok());
  await page.getByRole("heading",{name:"Check your inbox"}).waitFor();
  const mailbox = "http://127.0.0.1:54324/api/v1";
  let id;
  for(let i=0;i<15;i++) {
    const inbox = await (await fetch(mailbox + "/messages")).json();
    id=inbox.messages.find(m=>m.To.some(address=>address.Address===user))?.ID;
    if(id) break;
    await new Promise(resolve=>setTimeout(resolve,600));
  }
  assert.ok(id,"Expected a registration confirmation in local Mailpit");
  const message=await (await fetch(mailbox+"/message/"+id)).json();
  const verifyLink = message.HTML.match(/href="([^"]*\/auth\/v1\/verify[^"]*)"/i)?.[1]?.replaceAll("&amp;","&");
  assert.ok(verifyLink && ["127.0.0.1","localhost"].includes(new URL(verifyLink).hostname));
  await page.goto(verifyLink).catch(()=>{ throw Error("The local confirmation did not redirect."); });
  await dashboard();
  console.log("::notice::Local email confirmation arrived, verified and opened the dashboard");
  await page.reload();
  await dashboard();
  await out();
  console.log("::notice::Signed-up user matched profile, persisted after reload and signed out");
  await fill();
  const login=page.waitForResponse(r=>r.url().includes("/auth/v1/token")&&r.request().method()==="POST");
  await button("Sign in").click();
  const result=await login;
  console.log("::notice::Isolated login HTTP "+result.status());
  assert.ok(result.ok());
  await dashboard();
  await out();
  console.log("::notice::Repeat password login and session sign-out passed");
} finally { await browser?.close(); server.kill(); }
