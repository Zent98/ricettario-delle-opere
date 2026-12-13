(()=>{'use strict';
const el=(t,s)=>{const n=document.createElement(t);if(s)n.textContent=s;return n};const btn=(s,f)=>{const n=el('button',s);n.type='button';n.onclick=f;return n};
const norm=x=>String(x??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
function open(kind){if(document.querySelector('#protectedApp').hidden)return;const d=el('dialog');d.className='personal130 loreSearch200';
const data=kind==='ability'?rulesIndex200.filter(r=>r.kind==='Abilità').map(r=>({label:r.title+' · '+r.group,fields:[['PX',String(r.px)],['Effetto',r.description]],source:()=>window.openManualPage200(r.tome,r.page)})):[
...RECIPES.map(r=>({label:(r.discovered?r.name:'Da provare · #'+r.id)+' · '+r.type+' · '+r.level,fields:[['Stato',recipeTheory(r)?'Teoria':r.discovered?'Scoperta':'Sconosciuta'],['Effetto',r.effect],['Extra',r.extra],...(advanced120?[['Composizione',(r.parts||[]).join(' · ')],['Scuola',r.school]]:[])],source:()=>revealRecipe120(r,false)})),
...ALIUM.map(r=>({label:(r.name||'Combinazione senza nome · #'+r.id)+' · Alium',fields:[['Stato',r.theory?'Teoria':r.complete?'Scoperta':'Incompleta'],['Effetto',r.theory?'Non confermato':r.effect],['Generazione',r.gen],...(advanced120?[['Componenti',(r.ingredients||[]).join(' · ')],['Elementi',(r.elements||[]).join(' · ')],['Note',r.note]]:[])],source:()=>revealRecipe120(r,true)}))];
if(kind!=='ability')data.sort((a,b)=>a.label.localeCompare(b.label,'it'));d.append(el('h2',kind==='ability'?'Confronta abilità':'Confronta opere'));const selections=[],result=el('div');
for(const name of ['Prima voce','Seconda voce']){const l=el('label',name),q=el('input'),s=el('select'),hint=el('small');q.type='search';q.placeholder='Cerca '+name.toLowerCase();q.setAttribute('aria-label','Cerca '+name.toLowerCase());s.setAttribute('aria-label',name);
function filter(){const chosen=s.value,words=norm(q.value).trim().split(/\s+/).filter(Boolean);s.replaceChildren(new Option('Seleziona',''));let count=0;data.forEach((x,i)=>{if(words.every(w=>norm(x.label).includes(w))||String(i)===chosen){s.add(new Option(x.label,String(i)));count++}});s.value=chosen;hint.textContent=count+' voci';}
q.oninput=filter;s.onchange=draw;l.append(q,s,hint);d.append(l);selections.push(s);filter()}
function draw(){result.replaceChildren();for(const s of selections){if(s.value==='')continue;const x=data[Number(s.value)];if(!x)continue;const box=el('article');box.className='panel';box.append(el('h3',x.label));for(const [k,v] of x.fields)box.append(el('p',k+': '+(v??'Non definito')));box.append(btn(kind==='ability'?'Apri nel Tomo II':'Apri ricetta',()=>{d.close();x.source()}));result.append(box)}}
d.append(result,btn('Chiudi',()=>d.close()));d.onclose=()=>d.remove();document.querySelector('#protectedApp').append(d);d.showModal()}
window.compare200=open;
const old=render;render=function(){old();if(tab==='recipes'){const b=btn('Confronta opere',()=>open('recipe'));b.className='action120';const host=main.querySelector('.screen');if(host)host.insertBefore(b,host.children[1]||null)}};
})();
