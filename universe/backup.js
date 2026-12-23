/* Optional encrypted export. Uses native Web Crypto; no network or stored passwords.
   Browser journal itself remains plaintext localStorage. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.UniverseBackup=factory()})(typeof self!=="undefined"?self:this,function(){
"use strict";
const FORMAT="almanac-encrypted-backup",VERSION=1,ITERATIONS=600000,MAX=15000000;
const enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true});
function available(){return !!globalThis.crypto?.subtle}
function bytes64(bytes){let out="";for(let i=0;i<bytes.length;i+=8192)out+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(out)}
function from64(s){if(typeof s!=="string"||s.length>MAX||!(/^[A-Za-z0-9+/]*={0,2}$/).test(s))throw Error("Invalid encrypted backup");return Uint8Array.from(atob(s),c=>c.charCodeAt(0))}
function validatePassword(pass){if(typeof pass!=="string"||pass.length<12||pass.length>1024)throw Error("Use a passphrase of at least 12 characters (maximum 1024).")}
async function key(pass,salt){if(!available())throw Error("Encrypted backups require HTTPS or localhost.");validatePassword(pass);const raw=await crypto.subtle.importKey("raw",enc.encode(pass),"PBKDF2",false,["deriveKey"]);return crypto.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt,iterations:ITERATIONS},raw,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}
const aad=enc.encode(FORMAT+":"+VERSION+":"+ITERATIONS);
async function encrypt(json,pass){if(typeof json!=="string"||json.length>MAX)throw Error("Backup is too large.");if(!available())throw Error("Encrypted backups require HTTPS or localhost.");const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),k=await key(pass,salt),cipher=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:aad,tagLength:128},k,enc.encode(json)));const result=JSON.stringify({format:FORMAT,v:VERSION,kdf:"PBKDF2-SHA256",iterations:ITERATIONS,cipher:"AES-256-GCM",salt:bytes64(salt),iv:bytes64(iv),data:bytes64(cipher)});if(result.length>MAX)throw Error("Encrypted backup is too large to restore.");return result}
async function decrypt(raw,pass){if(typeof raw!=="string"||raw.length>MAX)throw Error("Backup is too large.");let envelope;try{envelope=JSON.parse(raw)}catch{throw Error("Invalid encrypted backup")}if(!envelope||envelope.format!==FORMAT||envelope.v!==VERSION||envelope.kdf!=="PBKDF2-SHA256"||envelope.iterations!==ITERATIONS||envelope.cipher!=="AES-256-GCM")throw Error("Unsupported encrypted backup format");const salt=from64(envelope.salt),iv=from64(envelope.iv),cipher=from64(envelope.data);if(salt.length!==16||iv.length!==12||cipher.length<16)throw Error("Invalid encrypted backup");const k=await key(pass,salt);try{return dec.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv,additionalData:aad,tagLength:128},k,cipher))}catch{throw Error("Incorrect passphrase or damaged encrypted backup. No records were changed.")}}
function isEncrypted(raw){try{return JSON.parse(raw)?.format===FORMAT}catch{return false}}
return {available,encrypt,decrypt,isEncrypted};
});