// Offline PDFs are user-imported, never embedded in the public GitHub bundle.
(()=>{'use strict';
const el=(t,s)=>{const n=document.createElement(t);if(s)n.textContent=s;return n};
function db(){return new Promise((resolve,reject)=>{const r=indexedDB.open('ravnash-manuals200',1);r.onupgradeneeded=()=>r.result.createObjectStore('manuals');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function op(mode,fn){const d=await db();try{return await new Promise((resolve,reject)=>{const t=d.transaction('manuals',mode),r=fn(t.objectStore('manuals'));t.oncomplete=()=>resolve(r.result);t.onabort=t.onerror=()=>reject(t.error||r.error)})}finally{d.close()}}
window.manualsPanel200=function(){const panel=el('section');panel.className='panel';panel.append(el('h3','I tre Tomi — lettura offline'),el('p','Importa una volta i PDF ufficiali su questo dispositivo. Rimangono disponibili senza rete; nessun caricamento sul server.'));const link=el('a','Scarica i manuali dal sito ufficiale');link.href='https://www.bollaverdelive.it/regolamento-gioco';link.target='_blank';link.rel='noopener';panel.append(link);
for(const [n,title] of [[1,'Tomo I — Regole fondamentali'],[2,'Tomo II — Regole avanzate'],[3,'Tomo III — Ambientazione']]){
const row=el('div'),status=el('p'),input=el('input'),open=el('button','Leggi PDF'),remove=el('button','Rimuovi copia locale');input.type='file';input.accept='application/pdf,.pdf';input.setAttribute('aria-label','Importa '+title);open.disabled=remove.disabled=true;const key='tomo-'+n;
async function refresh(){try{const f=await op('readonly',s=>s.get(key));status.textContent=f?'Disponibile offline: '+f.name:'Non importato';open.disabled=remove.disabled=!f}catch(e){status.textContent='Memoria locale non disponibile'}}
input.onchange=async()=>{try{const f=input.files[0];if(!f)return;if(f.size>100*1024*1024||await f.slice(0,5).text()!=='%PDF-')throw Error('PDF non valido o oltre 100 MB');await op('readwrite',s=>s.put(f,key));await refresh()}catch(e){status.textContent=e.message}finally{input.value=''}};
remove.onclick=async()=>{try{await op('readwrite',s=>s.delete(key));await refresh()}catch(e){status.textContent=e.message}};
open.onclick=async()=>{try{const f=await op('readonly',s=>s.get(key));if(!f)throw Error('File non disponibile');const url=URL.createObjectURL(f),d=el('dialog');d.className='personal130';const close=el('button','Chiudi'),fallback=el('a','Apri con il lettore PDF del dispositivo');fallback.href=url;fallback.target='_blank';fallback.rel='noopener';const frame=el('iframe');frame.src=url;frame.title=title;frame.style.cssText='width:100%;height:65vh;border:0';close.onclick=()=>d.close();d.onclose=()=>{d.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)};d.append(close,fallback,frame);document.querySelector('#protectedApp').append(d);d.showModal()}catch(e){status.textContent=e.message}};
row.append(el('strong',title),status,input,open,remove);panel.append(row);refresh()
}return panel};
})();
