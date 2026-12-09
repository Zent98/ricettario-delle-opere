(() => {
'use strict';
const api=()=>window.loreAPI200;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n};
const button=(text,action)=>{const b=el('button',text,'action120');b.type='button';b.onclick=action;return b};
let unread=0,owner=null,stamp=0;
function badge(host){if(!host)return;host.querySelector('.featureBadge208')?.remove();if(api()?.admin()&&unread){const b=el('span','!','featureBadge208');b.title=unread+' suggerimenti non letti';b.setAttribute('aria-label',b.title);host.append(b)}}
function paint(){badge(document.querySelector('[data-tab="settings"]'));badge(document.querySelector('#featureSettings208>summary'))}
function reset(){stamp++;owner=null;unread=0;paint()}
function setCount(n,uid){if(api()?.uid()!==uid||!api()?.admin())return;owner=uid;unread=Math.max(0,Number(n)||0);paint()}
async function refresh(){if(!api()?.admin()||!api()?.online()){reset();return}const uid=api().uid(),s=++stamp;try{const data=await api().call('loreRead200',{feature208:'count'});if(s===stamp&&Number.isInteger(data?.unread))setCount(data.unread,uid)}catch{/* Keep the last confirmed badge during a temporary outage. */}}
function mount(){
 const exit=document.querySelector('#exitAccount');if(!exit||document.querySelector('#featureSettings208'))return;
 const uid=api()?.uid(),admin=!!api()?.admin();
 if(owner!==uid){unread=0;owner=uid}
 const fold=el('details',null,'featureSettings208');fold.id='featureSettings208';
 fold.append(el('summary','Consiglia una feature'));const content=el('div',null,'featureContent208');fold.append(content);exit.before(fold);
 const status=el('p',null,'muted');status.setAttribute('role','status');
 const form=el('form');const title=el('input');title.required=true;title.maxLength=100;title.placeholder='Titolo del suggerimento';title.setAttribute('aria-label','Titolo del suggerimento');
 const body=el('textarea');body.required=true;body.maxLength=2000;body.placeholder='Descrivi cosa vorresti aggiungere o migliorare…';body.setAttribute('aria-label','Descrizione del suggerimento');
 const send=el('button','Invia suggerimento','action120');send.type='submit';let operation=null;
 form.append(el('p','Il tuo messaggio sarà visibile soltanto all’amministratore dell’app. L’invio richiede una connessione.'),title,body,send,status);content.append(form);
 for(const input of [title,body])input.addEventListener('input',()=>{operation=null});
 form.onsubmit=async e=>{e.preventDefault();if(!api()?.online()){status.textContent='Connettiti per inviare il suggerimento.';return}if(!title.value.trim()||!body.value.trim()){status.textContent='Compila entrambi i campi.';return}
  operation=operation||crypto.randomUUID();send.disabled=title.disabled=body.disabled=true;status.textContent='Invio…';try{const r=await api().call('loreWrite200',{feature208:'submit',title:title.value,body:body.value,operation});if(!r?.id)throw Error('Aggiorna il servizio Apps Script alla RC7.2.');if(api().uid()!==uid)return;title.value=body.value='';operation=null;status.textContent='Suggerimento inviato!';if(admin)await load(0)}catch(e){status.textContent='Invio non riuscito: '+e.message}finally{send.disabled=title.disabled=body.disabled=false}
 };
 let load=async()=>{};
 if(admin){
  const list=el('div',null,'featureList208'),msg=el('p',null,'muted');msg.setAttribute('role','status');
  content.prepend(el('h3','Suggerimenti ricevuti'),button('Aggiorna elenco',()=>load(0)),msg,list,el('h3','Invia un suggerimento'));
  let request=0;
  load=async(offset=0)=>{const n=++request;if(!api()?.admin()||!api()?.online()){msg.textContent='Connettiti per consultare i suggerimenti.';return}msg.textContent='Caricamento…';
   try{const data=await api().call('loreRead200',{feature208:'list',offset});if(n!==request||!fold.isConnected||api().uid()!==uid||!api().admin())return;if(!Array.isArray(data?.rows))throw Error('Aggiorna il servizio Apps Script alla RC7.2.');stamp++;setCount(data.unread,uid);if(!offset)list.replaceChildren();list.querySelector('.featureMore208')?.remove();msg.textContent=data.unread?data.unread+' da leggere':'Nessun nuovo suggerimento';
    if(!data.rows.length&&!offset)list.append(el('p','Nessun suggerimento ricevuto.'));
    for(const r of data.rows){const box=el('details',null,'featureEntry208'),head=el('summary',r.title),info=el('small',(r.author||r.email||'Utente')+(r.email&&r.email!==r.author?' · '+r.email:'')+' · '+new Date(r.date).toLocaleString('it-IT'));const text=el('p',r.body,'featureBody208');box.append(head,info,text);if(!r.readAt){head.append(el('span','!','featureBadge208'));const mark=button('Segna come letto',async()=>{mark.disabled=true;try{const result=await api().call('loreWrite200',{feature208:'read',id:r.id});if(api().uid()!==uid||!api().admin())return;stamp++;setCount(result.unread,uid);head.querySelector('.featureBadge208')?.remove();mark.remove();msg.textContent=result.unread?result.unread+' da leggere':'Nessun nuovo suggerimento'}catch(e){mark.disabled=false;msg.textContent=e.message}});box.append(mark)}list.append(box)}
    if(data.next!==null){const more=button('Carica altri',()=>load(data.next));more.classList.add('featureMore208');list.append(more)}
   }catch(e){if(n===request)msg.textContent='Impossibile caricare: '+e.message}
  };
  fold.addEventListener('toggle',()=>{if(fold.open)load(0)});
  refresh();
 }
 paint();
}
window.features208={mount,refresh,reset};
})();
