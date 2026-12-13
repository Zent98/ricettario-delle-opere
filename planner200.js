(()=>{'use strict';
const el=(t,s)=>{const n=document.createElement(t);if(s)n.textContent=s;return n};const btn=(s,f)=>{const b=el('button',s);b.type='button';b.onclick=f;return b};
function open(){const uid=window.loreAPI200?.uid();if(!uid||document.querySelector('#protectedApp').hidden)return;const key='ravnashPX200:'+uid;let state={total:20,free:20,owned:[],plan:[]};try{const old=JSON.parse(localStorage.getItem(key));if(old&&Array.isArray(old.owned)&&Array.isArray(old.plan))state=old}catch{}const rows=rulesIndex200.filter(r=>r.kind==='Abilità'&&Number.isInteger(r.px));document.querySelector('#protectedApp').classList.remove('home101');main.replaceChildren();const screen=el('section');screen.className='screen loreScreen200';screen.append(btn('← Personaggio',()=>window.openCharacter200()),el('h1','Sviluppo del personaggio'),el('p','Inserisci i PX dal tuo cartellino.'));
const fields=el('div');fields.className='panel';const total=el('input'),free=el('input');for(const [name,input] of [['PX totali',total],['PX liberi',free]]){const label=el('label',name);input.type='number';input.min=0;input.max=999999;input.step=1;label.append(input);fields.append(label)}total.value=state.total;free.value=state.free;
const planBox=el('details');planBox.className='panel';const planList=el('div');const planTitle=el('summary','Riepilogo progetto');planBox.append(planTitle,planList);const status=el('p');status.setAttribute('role','status');const q=el('input');q.type='search';q.placeholder='Cerca abilità';const mode=el('select');for(const x of ['Tutte','Possedute','In progetto'])mode.append(el('option',x));const list=el('div');function save(){try{if(window.loreAPI200?.uid()!==uid)throw Error('Account cambiato');localStorage.setItem(key,JSON.stringify(state))}catch(e){status.textContent+=' · Salvataggio non disponibile: '+e.message}}

free.readOnly=true;free.removeAttribute('min');
const ownedBox=el('details'),ownedTitle=el('summary','Riepilogo abilità possedute'),ownedList=el('div');ownedBox.className='panel';ownedBox.append(ownedTitle,ownedList);
function summary(){choices.replaceChildren();syncStatus.textContent='';
 try{
 const t=px200.totals(rows,state);state.free=t.free;free.value=t.free;state.plan=t.plan;
 status.textContent='Possedute · '+t.spent+' PX  |  Progetto · '+t.cost+' PX  |  '+(t.remaining<0?'Mancano '+(-t.remaining):'Restano '+t.remaining)+' PX';
 for(const [field,caption,heading,host] of [['owned','Riepilogo abilità possedute',ownedTitle,ownedList],['plan','Riepilogo progetto',planTitle,planList]]){
 const selected=rows.filter(r=>state[field].includes(px200.id(r)));heading.textContent=caption+' · '+selected.length;host.replaceChildren();
 if(!selected.length)host.append(el('p','Nessuna abilità.'));
 for(const r of selected){const k=px200.id(r),row=el('div');row.className='pxRow210';row.append(el('span',r.title+' · '+r.px+' PX'));
 function action(sign,label,add){const b=btn(sign,()=>{state[field]=state[field].filter(x=>x!==k);if(add)state.owned.push(k);summary();draw()});b.setAttribute('aria-label',label+r.title);row.append(b)}
 if(field==='plan')action('+','Passa a posseduta · ',true);action('−',field==='plan'?'Rimuovi dal progetto · ':'Rimuovi dalle possedute · ',false);host.append(row)}
 }
 if(t.plan.length)planList.append(btn('Azzera solo il progetto',()=>{if(confirm('Rimuovere le abilità in progetto?')){state.plan=[];summary();draw()}}));save()
 }catch(e){status.textContent=e.message;free.value=''}
}
const general=['Creazione','Attacco','Difesa','Utilità','Magiche'],academies=['Nuove Frontiere','Dogma Purpurea','Caserma d’Acciaio','Loggia di Cristallo'],opened=new Set(),openAbilities=new Set();
function draw(){list.replaceChildren();const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase(),word=norm(q.value);const visible=rows.filter(r=>norm(r.title+' '+(r.group||'')+' '+(r.description||'')).includes(word)).filter(r=>mode.value==='Tutte'||(mode.value==='Possedute'?state.owned:state.plan).includes(px200.id(r)));
function fold(name,count,parent,defaultOpen=false){const d=el('details');d.className='panel pxGroup203';d.open=!!word||mode.value!=='Tutte'||opened.has(name)||defaultOpen;d.append(el('summary',name+' · '+count));d.ontoggle=()=>{if(d.isConnected){if(d.open)opened.add(name);else opened.delete(name)}};parent.append(d);return d}
function card(r,parent){const k=px200.id(r),card=el('article');card.className='recipe pxCard203';const detail=el('details');detail.open=openAbilities.has(k)||!!word;detail.ontoggle=()=>{if(detail.isConnected){if(detail.open)openAbilities.add(k);else openAbilities.delete(k)}};detail.append(el('summary',r.title),el('p',r.description||'Consulta la descrizione originale nel manuale.'),btn('Apri Tomo II · pag. '+r.page,()=>window.openManualPage200(2,r.page)));card.append(detail,el('p',r.px+' PX'));const controls=el('div');controls.className='pxOptions203';for(const [field,label] of [['owned','Posseduta'],['plan','In progetto']]){const l=el('label',label+' '),c=el('input');c.type='checkbox';c.checked=state[field].includes(k);c.disabled=field==='plan'&&state.owned.includes(k);c.onchange=()=>{state[field]=c.checked?[...new Set([...state[field],k])]:state[field].filter(x=>x!==k);if(field==='owned'&&c.checked)state.plan=state.plan.filter(x=>x!==k);summary();draw()};l.prepend(c);controls.append(l)}card.append(controls);parent.append(card)}
for(const name of general){const rr=visible.filter(r=>r.group===name);if(rr.length){const d=fold('Abilità di '+name.toLowerCase(),rr.length,list);rr.forEach(r=>card(r,d))}}
const count=visible.filter(r=>academies.includes(r.group)).length;if(count){const d=fold('Abilità di Accademia',count,list);for(const name of academies){const rr=visible.filter(r=>r.group===name);if(rr.length){const a=fold(name,rr.length,d);rr.forEach(r=>card(r,a))}}}if(!visible.length)list.append(el('p','Nessuna abilità corrispondente.'))}

const syncStatus=el('p'),choices=el('div');syncStatus.setAttribute('role','status');
const snapshot=()=>JSON.stringify({total:state.total,owned:state.owned,plan:state.plan});
let busy=false;
const syncButton=btn('Sincronizza piano PX',async()=>{
 if(busy)return;
 if(!loreAPI200.online()){syncStatus.textContent='Collegati per confrontare il piano con la copia online.';return}
 if(!total.value||!total.validity.valid){syncStatus.textContent='Correggi i PX totali.';return}
 choices.replaceChildren();syncStatus.textContent='Verifica del piano…';busy=true;
 const before=snapshot(),valid=()=>screen.isConnected&&uid===loreAPI200.uid()&&before===snapshot()&&JSON.stringify(state)===localStorage.getItem(key);
 try{
 const remote=await loreAPI200.call('loreRead200',{px210:'read'});
 if(!valid())throw Error('Piano cambiato. Ripeti il confronto.');
 if(remote.service!=='RC10'||!Number.isSafeInteger(remote.version))throw Error('Distribuzione Apps Script da aggiornare alla RC10.');
 const x=remote.state;
 if(x&&JSON.stringify(x)===before){syncStatus.textContent='Piano già sincronizzato.';return}
 if(x){
 const t=px200.totals(rows,x);
 syncStatus.textContent='Piano online · '+x.total+' PX totali · '+t.free+' liberi · '+t.cost+' in progetto.';
 const remoteList=el('details');remoteList.append(el('summary','Confronta le abilità online'));
 for(const [field,label] of [['owned','Possedute'],['plan','In progetto']])remoteList.append(el('p',label+' · '+(rows.filter(r=>x[field].includes(px200.id(r))).map(r=>r.title).join(', ')||'Nessuna')));
 choices.append(remoteList,btn('Usa piano online',()=>{if(busy)return;if(!valid()){syncStatus.textContent='Ripeti il confronto.';return}if(!confirm('Sostituire il piano locale con la copia online?'))return;state=x;total.value=x.total;summary();draw();choices.replaceChildren();syncStatus.textContent='Piano online caricato.'}))
 }else syncStatus.textContent='Nessun piano online. Puoi salvare quello locale.';
 choices.append(btn(x?'Sostituisci copia online':'Salva copia online',async()=>{
 if(busy)return;if(!valid()){syncStatus.textContent='Ripeti il confronto.';return}
 if(x&&!confirm('Sostituire la copia online con questo piano?'))return;
 busy=true;choices.replaceChildren();
 try{const r=await loreAPI200.call('loreWrite200',{px210:'save',state:JSON.parse(before),version:remote.version});if(r.service!=='RC10')throw Error('Salvataggio non confermato.');syncStatus.textContent=valid()?'Piano sincronizzato.':'Copia salvata. Ci sono ulteriori modifiche locali.'}catch(e){syncStatus.textContent=e.message}finally{busy=false}
 }))
 }catch(e){syncStatus.textContent=e.message}finally{busy=false}
});
fields.append(syncButton,syncStatus,choices);
function update(){state.total=total.value===''?NaN:Number(total.value);summary();for(const box of [list,ownedList,planList])box.inert=!total.value||!total.validity.valid}total.oninput=update;q.oninput=mode.onchange=draw;fields.append(status);screen.append(fields,ownedBox,planBox,q,mode,list,el('p','Piano salvato su questo dispositivo. PX liberi = totale meno abilità possedute. Il progetto indica la spesa futura. Verifica prerequisiti e limitazioni nel manuale.'));main.append(screen);summary();draw()}
window.openPlanner200=open;
})();
