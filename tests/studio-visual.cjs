const {chromium}=require("playwright");
const {spawn}=require("node:child_process");
const fs=require("node:fs");
const assert=require("node:assert/strict");
(async()=>{const server=spawn("python3",["-m","http.server","8766","--bind","127.0.0.1"],{stdio:"ignore"});let browser;try{for(let i=0;i<40;i++){try{if((await fetch("http://127.0.0.1:8766/")).ok)break}catch{}await new Promise(r=>setTimeout(r,250));}
browser=await chromium.launch({headless:true,args:["--no-sandbox"]});fs.mkdirSync("studio-screenshots",{recursive:true});
for(const width of [320,390,768,1280]){const context=await browser.newContext({viewport:{width,height:844},reducedMotion:"reduce"});const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));await page.goto("http://127.0.0.1:8766/");await page.waitForFunction(()=>!!window.__almanac);await page.locator('[data-action="finish-onboarding"]').click();
for(const theme of ["light","dark"]){await page.locator('button[aria-label="Open settings"]').click();await page.locator("#setting-theme").selectOption(theme);await page.locator('[data-action="save-settings"]').click();assert.equal(await page.locator("body").getAttribute("data-theme"),theme);
for(const tab of ["today","calendar","log","insights","discover"]){await page.locator('.bottom-nav [data-tab="'+tab+'"]').click();await page.evaluate(()=>document.fonts.ready);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+" "+theme+" "+tab+" overflow");await page.screenshot({path:"studio-screenshots/"+width+"-"+theme+"-"+tab+".png",fullPage:true,animations:"disabled"});}}
await page.locator('.bottom-nav [data-tab="log"]').click();const info=page.locator(".symptom-info").first();const before=await page.evaluate(()=>JSON.stringify(window.__almanac.data.logs));await info.click();assert.ok(await page.locator("#dialog").evaluate(d=>d.open));await page.keyboard.press("Escape");assert.equal(await page.evaluate(()=>JSON.stringify(window.__almanac.data.logs)),before);
await page.locator('.bottom-nav [data-tab="discover"]').click();await page.locator('[data-category="Tracking guides"][data-action="topic-filter"]').click();assert.ok(await page.locator(".discover-card:visible").count()>0);assert.equal(await page.locator('.discover-card:visible:not([data-category="Tracking guides"])').count(),0);await page.locator("#discover-search").fill("zzzz");assert.equal(await page.locator(".discover-card:visible").count(),0);
await page.reload();await page.waitForFunction(()=>!!window.__almanac);assert.equal(await page.locator("body").getAttribute("data-theme"),"dark");
if(width===390){await page.locator('.bottom-nav [data-tab="today"]').click();const world=page.locator(".bloom-world");assert.equal(await world.count(),1);assert.ok(await world.evaluate(e=>e.classList.contains("bloom-world-neutral")));const journalBefore=await page.evaluate(()=>JSON.stringify(window.__almanac.data.logs));const lantern=page.locator('[data-play="lantern"]'),visitor=page.locator('[data-play="visitor"]');await lantern.click();assert.equal(await lantern.getAttribute("aria-pressed"),"true");assert.ok(await world.evaluate(e=>e.classList.contains("play-lantern-on")));await lantern.click();assert.equal(await lantern.getAttribute("aria-pressed"),"false");await visitor.click();assert.equal(await visitor.getAttribute("aria-pressed"),"true");await visitor.click();assert.equal(await visitor.getAttribute("aria-pressed"),"false");await page.locator('[data-play="flowers"]').click();assert.ok(await world.evaluate(e=>e.classList.contains("play-flowers")));assert.equal(await world.locator(".bloom-creature").evaluate(e=>getComputedStyle(e).animationName),"none");assert.notEqual(await world.locator(".bloom-night-sky").evaluate(e=>getComputedStyle(e).display),"none");assert.equal(await page.evaluate(()=>JSON.stringify(window.__almanac.data.logs)),journalBefore);assert.equal(await page.locator(".studio-petals").evaluate(e=>getComputedStyle(e).display),"none");await page.locator('button[aria-label="Open settings"]').click();await page.locator("#setting-botanical").uncheck();await page.locator('[data-action="save-settings"]').click();assert.ok(await page.locator("body").evaluate(e=>e.classList.contains("no-botanical")));assert.equal(await page.locator("body").evaluate(e=>getComputedStyle(e,"::before").display),"none");await page.reload();await page.waitForFunction(()=>!!window.__almanac);assert.ok(await page.locator("body").evaluate(e=>e.classList.contains("no-botanical")));await page.locator('button[aria-label="Open settings"]').click();await page.locator("#setting-botanical").check();await page.locator('[data-action="save-settings"]').click();assert.equal(await page.locator("body").evaluate(e=>getComputedStyle(e,"::before").pointerEvents),"none");await page.locator('button[aria-label="Open settings"]').click();await page.locator('[data-action="start-demo"]').click();for(const tab of ["today","calendar","log","insights","discover"]){await page.locator('.bottom-nav [data-tab="'+tab+'"]').click();await page.screenshot({path:"studio-screenshots/390-dark-sample-"+tab+".png",fullPage:true,animations:"disabled"});}await page.locator('.bottom-nav [data-tab="insights"]').click();const chart=page.locator('[data-action="chart-detail"]').first();await chart.click();assert.equal(await chart.getAttribute("aria-pressed"),"true");await page.locator('[data-action="exit-demo"]').click();}assert.deepEqual(errors,[]);await context.close();}
const motion=await browser.newContext({viewport:{width:390,height:844},reducedMotion:"no-preference"});const mp=await motion.newPage();const motionErrors=[];mp.on("pageerror",e=>motionErrors.push(e.message));await mp.goto("http://127.0.0.1:8766/");await mp.waitForFunction(()=>!!window.__almanac);await mp.locator('[data-action="finish-onboarding"]').click();await mp.locator('.bottom-nav [data-tab="today"]').click();await mp.locator('[data-action="companion"]').click();await mp.waitForFunction(()=>document.querySelectorAll(".bloom-physics path").length===12);assert.equal(await mp.locator(".bloom-physics path").first().evaluate(e=>getComputedStyle(e).animationName),"none");await mp.waitForFunction(()=>!document.querySelector(".companion-wave"));await mp.waitForFunction(()=>!document.querySelector(".bloom-physics"));await mp.locator('[data-play="flowers"]').click();await mp.waitForFunction(()=>document.querySelectorAll(".bloom-physics path").length===16);await mp.locator('[data-play="flowers"]').click();assert.equal(await mp.locator(".bloom-physics").count(),1);await mp.locator('.bottom-nav [data-tab="calendar"]').click();await mp.waitForFunction(()=>!document.querySelector(".bloom-physics"));await mp.waitForFunction(()=>!document.querySelector("#main.view-arrival"));
// Living Journal: distinct chapter scenes, independent depth and stable foreground.
const chapterScenes=new Set();
for(const chapter of ["today","calendar","log","insights","discover"]){
 await mp.locator('.bottom-nav [data-tab="'+chapter+'"]').click();
 const scene=mp.locator(".journal-scene");
 assert.equal(await scene.count(),1);
 chapterScenes.add(await scene.innerHTML());
 assert.equal(await scene.locator(".depth-far,.depth-mid,.depth-near").count(),3);
 assert.equal(await mp.locator("#journal-atmosphere").getAttribute("data-chapter"),chapter);
 assert.equal(await scene.evaluate(e=>getComputedStyle(e).pointerEvents),"none");
 await mp.evaluate(()=>window.scrollTo(0,0));
 await mp.waitForFunction(()=>parseFloat(document.documentElement.style.getPropertyValue("--journal-scroll"))===0);
 await mp.evaluate(()=>window.scrollTo(0,180));
 await mp.waitForFunction(()=>parseFloat(document.documentElement.style.getPropertyValue("--journal-scroll"))>0);
 const transforms=await scene.locator(".depth-far,.depth-mid,.depth-near").evaluateAll(nodes=>nodes.map(e=>getComputedStyle(e).transform));
 assert.equal(new Set(transforms).size,3,"Depth layers move at independent speeds");
 assert.equal(await mp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
}
assert.equal(chapterScenes.size,5);
// Verify the persistent world itself, not merely motion on the small chapter header.
const world=mp.locator("#journal-atmosphere");
const worldScenes=new Set();
for(const chapter of ["today","calendar","log","insights","discover"]){
 await mp.locator('.bottom-nav [data-tab="'+chapter+'"]').click();
 await mp.waitForFunction(ch=>document.querySelector("#journal-atmosphere").dataset.chapter===ch,chapter);
 worldScenes.add(await world.innerHTML());
 assert.equal(await world.locator(".immersive-landscape").count(),1);
 assert.equal(await world.evaluate(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.position==="fixed"&&s.opacity==="1"&&s.maskImage==="none"&&s.pointerEvents==="none"&&r.width>=innerWidth-1&&r.height>=innerHeight-1}),true,"Unmasked viewport world");
 assert.equal(await world.locator(".world-particle").count(),12);
 assert.notEqual(await world.locator(".world-sway").first().evaluate(e=>getComputedStyle(e).animationName),"none");
 await mp.evaluate(()=>window.scrollTo(0,0));
 await mp.waitForFunction(()=>parseFloat(document.documentElement.style.getPropertyValue("--world-near-y"))===0);
 await mp.screenshot({path:"studio-screenshots/390-world-"+chapter+"-top.png",animations:"disabled"});
 await mp.evaluate(()=>window.scrollTo(0,Math.max(1,document.documentElement.scrollHeight-innerHeight)*.65));
 await mp.waitForFunction(()=>Math.abs(parseFloat(document.documentElement.style.getPropertyValue("--world-near-y")))>180);
 const depth=await world.locator(".depth-far,.depth-mid,.depth-near").evaluateAll(nodes=>nodes.map(e=>new DOMMatrix(getComputedStyle(e).transform).m42));
 assert.ok(Math.abs(depth[2]-depth[0])>=100,"Visible foreground/background depth separation");
 assert.ok(Math.abs(depth[2])>Math.abs(depth[1])&&Math.abs(depth[1])>Math.abs(depth[0]));
 await mp.screenshot({path:"studio-screenshots/390-world-"+chapter+"-scroll.png",animations:"disabled"});
 assert.equal(await mp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
}
assert.equal(worldScenes.size,5);
await mp.locator('button[aria-label="Open settings"]').click();
await mp.locator("#setting-theme").selectOption("dark");
await mp.locator('[data-action="save-settings"]').click();
assert.notEqual(await world.locator(".world-stars").evaluate(e=>getComputedStyle(e).display),"none");
assert.equal(await world.locator(".world-sun").evaluate(e=>getComputedStyle(e).display),"none");
await mp.screenshot({path:"studio-screenshots/390-world-dark.png",animations:"disabled"});
await mp.emulateMedia({reducedMotion:"reduce"});
await mp.waitForFunction(()=>parseFloat(document.documentElement.style.getPropertyValue("--journal-scroll"))===0);
assert.equal(await mp.locator(".journal-scene .depth-near").evaluate(e=>getComputedStyle(e).transform),"none");
assert.equal(await world.locator(".depth-near").evaluate(e=>getComputedStyle(e).transform),"none");
assert.equal(await world.locator(".world-particle").first().evaluate(e=>getComputedStyle(e).animationName),"none");
await mp.emulateMedia({reducedMotion:"no-preference"});
await mp.locator('button[aria-label="Open settings"]').click();
await mp.locator("#setting-motion").check();
await mp.locator('[data-action="save-settings"]').click();
assert.equal(await mp.locator(".journal-scene .depth-near").evaluate(e=>getComputedStyle(e).transform),"none");
assert.equal(await world.locator(".depth-near").evaluate(e=>getComputedStyle(e).transform),"none");
assert.equal(await world.locator(".world-sway").first().evaluate(e=>getComputedStyle(e).animationName),"none");
assert.deepEqual(motionErrors,[]);await motion.close();
// Record actual browser interaction (not a simulated diagram) at mobile and desktop widths.
for(const width of [390,1280]){
 const ctx=await browser.newContext({viewport:{width,height:844},reducedMotion:"no-preference",recordVideo:{dir:"studio-screenshots",size:{width,height:844}}});
 const pg=await ctx.newPage();const errors=[];pg.on("pageerror",e=>errors.push(e.message));
 await pg.goto("http://127.0.0.1:8766/");await pg.waitForFunction(()=>!!window.__almanac);
 await pg.locator('[data-action="finish-onboarding"]').click();
 for(const chapter of ["today","calendar","log","insights","discover"]){
  await pg.locator('.bottom-nav [data-tab="'+chapter+'"]').click();
  await pg.waitForFunction(ch=>document.querySelector("#journal-atmosphere").dataset.chapter===ch,chapter);
  assert.equal(await pg.locator(".world-canopy-sway").count(),2);
  assert.equal(await pg.locator("#main > .world-passage").count(),1,"Each chapter has one scenic interlude");
  await pg.waitForTimeout(750);
  const end=await pg.evaluate(()=>Math.max(0,document.documentElement.scrollHeight-innerHeight)*.68);
  await pg.evaluate(async end=>{const start=performance.now();await new Promise(resolve=>{function tick(now){const p=Math.min(1,(now-start)/1500);window.scrollTo(0,end*(.5-.5*Math.cos(Math.PI*p)));if(p<1)requestAnimationFrame(tick);else resolve()}requestAnimationFrame(tick)})},end);
  await pg.waitForTimeout(500);
  assert.ok(await pg.evaluate(()=>Math.abs(parseFloat(document.documentElement.style.getPropertyValue("--world-near-y")))>160));
  assert.equal(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
 }
 assert.deepEqual(errors,[]);
 const video=pg.video();await ctx.close();await video.saveAs("studio-screenshots/immersive-motion-"+width+".webm");await video.delete();
}
console.log("Studio visual acceptance capture passed");}finally{if(browser)await browser.close();server.kill();}})().catch(e=>{console.error(e);process.exitCode=1});
