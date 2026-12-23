/* Private preview repository. No network, no analytics, no mutation of legacy storage. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.UniverseStore=factory()})(typeof self!=="undefined"?self:this,function(){
"use strict";
const KEY="almanac.universe.preview.v1",LEGACY="almanac.v1";
const fresh=()=>({v:1,settings:{mode:"natural",age:"teen",unit:"C",weekStart:"mon",theme:"system",quietMotion:false,showEstimates:true,showPhases:true,customSymptoms:[]},logs:{},rituals:{},universe:{companion:"Mochi",companionStyle:"sprout",showCompanion:true,showGarden:true,showComfort:true,palette:"rose",bookmarks:[],garden:[]}});
const clone=x=>JSON.parse(JSON.stringify(x));
const obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const validDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+"T00:00:00Z"))&&new Date(d+"T00:00:00Z").toISOString().slice(0,10)===d;
const bounded=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
function validate(raw){
 if(!obj(raw)||raw.v!==1||!obj(raw.logs)||Object.keys(raw.logs).length>50000)throw Error("Unsupported journal format");
 const d=clone(raw);for(const [day,l] of Object.entries(d.logs)){
  if(!validDate(day)||!obj(l))throw Error("Invalid entry date or value");
  for(const [k,min,max] of [["flow",0,4],["mood",1,5],["energy",1,5],["pain",0,3]])if(l[k]!=null&&!bounded(l[k],min,max))throw Error("Invalid "+k);
  if(l.sym!=null&&(!Array.isArray(l.sym)||l.sym.length>100||l.sym.some(s=>typeof s!=="string"||s.length>100)))throw Error("Invalid symptoms");
  if(l.note!=null&&(typeof l.note!=="string"||l.note.length>100000))throw Error("Invalid note");
  if(l.bbt!=null&&(!Number.isFinite(l.bbt)||l.bbt<30||l.bbt>45))throw Error("Invalid temperature");
  if(l.lh!=null&&!["neg","pos"].includes(l.lh))throw Error("Invalid LH observation");
  if(l.mucus!=null&&!["dry","sticky","creamy","watery","eggwhite"].includes(l.mucus))throw Error("Invalid mucus observation");
 }
 const base=fresh();d.settings={...base.settings,...(obj(d.settings)?d.settings:{})};d.rituals=obj(d.rituals)?d.rituals:{};d.universe={...base.universe,...(obj(d.universe)?d.universe:{})};
 if(!["natural","paused","hormonal"].includes(d.settings.mode))throw Error("Invalid mode");
 if(!["system","light","dark"].includes(d.settings.theme))throw Error("Invalid theme");
 if(!["teen","adult"].includes(d.settings.age)||!["C","F"].includes(d.settings.unit)||!["mon","sun"].includes(d.settings.weekStart))throw Error("Invalid tracking preference");
 if(!Array.isArray(d.settings.customSymptoms)||d.settings.customSymptoms.length>20||d.settings.customSymptoms.some(x=>typeof x!=="string"||x.length<1||x.length>60||x.trim()!==x)||new Set(d.settings.customSymptoms.map(x=>x.toLowerCase())).size!==d.settings.customSymptoms.length)throw Error("Invalid custom symptoms");
 if(!["rose","sage","lilac"].includes(d.universe.palette))d.universe.palette="rose";
 if(!Array.isArray(d.universe.bookmarks)||!d.universe.bookmarks.every(x=>typeof x==="string"))d.universe.bookmarks=[];
 if(!Array.isArray(d.universe.garden)||!d.universe.garden.every(x=>["daisy","fern","star"].includes(x)))d.universe.garden=[];
 if(typeof d.universe.companion!=="string"||d.universe.companion.length>30)d.universe.companion="Mochi";
 if(!["sprout","cloud","moon"].includes(d.universe.companionStyle))d.universe.companionStyle="sprout";
 for(const k of ["showCompanion","showGarden","showComfort"])if(typeof d.universe[k]!=="boolean")d.universe[k]=true;
 return d;
}
function create(storage){
 let data=fresh(),error=null,baseline=null,readable=false;
 function reload(){readable=false;try{baseline=storage.getItem(KEY);readable=true;data=baseline===null?fresh():validate(JSON.parse(baseline));error=null}catch(e){error="Preview storage could not be read. Restore a valid backup before editing."}return snapshot()}
 reload();
 function commit(next,recover=false){if(error&&!recover)throw Error(error);if(!readable||storage.getItem(KEY)!==baseline)throw Error("Journal changed in another tab or storage became unavailable. Reload before saving.");const candidate=validate(next),serialized=JSON.stringify(candidate);storage.setItem(KEY,serialized);baseline=serialized;data=candidate;error=null;return snapshot()}
 function erase(){if(!readable||storage.getItem(KEY)!==baseline)throw Error("Journal changed in another tab. Reload before clearing.");storage.removeItem(KEY);baseline=null;data=fresh();error=null;return snapshot()}
 function snapshot(){return clone(data)}
 function batch(changes){const next=snapshot();for(const [day,updates] of Object.entries(changes)){if(!validDate(day)||!obj(updates))throw Error("Invalid entry");const entry={...next.logs[day],...updates};for(const k of Object.keys(entry))if(entry[k]==null||entry[k]===""||(Array.isArray(entry[k])&&!entry[k].length))delete entry[k];if(Object.keys(entry).length)next.logs[day]=entry;else delete next.logs[day]}return commit(next)}
 function legacyPlan(){const raw=storage.getItem(LEGACY);if(!raw)throw Error("No existing journal found");const original=validate(JSON.parse(raw)),next=snapshot();let added=0,combined=0,conflicts=0;for(const [day,log] of Object.entries(original.logs)){if(!Object.hasOwn(next.logs,day)){next.logs[day]=log;added++;continue}const merged={...log,...next.logs[day]};for(const k of Object.keys(log))if(Object.hasOwn(next.logs[day],k)&&JSON.stringify(log[k])!==JSON.stringify(next.logs[day][k]))conflicts++;if(JSON.stringify(merged)!==JSON.stringify(next.logs[day]))combined++;next.logs[day]=merged}return {next,added,combined,conflicts,originalCount:Object.keys(original.logs).length}}
 function previewLegacy(){const {next,...summary}=legacyPlan();return summary}
 function mergeLegacy(){return commit(legacyPlan().next)}
 function preferences(settings,personal){const next=snapshot();next.settings={...next.settings,...settings};next.universe={...next.universe,...personal};return commit(next)}

 return {snapshot,batch,preferences,reload,erase,previewLegacy,mergeLegacy,get error(){return error},hasLegacy(){try{return !!storage.getItem(LEGACY)}catch{return false}},copyLegacy(){const raw=storage.getItem(LEGACY);if(!raw)throw Error("No existing journal found");return commit(validate(JSON.parse(raw)),true)},restore(raw){return commit(validate(JSON.parse(raw)),true)},export(){return JSON.stringify(data,null,2)},patch(day,changes){return batch({[day]:changes})},settings(changes){const next=snapshot();next.settings={...next.settings,...changes};return commit(next)},personalize(changes){const next=snapshot();next.universe={...next.universe,...changes};return commit(next)}};
}
return {create,validate,fresh,KEY,LEGACY};
});