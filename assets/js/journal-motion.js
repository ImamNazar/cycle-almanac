/* One scroll scheduler for all chapters. No scroll hijacking, no continuous animation loop. */
(() => {
  "use strict";
  const root=document.documentElement, reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  let pending=0;
  function update(){
    pending=0;
    const quiet=reduced.matches||document.body.classList.contains("quiet-motion")||document.hidden;
    const top=Math.max(0,window.scrollY||0);
    const range=Math.max(1,root.scrollHeight-window.innerHeight);
    root.style.setProperty("--journal-scroll",quiet?"0px":Math.min(240,top).toFixed(2)+"px");
    root.style.setProperty("--journal-atmosphere-scroll",quiet?"0px":(Math.min(1,top/range)*600).toFixed(2)+"px");
  }
  function schedule(){if(!pending)pending=requestAnimationFrame(update);}
  window.addEventListener("scroll",schedule,{passive:true});
  window.addEventListener("resize",schedule,{passive:true});
  window.addEventListener("pageshow",schedule);
  document.addEventListener("visibilitychange",schedule);
  if(reduced.addEventListener)reduced.addEventListener("change",schedule);else reduced.addListener(schedule);
  new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:["class","data-view","data-theme"]});
  if(typeof ResizeObserver==="function")new ResizeObserver(schedule).observe(document.querySelector("#main"));
  schedule();
})();