// RC10.4: native, offline, three-tome reader. No popup, PDF plug-in or account storage.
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
function labelTitle(s){
 const t=s.trim(),letters=[...t].filter(c=>c.toLowerCase()!==c.toUpperCase());
 if(letters.filter(c=>c===c.toUpperCase()).length<letters.length*.75)return t;
 return t.toLowerCase().replace(/^./u,x=>x.toUpperCase()).replace(/\b(png|px|pr|pg)\b/gi,x=>x.toUpperCase()).replace(/\b(solaris|eos|ellax|selis|alium)\b/gi,x=>x[0].toUpperCase()+x.slice(1)).replace(/nuove frontiere/gi,'Nuove Frontiere').replace(/dogma purpurea/gi,'Dogma Purpurea').replace(/caserma d[’']acciaio/gi,'Caserma d’Acciaio').replace(/loggia di cristallo/gi,'Loggia di Cristallo');
}
function indexEntries(data){
 const rows=window.rulesIndex200||[];
 if(data.tome===3){
  let group='';
  return rows.filter(r=>r.tome===3&&r.kind==='Ambientazione').map(r=>{
   const title=r.title,main=['EOS','IL REGNO DI SOLARIS','LE FAZIONI','LE ACCADEMIE','IL CULTO DELLA LUCE','LA TEOCRAZIA DI ELLAX'].includes(title);
   if(main)group=title;
   return {page:r.page,title:labelTitle(title),number:'',depth:main?0:1,group,raw:title}
  });
 }
 return rows.filter(r=>r.tome===data.tome&&r.kind==='Capitolo').map(r=>{
  const m=r.title.match(/^(\d+(?:\.\d+)*)(?:\.)?\s+(.+)$/);
  return {page:r.page,title:labelTitle(m?.[2]||r.title),number:m?.[1]||'',depth:(m?.[1].split('.').length||1)-1,group:m?.[1].split('.')[0]||r.title,raw:r.title}
 });
}
function makeIndex(data,onChoose,{page=0,compact=false}={}){
 const index=el('div',null,'manualIndex214'),entries=indexEntries(data);
 let shown=entries;
 if(data.tome===1&&page===3)shown=entries.filter(x=>x.number!=='6.2'&&x.number!=='6.3'&&Number(x.group)<=6);
 if(data.tome===1&&page===4)shown=entries.filter(x=>x.number==='6.2'||x.number==='6.3'||Number(x.group)>6);
 for(const key of [...new Set(shown.map(x=>x.group))]){
  const group=shown.filter(x=>x.group===key).sort((a,b)=>a.page-b.page),main=entries.find(x=>x.group===key&&x.depth===0)||group[0],rest=group.filter(x=>x!==main);
  const card=el('section',null,'manualIndexGroup214');
  const buttonRow=(r,primary)=>{
   const b=button('',()=>onChoose(r.page,r.raw));b.className='manualIndexRow214'+(primary?' manualIndexPrimary214':'');
   if(r.number)b.append(el('span',r.number,'manualIndexNumber214'));
   b.append(el('span',r.title,'manualIndexText214'),el('span','p. '+r.page,'manualIndexPage214'));
   b.setAttribute('aria-label',r.title+' — pagina '+r.page);
   if(!primary)b.style?.setProperty('--index-depth',String(Math.min(r.depth,2)));
   return b
  };
  if(group.includes(main))card.append(buttonRow(main,true));
  else card.append(el('div',main.number+' '+main.title,'manualIndexContinuation214'));
  if(rest.length){
   const nested=el('div',null,'manualIndexChildren214');
   for(const r of rest)nested.append(buttonRow(r,false));
   if(compact){
    const details=el('details',null,'manualIndexFold214');
    details.append(el('summary',rest.length===1?'1 sottosezione':rest.length+' sottosezioni'),nested);card.append(details)
   }else card.append(nested)
  }
  index.append(card)
 }
 return index;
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
 const pageSelect=el('select');pageSelect.setAttribute('aria-label','Vai alla pagina');let showingIndex=false,indexScroll=0;
 const indexButton=button('Indice',()=>{if(showingIndex){showingIndex=false;render(activePage);content.scrollTop=indexScroll;return}indexScroll=content.scrollTop;showingIndex=true;observer?.disconnect();renderId++;indexButton.textContent='Torna alla lettura';label.textContent='Indice del manuale';pageSelect.disabled=true;article.replaceChildren(makeIndex(data,chooseIndex,{compact:true}));content.scrollTop=0});
 const scopeButton=button('Manuale completo',()=>{full=!full;scope=getSection(data,activePage);render(activePage)}),
 visualButton=button('Pagina originale',()=>{mode=mode==='text'?'visual':'text';render(activePage)});
 const navigation=el('div',null,'manualNav213');navigation.append(indexButton,pageSelect);const actions=el('div',null,'manualActions213');actions.append(scopeButton,visualButton);
 function option(select,value,title){const o=el('option',title);o.value=value;select.append(o)}
 function chooseIndex(p,entry){showingIndex=false;if(!full)scope=sourceSection(data,p,entry);render(p)}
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
 content.addEventListener('scroll',()=>{if(!data||showingIndex)return;activePage=getActive();pageSelect.value=String(activePage)},{passive:true});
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
  showingIndex=false;indexButton.textContent='Indice';pageSelect.disabled=false;pageSelect.replaceChildren();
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
   }else if(i===3||(data.tome===1&&i===4)){
    if(i===4)section.append(el('h3','Indice (continua)','manualIndexContinuation214'));
    section.append(makeIndex(data,chooseIndex,{page:i}));
    if(data.tome===3){const note=p.text.split(/ATTENZIONE!/i)[1];if(note){const box=el('aside',null,'manualIndexNote214');box.append(el('h3','Attenzione!'));renderText(box,note);section.append(box)}}
   }else{
    for(const b of p.blocks){if(b.type==='table')renderTable(section,b.rows);else renderText(section,b.text)}
   }
   frag.append(section)
  }
  article.replaceChildren(frag);content.scrollTop=0;jump(target);
 }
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
   controls.replaceChildren(navigation,actions);
   render(requested);
  }catch{if(d.open)article.replaceChildren(el('p','Il manuale non è disponibile. Aggiorna l’app con una connessione attiva, poi potrai leggerlo anche offline.'),button('Riprova',load))}
 };
 await load()
};
})();
