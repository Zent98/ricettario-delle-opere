(function(root){
'use strict';
const id=r=>r.tome+':'+r.page+':'+r.title;
const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<=999999;
function totals(rows,state){if(!valid(state.total))throw Error('Inserisci un totale intero tra 0 e 999999 PX.');const map=new Map(rows.filter(r=>r.px!==undefined).map(r=>[id(r),r]));const owned=new Set(state.owned);const plan=[...new Set(state.plan)].filter(k=>!owned.has(k)&&map.has(k));const cost=plan.reduce((sum,k)=>sum+map.get(k).px,0);const spent=[...owned].reduce((s,k)=>s+(map.get(k)?.px??0),0),free=state.total-spent;return {spent,free,cost,remaining:free-cost,plan};}
const api={id,totals};if(typeof module!=='undefined')module.exports=api;else root.px200=api;
})(typeof window==='undefined'?globalThis:window);
