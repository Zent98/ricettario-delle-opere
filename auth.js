import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import {getAuth,GoogleAuthProvider,signInWithPopup,onAuthStateChanged,signOut,setPersistence,indexedDBLocalPersistence,browserLocalPersistence,browserSessionPersistence,inMemoryPersistence,reauthenticateWithPopup} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import {getFirestore,doc,getDocFromServer,setDoc,onSnapshot,collection,getDocsFromServer,updateDoc,query,orderBy,limit,where,runTransaction,writeBatch} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
const fb=initializeApp({apiKey:'AIzaSyAOXZap5pOUsY3gcc0Na1PbklMqmfk6rHs',authDomain:'app-ricettario.firebaseapp.com',projectId:'app-ricettario',storageBucket:'app-ricettario.firebasestorage.app',messagingSenderId:'44020830581',appId:'1:44020830581:web:e3568f511d6a5aa9ea033c'});
const auth=getAuth(fb),db=getFirestore(fb),adminUID='BGa1c4YyZRRgk9U8MfXymp2UnaN2';
const gate=document.querySelector('#gate'),appEl=document.querySelector('#protectedApp'),status=document.querySelector('#authStatus'),login=document.querySelector('#login'),logout=document.querySelector('#logout');
let stop=()=>{},epoch=0,profile=null,editorPassword=null,editTarget=null,lastLoad=null;
let pendingStop130=null,pendingUid130=null;
let setupDone131=null,setupForm131=null;
function editorIndicator(){const active=!!(editorPassword&&profile?.editor&&profile.active&&profile.approved);appEl.classList.toggle("editing",active);document.querySelector("#editorIndicator").hidden=!active;}
function lock(msg){warmStart138=null;document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.querySelector('#devicesGate200')?.remove();clearSetup131();setupDone131=null;stopPending130();personalClear130();clearAdmin1();editorPassword=null;epoch++;profile=null;clearLocal120();appEl.classList.remove("admin120");editTarget=null;lastLoad=null;editorIndicator();RECIPES=[];ALIUM=[];INGREDIENTS=[];MARKET=[];ING_BY_NAME=new Map();main.replaceChildren();appEl.hidden=true;gate.hidden=false;status.textContent=/quota|resource-exhausted|servizio non disponibile/i.test(msg)?'Servizio temporaneamente non disponibile. Riprova più tardi.':msg;}
const remember207=document.querySelector('#remember207');
try{remember207.checked=localStorage.getItem('ravnashRemember207')!=='no'}catch{}
async function persistence207(remember){
 const choices=remember?[indexedDBLocalPersistence,browserLocalPersistence]:[browserSessionPersistence,inMemoryPersistence];
 for(const choice of choices){try{await setPersistence(auth,choice);return;}catch{}}
 throw Error(remember?'Il browser non permette di ricordare la sessione. Deseleziona Ricorda questo dispositivo per accedere temporaneamente.':'Il browser non permette una sessione temporanea.');
}
login.onclick=async()=>{login.disabled=true;try{
 const remember=remember207.checked;await persistence207(remember);
 try{localStorage.setItem('ravnashRemember207',remember?'yes':'no')}catch{}
 await signInWithPopup(auth,new GoogleAuthProvider());
}catch(e){status.textContent=e.code||e.message;login.disabled=false}};logout.onclick=()=>{if(window.loreStore200?.read().pending.length&&!confirm('Ci sono modifiche lore non sincronizzate. Rimarranno in attesa solo su questo browser e per il tuo account. Uscire?'))return;if(auth.currentUser)erase138(auth.currentUser.uid);return signOut(auth)};
const roleAdmin=()=>auth.currentUser?.uid===adminUID&&profile?.role==='admin'&&profile.approved===true&&profile.active===true;
const admin=()=>!offline138&&roleAdmin();
let online101=null;
let usersCache1=null, historyCache1=null, verifyJob1=null;
const metrics1={profiles:0,archives:0,users:0,history:0,operations:0};
function clearAdmin1(){online101=null;usersCache1=null;historyCache1=null;}
async function cachedAdmin1(kind,fetcher){const old=kind==='users'?usersCache1:historyCache1; if(old&&Date.now()-old.at<60000)return old.promise;const entry={at:Date.now(),promise:Promise.resolve().then(()=>{metrics1[kind]++;return fetcher()})};if(kind==='users')usersCache1=entry;else historyCache1=entry;try{return await entry.promise}catch(e){if(kind==='users'&&usersCache1===entry)usersCache1=null;if(kind==='history'&&historyCache1===entry)historyCache1=null;throw e}}
settings=function(){main.innerHTML='<section class="screen account"><h1 class="h">Impostazioni</h1><div class="panel"><div class="accountHead120"><span class="accountIcon120">'+svg120('user')+'</span><div><strong>Il tuo account</strong><p id="accountInfo"></p></div></div><label class="preference120"><span>Visualizzazione avanzata</span><input id="advanced120" type="checkbox"></label><button class="action120" id="shoppingSettings120">'+svg120('basket')+' Carrello</button><div id="editor012"></div><button class="action120" id="exitAccount">'+svg120('logout')+' Esci</button></div><details id="adminFold120" class="panel" hidden><summary>Amministrazione</summary><div id="adminPanel"></div></details><p class="settingsMeta120">Dromaya Ravnash · Versione 2.0 RC10.1<br><span id="lastArchive120"></span></p></section>';document.querySelector('#accountInfo').textContent=(auth.currentUser?.email||'')+' · '+(roleAdmin()?'Amministratore':profile?.editor?'Permesso editor concesso':'Giocatore');document.querySelector('#exitAccount').onclick=()=>{if(window.loreStore200?.read().pending.length&&!confirm('Ci sono modifiche lore non sincronizzate. Rimarranno in attesa solo su questo browser e per il tuo account. Uscire?'))return;if(auth.currentUser)erase138(auth.currentUser.uid);return signOut(auth)};const tools=document.createElement('div');tools.className='update-tools111';tools.innerHTML='<h3>Aggiornamenti</h3>';const makeUpdate=(icon,title,sub)=>{const b=document.createElement('button');b.type='button';b.innerHTML='<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icon+'</svg><span><strong>'+title+'</strong><small>'+sub+'</small></span>';tools.append(b);return b;};const refresh=makeUpdate('<path d="M20 7v5h-5M4 17v-5h5"/><path d="M6 7a8 8 0 0 1 13 1l1 4M4 12l1 4a8 8 0 0 0 13 1"/>','Aggiorna ricerca','Ricette, ruota, ingredienti e mercato');refresh.id='researchUpdate200';refresh.onclick=async()=>{refresh.disabled=true;try{await verify138(auth.currentUser,true);if(!appEl.hidden)alert(offline138?'Non è stato possibile aggiornare gli archivi. Rimane disponibile la copia locale.':'Archivi aggiornati.')}finally{refresh.disabled=false}};const update=makeUpdate('<path d="M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>','Aggiorna applicazione','Controlla la versione disponibile');update.id='appUpdate200';update.onclick=()=>updateApp111(update);document.querySelector('#editor012').before(tools);const pref=document.querySelector('#advanced120');pref.checked=advanced120;pref.onchange=()=>setAdvanced120(pref.checked);document.querySelector('#shoppingSettings120').onclick=shoppingOpen120;document.querySelector('#lastArchive120').textContent='Archivi: '+(lastLoad?.toLocaleString('it-IT')||'non disponibili');const ed=document.querySelector('#editor012');ed.hidden=!(profile?.editor||roleAdmin());if(!ed.hidden)drawEditor012();const fold=document.querySelector('#adminFold120');fold.hidden=!admin();fold.open=adminOpen120&&admin();fold.ontoggle=()=>{if(!fold.isConnected)return;adminOpen120=fold.open;if(fold.open&&admin()&&!document.querySelector('#adminPanel').hasChildNodes())drawAdmin()};if(fold.open)drawAdmin();personalSettings130();window.features208?.mount();};
async function drawAdmin(){const panel=document.querySelector('#adminPanel');if(!panel||!admin()||!document.querySelector('#adminFold120')?.open)return;panel.textContent='Caricamento utenti…';const summary=document.querySelector('#adminFold120>summary');summary?.classList.add('busy130');summary?.setAttribute('aria-busy','true');try{const snap=await cachedAdmin1('users',()=>accountSnapshot200('users200'));if(!panel.isConnected||!admin())return;panel.innerHTML='<h2 class="h">Amministrazione</h2><div class="adminstats" id="stats"></div><h3>Gestione utenti</h3>';const users=snap.docs.map(d=>d.data());for(const [label,n] of [['Autorizzati',users.filter(v=>v.active&&v.approved).length],['In attesa',users.filter(v=>v.active&&!v.approved).length],['Sospesi',users.filter(v=>!v.active).length],['Editor',users.filter(v=>v.active&&v.approved&&v.editor).length],['Online',online101??'—']]){const x=document.createElement('div');x.className='panel';x.textContent=label==='Online'?'Online: '+n:n+' · '+label;if(label==='Online'){x.id='online101';x.title='Utenti verificati negli ultimi 20 minuti (stima)';}panel.querySelector('#stats').append(x)}for(const d of snap.docs){if(d.id===adminUID)continue;const v=d.data(),row=document.createElement('div');row.className='panel';const name=document.createElement('p');name.textContent=(v.email||d.id)+' · '+(!v.active?'Sospeso':v.approved?'Autorizzato':'In attesa')+(v.editor?' · Editor':'');row.append(name);const bagButton=btn130('Borsa',()=>adminBag130(d.id,v.email||d.id),bagIcon130());bagButton.className='adminBag130';row.append(bagButton);for(const [label,patch] of [[v.approved?'Revoca accesso':'Approva',{approved:!v.approved,active:true,...(v.approved?{editor:false}:{})}],[v.active?'Sospendi / rifiuta':'Riattiva',{active:!v.active,...(v.active?{editor:false}:{})}],[v.editor?'Revoca editor':'Concedi editor',{editor:!v.editor}]]){const b=document.createElement('button');b.textContent=label;b.disabled=label==='Concedi editor'&&(!v.approved||!v.active);b.onclick=async()=>{b.disabled=true;try{await loreAPI200.call('userPatch200',{uid:d.id,patch});usersCache1=null;await drawAdmin()}catch(e){alert(e.code);b.disabled=false}};row.append(b)}panel.append(row)}const archive=document.createElement('div');archive.className='panel';archive.innerHTML='<h3>Archivi e cronologia</h3><p>Tradizionali: '+RECIPES.length+' · Alium: '+ALIUM.length+' · Ingredienti: '+INGREDIENTS.length+'</p><button id="refreshArchives">Aggiorna archivi da Google Sheets</button><div id="history012"></div>';panel.append(archive);const stamp=document.createElement('p');stamp.textContent='Ultimo caricamento archivi: '+(lastLoad?.toLocaleString('it-IT')||'—');archive.prepend(stamp);const diag=document.createElement('p');diag.textContent='Richieste in questa sessione (non letture fatturate): '+Object.entries(metrics1).map(([k,v])=>({profiles:'profili',archives:'archivi',users:'utenti',history:'cronologia',operations:'operazioni'}[k])+': '+v).join(' · ');archive.append(diag);const service=document.createElement('p');service.textContent=document.querySelector('#cacheStatus138').dataset.detail||'';archive.append(service);archive.querySelector('#refreshArchives').onclick=()=>busy130(archive.querySelector('#refreshArchives'),async()=>{clearAdmin1();await verify138(auth.currentUser,true)});if(editorPassword)globalSync13(archive);const hb=document.createElement('button');hb.textContent='Mostra cronologia';const h=archive.querySelector('#history012');archive.append(hb,h);h.hidden=true;hb.setAttribute('aria-expanded','false');hb.onclick=async()=>{h.hidden=!h.hidden;hb.textContent=h.hidden?'Mostra cronologia':'Nascondi cronologia';hb.setAttribute('aria-expanded',String(!h.hidden));if(!h.hidden){h.replaceChildren();await busy130(hb,()=>history012(h));}};}catch(e){panel.textContent='Errore: '+(e.code||e.message)}finally{summary?.classList.remove('busy130');summary?.removeAttribute('aria-busy')}}
// Cache per account, solo consultazione offline, autorizzazione valida per 7 giorni.
const cacheKey138=uid=>'ravnash138:'+uid, maxOffline138=7*86400000;
let offline138=false, revision138=null, busy138=null, authGeneration138=0;
// A second persistence tier avoids losing rapid/offline access when localStorage is full.
const archiveMemory75=new Map();
let archiveDB75;
function openArchiveDB75(){
 if(!archiveDB75)archiveDB75=new Promise((resolve,reject)=>{
  const req=indexedDB.open('ravnashArchives75',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('archives');
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('Archivio locale occupato'));
 }).catch(e=>{archiveDB75=null;throw e});
 return archiveDB75;
}
async function archiveDisk75(mode,uid,value){
 const db=await openArchiveDB75();return new Promise((resolve,reject)=>{
  const tx=db.transaction('archives',mode==='get'?'readonly':'readwrite'),os=tx.objectStore('archives');
  const req=mode==='get'?os.get(uid):mode==='put'?os.put(value,uid):os.delete(uid);
  tx.oncomplete=()=>resolve(req.result);tx.onerror=tx.onabort=()=>reject(tx.error||Error('Archivio locale non disponibile'));
 });
}
function read138(uid){if(archiveMemory75.has(uid))return archiveMemory75.get(uid);try{return JSON.parse(localStorage.getItem(cacheKey138(uid))||'null')}catch{return null}}
async function restore138(u){
 const x=read138(u.uid);if(validOffline207(u,x))return;
 try{const y=await Promise.race([archiveDisk75('get',u.uid),new Promise(resolve=>setTimeout(()=>resolve(null),500))]);if(auth.currentUser?.uid===u.uid&&validOffline207(u,y))archiveMemory75.set(u.uid,y)}catch{}
}
function eraseArchive75(uid){archiveMemory75.delete(uid);try{localStorage.removeItem(cacheKey138(uid))}catch{}archiveDisk75('delete',uid).catch(()=>{})}
function erase138(uid){eraseArchive75(uid);try{window.loreStore200?.erase(uid,true);localStorage.removeItem('ravnash130:'+uid)}catch{}}
function store138(uid,x){
 archiveMemory75.set(uid,x);
 try{localStorage.setItem(cacheKey138(uid),JSON.stringify(x));archiveDisk75('delete',uid).catch(()=>{});return true}catch{
  try{localStorage.removeItem(cacheKey138(uid))}catch{}
  archiveDisk75('put',uid,x).catch(e=>{console.warn('Cache locale non disponibile',e);if(auth.currentUser?.uid===uid)banner138('Memoria locale non disponibile: avvio rapido non garantito.');});return true;
 }
}
function banner138(msg){const b=document.querySelector('#cacheStatus138');b.dataset.detail=msg;b.textContent=offline138?(warmStart138&&navigator.onLine?'Verifica in background':'Consultazione offline'): '';b.hidden=!offline138;const connecting=document.querySelector('#connection211');if(connecting)connecting.hidden=!(warmStart138&&offline138&&navigator.onLine);document.querySelector('#offline120').hidden=!offline138||!!(warmStart138&&navigator.onLine);document.querySelector('#offline120').title=warmStart138&&navigator.onLine?'Verifica in background':'Consultazione offline';b.classList.toggle("normal101",msg.startsWith("Archivi aggiornati al "));}
let warmStart138=null;
function show138(p,x,offline){const resumeUnchanged=!appEl.hidden&&revision138===x.revision&&JSON.stringify(profile)===JSON.stringify(p);if(!offline)warmStart138=null;clearSetup131();const wasOffline=offline138;offline138=offline;profile=p;revision138=x.revision;initLocal120(auth.currentUser.uid,!!(p.editor||roleAdmin()));personalInit130(auth.currentUser.uid);appEl.classList.toggle("admin120",roleAdmin());lastLoad=new Date(x.loaded);if(offline||!p.editor)editorPassword=null;const l=x.lists;RECIPES=l[0];ALIUM=l[1];INGREDIENTS=l[2];MARKET=l[3].filter(x=>/^opera-/.test(x.id));ING_BY_NAME=new Map(INGREDIENTS.map(x=>[x.name.toLocaleLowerCase('it'),x]));editorIndicator();const first=appEl.hidden;gate.hidden=true;appEl.hidden=false;banner138((offline?'Consultazione offline / servizio non disponibile. Dati del ':'Archivi aggiornati al ')+lastLoad.toLocaleString('it-IT'));if(first){resetParts();switchTab('home')}else if(!resumeUnchanged||tab==='settings'){const opened=tab==='settings'&&document.querySelector('#devicesPanel200[open]');render();if(opened&&!offline){const d=document.querySelector('#devicesPanel200');if(d){d.open=true;d.querySelector('button')?.click()}}}if(offline)stopPending130();else {startPending130();loadPersonal130(first||wasOffline||!personal130.ready);if(first||wasOffline){window.loreStore200?.sync().catch(console.warn);window.dispatchEvent(new Event("ravnash:authorized"));}}}
function validOffline207(u,x){try{return !!(!deviceBlocked207(u.uid)&&x?.device===device200.token()&&x?.profile?.active&&x.profile.approved&&Date.now()-x.verified>=0&&Date.now()-x.verified<maxOffline138&&Array.isArray(x.lists)&&x.lists.length===4)}catch{return false}}
function fastResume138(u){
 try{
  const x=read138(u.uid);
  if(localStorage.getItem('ravnashRemember207')==='no'||(localStorage.getItem('ravnashRemember207')!=='yes'&&!localStorage.getItem(slotKey207(u.uid)))||!u.emailVerified||!validOffline207(u,x)||!x.lists.every(Array.isArray))return false;
  warmStart138=navigator.onLine?u.uid:null;show138(x.profile,x,true);
  if(navigator.onLine)banner138('Verifica autorizzazioni in background…');
  return true;
 }catch(e){warmStart138=null;return false}
}
function fallback138(u,reason){warmStart138=null;clearAdmin1();const x=read138(u.uid);if(validOffline207(u,x)){show138(x.profile,x,true);if(reason){warmStart138=null;banner138('Consultazione offline — '+reason+'. Dati del '+lastLoad.toLocaleString('it-IT'));}return true}return false}
// Warm starts use the same authenticated archive request, in parallel with the profile check.
// Neither cached permissions nor the prefetched result enable online writes before both checks finish.
async function requestArchive211(u,revision,device){
 const idToken=await u.getIdToken();metrics1.archives++;
 const response=await fetch(backend012,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({action:'archive14',idToken,device,revision}),redirect:'follow',credentials:'omit',cache:'no-store'});
 if(!response.ok)throw Error('Servizio archivi non disponibile (HTTP '+response.status+')');
 try{return await response.json()}catch{throw Error('Il servizio archivi non ha restituito JSON')}
}
function prefetchArchive211(u,force){
 const x=read138(u.uid);
 if(force||warmStart138!==u.uid||!navigator.onLine||!validOffline207(u,x))return null;
 const device=device200.token(),revision=x.revision;
 return {uid:u.uid,device,revision,result:requestArchive211(u,revision,device).then(value=>({value}),error=>({error}))};
}
async function loadData(p,force=true,prefetch=null){const u=auth.currentUser;if(!u||!p?.approved||!p.active)return;if(busy138){await busy138;if(auth.currentUser?.uid!==u.uid)return;if(!force&&!offline138&&!appEl.hidden)return;}const ticket=++epoch,uid=u.uid;const work=(async()=>{try{let x=read138(uid);await ensureDevice200(u);const device=device200.token(),revision=force?null:x?.revision;let result;if(prefetch?.uid===uid&&prefetch.device===device&&prefetch.revision===revision){const outcome=await prefetch.result;if(outcome.error)throw outcome.error;result=outcome.value}else result=await requestArchive211(u,revision,device);if(!result.ok){const e=Error(result.error||'Archivio non disponibile');if(/Dispositivo non autorizzato/i.test(e.message))e.code='device-limit';else if(/non autorizzato|insufficienti|non corrispondente|Sessione non valida/i.test(e.message))e.code='permission-denied';throw e;}const {revision:rev,lists,online}=result.risultato;if(typeof rev!=='string')throw Error('Backend da aggiornare');if(lists!==null){if(!Array.isArray(lists)||lists.length!==4||!lists.every(Array.isArray))throw Error('Archivio non valido');x={lists,revision:rev,loaded:Date.now()};}else if(!x||x.revision!==rev)throw Error('Cache non valida');if(ticket!==epoch||auth.currentUser?.uid!==uid)return;online101=Number.isInteger(online)?online:null;const presence=document.querySelector("#online101");if(presence)presence.textContent="Online: "+(online101??"—");x={...x,profile:p,verified:Date.now(),device:device200.token()};clearDeviceBlock207(uid);const saved=store138(uid,x);if(!force&&!offline138&&!appEl.hidden&&revision138===rev&&JSON.stringify(profile)===JSON.stringify(p)){if(!saved)banner138('Memoria locale non disponibile.');return;}show138(p,x,false);if(!saved)banner138('Memoria locale non disponibile: consultazione offline non garantita.');}catch(e){if(ticket!==epoch||auth.currentUser?.uid!==uid)return;if(e.code==='device-limit'){denyDevice207(u,e.message);return}if(e.code==='permission-denied'){erase138(uid);lock('Accesso non autorizzato.');return}if(!fallback138(u,e.code||e.message))lock('Archivi non disponibili: '+(e.code||e.message));}})();busy138=work;try{await work}finally{if(busy138===work)busy138=null}}
async function verify138(u,force=false){if(!u)return;if(verifyJob1?.uid===u.uid){if(!force)return verifyJob1.promise;await verifyJob1.promise;if(auth.currentUser?.uid!==u.uid)return;}const job={uid:u.uid,promise:verifyInner1(u,force)};verifyJob1=job;try{return await job.promise}finally{if(verifyJob1===job)verifyJob1=null}}
// Account-level first-time setup. Private draft remains private until approval.
function clearSetup131(){if(setupForm131){setupForm131.remove();setupForm131=null}}
function current131(u,gen){return auth.currentUser?.uid===u.uid&&gen===authGeneration138&&navigator.onLine}
function validSetup131(v){return typeof v?.nickname==='string'&&v.nickname.trim().length>0&&v.nickname.length<=40&&!/\p{Cc}/u.test(v.nickname)&&Number.isInteger(v.logo)&&v.logo>=1&&v.logo<=50}
async function saveSetup131(u,value){
 if(auth.currentUser?.uid!==u.uid||!navigator.onLine)throw Error('Connessione e account necessari.');
 if(!validSetup131(value))throw Error('Inserisci un nickname e scegli un logo.');
 const userRef=doc(db,'users',u.uid),privateRef=doc(db,'onboarding131',u.uid),publicRef=doc(db,'publicProfiles130',u.uid);
 return runTransaction(db,async tx=>{
  const [us,ps]=await Promise.all([tx.get(userRef),tx.get(privateRef)]);
  if(auth.currentUser?.uid!==u.uid)throw Error('Account cambiato.');
  const user=us.exists()?us.data():null;
  if(user&&!user.active)throw Error('Accesso sospeso.');
  const approved=user?.active===true&&user?.approved===true;
  const prior=ps.exists()?ps.data():null;
  if(!user)tx.set(userRef,{email:u.email,role:'player',approved:false,editor:false,active:true});
  if(prior?.published===true)return;
  const chosen=prior?{nickname:prior.nickname,logo:prior.logo}:value;
  if(!validSetup131(chosen))throw Error('Configurazione del profilo non valida.');
  if(approved){tx.set(publicRef,chosen);tx.set(privateRef,{...chosen,published:true});}
  else if(!prior)tx.set(privateRef,{...chosen,published:false});
 });
}
function showSetup131(u,p,existing){
 if(setupForm131?.dataset.uid===u.uid&&setupForm131.isConnected)return;
 clearSetup131();stopPending130();personalClear130();editorPassword=null;editorIndicator();appEl.hidden=true;gate.hidden=false;login.hidden=true;logout.hidden=false;
 status.textContent=p?.approved?'Completa il tuo profilo per entrare nella Dromaya.':'Scegli la tua identità prima di inviare la richiesta di accesso.';
 const form=document.createElement('form');form.className='setup131';form.dataset.uid=u.uid;setupForm131=form;
 const title=document.createElement('h2');title.textContent='Crea il tuo profilo';
 const info=document.createElement('p');info.textContent='Il nickname e il logo saranno visibili agli utenti autorizzati. Potrai modificarli o cancellare il nickname dalle impostazioni.';
 const label=document.createElement('label');label.textContent='Nickname';label.htmlFor='setupName131';
 const name=document.createElement('input');name.id='setupName131';name.maxLength=40;name.required=true;name.autocomplete='off';name.placeholder='Nome del personaggio';name.value=existing?.nickname||'';
 const logoLabel=document.createElement('p');logoLabel.textContent='Scegli il tuo logo';logoLabel.style.fontWeight='bold';
 let selected=Number.isInteger(existing?.logo)&&existing.logo>=1&&existing.logo<=50?existing.logo:null;
 const grid=document.createElement('div');grid.className='logoGrid130';grid.setAttribute('role','group');grid.setAttribute('aria-label','Scegli il tuo logo');
 logoNames130.forEach((label,i)=>{const b=document.createElement('button');b.type='button';b.className='logoChoice130';b.title=label;b.setAttribute('aria-label',label);b.setAttribute('aria-pressed',String(selected===i+1));b.append(logo130(i+1));b.onclick=()=>{selected=i+1;for(const [j,el] of Array.from(grid.children).entries())el.setAttribute('aria-pressed',String(j+1===selected));};grid.append(b)});
 const save=document.createElement('button');save.type='submit';save.className='action120 primary';save.textContent=p?.approved?'Conferma profilo':'Salva e richiedi accesso';
 const msg=document.createElement('p');msg.className='setupStatus131';msg.setAttribute('role','status');
 form.append(title,info,label,name,logoLabel,grid,save,msg);gate.append(form);
 form.onsubmit=async e=>{e.preventDefault();if(save.disabled)return;const chosen={nickname:name.value.trim(),logo:selected};if(!validSetup131(chosen)){msg.textContent='Inserisci un nickname valido e seleziona un logo.';return;}
  save.disabled=true;save.classList.add('busy130');save.setAttribute('aria-busy','true');msg.textContent='Salvataggio…';
  try{await saveSetup131(u,chosen);if(auth.currentUser?.uid!==u.uid||setupForm131!==form)return;clearSetup131();status.textContent='Verifica autorizzazione…';await verify138(u,true);}
  catch(err){if(setupForm131===form)msg.textContent='Salvataggio non riuscito. Riprova. ('+(err.code||err.message)+')';}
  finally{save.disabled=false;save.classList.remove('busy130');save.removeAttribute('aria-busy');}
 };
}
async function verifySetup131(u,p,gen){
 const approved=p?.active===true&&p?.approved===true;
 if(approved&&setupDone131===u.uid)return true;
 const snap=await getDocFromServer(doc(db,'onboarding131',u.uid));
 if(!current131(u,gen))return false;
 if(snap.exists()){
  const prior=snap.data();
  if(!validSetup131(prior))throw Error('Configurazione del profilo non valida.');
  if(approved){if(!prior.published){await saveSetup131(u,{nickname:prior.nickname,logo:prior.logo});if(!current131(u,gen))return false;}setupDone131=u.uid;return true;}
  if(!p){await saveSetup131(u,{nickname:prior.nickname,logo:prior.logo});if(!current131(u,gen))return false;}
  clearSetup131();return true;
 }
 let existing=null;
 if(approved){const pub=await getDocFromServer(doc(db,'publicProfiles130',u.uid));if(!current131(u,gen))return false;if(pub.exists())existing=pub.data();}
 showSetup131(u,p,existing);return false;
}
async function verifyInner1(u,force){const gen=++authGeneration138;if(!navigator.onLine){if(!fallback138(u))lock('Connessione necessaria per il primo caricamento.');return;}try{
 const prefetch=prefetchArchive211(u,force);
 const ref=doc(db,'users',u.uid);metrics1.profiles++;const snap=await getDocFromServer(ref);if(!current131(u,gen))return;
 const p=snap.exists()?snap.data():null;
 if(p&&!p.active){erase138(u.uid);lock('Accesso sospeso.');return;}
 if(!p?.approved){erase138(u.uid);if(!appEl.hidden||profile)lock('Richiesta in attesa di approvazione.');}
 if(!await verifySetup131(u,p,gen)||!current131(u,gen))return;
 if(!p?.approved){erase138(u.uid);lock('Richiesta in attesa di approvazione.');return;}
 await loadData(p,force,prefetch);
 }catch(e){if(gen!==authGeneration138||auth.currentUser?.uid!==u.uid)return;if(e.code==='permission-denied'){erase138(u.uid);lock('Accesso non autorizzato. Verifica anche le regole della nuova versione.');}else if(!fallback138(u,e.code||e.message))lock((e.code==='resource-exhausted'?'Quota Firebase esaurita. Riprovare dopo il rinnovo.':'Servizio non disponibile: '+(e.code||e.message)));}}

let previousUid138=null;
let restoring75=false;
onAuthStateChanged(auth,async u=>{
 authGeneration138++;const changed=previousUid138&&previousUid138!==u?.uid;
 if(changed)erase138(previousUid138);previousUid138=u?.uid||null;
 if(!u||changed)lock(u?'Ripristino sessione…':'Accedi con Google.');
 login.hidden=!!u;document.querySelector('#rememberWrap207').hidden=!!u;login.disabled=false;logout.hidden=!u;
 if(!u){restoring75=false;return}
 restoring75=true;
 // An existing authenticated session can resume the verified cache immediately.
 if(appEl.hidden&&!fastResume138(u)){await restore138(u);if(auth.currentUser?.uid!==u.uid){restoring75=false;return}if(!fastResume138(u)&&appEl.hidden)status.textContent='Verifica autorizzazione…';}
 restoring75=false;verify138(u);
});
window.addEventListener('online',()=>{if(auth.currentUser&&!restoring75&&!document.querySelector('#devicesGate200'))verify138(auth.currentUser)});
window.addEventListener('offline',()=>{epoch++;authGeneration138++;verifyJob1=null;if(auth.currentUser&&!fallback138(auth.currentUser))lock('Connessione necessaria per il primo caricamento.');});
function resume207(){
 const u=auth.currentUser;if(!u||restoring75||document.hidden||document.querySelector('#devicesGate200'))return;
 if(!navigator.onLine){if(!appEl.hidden&&!validOffline207(u,read138(u.uid)))lock('La consultazione offline è scaduta. Riconnettiti.');return;}
 if(editorPassword&&!appEl.hidden){checkCurrentDevice207(u).catch(e=>{if(auth.currentUser?.uid===u.uid&&e.code==='permission-denied'){eraseArchive75(u.uid);lock('Accesso non autorizzato.')}else console.warn(e)});return;}
 verify138(u);
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)resume207()});
window.addEventListener('pageshow',e=>{if(e.persisted)resume207()});
setInterval(resume207,900000);
const backend012='https://script.google.com/macros/s/AKfycbxwudX_kCwUkoDrsFahHPG7iZCESi0tYMGk79QEX8-V7NQLNIZmHEfNdxjKmFmbVZzL/exec';
async function request012(action, payload){metrics1.operations++;if(['edit13','sync13','recover','apply137','create133'].includes(action))historyCache1=null;const u=auth.currentUser;if(offline138||!navigator.onLine)throw Error('Connessione necessaria per modificare');if(!u||!profile?.editor||!profile.active||!profile.approved)throw Error('Permesso editor necessario');const idToken=await u.getIdToken();const response=await fetch(backend012,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({action,idToken,...payload,device:device200.token()}),redirect:'follow',credentials:'omit'});if(!response.ok)throw Error('Servizio non disponibile');const result=await response.json();if(!result.ok){if(auth.currentUser?.uid===u.uid&&isDeviceDenied207(result.error))denyDevice207(u,result.error);throw Error(result.error||'Richiesta rifiutata')}return result.risultato;}
function drawEditor012(){const root=document.querySelector('#editor012');if(!root)return;root.replaceChildren();const heading=document.createElement('h3');heading.textContent='Modalità editor';root.append(heading);if(offline138){root.append(warmStart138&&navigator.onLine?'Connessione in corso: le modifiche saranno disponibili dopo la verifica.':'Consultazione offline: modifiche disabilitate.');return;}if(!profile?.editor){root.append('Permesso editor non concesso.');return;}if(editorPassword){const off=document.createElement('button');off.textContent='Disattiva modalità editor';off.onclick=()=>{editorPassword=null;editorIndicator();drawEditor012();if(admin())drawAdmin()};root.append(off);editorMenu133(root);return;}const pw=document.createElement('input');pw.type='password';pw.autocomplete='off';pw.placeholder='Password editor';const b=document.createElement('button');b.textContent='Attiva modalità editor';const msg=document.createElement('p');msg.setAttribute('role','status');root.append(pw,b,msg);b.onclick=async()=>{b.disabled=true;const password=pw.value;pw.value='';try{await request012('activate',{password});if(!root.isConnected||!profile?.editor)return;editorPassword=password;editorIndicator();drawEditor012();if(admin())drawAdmin()}catch(e){msg.textContent=e.message}finally{b.disabled=false}};}
function drawEditForm012(root){const notice=document.createElement('p');notice.textContent='Le scritture dipendono dalle autorizzazioni del server. Verifica sempre il valore prima di confermare.';notice.className='edit-notice136';const makeSelect=()=>{const e=document.createElement('select');root.append(e);return e};const c=makeSelect(),record=makeSelect(),field=makeSelect();const controls=document.createElement('div');controls.className='edit-controls135';const wrap=(title,el)=>{const label=document.createElement('label');const caption=document.createElement('span');caption.textContent=title;label.append(caption,el);return label;};root.append(controls);controls.append(wrap('Archivio',c),wrap('Campo da modificare',field));const recordLabel=wrap('Elemento da modificare',record);recordLabel.className='edit-record135';root.append(recordLabel,notice);const add=(e,v,t)=>e.add(new Option(t,v));for(const [v,t] of [['recipes','Ricette tradizionali'],['alium','Alium'],['ingredients','Ingredienti'],['market','Opere']])add(c,v,t);const before=document.createElement('p'),after=document.createElement('textarea'),save=document.createElement('button'),msg=document.createElement('p');after.rows=4;save.textContent='Salva modifica';msg.setAttribute('role','status');root.append(before,after,save,msg);const sync=document.createElement('button');sync.textContent='Importa campo da Google Sheets';if(admin())root.append(sync);sync.onclick=async()=>{const x=rows[Number(record.value)];if(!x)return;sync.disabled=true;try{const q={password:editorPassword,archivio:c.value,id:c.value==='ingredients'?encodeURIComponent(x.name):String(x.id),campo:field.value};msg.textContent='Lettura Google Sheets in corso…';const m=await request012('previewField100',q);if(!m){msg.textContent='Nessuna differenza importabile. Verificare eventuali blocchi nella scansione globale.';return;}if(m.precedente===m.nuovo){msg.textContent='Archivi allineati. Firebase e Google Sheets: '+(m.nuovo||'(vuoto)')+'. Nessuna modifica necessaria.';return;}msg.textContent='Differenza rilevata: Firebase: '+m.precedente+' | Google Sheets: '+m.nuovo;if(confirm('Firebase: '+m.precedente+'\nGoogle Sheets: '+m.nuovo+'\nConfermare importazione?')){await request012('sync13',{...q,versione:m.versione,precedente:m.precedente,nuovo:m.nuovo});await loadData(profile)}}catch(e){msg.textContent=e.message}finally{sync.disabled=false}};let rows=[],previous='';function update(){const x=rows[Number(record.value)];previous=field.value==='ingredients'?JSON.stringify(x?.ingredients||[]):String(x?.[field.value]??'');before.textContent='Valore attuale: '+previous;after.value=previous;save.disabled=!x;compositionUI13(root,after,field.value);priceUI133(root,after,field.value,c.value);}function populate(){rows=({recipes:RECIPES,alium:ALIUM,ingredients:INGREDIENTS,market:MARKET})[c.value];record.replaceChildren();field.replaceChildren();rows.forEach((x,i)=>add(record,String(i),(x.id?'#'+x.id+' · ':'')+(x.name||'Senza nome')+(x.type?' · '+x.type:'')));for(const [v,t] of ({recipes:[['name','Nome'],['effect','Effetto'],['extra','Extra']],alium:[['name','Nome'],['effect','Effetto'],['note','Nota'],['useful','Utilità'],['ingredients','Composizione']],ingredients:[['sell','Vendita'],['buy','Acquisto'],['bulk','Prezzo mercante']],market:[['sell','Vendita'],['buy','Acquisto'],['bulk','Prezzo mercante']]})[c.value])add(field,v,t);update();}c.onchange=populate;record.onchange=field.onchange=update;populate();if(editTarget){const t=editTarget;editTarget=null;c.value=t.archive;populate();const i=rows.findIndex(x=>String(c.value==='ingredients'?x.name:x.id)===t.id);if(i>=0){record.value=String(i);update();}}save.onclick=async()=>{const x=rows[Number(record.value)],nuovo=after.value;if(!x||nuovo===previous)return;if(!confirm('Confermare la modifica?'))return;save.disabled=true;try{await request012('edit13',{password:editorPassword,archivio:c.value,id:c.value==='ingredients'?encodeURIComponent(x.name):String(x.id),campo:field.value,precedente:previous,nuovo});msg.textContent='Modifica confermata. Aggiornamento archivi…';await loadData(profile)}catch(e){msg.textContent=e.message+' — non ripetere se viene segnalata una operazione da verificare.'}finally{save.disabled=false}};}
async function history012(root){const ticket=(root.historyTicket1||0)+1;root.historyTicket1=ticket;try{const snap=await cachedAdmin1('history',()=>accountSnapshot200('audit200'));if(!root.isConnected||!admin()||root.historyTicket1!==ticket)return;const latest=snap.docs.map(d=>d.data()).filter(x=>x.status==='completed').map(x=>x.completedAt?.toDate?.()||x.timestamp?.toDate?.()).filter(Boolean).sort((a,b)=>b-a)[0];const stamp=document.createElement('p');stamp.textContent='Ultima sincronizzazione completata (ultime 50 operazioni): '+(latest?.toLocaleString('it-IT')||'—');root.append(stamp);const h=document.createElement('h3');h.textContent='Ultime 50 operazioni';root.append(h);if(snap.empty)root.append('Nessuna operazione registrata.');for(const d of snap.docs){const x=d.data(),p=document.createElement('p');p.textContent=[x.timestamp?.toDate?.().toLocaleString('it-IT'),x.author||x.email,x.collection+' / '+x.documentId+' / '+x.field,x.status,'Prima: '+x.before,'Dopo: '+x.after].join(' · ');root.append(p);if(editorPassword&&['pending','review_required'].includes(x.status)){const b=document.createElement('button');b.textContent='Verifica e completa operazione';b.onclick=async()=>{if(!confirm('Tentare il recupero senza modificare Google Sheets?'))return;b.disabled=true;try{await request012('recover',{password:editorPassword,registro:d.id});await loadData(profile)}catch(e){alert(e.message)}finally{b.disabled=false}};root.append(b)}}}catch(e){if(root.historyTicket1!==ticket)return;root.textContent='Cronologia non disponibile: '+(e.code||e.message)}}

main.addEventListener("click",e=>{const b=e.target.closest("[data-edit-archive]");if(!b||!editorPassword||!profile?.editor||!profile.active||!profile.approved)return;editTarget={archive:b.dataset.editArchive,id:b.dataset.editId};switchTab("settings");document.querySelector("#editor012")?.scrollIntoView({block:"start"});});

function compositionUI13(root,after,field){root.querySelector('#composition13')?.remove();after.hidden=field==='ingredients';if(!after.hidden)return;const box=document.createElement('div');box.id='composition13';after.after(box);let vals=JSON.parse(after.value);const allowed=INGREDIENTS.filter(x=>x.alium).sort((a,b)=>a.name.localeCompare(b.name,'it'));const color=name=>COLORS[allowed.find(x=>x.name===name)?.source]||'#d4b6e5';for(let i=0;i<6;i++){const label=document.createElement('label');label.textContent='Ing. '+(i+1)+'° passaggio';const sel=document.createElement('select');sel.add(new Option(i===0?'Alium':'— Nessun ingrediente —',i===0?'Alium':''));if(i===0)sel.disabled=true;else{sel.add(new Option('Alium','Alium'));for(const x of allowed){const o=new Option(x.name+' ('+x.gen+')',x.name);o.style.color=color(x.name);sel.add(o);}}if(vals[i]&&!Array.from(sel.options).some(o=>o.value===vals[i]))sel.add(new Option(vals[i],vals[i]));sel.value=vals[i]||(i===0?'Alium':'');sel.style.color=color(sel.value);sel.onchange=()=>{vals[i]=sel.value;sel.style.color=color(sel.value);const last=vals.findLastIndex(Boolean);after.value=JSON.stringify(Array.from({length:last+1},(_,j)=>vals[j]||''));};label.append(sel);box.append(label);}const note=document.createElement('p');note.className='muted';note.textContent='Ordine e generazione degli ingredienti sono vincolanti. Alium non ha una generazione indicata.';box.append(note);}

function globalSync13(root){const panel=document.createElement('div'),scan=document.createElement('button'),out=document.createElement('div');scan.textContent='Scansiona tutti gli archivi';panel.append(scan,out);root.append(panel);scan.onclick=async()=>{scan.disabled=true;out.textContent='Confronto in corso…';try{const r=await request012('scan137',{password:editorPassword});out.replaceChildren();const info=document.createElement('p');info.textContent=['add','update','delete'].map((k,i)=>['Aggiunte','Aggiornamenti (anche spostamenti)','Eliminazioni'][i]+': '+r.changes.filter(d=>d.kind===k).length).join(' · ');out.append(info);for(const b of r.blocked){const e=document.createElement('p');e.textContent=b;out.append(e);}for(const d of r.changes){const e=document.createElement('details'),t=document.createElement('summary'),v=document.createElement('pre');t.textContent=({add:'＋ Aggiunta',update:'↔ Aggiornamento',delete:'⚠ Eliminazione'})[d.kind]+' · '+d.k+' #'+d.id+' · '+d.name;v.style.whiteSpace='pre-wrap';v.textContent='Prima: '+JSON.stringify(d.before,null,2)+'\nDopo: '+JSON.stringify(d.after,null,2);e.append(t,v);out.append(e);}if(!r.changes.length||r.blocked.length)return;const go=document.createElement('button');go.textContent='Sincronizza tutte le differenze';out.append(go);go.onclick=async()=>{if(!confirm('Applicare tutte le '+r.changes.length+' differenze, incluse '+r.changes.filter(d=>d.kind==='delete').length+' eliminazioni? Google Sheets non sarà modificato.'))return;go.disabled=true;scan.disabled=true;try{const x=await request012('apply137',{password:editorPassword,digest:r.digest});info.textContent=x.count+' differenze importate';await loadData(profile);}catch(e){info.textContent=e.message+' — ripetere la scansione.';}finally{scan.disabled=false;}};}catch(e){out.textContent=e.message;}finally{scan.disabled=false;}};}

function icon134(name){const paths={edit:'<path d="m15 5 4 4M4 20l4-1L20 7a2.8 2.8 0 0 0-4-4L4 15z"/>',plus:'<circle cx="12" cy="12" r="9"/><path d="M8 12h8m-4-4v8"/>',book:'<path d="M12 5v15M3 4c4-1 6 0 9 2 3-2 5-3 9-2v14c-4-1-6 0-9 2-3-2-5-3-9-2z"/>',leaf:'<path d="M20 3C6 3 2 9 5 16c7 5 15-1 15-13ZM3 21l12-12"/>',bag:'<rect x="4" y="8" width="16" height="13" rx="2"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/>',next:'<path d="m9 5 7 7-7 7"/>'};return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths[name]||paths.book}</svg>`;}
function priceUI133(root,after,field,archive){
 root.querySelector('.price134')?.remove();
 if(!['sell','buy','bulk'].includes(field)){after.hidden=field==='ingredients';return;}
 const box=document.createElement('div');box.className='price134';after.after(box);
 const title=document.createElement('h4');title.textContent='Imposta prezzo';box.append(title);
 const mode=document.createElement('select'),qty=document.createElement('input'),amount=document.createElement('input'),coin=document.createElement('select');
 const modes=[['empty','Non definito'],['single','Prezzo unitario'],['multiple','Prezzo multiplo']];
 for(const [v,t] of modes)mode.add(new Option(t,v));
 for(const v of ['Scheggia','Pezzo','Intero'])coin.add(new Option(v,v));
 qty.type=amount.type='number';qty.min=amount.min='1';qty.step=amount.step='1';qty.value=amount.value='1';
 const m=/^(?:([1-9][0-9]*) (?:Ing\.|Op\.|Opera|Opere) x )?([1-9][0-9]*) (Scheggia|Schegge|Pezzo|Pezzi|Intero|Interi)$/.exec(after.value);
 mode.value=m?(m[1]?'multiple':'single'):'empty';if(m){qty.value=m[1]||'1';amount.value=m[2];coin.value=({Schegge:'Scheggia',Pezzi:'Pezzo',Interi:'Intero'})[m[3]]||m[3];}
 const tabs=document.createElement('div');tabs.className='price-tabs134';box.append(tabs);const buttons=modes.map(([v,t])=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>{mode.value=v;refresh(true)};tabs.append(b);return b});
 const grid=document.createElement('div');grid.className='price-fields134';box.append(grid);
 const label=(t,e)=>{const l=document.createElement('label');l.textContent=t;l.append(e);grid.append(l);return l;};
 const goods=document.createElement('input');goods.readOnly=true;goods.value=archive==='ingredients'?'Ingredienti':'Opere';
 const ql=label('Quantità beni',qty),gl=label('Tipologia beni',goods),al=label('Quantità monete',amount),cl=label('Taglio della moneta',coin);
 const summary=document.createElement('div');summary.className='price-summary134';summary.innerHTML='<small>Scrittura nel foglio Google</small><strong class="price-preview134"></strong><div><span>Valore complessivo</span><b></b></div><div><span>Valore per singolo bene</span><b></b></div>';box.append(summary);
 function refresh(write){buttons.forEach((b,i)=>{const active=modes[i][0]===mode.value;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});ql.hidden=gl.hidden=mode.value!=='multiple';al.hidden=cl.hidden=mode.value==='empty';const valid=/^[1-9][0-9]*$/.test(amount.value)&&(mode.value!=='multiple'||/^[1-9][0-9]*$/.test(qty.value));if(write){if(mode.value==='empty')after.value='';else if(valid)after.value=(mode.value==='multiple'?qty.value+' '+(archive==='ingredients'?'Ing.':'Op.')+' x ':'')+amount.value+' '+(amount.value==='1'?coin.value:({Scheggia:'Schegge',Pezzo:'Pezzi',Intero:'Interi'})[coin.value]);else after.value='! Quantità non valida';}summary.querySelector('strong').textContent=after.value||'Non definito';const total=Number(amount.value)*({Scheggia:1,Pezzo:10,Intero:100}[coin.value]);const fmt=n=>Number.isFinite(n)?n.toLocaleString('it-IT',{maximumFractionDigits:3})+' '+(n===1?'Scheggia':'Schegge'):'—';const values=summary.querySelectorAll('b');values[0].textContent=valid&&mode.value!=='empty'?fmt(total):'—';values[1].textContent=valid&&mode.value!=='empty'?fmt(total/(mode.value==='multiple'?Number(qty.value):1)):'—';}
 for(const e of [qty,amount,coin])e.addEventListener('input',()=>refresh(true));after.hidden=true;refresh(false);
}

function editorMenu133(root){const bar=document.createElement('div'),panel=document.createElement('div');bar.className='editor-tabs134';let current='';const buttons=[];function open(name){panel.replaceChildren();current=current===name?'':name;buttons.forEach(b=>{const active=b.dataset.menu===current;b.classList.toggle('active',active);b.setAttribute('aria-expanded',String(active))});if(current==='Modifica')drawEditForm012(panel);if(current==='Nuovo')newForm133(panel);}for(const [name,icon] of [['Modifica','edit'],['Nuovo','plus']]){const b=document.createElement('button');b.type='button';b.dataset.menu=name;b.innerHTML=icon134(icon)+'<span>'+name+'</span>';b.onclick=()=>open(name);bar.append(b);buttons.push(b);}root.append(bar,panel);if(editTarget)open('Modifica');}
function newForm133(root){const form=document.createElement('div');form.className='new-form134';root.append(form);const select=(parent,label,opts)=>{const l=document.createElement('label'),e=document.createElement('select');l.textContent=label;for(const [v,t] of opts)e.add(new Option(t,v));l.append(e);parent.append(l);return e;};const input=(parent,label)=>{const l=document.createElement('label'),e=document.createElement('input');l.textContent=label;l.append(e);parent.append(l);return e;};const menu=document.createElement('div');menu.className='new-menu134';form.append(menu);const body=document.createElement('div');body.className='new-body134';form.append(body);body.hidden=true;let school='',kind={value:''};const entries=[['RICETTARIO',[['recipes','Artimagia','Nuova opera di Artimagia','book'],['recipes','Alchimia','Nuova opera di Alchimia','book'],['recipes','Forgiatura','Nuova opera di Forgiatura','book'],['alium','','Nuova creazione Alium','book']]],['MERCATO',[['ingredients','','Nuovo articolo – Ingredienti','leaf'],['market','','Nuovo articolo – Opere','bag']]]];let heading='';for(const [group,items] of entries){const section=document.createElement('section'),h=document.createElement('h4');h.textContent=group;section.append(h);for(const [k,sc,t,ic] of items){const b=document.createElement('button');b.type='button';b.innerHTML=icon134(ic)+'<span>'+t+'</span>'+icon134('next');b.onclick=()=>{kind.value=k;school=sc;heading=t;menu.hidden=true;body.hidden=false;draw()};section.append(b);}menu.append(section);}
function draw(){body.replaceChildren();const back=document.createElement('button');back.type='button';back.className='back134';back.textContent='‹ Torna al menu';back.onclick=()=>{body.hidden=true;menu.hidden=false;body.replaceChildren()};const h=document.createElement('h3');h.textContent=heading;body.append(back,h);const k=kind.value,name=input(body,'Nome'),getters={name:()=>name.value};if(k==='recipes'){const type=select(body,'Tipologia',({Artimagia:['RUNA','PERGAMENA','GRIMORIO'],Alchimia:['POZIONE','VELENO'],Forgiatura:['TAGLIO','PLACCATURA']}[school]||Object.keys(TYPES)).map(x=>[x,x])),level=select(body,'Livello',['BASE','MEDIO','AVANZATO'].map(x=>[x,x])),parts=document.createElement('div');parts.className='new-parts134';body.append(parts);let sels=[];function rebuild(){parts.replaceChildren();const n={BASE:4,MEDIO:5,AVANZATO:6}[level.value];sels=Array.from({length:n},(_,i)=>{const e=select(parts,'Ing. '+(i+1)+'° passaggio',Object.keys(COLORS).sort((a,b)=>a.localeCompare(b,'it')).map(x=>[x,x]));if(i===0||i===n-1){e.value=TYPES[type.value][i===0?0:1];e.disabled=true;}return e;});}type.onchange=level.onchange=rebuild;rebuild();Object.assign(getters,{type:()=>type.value,level:()=>level.value,parts:()=>sels.map(e=>e.value),effect:()=>effect.value,extra:()=>extra.value});const effect=textArea134(body,'Effetto'),extra=textArea134(body,'Extra');}else if(k==='alium'){const after=document.createElement('textarea');after.value='["Alium"]';body.append(after);compositionUI13(body,after,'ingredients');const effect=textArea134(body,'Effetto'),note=select(body,'Nota',['','Base','Medio','Avanzato'].map(x=>[x,x||'—'])),useful=select(body,'Utilità',['','Si','No','Sni'].map(x=>[x,x||'—']));Object.assign(getters,{ingredients:()=>JSON.parse(after.value),effect:()=>effect.value,note:()=>note.value,useful:()=>useful.value});}else{for(const [key,label] of [['sell','Vendita'],['buy','Acquisto'],['bulk','Acquisto mercante']]){const wrap=document.createElement('div'),h=document.createElement('h4'),after=document.createElement('textarea');h.textContent=label;wrap.className='new-price-wrap134';wrap.append(h,after);body.append(wrap);priceUI133(wrap,after,key,k);getters[key]=()=>after.value;}}
 const save=document.createElement('button'),msg=document.createElement('p');save.textContent='Crea nuovo elemento';body.append(save,msg);save.onclick=async()=>{try{const data=Object.fromEntries(Object.entries(getters).map(([k,f])=>[k,f()]));if(!data.name.trim())throw Error('Nome obbligatorio');if(!confirm('Creare '+data.name+'? La nuova riga non sarà eliminata automaticamente.'))return;save.disabled=true;const r=await request012('create133',{password:editorPassword,archivio:k,data});msg.textContent='Creato: '+r.id;await loadData(profile);}catch(e){msg.textContent=e.message;}finally{save.disabled=false;}};}}

function textArea134(parent,label){const l=document.createElement("label"),e=document.createElement("textarea");l.className="wide134";l.textContent=label;e.rows=4;l.append(e);parent.append(l);return e;}

// 1.3 — separate Firestore collections; all authorization is enforced by rules.

function stopPending130(){window.features208?.reset();if(pendingStop130)pendingStop130();pendingStop130=null;pendingUid130=null;pending130(false)}
function startPending130(){if(!admin()||!navigator.onLine){stopPending130();return}const uid=auth.currentUser.uid;if(pendingUid130===uid)return;stopPending130();pendingUid130=uid;let stopped=false;async function check(){window.features208?.refresh();try{const rows=await loreAPI200.call('users200');if(!stopped&&admin()&&auth.currentUser?.uid===uid)pending130(rows.some(x=>x.data.active&&!x.data.approved))}catch{}}check();const timer=setInterval(check,180000);pendingStop130=()=>{stopped=true;clearInterval(timer)};}
async function accountSnapshot200(action){const rows=await loreAPI200.call(action);return {empty:!rows.length,docs:rows.map(r=>({id:r.id,data:()=>{const x={...r.data};for(const k of ['timestamp','completedAt'])if(typeof x[k]==='string'){const d=new Date(x[k]);x[k]={toDate:()=>d}}return x}}))}}

function requirePersonal130(){const u=auth.currentUser;if(!u||offline138||!navigator.onLine||!profile?.active||!profile?.approved)throw Error('Connessione e accesso autorizzato necessari.');return u.uid}
window.personalAPI130={
 uid:()=>auth.currentUser?.uid,online:()=>!!auth.currentUser&&!offline138&&!!profile?.approved&&!!profile?.active,admin,
 async load(){const uid=requirePersonal130();const [bag,p]=await Promise.all([loreAPI200.call('bagRead200'),loreAPI200.call('profileRead200')]);if(requirePersonal130()!==uid)throw Error('Account cambiato.');return {bag,profile:p}},
 async saveBag(draft){requirePersonal130();return loreAPI200.call('bagWrite200',{data:cleanBag130(draft)})},
 async saveProfile(value){const uid=requirePersonal130(),p=cleanProfile130(value);if(p.nickname.length>40||/\p{Cc}/u.test(p.nickname))throw Error('Nickname non valido.');await loreAPI200.call('profileSave200',{data:p});if(requirePersonal130()!==uid)throw Error('Account cambiato.');return p},
 async directory(){const uid=requirePersonal130();const rows=await loreAPI200.call('directory200');if(requirePersonal130()!==uid)throw Error('Account cambiato.');return rows.map(d=>({...cleanProfile130(d),uid:d.uid}))},
 async readBag(uid){requirePersonal130();if(!admin())throw Error('Solo amministratore.');return loreAPI200.call('bagRead200',{uid})}
};

window.loreAPI200={uid:()=>auth.currentUser?.uid,online:()=>!!auth.currentUser&&!!profile?.approved&&!!profile?.active&&!offline138&&navigator.onLine,editor:()=>!!profile?.editor,admin:roleAdmin,async call(action,payload={}){const u=auth.currentUser;if(!this.online())throw Error('Connessione e accesso autorizzato necessari');const idToken=await u.getIdToken();const response=await fetch(backend012,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({...payload,action,idToken,device:device200.token()})});if(!response.ok)throw Error('Servizio lore non disponibile');const result=await response.json();if(auth.currentUser?.uid!==u.uid)throw Error('Account cambiato');if(!result.ok){if(isDeviceDenied207(result.error))denyDevice207(u,result.error);throw Error(result.error||'Operazione non riuscita')}return result.risultato}};


window.deviceAPI200={async call(action,payload={}){const u=auth.currentUser;if(!u||!navigator.onLine)throw Error('Connessione necessaria');const idToken=await u.getIdToken();const res=await fetch(backend012,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({...payload,action,idToken,device:device200.token()})});const data=await res.json();if(auth.currentUser?.uid!==u.uid)throw Error('Account cambiato');if(!data.ok){const e=Error(data.error||'Operazione rifiutata');if(/Sessione non valida|Account non autorizzato|Permessi di modifica insufficienti|Identita utente non corrispondente/i.test(e.message))e.code='permission-denied';throw e;}return data.risultato}};

// RC7: existing installation may be recognized without creating any new slot.
const slotKey207=uid=>'ravnashDeviceSlot200:'+uid, blockKey207=uid=>'ravnashDeviceBlocked207:'+uid;
const deniedInMemory207=new Set();
function isDeviceDenied207(msg){return /Dispositivo non autorizzato/i.test(msg||'')}
function deviceBlocked207(uid){try{return deniedInMemory207.has(uid)||localStorage.getItem(blockKey207(uid))==='yes'}catch{return true}}
function clearDeviceBlock207(uid){deniedInMemory207.delete(uid);try{localStorage.removeItem(blockKey207(uid))}catch{}}
function denyDevice207(u,msg){
 if(auth.currentUser?.uid!==u.uid)return;
 if(deniedInMemory207.has(u.uid)&&document.querySelector('#devicesGate200'))return;
 deniedInMemory207.add(u.uid);
 try{localStorage.setItem(blockKey207(u.uid),'yes');localStorage.removeItem(slotKey207(u.uid))}catch{}
 eraseArchive75(u.uid);window.loreStore200?.erase(u.uid,true);
 // Preserve unpublished local work; it remains locked until authorization succeeds.
 lock(msg||'Dispositivo non autorizzato');showDeviceGate200(u);
}
function deviceLabel207(){return /iPhone|iPad/.test(navigator.userAgent)?'iPhone / iPad':/Android/.test(navigator.userAgent)?'Android':'Browser / computer'}
async function ensureDevice200(u){
 const k=slotKey207(u.uid);
 if(!deviceBlocked207(u.uid)&&(localStorage.getItem(k)||validOffline207(u,read138(u.uid))))return;
 try{
  const rows=await listDevices207();
  if(auth.currentUser?.uid!==u.uid)throw Error('Account cambiato');
  const r=rows.find(x=>x.current===true);
  if(!r)throw Error('Dispositivo non autorizzato: conferma la nuova installazione');
  localStorage.setItem(k,r.id);
 }catch(e){if(isDeviceDenied207(e.message))e.code='device-limit';throw e}
}
async function listDevices207(){
 const result=await deviceAPI200.call('deviceList200',{protocol:210});
 const rows=Array.isArray(result)?result:result?.devices;
 if(!Array.isArray(rows)||rows.some(r=>!r||typeof r.current!=='boolean'||typeof r.id!=='string'||!r.id)){
 // Older projects can still route deviceList200 to their original handler.
 const probe=await deviceAPI200.call('loreRead200',{deviceList210:true});
 if(probe?.service==='RC10'&&Array.isArray(probe.devices)&&probe.devices.every(r=>r&&typeof r.current==='boolean'&&typeof r.id==='string'&&r.id))return probe.devices;
 const e=Error('Elenco dispositivi incompatibile. Verifica che la distribuzione /exec usata dall’app pubblichi Lore200 RC10.');e.code='device-protocol';throw e;}
 
 return rows;
}
async function checkCurrentDevice207(u){
 const rows=await listDevices207();
 if(auth.currentUser?.uid!==u.uid)return;
 const current=rows.find(r=>r.current===true);
 if(!current)denyDevice207(u,'Dispositivo non autorizzato');
}
function deviceRow207(r,msg,refresh,{allowSelf=false,needsReauth=false}={}){
 const row=document.createElement('div');row.className='deviceRow207';
 const label=document.createElement('strong');label.textContent=r.label+(r.current?' · Questo dispositivo':'');
 const detail=document.createElement('small');detail.textContent='Registrato: '+new Date(r.created).toLocaleDateString('it-IT')+' · Ultima attività: '+(r.lastSeen?new Date(r.lastSeen).toLocaleString('it-IT'):'non ancora registrata');
 row.append(label,detail);
 if(!r.current||allowSelf){const b=document.createElement('button');b.textContent=r.current?'Revoca questo dispositivo':'Revoca';b.onclick=async()=>{
  if(!confirm('Revocare questa installazione?'))return;
  b.disabled=true;try{if(needsReauth){const u=auth.currentUser;if(!u)throw Error('Accedi con Google');await reauthenticateWithPopup(u,new GoogleAuthProvider());await u.getIdToken(true)}await deviceAPI200.call('deviceRevoke200',{id:r.id});await refresh()}catch(e){msg.textContent=e.message;b.disabled=false}
 };row.append(b)}
 return row;
}
function showDeviceGate200(u){
 document.querySelector('#devicesGate200')?.remove();const panel=document.createElement('div');panel.id='devicesGate200';panel.className='setup131';
 const title=document.createElement('h2');title.textContent='Dispositivi autorizzati';
 const msg=document.createElement('p');msg.setAttribute('role','status');msg.textContent='Verifica delle installazioni…';
 const listRoot=document.createElement('div');const authorize=document.createElement('button');authorize.textContent='Autorizza questo dispositivo';authorize.disabled=true;
 const reload=document.createElement('button');reload.textContent='Ricarica elenco';let forceReauth=false;
 panel.append(title,msg,listRoot,authorize,reload);gate.append(panel);
 async function refresh(){
  authorize.disabled=true;
  try{
   const list=await listDevices207();if(auth.currentUser?.uid!==u.uid||!panel.isConnected)return;
   listRoot.replaceChildren();const current=list.find(r=>r.current===true);
   msg.textContent=current?'Installazione riconosciuta. Puoi riaprire l’app.':list.length+' / 4 installazioni autorizzate. '+(list.length>=4?'Revocane una per aggiungerne un’altra.':'Per aggiungere questa installazione è necessaria una conferma Google.');
   for(const r of list)listRoot.append(deviceRow207(r,msg,refresh,{needsReauth:!current}));
   authorize.textContent=current?'Riapri applicazione':'Autorizza questo dispositivo';
   authorize.disabled=!current&&list.length>=4;
   authorize.onclick=async()=>{
    authorize.disabled=true;
    try{
     if(!current){
      // A direct user gesture opens Google; no automatic registration.
      if(!confirm('Autorizzare questa installazione? Potrebbe essere richiesta una nuova conferma Google.')){authorize.disabled=false;return;}
      const token=await u.getIdTokenResult();
      if(forceReauth||Date.now()-Date.parse(token.authTime)>240000){await reauthenticateWithPopup(u,new GoogleAuthProvider());await u.getIdToken(true);}
     }
     if(auth.currentUser?.uid!==u.uid)throw Error('Account cambiato');
     const r=await deviceAPI200.call('deviceRegister200',{label:deviceLabel207(),confirm207:!current});
     if(auth.currentUser?.uid!==u.uid)throw Error('Account cambiato');
     localStorage.setItem(slotKey207(u.uid),r.id);clearDeviceBlock207(u.uid);panel.remove();await verify138(u,true);
    }catch(e){if(isDeviceDenied207(e.message)&&/nuovamente con Google/i.test(e.message)){forceReauth=true;authorize.textContent='Conferma con Google';}msg.textContent=e.code||e.message;authorize.disabled=false}
   };
  }catch(e){msg.textContent=e.message}
 }
 reload.onclick=refresh;refresh();
}
window.showDeviceSettings200=async function(root){
 const u=auth.currentUser;if(!u)return;
 root.replaceChildren();const msg=document.createElement('p');root.append(msg);
 if(!navigator.onLine){msg.textContent='Connettiti per gestire le installazioni.';return}
 if(offline138){msg.textContent='Verifica del dispositivo…';await verify138(u);if(auth.currentUser?.uid!==u.uid)return;if(offline138){msg.textContent='Verifica online non riuscita. Riprova tra poco.';return}if(!root.isConnected)return}
 try{
  const rows=await listDevices207();if(auth.currentUser?.uid!==u.uid||!root.isConnected)return;
  if(!rows.some(r=>r.current===true)){denyDevice207(u,'Dispositivo non autorizzato');return;}
  msg.textContent=rows.length+' / 4 installazioni registrate';
  for(const r of rows)root.append(deviceRow207(r,msg,async()=>{if(r.current)denyDevice207(u,'Installazione revocata');else await window.showDeviceSettings200(root)},{allowSelf:true}));
 }catch(e){msg.textContent=e.message}
};

window.addEventListener('storage',e=>{const u=auth.currentUser;if(u&&e.key===blockKey207(u.uid)&&e.newValue==='yes')denyDevice207(u,'Dispositivo non autorizzato');});
