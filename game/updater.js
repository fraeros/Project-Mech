// Aggiornamento automatico di Project Mech (solo nell'app Android).
// Confronta il manifest pubblicato su GitHub con la versione installata, scarica solo i file cambiati
// rispetto a quelli dentro l'APK, ne verifica l'impronta SHA-1 e li attiva al prossimo riavvio.
(async function(){if(window.__pmu||!window.PMNative)return;window.__pmu=1;
const B='https://raw.githubusercontent.com/fraeros/project-mech/main/game/',APK=+PMNative.appVersion()||0;
const box=(h,btn,fn)=>{let el=document.getElementById('pmUpd');if(!el){el=document.createElement('div');el.id='pmUpd';el.style.cssText='position:fixed;left:50%;bottom:10px;transform:translateX(-50%);z-index:9999;background:rgba(8,14,12,.95);border:1px solid #8dffb4;color:#dfe9e3;font:600 13px/1.35 "Chakra Petch",sans-serif;padding:8px 12px;border-radius:6px;display:flex;gap:10px;align-items:center;max-width:92vw;box-shadow:0 4px 18px rgba(0,0,0,.6)';document.body.appendChild(el)}
 el.innerHTML='';const sp=document.createElement('span');sp.textContent=h;el.appendChild(sp);
 if(btn){const b=document.createElement('button');b.textContent=btn;b.style.cssText='background:#8dffb4;color:#07100c;border:0;padding:6px 10px;font:700 12px sans-serif;border-radius:4px;flex:none';b.onclick=e=>{e.stopPropagation();fn()};el.appendChild(b)}
 const x=document.createElement('button');x.textContent='✕';x.style.cssText='background:none;border:0;color:#9ab;font-size:15px;flex:none';x.onclick=e=>{e.stopPropagation();el.remove()};el.appendChild(x)};
try{
 const get=u=>fetch(u,{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null);
 const [rm,cur,bun]=await Promise.all([get(B+'manifest.json?t='+Date.now()),get('version.json'),get('bundle.json')]);
 if(!rm||!bun)return;
 if(rm.apk&&rm.apk.code>APK){box('Nuova versione dell\'app disponibile ('+rm.apk.name+').','Scarica',()=>PMNative.openUrl(rm.apk.url));if(rm.minApk&&rm.minApk>APK)return}
 if(!(rm.v>((cur&&cur.v)||0))||(rm.minApk&&rm.minApk>APK))return;
 const need=Object.keys(rm.files).filter(p=>bun.files[p]!==rm.files[p]),dir='v'+rm.v+'/';let n=0;
 for(const p of need){box('Aggiornamento del gioco… '+(++n)+'/'+need.length);
  const buf=await fetch(B+p+'?h='+rm.files[p],{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('download '+p);return r.arrayBuffer()});
  const h=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1',buf))).map(b=>b.toString(16).padStart(2,'0')).join('');
  if(h!==rm.files[p])throw new Error('impronta '+p);
  const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));
  if(!PMNative.writeFile(dir+p,btoa(s)))throw new Error('scrittura '+p)}
 const vj=JSON.stringify({v:rm.v,name:rm.name||''});
 if(!PMNative.writeFile(dir+'version.json',btoa(unescape(encodeURIComponent(vj)))))throw new Error('scrittura version');
 PMNative.setCurrent('v'+rm.v);
 box('Gioco aggiornato'+(rm.name?' a '+rm.name:'')+'.'+(rm.note?' '+rm.note:''),'Riavvia',()=>location.reload());
}catch(e){console.warn('updater',e);const el=document.getElementById('pmUpd');if(el)el.remove()}})();
