const {chromium}=require("playwright");
const {spawn}=require("node:child_process");
const assert=require("node:assert/strict");
(async()=>{
 const server=spawn("python3",["-m","http.server","8776","--bind","127.0.0.1"],{stdio:"ignore"});let browser;
 const origin="http://127.0.0.1:8776";
 try{
  for(let i=0;i<50;i++){try{if((await fetch(origin+"/")).ok)break}catch{}await new Promise(r=>setTimeout(r,200))}
  browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
  const context=await browser.newContext({viewport:{width:320,height:844},reducedMotion:"reduce"});
  const root=await context.newPage();
  await root.goto(origin+"/");await root.waitForFunction(()=>!!window.__almanac);
  await root.waitForFunction(()=>new URL(navigator.serviceWorker.controller?.scriptURL||location.href).pathname==="/sw.js");
  const raw=await root.evaluate(()=>{const state={v:1,logs:{"2026-01-01":{note:"Synthetic original",flow:3},"2026-01-02":{mood:3}},settings:{}};localStorage.setItem("almanac.v1",JSON.stringify(state));return localStorage.getItem("almanac.v1")});
  await root.reload();await root.waitForFunction(()=>!!window.__almanac);
  assert.equal(await root.evaluate(()=>window.__almanac.data.logs["2026-01-01"].note),"Synthetic original");
  const preview=await context.newPage();await preview.goto(origin+"/universe/");await preview.waitForFunction(()=>!!window.__universe);
  await preview.waitForFunction(()=>new URL(navigator.serviceWorker.controller?.scriptURL||location.href).pathname==="/universe/sw.js");
  assert.equal(await preview.evaluate(()=>Object.keys(window.__universe.store.snapshot().logs).length),0);
  await preview.evaluate(()=>{const s=window.__universe.store;s.patch("2026-01-01",{note:"Synthetic preview"});s.mergeLegacy()});
  assert.deepEqual(await preview.evaluate(()=>window.__universe.store.snapshot().logs["2026-01-01"]),{note:"Synthetic preview",flow:3});
  assert.equal(await preview.evaluate(()=>window.__universe.store.snapshot().logs["2026-01-02"].mood),3);
  assert.equal(await preview.evaluate(()=>localStorage.getItem("almanac.v1")),raw);
  await preview.locator('nav [data-tab="log"]').click();
  const pain=preview.locator('.check-grid--pain');
  assert.equal(await pain.locator("button").count(),4);
  assert.equal(await pain.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(" ").length),4);
  assert.equal(await pain.locator('button').nth(2).locator('span').evaluate(el=>{const range=document.createRange();range.selectNodeContents(el);return range.getClientRects().length}),1);
  const saved=await preview.evaluate(()=>localStorage.getItem("almanac.universe.preview.v1"));
  const cacheKeys=await root.evaluate(()=>caches.keys());
  assert.ok(cacheKeys.some(k=>k.startsWith("almanac-")));
  assert.ok(cacheKeys.some(k=>k.startsWith("little-universe-preview-")));
  await context.setOffline(true);
  await root.reload({waitUntil:"domcontentloaded"});await root.waitForFunction(()=>!!window.__almanac);
  assert.equal(await root.evaluate(()=>window.__almanac.data.logs["2026-01-01"].note),"Synthetic original");
  await preview.reload({waitUntil:"domcontentloaded"});await preview.waitForFunction(()=>!!window.__universe);
  assert.equal(await preview.evaluate(()=>window.__universe.store.snapshot().logs["2026-01-01"].note),"Synthetic preview");
  await context.setOffline(false);
  // Simulate removing only the preview worker and its cache, not the journal.
  await preview.close();
  await root.evaluate(async()=>{for(const r of await navigator.serviceWorker.getRegistrations())if(new URL(r.scope).pathname==="/universe/")await r.unregister();for(const key of await caches.keys())if(key.startsWith("little-universe-preview-"))await caches.delete(key)});
  assert.equal(await root.evaluate(async()=> (await navigator.serviceWorker.getRegistrations()).some(r=>new URL(r.scope).pathname==="/universe/")),false);
  await context.setOffline(true);await root.reload({waitUntil:"domcontentloaded"});await root.waitForFunction(()=>!!window.__almanac);
  assert.equal(await root.evaluate(()=>localStorage.getItem("almanac.v1")),raw);
  assert.equal(await root.evaluate(()=>localStorage.getItem("almanac.universe.preview.v1")),saved);
  assert.ok((await root.evaluate(()=>caches.keys())).some(k=>k.startsWith("almanac-")));
  await context.close();console.log("Same-origin original/preview coexistence, import precedence, offline reload, narrow pain layout and rollback passed");
 }finally{if(browser)await browser.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
