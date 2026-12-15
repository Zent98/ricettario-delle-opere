// RC10.3: native, offline, three-tome reader. No popup, PDF plug-in or account storage.
(()=>{
'use strict';
const names=['Tomo I — Regole fondamentali','Tomo II — Regole avanzate','Tomo III — Il mondo di Eos'];
const textCache=new Map();
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
const button=(text,action)=>{const n=el('button',text,'action120');n.type='button';n.onclick=action;return n};
const file=(n,visual)=>'manual-'+(visual?'pages':'tomo')+'-'+n+'-213.json?v=200rc103';
async function fetchData(n,visual=false){
 const r=await fetch(file(n,visual));if(!r.ok)throw Error('HTTP '+r.status);
 const v=await r.json();if(v.tome!==n||!Array.isArray(v.pages)||!v.pages.length||(!visual&&!Array.isArray(v.sections)))throw Error('Archivio non valido');
 return v
}
function getText(n){if(!textCache.has(n))textCache.set(n,fetchData(n).catch(e=>{textCache.delete(n);throw e}));return textCache.get(n)}
const getSection=(data,page)=>data.sections.find(x=>page>=x.start&&page<=x.end)||data.sections[0];
function sourceSection(data,page,entry=''){
 const section=getSection(data,page),t=String(entry).toUpperCase();
 const large=data.tome===3?({13:['Le fazioni',22],23:['Le Accademie',28]})[page]:data.tome===2?({9:['3. Le liste delle abilità',36],37:/^4\s|^4\.\s/.test(t)?['4. Le abilità di Accademia',52]:null,53:/^5(?:\.1)?\s|^5\.\s/.test(t)?['5. Lista incantesimi',63]:null})[page]:null;
 if(large)return {start:section.start,end:large[1],title:large[0]};
 return section;
}
function renderText(node,text){
 // PDF soft line wraps must not become forced line breaks on narrow phones.
 const paragraphs=String(text).split(/\n\s*\n/);
 for(const para of paragraphs){
  const lines=para.split('\n');let s='';
  const flush=()=>{if(s.trim())node.append(el('p',s.trim()));s=''};
  for(const line of lines){
   if(/^\s*(?:[●•▪◦]|[-–]\s|\d+\s*[.)–-]\s)/u.test(line)&&s)flush();
   s+=(s?' ':'')+line.trim();
  }flush();
 }
}
function renderTable(node,rows){
 const wrap=el('div',null,'manualTable213'),table=el('table'),body=el('tbody');
 const ability=rows[1]?.some(c=>c.text==='Costo PX');
 const labels=ability?rows[1].map(c=>c.text):null;
 if(ability&&rows[0]?.length===1&&rows[2]?.length===labels.length){
  // Keep the five-column information paired with its label even on phones.
  const card=el('section',null,'manualAbility213');
  card.append(el('h3',rows[0][0].text));const facts=el('dl');
  rows[2].forEach((c,i)=>{if(c.text){facts.append(el('dt',labels[i]),el('dd',c.text))}});card.append(facts);
  for(const r of rows.slice(3))for(const c of r)renderText(card,c.text);
  node.append(card);return;
 }
 for(let i=0;i<rows.length;i++){
  const tr=el('tr');
  for(const [j,c] of rows[i].entries()){
   const cell=el(i===0||j===0?'th':'td');if(c.span>1)cell.colSpan=c.span;
   if(cell.tagName==='TH')cell.scope=i===0?'col':'row';
   renderText(cell,c.text);tr.append(cell);
  }
  body.append(tr)
 }
 table.append(body);wrap.append(table);node.append(wrap)
}
let current=null;
window.openManualReader213=async(n,page,entry)=>{
 n=Number(n);if(![1,2,3].includes(n))return;
 if(current?.open){current.close()}
 const host=document.querySelector('#protectedApp');if(!host||host.hidden)return;
 const d=el('dialog',null,'manualReader213');current=d;
 d.setAttribute('aria-label',names[n-1]);const header=el('header',null,'manualHeader213');
 const top=el('div',null,'manualTop213'),heading=el('h2',names[n-1]),close=button('← Indietro',()=>d.close());close.autofocus=true;
 top.append(close,heading);header.append(top);
 const controls=el('div',null,'manualControls213'),label=el('div',null,'manualStatus213');header.append(controls,label);
 const content=el('div',null,'manualScroll213');content.tabIndex=0;
 const article=el('article',null,'manualArticle213');content.append(article);d.append(header,content);host.append(d);d.showModal();
 let observer=null,images=null,data=null,scope=null,full=false,mode='text',requested=1,renderId=0,activePage=1;
 const selector=el('select'),pageSelect=el('select');selector.setAttribute('aria-label','Sezione del manuale');pageSelect.setAttribute('aria-label','Vai alla pagina');
 const scopeButton=button('Manuale completo',()=>{full=!full;scope=getSection(data,activePage);render(activePage)}),
 visualButton=button('Pagina originale',()=>{mode=mode==='text'?'visual':'text';render(activePage)});
 const navigation=el('div',null,'manualNav213');navigation.append(selector,pageSelect);const actions=el('div',null,'manualActions213');actions.append(scopeButton,visualButton);
 function option(select,value,title){const o=el('option',title);o.value=value;select.append(o)}
 function range(){return full?{start:1,end:data.pages.length,title:'Manuale completo'}:scope}
 function getActive(){
  const y=content.getBoundingClientRect().top+14;
  let p=range().start;
  for(const a of article.querySelectorAll('.manualPage213')){if(a.getBoundingClientRect().top>y)break;p=Number(a.dataset.page)}
  return p
 }
 function jump(p){
  const a=article.querySelector('[data-page="'+p+'"]');if(!a)return;
  content.scrollTop+=a.getBoundingClientRect().top-content.getBoundingClientRect().top;activePage=p;pageSelect.value=String(p)
 }
 content.addEventListener('scroll',()=>{if(!data)return;activePage=getActive();pageSelect.value=String(activePage);if(full)selector.value=String(getSection(data,activePage).start)},{passive:true});
 function imageData(){if(!images)images=fetchData(n,true).catch(e=>{images=null;throw e});return images}
 function imageBox(p,id){
  const box=el('div',null,'manualImage213'),message=el('p','Caricamento della pagina originale…','manualImageStatus213');
  box.append(message);
  async function load(){
   try{
    const archive=await imageData();if(!d.open||renderId!==id||!box.isConnected)return;
    const encoded=archive.pages[p-1];if(typeof encoded!=='string')throw Error('Pagina assente');
    const img=el('img');img.alt='Pagina originale '+p+' · '+names[n-1];img.decoding='async';img.src='data:image/webp;base64,'+encoded;
    img.onerror=()=>{box.replaceChildren(el('p','Immagine non disponibile.'),button('Riprova',load))};
    box.replaceChildren(img);
   }catch{if(box.isConnected&&renderId===id)box.replaceChildren(el('p','Pagina originale non disponibile. Riprova dopo aver aggiornato l’app.'),button('Riprova',load))}
  }
  if(observer){box._loadManual213=load;observer.observe(box)}else load();
  return box
 }
 function render(target){
  if(!data||!d.open)return;
  const id=++renderId;
  observer?.disconnect();
  observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){observer.unobserve(entry.target);entry.target._loadManual213?.()}}},{root:content,rootMargin:'500px 0px'}):null;
  const r=range();target=Math.max(r.start,Math.min(r.end,target||r.start));
  selector.value=String(getSection(data,target).start);pageSelect.replaceChildren();
  for(let i=r.start;i<=r.end;i++)option(pageSelect,i,'Pagina '+i);
  scopeButton.textContent=full?'Solo questa sezione':'Manuale completo';
  visualButton.textContent=mode==='text'?'Pagina originale':'Testo leggibile';
  visualButton.setAttribute('aria-pressed',String(mode==='visual'));
  label.textContent=r.title+' · '+(r.start===r.end?'Pagina '+r.start:'Pagine '+r.start+'–'+r.end)+' di '+data.pages.length;
  const frag=document.createDocumentFragment();
  for(let i=r.start;i<=r.end;i++){
   const p=data.pages[i-1],section=el('section',null,'manualPage213');section.dataset.page=String(i);
   const chapter=data.sections.find(s=>s.start===i);
   if(chapter) section.append(el('h2',chapter.title,'manualChapter213'));
   section.append(el('div','Pagina '+i,'manualPageNumber213'));
   if(mode==='visual'||!p.text||p.text.length<70){
    if(mode==='text'&&p.text)renderText(section,p.text);
    section.append(imageBox(i,id));
   }else{
    for(const b of p.blocks){if(b.type==='table')renderTable(section,b.rows);else renderText(section,b.text)}
   }
   frag.append(section)
  }
  article.replaceChildren(frag);content.scrollTop=0;jump(target);
 }
 selector.onchange=()=>{const p=Number(selector.value);scope=getSection(data,p);if(full){jump(p)}else render(p)};
 pageSelect.onchange=()=>jump(Number(pageSelect.value));
 d.addEventListener('close',()=>{observer?.disconnect();images=null;d.remove();if(current===d)current=null},{once:true});
 const load=async()=>{
  article.replaceChildren(el('p','Caricamento del manuale…'));
  try{
   data=await getText(n);if(!d.open)return;
   const p=Number(page);
   requested=Number.isInteger(p)&&p>=1&&p<=data.pages.length?p:1;
   full=!(Number.isInteger(p)&&p>=1&&p<=data.pages.length);
   scope=sourceSection(data,requested,entry);
   selector.replaceChildren();for(const s of data.sections)option(selector,s.start,s.title);
   controls.replaceChildren(navigation,actions);
   render(requested);
  }catch{if(d.open)article.replaceChildren(el('p','Il manuale non è disponibile. Aggiorna l’app con una connessione attiva, poi potrai leggerlo anche offline.'),button('Riprova',load))}
 };
 await load()
};
})();
