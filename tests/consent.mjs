// Offline test of real Next build files. No server, mail client, booking or collector.
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium, firefox, webkit } from "@playwright/test";

const origin = "http://127.0.0.1:3221";
const sink = "http://127.0.0.1:3222";
const key = "smairys.statistics.v2";
const view = ["pageview", "pageview"];
const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export async function check(engine, mode = "test", capture) {
  const host = {
    test:origin, preview:"https://smairys.de", alias:"https://alias.invalid",
    www:"https://www.smairys.de", "wrong-site":"https://smairys.de", production:"https://smairys.de",
  }[mode];
  assert(host,"Unknown test profile");
  const browser = await engine.launch({ headless: true });
  const context = await browser.newContext({
    serviceWorkers:"block", viewport:{width:390,height:844},
    storageState:{cookies:[],origins:[{origin:host,localStorage:[{
      name:"smairys.statistics.v1",
      value:JSON.stringify({choice:"granted",day:Math.floor(Date.now()/86400000),
        scope:mode==="test" ? "test-umami-plausible" : "live-umami-plausible"}),
    }]}]},
  });
  const events = [], errors = [];
  let offline = false;
  await context.routeWebSocket("**/*", socket => {
    errors.push("unexpected WebSocket"); return socket.close();
  });
  const routes = ["/","/kontakt","/leistungen","/datenschutz","/leistungen/seo","/leistungen/webseiten","/leistungen/google-ads","/projekte","/ueber-uns","/impressum"];
  await context.route("**/*", async r => {
    const req = r.request(), url = new URL(req.url()), p = decodeURIComponent(url.pathname);
    if (url.origin === sink && ["/api/event","/api/track"].includes(p)) {
      const plausible = p === "/api/event";
      const body = req.postDataJSON();
      const names = Object.keys(body).sort().join(",");
      const headers = await req.allHeaders();
      const event = plausible ? body.name : (body.event ?? "pageview");
      const clean = plausible ? body.url?.slice("https://fixture.invalid".length) : body.path;
      if (mode !== "test" || req.method() !== "POST" || headers.referer || headers.cookie ||
          url.search || !routes.includes(clean) ||
          !["pageview","phone_click","email_click","calendar_click","cta_click"].includes(event) ||
          (plausible ? names !== "domain,name,url" || body.domain !== "fixture.invalid" ||
            body.url !== "https://fixture.invalid"+clean :
            !["path,site","event,path,site"].includes(names) || body.site !== "11111111-2222-4333-8444-555555555555")) {
        errors.push("invalid analytics request");
      }
      events.push({event,plausible,clean});
      return offline ? r.abort() : r.fulfill({ status:204, headers:{"Access-Control-Allow-Origin":origin} });
    }
    if (url.origin !== host || req.method() !== "GET") {
      errors.push("unexpected external contact"); return r.abort();
    }
    let file;
    if (p === "/icon.png") file = "src/app/icon.png";
    else if (p.startsWith("/_next/static/")) file = ".next/" + p.slice(7);
    else if (p.startsWith("/_next/image")) file = "public" + new URL(url.searchParams.get("url"),host).pathname;
    else if (routes.includes(p)) file = ".next/server/app/" + (p === "/" ? "index" : p.slice(1)) + (url.searchParams.has("_rsc") ? ".rsc" : ".html");
    else file = "public" + p;
    if (!path.resolve(file).startsWith(process.cwd()+path.sep) || !existsSync(file) || !statSync(file).isFile()) {
      return r.abort();
    }
    return r.fulfill({path:file,...(file.endsWith(".rsc") ? {contentType:"text/x-component"} : {})});
  });
  context.on("page", page => page.on("pageerror", () => errors.push("page error")));
  await context.addInitScript(() => {
    document.addEventListener("click", e => {
      if(e.target.closest('a[href^="mailto:"], a[href^="tel:"], a[href^="https:"]')) e.preventDefault();
    }, true);
  });
  const page = await context.newPage();
  const button = (p,name)=>p.getByRole("button",{name,exact:true}).first();
  const settings = p=>button(p,"Datenschutzeinstellungen").click();
  const accept = p=>button(p,"Statistik erlauben").click();
  const deny = p=>button(p,"Ablehnen").click();
  const clickMail = p=>p.locator('a[href^="mailto:"]').first().evaluate(a=>a.click());
  const go = async (p,route) => {
    await p.goto(host+route+"?utm_source=synthetic&private=discard#fragment",{waitUntil:"load"});
    await p.waitForFunction(()=>Array.from(document.links).some(a=>Object.keys(a).some(k=>k.startsWith("__reactProps"))));
  };
  const expected = async (names, label) => {
    for(let i=0;i<30 && events.length<names.length;i++) await wait(50);
    await wait(180);
    assert.deepEqual(errors, [], label);
    assert.deepEqual(events.map(x=>x.event).sort(),[...names].sort(),label);
    if (names.length===2) assert.equal(events.filter(x=>x.plausible).length,1,label);
    events.length=0;
  };
  page.setDefaultTimeout(7500);
  try {
    await go(page,"/");
    if (mode !== "test" && mode !== "production") {
      await page.evaluate(k=>localStorage.setItem(k,JSON.stringify({choice:"granted",day:Math.floor(Date.now()/86400000),scope:"live-umami-plausible"})),key);
      await page.reload(); await settings(page);
      await page.getByText(/optionale Statistik deaktiviert/).waitFor();
      await clickMail(page); await expected([],"non-live gate");
      return;
    }
    await button(page,"Ablehnen").waitFor();
    await expected([],"old decision must not authorize internal reports");
    assert.equal(await page.evaluate(()=>localStorage.getItem("smairys.statistics.v1")),null);
    await page.getByText(/Umami und Plausible.*Für interne Berichte speichern wir zusammengefasste Nutzungszahlen bis zu zwölf Kalendermonate nach Ende des Berichtszeitraums\./).waitFor();
    const saved = async (choice,scope) => {
      const state = await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
      assert.deepEqual(state,{choice,scope,day:Math.floor(Date.now()/86400000)});
    };
    if (mode === "production") {
      await accept(page);
      await saved("granted","live-umami-plausible");
      await clickMail(page); await expected([],"bot protection");
      await settings(page); await deny(page);
      await saved("denied","live-umami-plausible");
      await page.reload(); await clickMail(page); await expected([],"revoked");
      return;
    }
    for(const width of [320,390,1280]){
      await page.setViewportSize({width,height:844}); await wait(100);
      const left = await button(page,"Ablehnen").boundingBox(), right = await button(page,"Statistik erlauben").boundingBox();
      assert(Math.abs(left.width-right.width)<1 && left.height===right.height && left.height>=44 && right.y+right.height<=844);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      if(capture && width!==320) await capture(page,width);
    }
    await page.setViewportSize({width:390,height:844});
    await clickMail(page);
    assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0);
    await expected([],"no initial contact");
    await deny(page); await saved("denied","test-umami-plausible");
    await page.reload(); await clickMail(page);
    await expected([],"denied after reload");
    await settings(page); await accept(page);
    await saved("granted","test-umami-plausible");
    await expected(view,"consent");
    await page.reload(); await expected(view,"reload");
    await page.evaluate(()=>{window.spaCheck = true});
    await page.locator('footer a[href="/kontakt"]').click();
    await page.waitForURL(host+"/kontakt");
    assert(await page.evaluate(()=>window.spaCheck));
    await expected(view,"SPA");
    assert.equal(await page.locator("form").count(),0);
    for(const [selector,name] of [['a[href^="tel:"]',"phone_click"],['a[href^="mailto:"]',"email_click"],['a[href^="https://calendar."]',"calendar_click"]]){
      const link=page.locator("#kontakt "+selector).first();
      await link.waitFor({state:"visible"}); await link.evaluate(a=>a.click());
      await expected([name,name==="calendar_click"?"cta_click":name],"contact");
    }
    const second = await context.newPage();
    await go(second,"/kontakt"); await expected(view,"second tab");
    await settings(page); await deny(page);
    await clickMail(second); await clickMail(page);
    await page.locator('footer a[href="/datenschutz"]').click();
    await page.waitForURL(host+"/datenschutz");
    await page.reload(); await second.reload();
    await expected([],"revoked on both tabs, SPA, reload");
    await second.close();
    offline = true;
    await settings(page); await accept(page); await expected(view,"collector failure");
    await page.locator('footer a[href="/kontakt"]').click(); await page.waitForURL(host+"/kontakt");
    await expected(view,"navigation despite failure");
    await clickMail(page); await expected(["email_click","email_click"],"contact despite failure");
    await page.evaluate(()=>localStorage.clear());
    await clickMail(page); await expected([],"storage cleared");
    for(const bad of ["bad-json",JSON.stringify({scope:"test-umami-plausible",choice:"granted",day:1}),JSON.stringify({scope:"test-umami",choice:"granted",day:Math.floor(Date.now()/86400000)})]){
      await page.evaluate(([k,v])=>localStorage.setItem(k,v),[key,bad]);
      await page.reload();await clickMail(page);await expected([],"unreadable, expired or changed scope");
    }
    await page.addInitScript(()=>Object.defineProperty(window,"localStorage",{get(){throw new Error("blocked")}}));
    await page.reload();await settings(page);await accept(page);
    await page.locator("section[aria-labelledby=statistics-title] [role=alert]").waitFor();await clickMail(page);
    await expected([],"no storage");
  } finally { await browser.close(); }
}

if(import.meta.url===pathToFileURL(process.argv[1]).href){
  for(const name of process.argv.slice(3).length ? process.argv.slice(3) : ["chromium","firefox","webkit"]){
    await check({chromium,firefox,webkit}[name],process.argv[2]);
    console.log(name,"PASS");
  }
}
