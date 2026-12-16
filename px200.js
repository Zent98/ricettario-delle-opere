(function(root){
'use strict';
const id=r=>r.tome+':'+r.page+':'+r.title;
const academyNames=['Nuove Frontiere','Dogma Purpurea','Caserma d’Acciaio','Loggia di Cristallo'];
const norm=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim().toLowerCase();
const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<=999999;
function catalog(rows){
 const byId=new Map(rows.map(r=>[id(r),r])),byName=new Map();
 for(const r of rows){const k=norm(r.title),list=byName.get(k)||[];list.push(r);byName.set(k,list)}
 const name=k=>{const r=byId.get(k);return r?norm(r.title):null};
 const names=ids=>new Set(ids.map(name).filter(Boolean));
 const unique=(ids,exclude=new Set())=>{const seen=new Set(exclude);return [...new Set(ids)].filter(k=>{const n=name(k);if(!n||seen.has(n))return false;seen.add(n);return true})};
 const groups=r=>(byName.get(norm(r.title))||[r]).map(x=>x.group).filter(g=>academyNames.includes(g));
 const isIn=(list,r)=>names(list).has(norm(r.title));
 return {byId,byName,name,names,unique,groups,isIn}
}
function normalize(rows,state){
 const c=catalog(rows),owned=c.unique(Array.isArray(state.owned)?state.owned:[]),plan=c.unique(Array.isArray(state.plan)?state.plan:[],c.names(owned));
 return {total:state.total,owned,plan,academies:academyNames.filter(x=>Array.isArray(state.academies)&&state.academies.includes(x)).slice(0,1),creation:state.creation===true}
}
function totals(rows,state){if(!valid(state.total))throw Error('Inserisci un totale intero tra 0 e 999999 PX.');const c=catalog(rows),s=normalize(rows,state);
 const sum=ids=>ids.reduce((n,k)=>n+c.byId.get(k).px,0),spent=sum(s.owned),free=s.total-spent,cost=sum(s.plan);return {spent,free,cost,remaining:free-cost,plan:s.plan};}
function engine(rows){
 const c=catalog(rows);
 function requirements(r,state,available,selected,{creation=true,academy=true}={}){
  const messages=[],key=norm(r.title),groups=c.groups(r);
  if(academy&&groups.length&&!groups.some(g=>state.academies.includes(g)))messages.push('Accademia richiesta: '+groups.join(' oppure '));
  if(creation&&r.creationOnly&&!state.creation)messages.push('Acquistabile solo alla creazione del PG.');
  for(const group of r.prerequisites||[])if(!group.some(x=>available.has(norm(x))))messages.push('Richiede: '+group.join(' oppure '));
  for(const other of r.limitations||[])if(selected.has(norm(other)))messages.push('Incompatibile con '+other);
  // A limitation also works in reverse: adding Cuor d’AlIum after a conflicting ability must not bypass it.
  for(const name of selected){if(name===key)continue;const other=c.byName.get(name)?.[0];if(other?.limitations?.some(x=>norm(x)===key)&&!messages.includes('Incompatibile con '+other.title))messages.push('Incompatibile con '+other.title)}
  return messages
 }
 function reachable(state){
  const available=c.names(state.owned),selected=c.names([...state.owned,...state.plan]);
  let changed=true;
  while(changed){changed=false;for(const k of state.plan){const r=c.byId.get(k),n=c.name(k);if(r&&!available.has(n)&&!requirements(r,state,available,selected).length){available.add(n);changed=true}}}
  return available
 }
 function prepare(state){return {selected:c.names([...state.owned,...state.plan]),owned:c.names(state.owned),reachable:reachable(state),free:valid(state.total)?totals(rows,state).free:null}}
 function check(r,state,field,view=prepare(state)){
  const selected=view.selected,available=field==='owned'?view.owned:view.reachable;
  const messages=requirements(r,state,available,selected);
  if(field==='owned'&&view.free!==null&&view.free<r.px)messages.push('PX liberi insufficienti.');
  return messages
 }
 function ownedIssues(r,state,view=prepare(state)){return requirements(r,state,view.owned,view.owned,{creation:false,academy:true})}
 function planIssues(r,state,view=prepare(state)){return requirements(r,state,view.reachable,view.selected)}
 function remove(r,state,field){
  const key=norm(r.title),next={...state,[field]:state[field].filter(k=>c.name(k)!==key)};
  const blocked=[],beforeView=prepare(state),afterView=prepare(next);
  for(const f of ['owned','plan'])for(const k of next[f]){
   const other=c.byId.get(k);if(!other)continue;
   const issues=f==='owned'?ownedIssues:planIssues;
   const before=issues(other,state,beforeView),after=issues(other,next,afterView);
   if(after.some(m=>!before.includes(m)))blocked.push(other.title)
  }
  return [...new Set(blocked)]
 }
 return {...c,check,ownedIssues,planIssues,remove,reachable,prepare}
}
const api={id,totals,normalize,engine,academyNames,valid,norm};if(typeof module!=='undefined')module.exports=api;else root.px200=api;
})(typeof window==='undefined'?globalThis:window);
