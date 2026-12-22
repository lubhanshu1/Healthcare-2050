// Isolated browser with no personal account, cookies, or privileged keys.
import { chromium } from "playwright";
import { strict as assert } from "node:assert";
import { randomUUID } from "node:crypto";
const url = "https://lubhanshu-2050.vercel.app";
const browser = await chromium.launch({channel:"chrome"});
const page = await browser.newPage({viewport:{width:1440,height:940}});
const button = name=>page.getByRole("button",{name,exact:true});
const link = name=>page.getByRole("link",{name,exact:true});
function ok(line) { console.log("::notice::" + line); }
page.setDefaultTimeout(15000);
try {
  const response = await page.goto(url, { waitUntil: "domcontentloaded" });
  ok("Production HTTP "+response.status()+" on original hostname="+(new URL(page.url()).origin===url));
  assert.equal(response.status(), 200);
  assert.equal(new URL(page.url()).origin, url);
  await page.getByRole("heading",{name:"Welcome back"}).waitFor();
  await link("Access Secure Matrix").waitFor();
  await button("Explore demo").waitFor();
  ok("Production domain renders the new gateway and Matrix link");
  await page.locator(".auth-fields .primary:enabled").waitFor();
  const demo = await button("Sign in to demo").isVisible();
  if (demo) ok("Demo-only form: missing production Supabase configuration");
  else {
    await button("Create account").click();
    const email = page.locator('input[type="email"]');
    const password = page.locator("#hc-pass");
    await email.fill("invalid");
    await password.fill("short");
    assert.equal(await email.evaluate(input => input.validity.typeMismatch),true);
    assert.equal(await password.evaluate(input => input.validity.tooShort),true);
    await button("Create account").click();
    await page.getByRole("heading",{name:"Create account"}).waitFor();
    ok("Signup form opens and rejects malformed addresses and short passwords");
    await button("Back to sign in").click();
    // One negative UI test using a unique, deliberately nonexistent test identity.
    await email.fill("hc-qa-"+randomUUID()+"@example.invalid");
    await password.fill(randomUUID());
    const reply=page.waitForResponse(r=>r.request().method()==="POST" && new URL(r.url()).pathname==="/auth/v1/token");
    await button("Sign in").click();
    const res=await reply;
    const code=await res.json().then(v=>v.error_code || v.code).catch(()=>null);
    ok("Login endpoint status "+res.status()+" and invalid_credentials="+(code==="invalid_credentials"));
    await page.locator(".auth-fields").getByRole("alert").waitFor();
    const endpoint=new URL(res.url());
    const key=res.request().headers().apikey;
    if (key?.startsWith("sb_publishable_") && endpoint.hostname.endsWith(".supabase.co")) {
      const settings=await page.request.get(endpoint.origin+"/auth/v1/settings",{headers:{apikey:key}});
      if(settings.ok()) {
        const config=await settings.json();
        ok("Live email provider="+config.external?.email+" signup disabled="+config.disable_signup+" mail auto-confirm="+config.mailer_autoconfirm);
        assert.notEqual(config.disable_signup,true);
        assert.notEqual(config.external?.email,false);
      }
    }
    assert.ok([400,422].includes(res.status()));
    await button("Forgot password?").click();
    await page.getByRole("heading",{name:"Reset password"}).waitFor();
    await button("Back to sign in").click();
    ok("Rejected test login remains signed out and recovery form opens");
  }
  await button("Explore demo").click();
  await page.getByRole("heading",{name:"Simulation overview"}).waitFor();
  await page.locator(".particle-surface canvas").first().waitFor();
  await link("Access Secure Matrix").click();
  await page.getByPlaceholder("Try orbit").fill("orbit");
  await button("Initiate Handshake").click();
  await button("Enter Network").click();
  await button("Mars").click();
  await button("Calculate Hamiltonian circuits").click();
  await button("Execute Hamiltonian Hunt").click();
  await page.getByRole("heading",{name:"Circuit complete"}).waitFor();
  ok("Interactive dashboard, particle canvas and Mars round trip passed");
  await link("Dashboard").click();
  await link("Account and sign out").click();
  await button("Sign out").click();
  await page.getByRole("heading",{name:"Welcome back"}).waitFor();
  await page.setViewportSize({width:390,height:844});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
  ok("Demo sign-out and mobile width check passed");
  assert.equal(demo,false,"Supabase is not configured on production");
} finally { await browser.close(); }
