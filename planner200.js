(()=>{'use strict';
const el=(t,s)=>{const n=document.createElement(t);if(s!=null)n.textContent=s;return n};
const btn=(s,f)=>{const b=el('button',s);b.type='button';b.onclick=f;return b};
const general=['Creazione','Attacco','Difesa','Utilità','Magiche'];
function open(temporary=false){
 const uid=window.loreAPI200?.uid();if(!uid||document.querySelector('#protectedApp').hidden)return;
 const key='ravnashPX200:'+uid,rows=rulesIndex200.filter(r=>r.kind==='Abilità'&&Number.isInteger(r.px)).sort((a,b)=>(a.pxOrder??999)-(b.pxOrder??999));
 const engine=px200.engine(rows),academies=px200.academyNames;
 let state={total:temporary?0:20,owned:[],plan:[],academies:[],creation:temporary};
 if(!temporary)try{const old=JSON.parse(localStorage.getItem(key));if(old&&Array.isArray(old.owned)&&Array.isArray(old.plan))state=px200.normalize(rows,old)}catch{}
 document.querySelector('#protectedApp').classList.remove('home101');main.replaceChildren();
 const screen=el('section');screen.className='screen loreScreen200 pxPlanner214';
 function leave(next){if(!temporary||confirm('Chiudere la simulazione e perdere i dati temporanei?'))next()}
 screen.append(btn(temporary?'← Pianificatore PX':'← Personaggio',()=>leave(()=>temporary?open(false):window.openCharacter200())),el('h1',temporary?'Simulazione nuovo personaggio':'Sviluppo del personaggio'));
 const switchButton=btn(temporary?'Torna al personaggio attuale':'＋ Simula un nuovo personaggio',()=>temporary?leave(()=>open(false)):open(true));switchButton.className='pxSwitch214';screen.append(switchButton);
 if(temporary){const reset=btn('Azzera simulazione',()=>{if(confirm('Azzerare la simulazione?')){state={total:0,owned:[],plan:[],academies:[],creation:true};total.value='0';refresh()}});screen.append(reset)}
 const fields=el('div');fields.className='panel';
 const total=el('input'),free=el('input');for(const [name,input] of [['PX totali',total],['PX liberi',free]]){const label=el('label',name);input.type='number';input.min=0;input.max=999999;input.step=1;label.append(input);fields.append(label)}
 total.value=state.total;free.readOnly=true;free.removeAttribute('min');
 const memberships=el('fieldset');memberships.className='pxAcademies214';memberships.append(el('legend','Accademia di appartenenza (una sola)'));
 const academyInputs=academies.map(name=>{const label=el('label',name),c=el('input');c.type='checkbox';c.checked=state.academies.includes(name);c.onchange=()=>{feedback.textContent='';state.academies=c.checked?[name]:state.academies.filter(x=>x!==name);refresh()};label.prepend(c);memberships.append(label);return c});
 const creationLabel=el('label',temporary?'PG in fase di creazione':'Registra le abilità innate del cartellino (solo creazione)'),creationCheck=el('input');creationCheck.type='checkbox';creationCheck.checked=state.creation;creationCheck.onchange=()=>{feedback.textContent='';state.creation=creationCheck.checked;refresh()};creationLabel.className='pxCreation214';creationLabel.prepend(creationCheck);fields.append(memberships,creationLabel);
 const status=el('p');status.setAttribute('role','status');status.className='pxTotals214';fields.append(status);
 const syncStatus=el('p'),choices=el('div');syncStatus.setAttribute('role','status');
 const feedback=el('p');feedback.setAttribute('role','status');feedback.className='pxFeedback214';
 const ownedBox=el('details'),ownedTitle=el('summary','Riepilogo abilità possedute'),ownedList=el('div');ownedBox.className='panel';ownedBox.append(ownedTitle,ownedList);
 const planBox=el('details'),planTitle=el('summary','Riepilogo progetto'),planList=el('div');planBox.className='panel';planBox.append(planTitle,planList);
 const q=el('input');q.type='search';q.placeholder='Cerca abilità';const mode=el('select');for(const x of ['Tutte','Possedute','In progetto','Acquisibili'])mode.append(el('option',x));const list=el('div');
 const opened=new Set(),openAbilities=new Set();
 const snapshot=()=>JSON.stringify(px200.normalize(rows,state));
 const core=s=>JSON.stringify({total:s.total,owned:s.owned,plan:s.plan});
 function save(){
  if(temporary)return;
  try{if(window.loreAPI200?.uid()!==uid)throw Error('Account cambiato');localStorage.setItem(key,JSON.stringify(state))}
  catch(e){feedback.textContent='Salvataggio non disponibile: '+e.message}
 }
 function change(r,field,add){
  if(!px200.valid(state.total)){feedback.textContent='Inserisci un totale PX valido.';return}
  feedback.textContent='';
  const name=px200.norm(r.title);
  if(add){
   const errors=engine.check(r,state,field);
   if(errors.length){feedback.textContent=r.title+' — '+errors.join(' · ');draw();return}
   if(!engine.isIn(state[field],r))state[field].push(px200.id(r));
   if(field==='owned')state.plan=state.plan.filter(k=>engine.name(k)!==name);
  }else{
   const blocked=engine.remove(r,state,field);
   if(blocked.length){feedback.textContent='Rimuovi prima: '+blocked.join(', ')+'.';draw();return}
   state[field]=state[field].filter(k=>engine.name(k)!==name);
  }
  refresh()
 }
 function selectedRows(field){return state[field].map(k=>engine.byId.get(k)).filter(Boolean).sort((a,b)=>a.pxOrder-b.pxOrder)}
 function summary(){
  choices.replaceChildren();syncStatus.textContent='';
  try{
   const t=px200.totals(rows,state);state.plan=t.plan;state.free=t.free;free.value=t.free;
   status.textContent='Possedute: '+t.spent+' PX · Progetto: '+t.cost+' PX · '+(t.remaining<0?'Mancano '+(-t.remaining):'Restano '+t.remaining)+' PX';
   const view=engine.prepare(state),issues=selectedRows('owned').filter(r=>engine.ownedIssues(r,state,view).length).length,planIssues=selectedRows('plan').filter(r=>engine.planIssues(r,state,view).length).length;
   if(issues||planIssues)status.textContent+=' · Da verificare: '+issues+' possedute, '+planIssues+' in progetto.';
   for(const [field,caption,heading,host] of [['owned','Riepilogo abilità possedute',ownedTitle,ownedList],['plan','Riepilogo progetto',planTitle,planList]]){
    const selected=selectedRows(field);heading.textContent=caption+' · '+selected.length;host.replaceChildren();
    if(!selected.length)host.append(el('p','Nessuna abilità.'));
    for(const r of selected){
     const row=el('div');row.className='pxSummary214';const head=el('div');head.className='pxRow210';head.append(el('span',r.title+' · '+r.px+' PX'));
     if(field==='plan'){const plus=btn('+',()=>change(r,'owned',true));plus.setAttribute('aria-label','Passa a posseduta · '+r.title);plus.disabled=engine.check(r,state,'owned',view).length>0;head.append(plus)}
     const minus=btn('−',()=>change(r,field,false));minus.setAttribute('aria-label',(field==='plan'?'Rimuovi dal progetto · ':'Rimuovi dalle possedute · ')+r.title);head.append(minus);row.append(head);
     const errors=field==='owned'?engine.ownedIssues(r,state,view):engine.check(r,state,'owned',view);
     if(errors.length){const p=el('p',errors.join(' · '));p.className='pxReason214';row.append(p)}
     host.append(row);
    }
   }
   if(t.plan.length)planList.append(btn('Azzera solo il progetto',()=>{if(confirm('Rimuovere le abilità in progetto?')){state.plan=[];refresh()}}));
   save()
  }catch(e){status.textContent=e.message;free.value=''}
 }
 function draw(){
  list.replaceChildren();const word=px200.norm(q.value),view=engine.prepare(state),visible=rows.filter(r=>px200.norm(r.title+' '+(r.group||'')+' '+(r.description||'')).includes(word)).filter(r=>mode.value==='Tutte'||(mode.value==='Possedute'?engine.isIn(state.owned,r):mode.value==='In progetto'?engine.isIn(state.plan,r):!engine.isIn(state.owned,r)&&!engine.check(r,state,'owned',view).length));
  function fold(name,count,parent){const d=el('details');d.className='panel pxGroup203';d.open=!!word||mode.value!=='Tutte'||opened.has(name);d.append(el('summary',name+' · '+count));d.ontoggle=()=>{if(d.isConnected){if(d.open)opened.add(name);else opened.delete(name)}};parent.append(d);return d}
  function card(r,parent){
   const k=px200.id(r),owned=engine.isIn(state.owned,r),planned=engine.isIn(state.plan,r),card=el('article');card.className='recipe pxCard203';
   const detail=el('details');detail.open=openAbilities.has(k)||!!word;detail.ontoggle=()=>{if(detail.isConnected){if(detail.open)openAbilities.add(k);else openAbilities.delete(k)}};
   detail.append(el('summary',r.title),el('p',r.description||'Consulta la descrizione originale nel manuale.'));
   if(r.prerequisiteText)detail.append(el('p','Prerequisiti: '+r.prerequisiteText));
   if(r.limitationText)detail.append(el('p','Limitazioni: '+r.limitationText));
   detail.append(btn('Apri Tomo II · pag. '+r.page,()=>window.openManualPage200(2,r.page,r.title)));card.append(detail,el('p',r.px+' PX'));
   const controls=el('div');controls.className='pxOptions203';
   const acquireErrors=owned?[]:engine.check(r,state,'owned',view),planErrors=planned||owned?[]:engine.check(r,state,'plan',view);
   for(const [field,label,checked,errors] of [['owned','Posseduta',owned,acquireErrors],['plan','In progetto',planned,planErrors]]){
    const l=el('label',label+' '),c=el('input');c.type='checkbox';c.checked=checked;
    c.disabled=(!checked&&errors.length>0)||(field==='plan'&&owned);c.onchange=()=>{change(r,field,c.checked);if(c.isConnected)c.checked=engine.isIn(state[field],r)};l.prepend(c);controls.append(l)
   }
   card.append(controls);const reasons=owned?engine.ownedIssues(r,state,view):acquireErrors;
   if(reasons.length){const p=el('p',(owned?'Verifica: ':'Non acquisibile: ')+reasons.join(' · '));p.className='pxReason214';card.append(p)}
   if(planned){const err=engine.planIssues(r,state,view);if(err.length){const p=el('p','Progetto da verificare: '+err.join(' · '));p.className='pxReason214';card.append(p)}}
   if(!owned&&!planned&&!acquireErrors.length){const p=el('p','Acquisibile');p.className='pxAvailable214';card.append(p)}
   if(!owned&&!planned&&acquireErrors.length&&!planErrors.length){const p=el('p','Inseribile nel progetto');p.className='pxAvailable214';card.append(p)}
   parent.append(card);
  }
  for(const name of general){const rr=visible.filter(r=>r.group===name);if(rr.length){const d=fold('Abilità di '+name.toLowerCase(),rr.length,list);rr.forEach(r=>card(r,d))}}
  const count=visible.filter(r=>academies.includes(r.group)).length;if(count){const d=fold('Abilità di Accademia',count,list);for(const name of academies){const rr=visible.filter(r=>r.group===name);if(rr.length){const a=fold(name,rr.length,d);rr.forEach(r=>card(r,a))}}}
  if(!visible.length)list.append(el('p','Nessuna abilità corrispondente.'))
  list.inert=!px200.valid(state.total)
 }
 let busy=false;
 if(!temporary){
  const syncButton=btn('Sincronizza piano PX',async()=>{
   if(busy)return;if(!loreAPI200.online()){syncStatus.textContent='Collegati per confrontare il piano con la copia online.';return}
   if(!px200.valid(state.total)){syncStatus.textContent='Correggi i PX totali.';return}
   choices.replaceChildren();syncStatus.textContent='Verifica del piano…';busy=true;
   const before=snapshot(),valid=()=>screen.isConnected&&uid===loreAPI200.uid()&&before===snapshot()&&JSON.stringify(state)===localStorage.getItem(key);
   try{
    const remote=await loreAPI200.call('loreRead200',{px210:'read'});
    if(!valid())throw Error('Piano cambiato. Ripeti il confronto.');
    if(remote.service!=='RC10'||!Number.isSafeInteger(remote.version))throw Error('Distribuzione Apps Script da aggiornare alla RC10.');
    const extended=remote.pxSchema===2,notice=extended?'':' · Accademie e creazione restano locali: aggiorna Apps Script per sincronizzarle.';
    const x=remote.state?px200.normalize(rows,{...remote.state,...(!extended?{academies:state.academies,creation:state.creation}:{})}):null;
    if(x&&(extended?JSON.stringify(x)===before:core(x)===core(JSON.parse(before)))){syncStatus.textContent='Piano già sincronizzato.'+notice;return}
    if(x){
     const t=px200.totals(rows,x);syncStatus.textContent='Piano online · '+x.total+' PX totali · '+t.free+' liberi · '+t.cost+' in progetto.'+notice;
     const remoteList=el('details');remoteList.append(el('summary','Confronta le abilità online'));
     for(const [field,label] of [['owned','Possedute'],['plan','In progetto']])remoteList.append(el('p',label+' · '+(x[field].map(k=>engine.byId.get(k)?.title).filter(Boolean).join(', ')||'Nessuna')));
     if(extended)remoteList.append(el('p','Accademie · '+(x.academies.join(', ')||'Nessuna')));
     choices.append(remoteList,btn('Usa piano online',()=>{if(busy)return;if(!valid()){syncStatus.textContent='Ripeti il confronto.';return}if(!confirm('Sostituire il piano locale con la copia online?'))return;state=x;total.value=x.total;refresh();choices.replaceChildren();syncStatus.textContent='Piano online caricato.'+notice}))
    }else syncStatus.textContent='Nessun piano online. Puoi salvare quello locale.'+notice;
    choices.append(btn(x?'Sostituisci copia online':'Salva copia online',async()=>{
     if(busy)return;if(!valid()){syncStatus.textContent='Ripeti il confronto.';return}if(x&&!confirm('Sostituire la copia online con questo piano?'))return;
     busy=true;choices.replaceChildren();
     try{const r=await loreAPI200.call('loreWrite200',{px210:'save',state:JSON.parse(before),version:remote.version});if(r.service!=='RC10')throw Error('Salvataggio non confermato.');syncStatus.textContent=(valid()?'Piano sincronizzato.':'Copia salvata. Ci sono ulteriori modifiche locali.')+notice}catch(e){syncStatus.textContent=e.message}finally{busy=false}
    }))
   }catch(e){syncStatus.textContent=e.message}finally{busy=false}
  });
  fields.append(syncButton,syncStatus,choices)
 }
 function refresh(){state=Object.assign(px200.normalize(rows,state),{free:state.free});academyInputs.forEach((c,i)=>c.checked=state.academies.includes(academies[i]));creationCheck.checked=state.creation;summary();draw()}
 total.oninput=()=>{state.total=total.value===''?NaN:Number(total.value);feedback.textContent='';refresh();for(const box of [list,ownedList,planList])box.inert=!px200.valid(state.total)};
 q.oninput=mode.onchange=draw;
 screen.append(fields,feedback,ownedBox,planBox,q,mode,list,el('p',temporary?'Simulazione temporanea: nessuna modifica al personaggio attuale, nessun salvataggio o sincronizzazione.':'Piano salvato sul dispositivo. I prerequisiti per l’acquisto devono essere posseduti; nel progetto possono essere pianificati prima. I PX del progetto possono superare i PX disponibili.'));
 main.append(screen);refresh()
}
window.openPlanner200=()=>open(false);
})();
