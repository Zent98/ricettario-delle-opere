(()=>{'use strict';
const el=(t,s)=>{const n=document.createElement(t);if(s)n.textContent=s;return n};const btn=(s,f)=>{const n=el('button',s);n.type='button';n.onclick=f;return n};
function validate(x){if(!Array.isArray(x)||x.length>500)throw Error('Archivio non valido (massimo 500 note).');const ids=new Set();return x.map(n=>{if(!n||typeof n.title!=='string'||!n.title.trim())throw Error('Titolo mancante. Inserisci un titolo per la nota.');if(n.title.length>160)throw Error('Titolo troppo lungo. Massimo 160 caratteri.');if(typeof n.body!=='string'||n.body.length>20000)throw Error('Testo mancante o troppo lungo. Massimo 20.000 caratteri.');if(ids.has(n.id))throw Error('Nota duplicata nel file.');if(!['Taccuino','Diario','Trame','Progetti'].includes(n.kind))throw Error('Categoria della nota non riconosciuta.');if(!n||typeof n.id!=='string'||n.id.length>100||ids.has(n.id)||typeof n.title!=='string'||!n.title.trim()||n.title.length>160||typeof n.body!=='string'||n.body.length>20000||!['Taccuino','Diario','Trame','Progetti'].includes(n.kind))throw Error('Identificativo della nota non valido.');ids.add(n.id);return {id:n.id,title:n.title,body:n.body,kind:n.kind,date:typeof n.date==='string'?n.date.slice(0,40):'',visibility:['private','all','selected'].includes(n.visibility)?n.visibility:'private',recipients:Array.isArray(n.recipients)?n.recipients.filter(x=>typeof x==='string').slice(0,100):[]}})}
// Three-way merge: preserve independently changed notes, never choose between conflicting edits.
function mergeNotes209(base,local,remote){
 const eq=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null),b=new Map(base.map(n=>[n.id,n])),l=new Map(local.map(n=>[n.id,n])),r=new Map(remote.map(n=>[n.id,n])),merged=[],conflicts=[];
 for(const id of new Set([...r.keys(),...l.keys(),...b.keys()])){
  const before=b.get(id),mine=l.get(id),theirs=r.get(id);let pick;
  if(eq(mine,theirs))pick=mine;else if(eq(mine,before))pick=theirs;else if(eq(theirs,before))pick=mine;else{conflicts.push({id,local:mine,remote:theirs});continue}
  if(pick)merged.push(pick);
 }
 return {merged,conflicts};
}
function sharesChanged209(before,after){const a=new Map(before.map(n=>[n.id,n])),b=new Map(after.map(n=>[n.id,n]));return [...new Set([...a.keys(),...b.keys()])].some(id=>{const x=a.get(id),y=b.get(id);return (x&&x.visibility!=='private'||y&&y.visibility!=='private')&&JSON.stringify(x??null)!==JSON.stringify(y??null)})}
window.notesMerge209=mergeNotes209;
function open(){const uid=window.loreAPI200?.uid();if(!uid||document.querySelector('#protectedApp').hidden)return;const key='ravnashNotes200:'+uid;let notes=[];let version=0;let synced='';try{const m=JSON.parse(localStorage.getItem(key+':sync')||'{}');version=Number.isSafeInteger(m.version)?m.version:0;synced=m.synced||''}catch{}let loadError='',lastDisk=localStorage.getItem(key)||'[]';try{notes=validate(JSON.parse(lastDisk))}catch(e){loadError='Archivio locale non leggibile: '+e.message}document.querySelector('#protectedApp').classList.remove('home101');main.replaceChildren();const screen=el('section');screen.className='screen loreScreen200 notebook204';const status=el('p',loadError);status.setAttribute('role','status');const q=el('input');q.type='search';q.placeholder='Cerca nelle note';const list=el('div');const editor=el('div');
function save(next){if(loadError)throw Error(loadError);if(window.loreAPI200?.uid()!==uid)throw Error('Account cambiato');if((localStorage.getItem(key)||'[]')!==lastDisk)throw Error('Note cambiate in un’altra scheda del browser. Riapri il taccuino per evitare sovrascritture.');next=validate(next);const serialized=JSON.stringify(next);localStorage.setItem(key,serialized);lastDisk=serialized;notes=next;draw()}
function form(old){editor.replaceChildren();const title=el('input'),body=el('textarea'),kind=el('select');title.placeholder='Titolo';title.maxLength=160;body.placeholder='Testo della nota';body.maxLength=20000;for(const x of ['Taccuino','Diario','Trame','Progetti'])kind.append(el('option',x));title.value=old?.title||'';body.value=old?.body||'';kind.value=old?.kind||'Taccuino';const vis=el('select');for(const [v,l] of [['private','Privata'],['all','Tutti gli utenti approvati'],['selected','Solo destinatari scelti']]){const o=el('option',l);o.value=v;vis.append(o)}vis.value=old?.visibility||'private';const recipients=new Set(old?.recipients||[]),pick=el('div');const load=btn('Scegli destinatari',async()=>{try{const users=await personalAPI130.directory();pick.replaceChildren();for(const u of users.filter(u=>u.uid!==uid)){const label=el('label',u.nickname),c=el('input');c.type='checkbox';c.checked=recipients.has(u.uid);c.onchange=()=>c.checked?recipients.add(u.uid):recipients.delete(u.uid);label.prepend(c);pick.append(label)}}catch(e){status.textContent=e.message}});editor.append(title,kind,body,vis,load,pick,btn('Salva',()=>{try{if(vis.value==='selected'&&!recipients.size)throw Error('Seleziona almeno un destinatario oppure scegli Privata.');const entry={id:old?.id||crypto.randomUUID(),title:title.value.trim(),body:body.value,kind:kind.value,visibility:vis.value,recipients:vis.value==='selected'?[...recipients]:[],date:new Date().toISOString()};save([...notes.filter(n=>n.id!==entry.id),entry]);editor.replaceChildren();status.textContent='Nota salvata.'}catch(e){status.textContent=e.message}}),btn('Annulla',()=>editor.replaceChildren()))}
function draw(){list.replaceChildren();const word=q.value.toLowerCase();for(const n of [...notes].reverse().filter(n=>(n.title+' '+n.body+' '+n.kind).toLowerCase().includes(word))){const card=el('article');card.className='panel';const body=el('p',n.body);body.className='loreBody200';card.append(el('h3',n.title),el('small',n.kind+' · '+n.date.slice(0,10)+' · '+({private:'Privata',all:'Tutti',selected:'Selezionati'})[n.visibility]),body,btn('Modifica',()=>form(n)),btn('Elimina',()=>{if(confirm('Eliminare questa nota?'))try{save(notes.filter(x=>x.id!==n.id))}catch(e){status.textContent=e.message}}));list.append(card)}if(!list.children.length)list.append(el('p','Nessuna nota.'))}
const imp=el('input');imp.type='file';imp.accept='.json,application/json';imp.onchange=async()=>{try{const f=imp.files[0];if(!f||f.size>12000000)throw Error('File non valido o troppo grande');const data=JSON.parse(await f.text());if(data.schema!=='ravnash-notes-1')throw Error('Formato non riconosciuto');const incoming=validate(data.notes).map(n=>({...n,visibility:'private',recipients:[]}));if(!confirm('Importare le note senza sovrascrivere quelle esistenti?'))return;const ids=new Set(notes.map(n=>n.id));save([...notes,...incoming.filter(n=>!ids.has(n.id))]);status.textContent='Importazione completata.'}catch(e){status.textContent=e.message}finally{imp.value=''}};
const remote=el('div');const persistSync=()=>localStorage.setItem(key+':sync',JSON.stringify({version,synced}));let busy=false;
async function sync(automatic=false){
 if(busy||!screen.isConnected)return;if(!window.loreAPI200?.online()){if(!automatic)status.textContent='Connessione e accesso autorizzato necessari. Le note locali sono conservate.';return}
 if(editor.children.length){if(!automatic)status.textContent='Salva o annulla la nota in modifica prima di sincronizzare.';return}
 busy=true;
 try{
  if(loadError)throw Error(loadError);if((localStorage.getItem(key)||'[]')!==lastDisk)throw Error('Note cambiate in un’altra scheda: riapri il taccuino.');
  const startingLocal=JSON.stringify(notes);const r=await loreAPI200.call('notesRead200');
  if(loreAPI200.uid()!==uid||!screen.isConnected)throw Error('Schermata o account cambiato');
  if(editor.children.length||JSON.stringify(notes)!==startingLocal||(localStorage.getItem(key)||'[]')!==lastDisk)throw Error('Note modificate durante la sincronizzazione: riprova');
  if(!Number.isSafeInteger(r.version)||r.version<0||!Array.isArray(r.shared))throw Error('Risposta archivio non valida');
  const remoteNotes=validate(r.notes);remote.replaceChildren();
  for(const n of r.shared){const card=el('article');card.className='panel';card.append(el('h3',n.title),el('p',n.body),el('small','Nota condivisa · '+n.kind));remote.append(card)}
  let base=[];if(synced)base=validate(JSON.parse(synced));
  let next=notes;
  if(r.version!==version){
   const m=mergeNotes209(base,notes,remoteNotes);
   if(m.conflicts.length){
    status.textContent=m.conflicts.length+' note in conflitto. Le due versioni sono conservate; nessuna sovrascrittura.';
    const box=el('section');box.className='panel';
    for(const c of m.conflicts){const detail=el('details');detail.append(el('summary',c.local?.title||c.remote?.title||c.id),el('h4','Locale'),el('p',c.local?.body??'Nota eliminata'),el('h4','Remota'),el('p',c.remote?.body??'Nota eliminata'));box.append(detail)}
    box.append(btn('Scarica copia remota JSON',()=>downloadNotes209(remoteNotes,'ravnash-note-remote.json')));
    const choices=new Map();for(const c of m.conflicts){const label=el('label',c.local?.title||c.remote?.title||c.id),select=el('select');for(const [v,t] of [['','Scegli una versione'],['local','Mantieni locale'],['remote','Mantieni remota']]){const opt=el('option',t);opt.value=v;select.append(opt)}label.append(select);box.append(label);choices.set(c.id,select)}
    box.append(btn('Applica scelte al taccuino locale',()=>{try{if([...choices.values()].some(s=>!s.value))throw Error('Scegli una versione per ogni conflitto.');if(editor.children.length||JSON.stringify(notes)!==startingLocal)throw Error('Note cambiate: sincronizza di nuovo.');if(!confirm('Applicare le scelte al taccuino locale? Esporta prima le versioni che vuoi conservare.'))return;const resolved=[...m.merged];for(const c of m.conflicts){const n=choices.get(c.id).value==='local'?c.local:c.remote;if(n)resolved.push(n)}save(resolved);version=r.version;synced=JSON.stringify(remoteNotes);persistSync();box.remove();status.textContent='Scelte salvate in locale. Premi Sincronizza note per inviarle.'}catch(e){status.textContent=e.message}}));
    remote.prepend(box);return;
   }
   next=validate(m.merged);
  }
  if(JSON.stringify(next)!==startingLocal)save(next);
  version=r.version;synced=JSON.stringify(remoteNotes);persistSync();
  const local=JSON.stringify(notes);
  if(local!==synced){
   if(sharesChanged209(remoteNotes,notes)){
    if(automatic){status.textContent='Condivisione in attesa di conferma manuale.';return}
    if(!confirm('Sincronizzare e condividere le note secondo i destinatari selezionati?'))return;
   }
   const result=await loreAPI200.call('notesWrite200',{version,operation:crypto.randomUUID(),notes});
   if(loreAPI200.uid()!==uid||!screen.isConnected)throw Error('Schermata o account cambiato');
   version=result.version;synced=local;persistSync();
  }
  status.textContent='Sincronizzazione completata.';
 }catch(e){status.textContent=e.message}finally{busy=false}
}
function downloadNotes209(items,name){const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({schema:'ravnash-notes-1',notes:items},null,2)],{type:'application/json'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}

screen.append(btn('← Home',()=>switchTab('home')),el('h1','Taccuino personale'),btn('Nuova nota',()=>form()),btn('Sincronizza note',()=>sync(false)),btn('Esporta note',()=>{const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({schema:'ravnash-notes-1',notes},null,2)],{type:'application/json'}));a.download='ravnash-note.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}),el('label','Importa backup JSON'),imp,status,editor,q,list,el('h2','Note ricevute'),remote,el('p','Note private per impostazione predefinita. Limite sincronizzato: circa 28.000 caratteri complessivi. La sincronizzazione delle note private può avvenire alla riconnessione mentre il taccuino è aperto; le condivisioni richiedono conferma manuale; le note condivise sono visibili ai destinatari approvati. L’amministratore tecnico può accedere all’archivio server.'));q.oninput=draw;main.append(screen);draw();const reconnect=()=>{if(!screen.isConnected){window.removeEventListener('ravnash:authorized',reconnect);return}if(window.loreAPI200?.online())sync(true)};window.addEventListener('ravnash:authorized',reconnect);if(window.loreAPI200?.online())sync(true);const observer=new MutationObserver(()=>{if(!screen.isConnected){window.removeEventListener('ravnash:authorized',reconnect);observer.disconnect()}});observer.observe(main,{childList:true});}
window.openNotebook200=open;
})();
