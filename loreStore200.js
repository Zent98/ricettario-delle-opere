// Account-scoped cache and explicit outbox. Server remains authoritative.
window.loreStore200=(()=>{
const key=uid=>'ravnashLore200:'+uid, ttl=7*86400000;
function uid(){return window.loreAPI200?.uid()}
function read(){const u=uid();if(!u)return {records:[],pending:[]};try{const x=JSON.parse(localStorage.getItem(key(u))||'null');return x&&x.uid===u?x:{uid:u,records:[],pending:[]}}catch{return {uid:u,records:[],pending:[]}}}
function save(x){if(!x.uid||x.uid!==uid())throw Error('Account cambiato');localStorage.setItem(key(x.uid),JSON.stringify(x))}
function visible(){const x=read();return x.verified&&Date.now()-x.verified<ttl?x.records:[]}
let chain=Promise.resolve();function serial(fn){const job=chain.then(fn);chain=job.catch(()=>{});return job} function refresh(){return serial(refreshInner)} async function refreshInner(){const x=read();if(!x.uid)throw Error('Accesso necessario');const r=await loreAPI200.call('loreRead200',{revision:x.revision||''});if(x.uid!==uid())throw Error('Account cambiato');const latest=read();if(r.records!==null&&!Array.isArray(r.records))throw Error('Archivio non valido');save({...latest,records:r.records??latest.records,revision:r.revision,verified:Date.now()});return visible()}
function enqueue(data,version,id,remove=false){const x=read();if(!x.uid||!x.verified||Date.now()-x.verified>=ttl)throw Error('Prima aggiorna la lore online');if(x.pending.some(q=>q.id===id))throw Error('Una modifica a questa scheda è già in attesa');x.pending.push({id:id||crypto.randomUUID(),version,data,remove,operation:crypto.randomUUID()});save(x)}
function flush(){return serial(flushInner)} async function flushInner(){while(loreAPI200.online()){const x=read(),q=x.pending[0];if(!q)break;const r=await loreAPI200.call('loreWrite200',q);if(x.uid!==uid())throw Error('Account cambiato');const y=read();y.pending=y.pending.filter(v=>v.operation!==q.operation);y.records=y.records.filter(v=>v.id!==r.record.id);if(!r.record.deleted)y.records.push(r.record);y.revision='';save(y)}}
function discard(operation){const x=read();x.pending=x.pending.filter(q=>q.operation!==operation);save(x)}
return {read,visible,refresh,enqueue,flush,discard,erase:u=>localStorage.removeItem(key(u))};
})();
