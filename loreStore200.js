// Account-scoped cache and explicit outbox. Server remains authoritative.
window.loreStore200=(()=>{
const key=uid=>'ravnashLore200:'+uid, ttl=7*86400000;
function uid(){return window.loreAPI200?.uid()}
function read(){const u=uid();if(!u)return {records:[],pending:[]};try{const x=JSON.parse(localStorage.getItem(key(u))||'null');return x&&x.uid===u&&Array.isArray(x.records)&&Array.isArray(x.pending)?x:{uid:u,records:[],pending:[]}}catch{return {uid:u,records:[],pending:[]}}}
function save(x){if(!x.uid||x.uid!==uid())throw Error('Account cambiato');localStorage.setItem(key(x.uid),JSON.stringify(x))}
function visible(){const x=read();return x.verified&&Date.now()-x.verified>=0&&Date.now()-x.verified<ttl?x.records:[]}
function emit(){if(typeof window.dispatchEvent==='function'&&typeof Event==='function')window.dispatchEvent(new Event('ravnash:lore-sync'))}
const generations=new Map(),generation=u=>generations.get(u)||0;let chain=Promise.resolve();function serial(fn){const owner=uid(),g=generation(owner);const job=chain.then(()=>{if(!owner||owner!==uid()||g!==generation(owner))throw Error('Account cambiato');return fn()});chain=job.catch(()=>{});return job}
function refresh(){return serial(refreshInner)}
async function refreshInner(){const x=read(),g=generation(x.uid);if(!x.uid)throw Error('Accesso necessario');const r=await loreAPI200.call('loreRead200',{revision:x.revision||''});if(x.uid!==uid()||g!==generation(x.uid)||!loreAPI200.online())throw Error('Sessione cambiata');const latest=read();if(typeof r.revision!=='string'||(r.records!==null&&!Array.isArray(r.records))||(r.records===null&&latest.revision!==r.revision))throw Error('Archivio non valido');save({...latest,records:r.records??latest.records,revision:r.revision,verified:Date.now()});emit();return visible()}
function enqueue(data,version,id,remove=false){const x=read();if(!x.uid||!x.verified||Date.now()-x.verified>=ttl)throw Error('Prima aggiorna la lore online');if(x.pending.some(q=>q.id===id))throw Error('Una modifica a questa scheda è già in attesa');x.pending.push({id:id||crypto.randomUUID(),version,data,remove,operation:crypto.randomUUID()});save(x);emit()}
function flush(){return serial(flushInner)}
async function flushInner(){
 const owner=uid(),g=generation(owner),attempted=new Set(),conflicts=[];
 while(owner===uid()&&g===generation(owner)&&loreAPI200.online()){
  const x=read(),q=x.pending.find(v=>!attempted.has(v.operation));if(!q)break;attempted.add(q.operation);
  try{
   const {error,...payload}=q;const r=await loreAPI200.call('loreWrite200',payload);if(owner!==uid()||g!==generation(owner)||!loreAPI200.online())throw Error('Sessione cambiata');
   if(!r?.record||r.record.id!==q.id)throw Error('Risposta non valida');
   const y=read();y.pending=y.pending.filter(v=>v.operation!==q.operation);y.records=y.records.filter(v=>v.id!==r.record.id);if(!r.record.deleted)y.records.push(r.record);y.revision='';save(y);
  }catch(e){
   if(owner!==uid()||g!==generation(owner)||!loreAPI200.online())throw e;
   if(!/CONFLITTO|Scheda eliminata|Scheda inesistente|Permessi insufficienti|fonti ufficiali richiedono/i.test(e.message))throw e;
   // A conflict stays in the queue, but must not prevent unrelated operations.
   const y=read();const v=y.pending.find(v=>v.operation===q.operation);if(v){v.error=e.message;save(y)}conflicts.push(q.id);
  }finally{if(owner===uid())emit()}
 }
 if(conflicts.length)throw Error(conflicts.length+' modifiche in CONFLITTO: rimaste in attesa, nessuna sovrascrittura.');
}
function sync(){return serial(async()=>{if(!loreAPI200.online())throw Error('Connessione e accesso autorizzato necessari');const owner=uid(),g=generation(owner);let error;try{await flushInner()}catch(e){error=e}if(owner===uid()&&g===generation(owner)&&loreAPI200.online())await refreshInner();if(error)throw error;return visible()})}
function discard(operation){const x=read();x.pending=x.pending.filter(q=>q.operation!==operation);save(x);emit()}
function erase(u,preservePending=false){generations.set(u,generation(u)+1);if(!preservePending){localStorage.removeItem(key(u));return}try{const x=JSON.parse(localStorage.getItem(key(u))||'null');if(x?.uid===u&&Array.isArray(x.pending)&&x.pending.length){localStorage.setItem(key(u),JSON.stringify({uid:u,records:[],pending:x.pending}));return}}catch{}localStorage.removeItem(key(u))}
return {read,visible,refresh,enqueue,flush,sync,discard,erase};
})();
