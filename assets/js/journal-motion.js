/* Scroll-linked depth: one passive scheduler; ambient loops are CSS-only. */
(() => {
"use strict";
const root=document.documentElement,reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
let frame=0;
function update(){
 frame=0;
 const quiet=reduced.matches||document.body.classList.contains("quiet-motion")||document.hidden;
 const y=Math.max(0,window.scrollY||0),range=Math.max(1,root.scrollHeight-innerHeight);
 const p=Math.min(1,y/range);
 root.style.setProperty("--journal-scroll",quiet?"0px":Math.min(y,innerHeight).toFixed(2)+"px");
 root.style.setProperty("--journal-atmosphere-scroll",quiet?"0px":(p*innerHeight).toFixed(2)+"px");
 root.style.setProperty("--world-far-y",quiet?"0px":(-p*innerHeight*.10).toFixed(2)+"px");
 root.style.setProperty("--world-mid-y",quiet?"0px":(-p*innerHeight*.27).toFixed(2)+"px");
 root.style.setProperty("--world-near-y",quiet?"0px":(-p*innerHeight*.49).toFixed(2)+"px");
 root.style.setProperty("--world-air-y",quiet?"0px":(-p*innerHeight*.16).toFixed(2)+"px");
}
function schedule(){if(!frame)frame=requestAnimationFrame(update)}
window.addEventListener("scroll",schedule,{passive:true});
window.addEventListener("resize",schedule,{passive:true});
window.addEventListener("pageshow",schedule);
document.addEventListener("visibilitychange",()=>{document.body.classList.toggle("world-paused",document.hidden);schedule()});
if(reduced.addEventListener)reduced.addEventListener("change",schedule);else reduced.addListener(schedule);
new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:["class","data-view","data-theme"]});
if(typeof ResizeObserver==="function")new ResizeObserver(schedule).observe(document.querySelector("#main"));
schedule();
})();