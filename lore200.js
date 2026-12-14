// 2.0 development preview: public navigation only; private records must arrive from authenticated backend.
(() => {
'use strict';
const topics = {
 solaris:[['academies','Accademie','♜'],['institutions','Istituzioni','⚖'],['energy','Energie','✧'],['ellax','Teocrazia di Ellax',''],['atlas','Atlante','⌖'],['bestiary','Bestiario','paw'],['rumors','Dicerie','✉'],['chronicles','Cronache','⌛'],['traditions','Tradizioni','♧'],['cult','Culto di Selis','♨'],['glossary','Glossario','▤'],['stories','Storie di gioco','✎']],
 morker:[['history','Storia','⌛'],['city','Morker','♜'],['guardians-organization','Gerarchia','♔'],['guardians-macro','Carovane maggiori','☾'],['guardians-values','Valori','♧'],['guardians-pilgrimage','Il Pellegrinaggio','⌖'],['guardians-status','Nel Regno','⚖']],
 dromaya:[['customs','Tradizioni','♧'],['fallen','Caduti','✦'],['missing','Dispersi','?'],['pilgrims','In pellegrinaggio','⌖'],['roles','Cariche','♔'],['caravan','Carovane','☾'],['archive','Archivio','▤']],
 archive:[['documents','Documenti','▤'],['letters','Lettere','✉'],['characters','Personaggi','♙'],['research','Ricerche','⌕'],['discoveries','Scoperte','✧'],['theories','Teorie','◇'],['mysteries','Misteri','?']],
 academies:[['frontiers','Nuove Frontiere','⚒'],['clerics','Dogma Purpurea','✧'],['arms','Caserma d’Acciaio','⚔'],['magic','Loggia di Cristallo','◇']]
};
const names={dromaya:'Dromaya Ravnash',archive:'Archivio Ravnash',solaris:'Regno di Solaris',morker:'Guardiani di Morker',luxia:'Luxia',solcarune:'Solcarune',rivargento:'Rivargento',academies:'Accademie'};
// RC7.1 — short introductions, independent from the editable lore records.
// Each entry: wheel teaser + visible section orientation.
const sectionGuide208={
 ellax:['Apri lo stemma della Teocrazia nella ruota di Solaris.','Esplora la storia, le istituzioni e la fede della Teocrazia.'],
 archive:['Consulta l’Archivio Ravnash.','Scopri documenti, lettere, personaggi, ricerche, scoperte, teorie e misteri.'],
 'guardians-organization':['Scopri gli incarichi ufficiali dei Guardiani.','Taishar, Shefy, capi spedizione e Gessan.'],
 'guardians-macro':['Scopri a quali carovane maggiori appartengono i gruppi nobiliari.','Consulta le appartenenze confermate in gioco.'],
 'guardians-values':['Scopri i valori e l’identità dei Guardiani.','Ospitalità, lealtà, memoria e tradizione.'],
 'guardians-pilgrimage':['Il Pellegrinaggio segna il passaggio all’età adulta.','Consulta il rito descritto nel Tomo III.'],
 'guardians-status':['Scopri la posizione dei Guardiani nel Regno.','Rapporti con il sovrano, autonomia e contributo militare.'],
 academies:['Scopri le quattro vie dello studio e dell’addestramento di Solaris: apri l’elenco delle Accademie.','Scegli un’Accademia per distinguere il suo campo di studio e le sue funzioni.'],
 institutions:['Chi prende le decisioni? Qui trovi le strutture del Regno e le loro competenze.','Consulta le istituzioni, le cariche e i rapporti di responsabilità del Regno. Le gerarchie distinguono i ruoli dai loro titolari.'],
 energy:['Prima di studiare un’opera, orientati fra le energie e i materiali di Eos.','Raccoglie le nozioni di ambientazione sulle energie e sull’Alium; per le procedure di gioco apri il Regolamento.'],
 atlas:['Apri l’Atlante per orientarti fra le terre e i luoghi di Eos.','Consulta luoghi, territori e riferimenti geografici. Le immagini illustrative non sostituiscono le mappe ufficiali.'],
 bestiary:['Hai incontrato una creatura? Cerca qui le conoscenze e le testimonianze disponibili.','Le schede raccolgono creature e osservazioni: distingui ciò che è attestato da ciò che è soltanto ipotizzato.'],
 rumors:['Le notizie di Eos viaggiano anche per via di dicerie: leggile con attenzione.','Consulta le dicerie pubblicate e le relative fonti per seguire gli avvenimenti; una voce non è necessariamente una certezza.'],
 chronicles:['Segui gli avvenimenti di Eos nel loro ordine storico.','Le cronache collegano date, eventi e fonti. Separano gli avvenimenti documentati dalle testimonianze dei singoli.'],
 traditions:['Scopri le usanze condivise dai popoli del Regno.','Esplora riti, festività e consuetudini del mondo di gioco, tenendo conto della provenienza di ciascuna tradizione.'],
 cult:['Entra nella sezione dedicata al Culto di Selis e alle sue istituzioni.','Consulta credenze, figure e incarichi del Culto. Distingui la guida di una sua componente dalla guida dell’intero Culto.'],
 glossary:['Una parola sconosciuta? Il glossario è il punto da cui partire.','Cerca il significato dei termini di ambientazione, senza confonderne la definizione con le meccaniche del Regolamento.'],
 stories:['Conserva i racconti delle avventure vissute dai giocatori.','Qui si leggono le storie di gioco e si possono registrare nuove testimonianze, indicando narratore e fonte quando disponibili.'],
 history:['Ripercorri la storia ufficiale dei Guardiani di Morker.','La storia raccoglie i fatti ufficiali sul passato dei Guardiani. La memoria della Dromaya è nella ruota dedicata.'],
 city:['Scopri la città a cui è legato il cammino dei Guardiani.','Consulta le notizie su Morker e la sua mappa, quando disponibile. Le schede spiegano luoghi e contesto storico.'],
 caravan:['Apri la sezione dedicata alla Dromaya Ravnash, alla sua identità e alla vita in carovana.','Raccoglie la memoria della nostra carovana, i suoi principi e la sua organizzazione. Le cariche sono approfondite nella sezione dedicata.'],
 roles:['Chi guida la Dromaya e quali responsabilità ha? Le cariche rispondono a queste domande.','Trovi lo schema delle responsabilità della Dromaya e le schede dei membri. I ruoli della carovana e quelli dei Guardiani non sono equivalenti.'],
 pilgrims:['Segui i fratelli che hanno intrapreso il pellegrinaggio.','Qui sono elencati i membri in pellegrinaggio, con eventuali note sul loro cammino e sul loro stato.'],
 missing:['Consulta chi risulta disperso e chi è successivamente tornato.','Le schede distinguono i dispersi dai membri tornati in carovana; le annotazioni di ritorno servono a mantenere la memoria senza confondere lo stato attuale.'],
 fallen:['Ricorda i fratelli caduti lungo il cammino.','Questa sezione custodisce i nomi dei caduti e le eventuali testimonianze commemorative della carovana.'],
 customs:['Scopri i gesti, i rituali e le usanze che accompagnano la Dromaya.','Qui trovi le tradizioni specifiche della carovana: riti, abitudini e memoria condivisa, distinte dalle tradizioni generali di Solaris.'],
 frontiers:['Esplora il valore della ricerca e della sperimentazione.','Nuove Frontiere: consulta le informazioni di ambientazione sull’Accademia e sui suoi ambiti di ricerca; per le abilità usa Regolamento o Personaggio.'],
 clerics:['Orientati fra il sapere legato alla fede e ai rituali.','Dogma Purpurea: consulta la sua identità e i suoi ambiti di studio. Non è automaticamente equivalente al Culto di Selis.'],
 arms:['Scopri il mondo dell’addestramento e delle arti marziali.','Caserma d’Acciaio: raccoglie informazioni sull’Accademia e sulla formazione marziale; le regole del combattimento restano nel Regolamento.'],
 magic:['Avvicinati allo studio e alla pratica delle arti magiche.','Loggia di Cristallo: qui trovi il contesto dell’Accademia, distinto dalle descrizioni meccaniche di incantesimi e abilità.'],
 documents:['Consulta i documenti raccolti dalla carovana.','Archivio dei documenti: conserva riferimenti, trascrizioni e note, indicando la provenienza di ogni documento.'],
 letters:['Ritrova le lettere e le comunicazioni conservate.','Raccolta di corrispondenze: consulta mittenti, destinatari e circostanze quando conosciuti, rispettando le fonti pubblicabili.'],
 characters:['Ritrova i personaggi incontrati o menzionati nelle fonti.','Le schede identificano i personaggi e le notizie disponibili su di loro; distinguono incarichi attuali, informazioni storiche e testimonianze.'],
 research:['Segui gli studi e i progetti ancora in corso.','Raccoglie domande, osservazioni e percorsi di ricerca; una ricerca aperta non equivale a una scoperta confermata.'],
 discoveries:['Consulta i risultati e le scoperte registrate.','Conserva i risultati attribuibili a un’indagine o a un evento, con la fonte che permette di verificarli.'],
 theories:['Confronta le interpretazioni e le ipotesi.','Le teorie restano distinte dalle conoscenze ufficiali; registra motivazioni, indizi ed eventuali confutazioni.'],
 mysteries:['Ritrova le domande ancora senza risposta.','Raccoglie misteri, questioni aperte e indizi. Evita di presentare come risolta una vicenda ancora incerta.'],
 luxia:['La disciplina e l’onore caratterizzano Luxia.','Consulta la fazione, la sua capitale Urbex e le sue cariche. Lo schema distingue il comando militare dagli altri incarichi.'],
 solcarune:['Rune, clan e lealtà caratterizzano i Solcarune.','Consulta la fazione e i suoi clan. Lo schema distingue le cariche, il consiglio e il prestigio legato alle rune.'],
 rivargento:['Commercio e rapporti di potere caratterizzano Rivargento.','Consulta la fazione e i suoi incarichi; lo schema separa la guida politica, il potere delle famiglie e i mandati specifici.']
};
const worldGuide208={
 dromaya:[[null,'La Dromaya Ravnash','Qui custodiamo la memoria, le tradizioni e le ricerche della nostra carovana.']],
 solaris:[[null,'Eos','I popoli attraversarono i Portali e diedero il nome di Eos al nuovo mondo. Le sue conoscenze e vicende si scoprono attraverso fonti e gioco.'],[null,'Il Regno di Solaris','Solaris riunisce Luxia, Solcarune, Rivargento e i Guardiani di Morker: popoli dalle identità diverse, legati a un unico Regno.']],
 morker:[['.morkerGuard207','I Guardiani di Morker','Dopo la perdita della città, i Guardiani percorrono Eos in carovane, conservando la speranza di tornare a Morker.'],['.dromayaShield207','La Dromaya Ravnash','La nostra carovana custodisce memoria e ricerca: il sapere e la sperimentazione accompagnano il percorso verso il ritorno.']],
 academies:[[null,'Le Accademie di Solaris','Quattro percorsi di formazione e studio: questo elenco ti orienta nella loro identità di ambientazione, non sostituisce le regole delle abilità.']],
 archive:[[null,'Archivio Ravnash','Qui si conserva ciò che apprendiamo in gioco: la fonte e il grado di certezza contano quanto il contenuto.']],
 luxia:[[null,'Luxia','La disciplina, l’onore e la devozione caratterizzano questa fazione. Urbex è la sua capitale.'],[null,'Organizzazione','Apri la sezione per conoscere i suoi incarichi, distinguendo il governo della fazione dal comando militare e dai mandati specifici.']],
 solcarune:[[null,'Solcarune','La società dei Solcarune è legata ai clan e alla tradizione delle rune.'],[null,'Cariche e prestigio','Apri la sezione per orientarti fra la guida dei clan, il consiglio e il prestigio runico: sono aspetti distinti.']],
 rivargento:[[null,'Rivargento','Fazione legata al commercio e alle Acque Scure, dove le relazioni politiche ed economiche hanno grande importanza.'],[null,'Mandati e famiglie','Apri la sezione per capire il rapporto fra il vertice politico, le famiglie nobili e gli incarichi conferiti.']]
};
function canEditSection208(id){if(id==='guardians-macro')return !!(window.loreAPI200?.editor()||window.loreAPI200?.admin());if(id.startsWith('guardians-')||['history','city'].includes(id))return false;return ['roles','pilgrims','missing','fallen','bestiary','stories','institutions','documents','letters','characters','research','discoveries','theories','mysteries'].includes(id)||!!window.loreAPI200?.editor()||!!window.loreAPI200?.admin()}
function editHint208(id){
 if(id==='guardians-macro')return 'Le appartenenze sono confermate in gioco. Gli editor possono aggiornare la scheda sincronizzata, se presente.';
 if(window.loreAPI200?.editor()||window.loreAPI200?.admin())return 'Usa Nuova scheda per aggiungere una voce o Modifica sotto una scheda per correggerla. Indica sempre la fonte.';
 if(canEditSection208(id))return 'Puoi aggiungere nuove schede e modificare le voci non ufficiali. Indica sempre la fonte; i contenuti ufficiali sono riservati a editor e amministratori.';
 return 'Questa sezione è di consultazione per il tuo profilo. Le aggiunte e le modifiche sono riservate a editor e amministratori.';
}
function guideWheel208(key){
 const steps=[...(worldGuide208[key]||[]),...topics[key].map(([id,label])=>['[data-lore-topic="'+id+'"]',label,sectionGuide208[id][0]])];
 if(key==='solaris')steps[0][0]=steps[1][0]='.solar210';
 if(key==='academies')steps[0][0]='.lorePage204 h1';
 window.guide208?.open(steps,{title:names[key],kind:key==='academies'?'academy':'wheel',pose:({solaris:3,morker:12,academies:21,archive:30})[key]||0});
}
window.loreHelp208=()=>{
 if(!document.querySelector('.lorePage204'))return;
 if(parent==='ellax'){window.guide208?.open([['.lorePage204 h1',names.ellax,sectionGuide208[current][0]],['.lorePage204 h1','Fonti',sectionGuide208[current][1]+' Trovi anche i riferimenti alle schede della biblioteca.']],{kind:'section'});return}
 if(topics[current]){guideWheel208(current);return}
 const spec=sectionGuide208[current];if(spec)window.guide208?.open([...(worldGuide208[current]||[]).map(x=>['.lorePage204 h1',x[1],x[2]]),['.lorePage204 h1','In questa sezione',spec[1]],[canEditSection208(current)?'.loreNew208':'.lorePage204 h1','Schede e fonti',editHint208(current)+' Consulta fonte apre i riferimenti disponibili.']],{title:document.querySelector('.lorePage204 h1')?.textContent||'Guida',kind:'section',pose:28});
};
const paw='<svg viewBox="0 0 40 40" aria-hidden="true" fill="currentColor"><ellipse cx="8" cy="15" rx="4" ry="6" transform="rotate(-22 8 15)"/><ellipse cx="17" cy="9" rx="4" ry="6"/><ellipse cx="26" cy="9" rx="4" ry="6"/><ellipse cx="34" cy="15" rx="4" ry="6" transform="rotate(22 34 15)"/><path d="M10 29Q10 23 17 19Q21 16 25 19Q32 23 32 29Q32 35 26 34L21 32 16 34Q10 35 10 29Z"/></svg>';
const wheelPaths203={"academies": "<path d=\"M3 9l9-5 9 5M5 10h14M7 10v9m5-9v9m5-9v9M3 20h18\"/>", "institutions": "<path d=\"M12 3v18M5 21h14M4 7h16M6 7l-4 8h8L6 7zm12 0-4 8h8l-4-8z\"/>", "energy": "<path d=\"M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z\"/>", "atlas": "<path d=\"M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15\"/>", "rumors": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"M4 7l8 6 8-6\"/>", "chronicles": "<path d=\"M6 3h12M6 21h12M7 3c0 5 2 6 5 9-3 3-5 4-5 9m10-18c0 5-2 6-5 9 3 3 5 4 5 9\"/>", "traditions": "<path d=\"M5 19V9m7 10V5m7 14V9M3 21h18M5 5c-2 2-2 3 0 4 2-1 2-2 0-4zm7-4c-2 2-2 3 0 4 2-1 2-2 0-4zm7 4c-2 2-2 3 0 4 2-1 2-2 0-4z\"/>", "cult": "<path d=\"M12 2c3 5-1 7 3 11 1-2 3-3 3-5 5 7 1 14-6 14S3 16 6 10c1 3 3 4 4 4-2-5 3-8 2-12z\"/>", "glossary": "<path d=\"M4 4h13a3 3 0 0 1 3 3v14H7a3 3 0 0 1-3-3zM4 17c0-2 1-3 3-3h13M8 8h8m-8 3h5\"/>", "stories": "<path d=\"M3 20l4-1L21 5l-3-3L4 16l-1 4zm12-15 4 4M3 22h18\"/>", "city": "<path d=\"M3 21V9h4V4h4v5h2V4h4v5h4v12H3zm7 0v-6h4v6\"/>", "caravan": "<path d=\"M3 16V7h14l4 9H3zm2-9 3-4h6l3 4M7 16v2m10-2v2\"/><circle cx=\"7\" cy=\"19\" r=\"2\"/><circle cx=\"17\" cy=\"19\" r=\"2\"/>", "roles": "<path d=\"M3 7l4 5 5-8 5 8 4-5-2 11H5zM5 21h14\"/>", "pilgrims": "<path d=\"M3 21l7-9 4 3 7-12M15 3h6v6M3 9h3m-1-3h3m-2-3h3\"/>", "missing": "<circle cx=\"10\" cy=\"10\" r=\"6\"/><path d=\"M14 14l7 7M8 8a2 2 0 1 1 3 2l-1 2m0 2h.01\"/>", "fallen": "<path d=\"M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z\"/>", "documents": "<path d=\"M5 3h10l4 4v14H5zM14 3v5h5M8 12h8m-8 4h8\"/>", "characters": "<circle cx=\"12\" cy=\"7\" r=\"4\"/><path d=\"M4 21v-3a8 8 0 0 1 16 0v3\"/>", "research": "<circle cx=\"10\" cy=\"10\" r=\"6\"/><path d=\"M14 14l7 7\"/>", "discoveries": "<path d=\"M12 3l8 8-8 10-8-10zM4 11h16\"/>", "theories": "<path d=\"M8 18h8m-7 3h6M8 15a7 7 0 1 1 8 0v3H8z\"/>", "frontiers": "<path d=\"M3 20l12-12m-7-4 4-2 9 9-2 4-4-4-2 2-3-3 2-2z\"/>", "arms": "<path d=\"M3 3l14 14m-4 2 6-6M21 3L7 17m4 2-6-6M3 3l1 5m17-5-1 5\"/>", "magic": "<path d=\"M4 20L20 4M14 4h4m-2-2v4M5 12h4m-2-2v4M17 14h4m-2-2v4\"/>", "history": "<path d=\"M6 3h12M6 21h12M7 3c0 5 2 6 5 9-3 3-5 4-5 9m10-18c0 5-2 6-5 9 3 3 5 4 5 9\"/>", "customs": "<path d=\"M5 19V9m7 10V5m7 14V9M3 21h18M5 5c-2 2-2 3 0 4 2-1 2-2 0-4zm7-4c-2 2-2 3 0 4 2-1 2-2 0-4zm7 4c-2 2-2 3 0 4 2-1 2-2 0-4z\"/>", "letters": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"M4 7l8 6 8-6\"/>", "mysteries": "<circle cx=\"10\" cy=\"10\" r=\"6\"/><path d=\"M14 14l7 7M8 8a2 2 0 1 1 3 2l-1 2m0 2h.01\"/>", "clerics": "<path d=\"M12 2c3 5-1 7 3 11 1-2 3-3 3-5 5 7 1 14-6 14S3 16 6 10c1 3 3 4 4 4-2-5 3-8 2-12z\"/>"};
function wheelIcon203(id){return id==='bestiary'?paw:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(wheelPaths203[id]||wheelPaths203.glossary)+'</svg>';}
let current='', parent='', dialog, archiveOrigin211='settings';
const seen=new Set();let lastPull200=0;
const el=(tag,cls,txt)=>{let n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n};
function button(label,fn){let b=el('button','loreButton200',label);b.type='button';b.onclick=fn;return b}
function active(){return !document.querySelector('#protectedApp').hidden}
function say(title,lines,more){if(!active()||document.querySelector('.tour102:not(.loreDialog200)'))return;dialog?.remove();let i=0;const d=el('div','tour102 loreDialog200');dialog=d;d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label',title);const close=()=>{d.remove();dialog=null};const skip=button('Salta',close);skip.className='loreSkip200';const img=el('img','lorePose200');img.alt='';const card=el('div','loreBubble200');const draw=()=>{img.src='assets/ravnash-guide-'+(21+(i+6)%20)+'.webp';card.replaceChildren(el('h2','',title),el('p','',lines[i]));let actions=el('div','loreActions200');if(i<lines.length-1)actions.append(button('Continua',()=>{i++;draw()}));else{actions.append(button('Esci',close));if(more)actions.append(button('Scopri di più',()=>{close();more()}))}card.append(actions)};d.append(skip,img,card);d.addEventListener('keydown',e=>{if(e.key==='Escape')close()});document.querySelector('#protectedApp').append(d);draw();skip.focus()}
function back(){if(current==='academies'||current==='ellax')wheel('solaris',false);else if(current==='dromaya')wheel('morker',false);else if(parent&&topics[parent])wheel(parent,false);else if(current==='archive'){if(archiveOrigin211==='dromaya')wheel('dromaya',false);else switchTab('settings')}else switchTab('home')}
function shell(title){document.querySelector('#protectedApp').classList.remove('home101');main.replaceChildren();let screen=el('section','screen loreScreen200 lorePage204');const bar=document.querySelector('.helpbar101');bar.querySelector('.loreBack204')?.remove();const b=button('← Indietro',back);b.classList.add('loreBack204');bar.prepend(b);document.querySelector('#sectionHelp101').hidden=false;screen.append(el('h1','h',title));main.append(screen);window.scrollTo(0,0);return screen}
function wheel(key,animate=true){current=key;parent='';let screen=shell(names[key]);if(key==='academies'){academyList210(screen);return}screen.classList.add('loreWheelScreen204');let ring=el('div','loreRing200'+(animate?' enter200':''));let center=el('div','loreCenter200');if(key==='solaris'){const solar=el('img','solar210');solar.src='assets/solaris.png';solar.alt='Regno di Solaris';center.append(solar)}else if(key==='morker'){center.classList.add('morkerCenter207');const guard=el('img','morkerGuard207');guard.src='assets/morker.png';guard.alt='Stemma dei Guardiani di Morker';const dromaya=button('',()=>wheel('dromaya'));dromaya.classList.add('crest211','dromayaShield207');dromaya.setAttribute('aria-label','Apri Dromaya Ravnash');const img=el('img');img.src='assets/dromaya-ravnash-207.webp?v=200rc62';img.alt='Stemma della Dromaya Ravnash';dromaya.append(img);center.append(guard,dromaya)}else if(key==='archive'){const img=el('img','archiveSketch211');img.src=sketchSrc205('documents');img.alt='Archivio Ravnash';center.append(img)}else{let img=el('img');img.src=key==='ellax'?'assets/ellax210.webp':key==='dromaya'?'assets/dromaya-ravnash-207.webp?v=200rc62':'assets/'+key+'.png';img.alt=names[key];center.append(img)}ring.append(center);ring.dataset.wheel=key;const items=topics[key];items.forEach(([id,label,icon],i)=>{let a=-Math.PI/2+i*2*Math.PI/items.length;let b=button('',()=>id==='academies'||id==='ellax'?wheel(id):id==='archive'?(archiveOrigin211='dromaya',wheel(id)):detail(key,id,label));b.className='loreNode200';b.dataset.loreTopic=id;b.style.setProperty('--x',Math.cos(a));b.style.setProperty('--y',Math.sin(a));if(id==='ellax'){b.className+=' crest211 ellax211';b.setAttribute('aria-label','Apri la Teocrazia di Ellax');b.title=label;const image=el('img');image.src='assets/ellax210.webp';image.alt=label;b.append(image)}else{let glyph=el('span','loreGlyph200');glyph.innerHTML=wheelIcon203(key==="ellax"?icon:id);if(id==='archive'){b.className+=' archive211';const image=el('img');image.src=sketchSrc205('documents');image.alt='';glyph.innerHTML='';glyph.append(image)}b.append(glyph,el('span','',label));}ring.append(b)});screen.append(ring);fitWheel204(ring);}
// Size the ring using the available space, not the viewport width alone.
function fitWheel204(ring){
 const nodes=[...ring.querySelectorAll('.loreNode200')];
 const update=()=>{
  if(!ring.isConnected)return;
  const w=ring.clientWidth,h=ring.clientHeight;if(!w||!h)return;
  const n=nodes.length, gap=4;
  const bw=Math.min(106,w*(n>8?.195:.23),h*.30);
  const rx=(w-bw)/2-gap, ry=(h-Math.min(66,h*.19))/2-gap;
  const solarisCoords=[[0,-1],[.58,-.86],[1,-.5],[1,0],[1,.5],[.58,.86],[0,1],[-.58,.86],[-1,.5],[-1,0],[-1,-.5],[-.58,-.86]];
  const points=nodes.map((_,i)=>{const a=-Math.PI/2+i*2*Math.PI/n;const [x,y]=n===12?solarisCoords[i]:[Math.cos(a),Math.sin(a)];return [w/2+x*rx,h/2+y*ry]});
  let bh=Math.min(66,h*.19);
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
   const dx=Math.abs(points[i][0]-points[j][0]),dy=Math.abs(points[i][1]-points[j][1]);
   if(dx<bw+gap)bh=Math.min(bh,dy-gap);
  }
  bh=Math.max(16,bh);
  nodes.forEach((b,i)=>{b.style.left=points[i][0]+'px';b.style.top=points[i][1]+'px';b.style.width=bw+'px';b.style.height=bh+'px';b.style.fontSize=Math.min(13,Math.max(8,bw/7.6),bh/3.5)+'px';b.style.setProperty('--glyph204',Math.min(24,bh*.38)+'px');b.classList.toggle('compact204',bh<41)});
 };
 const observer=new ResizeObserver(()=>{if(!ring.isConnected){observer.disconnect();return}update()});observer.observe(ring);update();
 // Remove the observer when navigation replaces the page.
 const removal=new MutationObserver(()=>{if(!ring.isConnected){observer.disconnect();removal.disconnect()}});
 removal.observe(main,{childList:true});
}
const guardianRecords211=[
 {id:'local-dromaya-nobles',section:'roles',title:'Nobili e Baruvan',body:'Nella struttura vigente precisata in gioco, sotto gli Shefy si trova il capo spedizione e sotto di lui i nobili. Baruvan è il nome del nobile di riferimento della Dromaya, non una carica aggiuntiva. Se il Baruvan diventa anche capo spedizione assume il titolo Mega Baruvan.',category:'Testimonianza',source:'Precisazioni della Dromaya Ravnash',local210:true},
 {id:'local-guardians-organization',section:'guardians-organization',title:'Gerarchia dei Guardiani',body:'Livello 1 — Taishar: guida unificatrice scelta ogni quattro anni.\nLivello 2 — Shefy: comandanti delle carovane.\nLivello 3 — Capo spedizione: il comandante militare è scelto tra chi gode del maggiore sostegno; conserva il suo nome.',category:'Ufficiale',source:'Tomo III, p. 21',local210:true},
 {id:'local-guardians-gessan',section:'guardians-organization',title:'Gessan',body:'Il Gessan conosce e tramanda le storie, le leggende e le conoscenze della fazione. È una funzione culturale distinta dal comando militare.',category:'Ufficiale',source:'Tomo III, p. 21',local210:true},
 {id:'local-guardians-values',section:'guardians-values',title:'Identità, valori e simboli',body:'L’identità dei Guardiani è legata alla memoria della città perduta. La vita nomade custodisce la speranza della riconquista. Ogni membro contribuisce alla comunità; ospitalità, lealtà, giustizia e protezione degli stranieri sono valori fondamentali. La mela è simbolo del favore divino e della speranza del ritorno; lo stendardo riunisce tessuti donati dalle famiglie influenti.',category:'Ufficiale',source:'Tomo III, pp. 20–21',local210:true},
 {id:'local-guardians-pilgrimage',section:'guardians-pilgrimage',title:'Il Pellegrinaggio',body:'Il rito segna l’ingresso nell’età adulta: un anno di viaggio per cercare conoscenze, risorse o mezzi utili alla riconquista di Morker. Chi viene scoperto durante un’infiltrazione o non completa il pellegrinaggio nei tempi previsti viene assegnato alla Carovana dei Reietti. Al ritorno il Guardiano cambia cognome. Gli Shefy vigilano sul rispetto delle regole.',category:'Ufficiale',source:'Tomo III, p. 21',local210:true},
 {id:'local-guardians-status',section:'guardians-status',title:'I Guardiani nel Regno',body:'Le carovane sono autonome e protette dal Re di Solaris, che consente loro di vivere secondo le proprie leggi. Contribuiscono all’esercito reale; la memoria della Venuta delle Ombre e la reputazione legata ai pellegrinaggi alimentano sospetti. La speranza di riconquistare Morker rimane centrale.',category:'Ufficiale',source:'Tomo III, p. 21',local210:true},
 {id:'local-macro-211',section:'guardians-macro',title:'Carovane maggiori e gruppi nobiliari',body:'Shires: Dromaya Ravnash; Hàmill.\nNarRayya: Lanterne.\nDivàz: Archivio; Università Invisibile.',category:'Testimonianza',source:'Appartenenze confermate in gioco, precisazioni del 14 dicembre 2026',local210:true}
];
function route211(r){if(r.id==='morker-macro')return 'guardians-macro';if(isMorkerGuardians207(r))return 'guardians-organization';if(['history','city'].includes(r.section)&&r.category!=='Ufficiale')return 'caravan';return r.section}
function visible211(r){return r.id!=='morker-macro'&&!isMorkerGuardians207(r)}
function records211(section){
 const local=guardianRecords211.filter(r=>r.section===section);
 if(section!=='guardians-macro')return local;
 const record=loreStore200.visible().find(r=>r.id==='morker-macro');
 if(!record)return local;
 // Replace only the explicitly superseded seed in the displayed copy; keep server version for edits.
 const stale=/secondo informazioni ancora da confermare/i.test(record.body);
 return [{...(stale?{...record,title:local[0].title,body:local[0].body,source:local[0].source,category:local[0].category}:record),fixed211:true}];
}
const sketches204={'guardians-organization':'morker-roles','guardians-macro':'morker-caravan','guardians-values':'morker-lur','guardians-pilgrimage':'morker-pilgrims','guardians-status':'morker-history',"city":"morker-city","caravan":"morker-caravan","customs":"morker-lur","cult":"selis-flame","frontiers":"laboratory","energy":"alium","glossary":"squarcio","bestiary":"bestiary","institutions":"castle","clerics":"dogma-purpurea","atlas":"landscape","stories":"campfire","history":"morker-history","roles":"morker-roles","pilgrims":"morker-pilgrims","missing":"morker-missing","fallen":"morker-fallen","rumors":"dicerie","chronicles":"chronicles","traditions":"traditions","arms":"caserma-acciaio","magic":"loggia-cristallo","documents":"documents","letters":"letters","characters":"characters","research":"research","discoveries":"discoveries","theories":"theories","mysteries":"mysteries","luxia":"luxia","solcarune":"solcarune","rivargento":"rivargento"};
const refreshedSketches206={"academy":"sketch-academy-9422e8ff74.webp","alium":"sketch-alium-9caa7f4b6c.webp","bestiary":"sketch-bestiary-1998d54aa7.webp","campfire":"sketch-campfire-7566e3b3e6.webp","castle":"sketch-castle-4a3b2d63cb.webp","laboratory":"sketch-laboratory-05f1b2a116.webp","landscape":"sketch-landscape-68cc47243b.webp","morker-caravan":"sketch-morker-caravan-750fce7992.webp","morker-city":"sketch-morker-city-435ef3c53f.webp","morker-lur":"sketch-morker-lur-d2b1c6156b.webp"};
const sketchSrc205=name=>'assets/'+(refreshedSketches206[name]||'sketch-'+name+'.webp')+'?v=200rc62';
// Reference diagrams paraphrase Tomo III, pp. 15, 16–17 and 19.
const factionHierarchies205={
 luxia:{
  title:'Gerarchia di Luxia',source:'Tomo III — Fazioni: Luxia, p. 15',
  intro:'Il Princeps è il capo della fazione. Le altre cariche hanno competenze distinte; le frecce indicano soltanto i rapporti descritti nel Tomo.',
  groups:[
   {label:'Vertice della fazione',roles:[['Princeps','Carica ereditaria; governa Luxia e può favorire alleanze politiche ed economiche tramite matrimoni.']]},
   {label:'Protezione e comando militare',roles:[['Corpo Scelto','Soldati d’élite: proteggono il Princeps, svolgono missioni delicate e scelgono il prossimo Generale Legato.']]},
   {link:'↓ scelta del Generale Legato da parte del Corpo Scelto',roles:[['Generale Legato','Comanda le armate di Luxia.']]},
   {link:'↓ dipendenza diretta dal Generale Legato',roles:[['Agenti dell’Ordine','Militari in incognito, mantengono l’ordine sociale e rispondono al Generale Legato.']]},
   {label:'Altre funzioni della fazione (senza subordinazione reciproca attestata)',roles:[['Primus','Selezionato attraverso prove di supremazia; guida i nobili durante le spedizioni lontano dal Regno.'],['Aruspice','Custode della divinazione; conduce rituali riservati a chi è ritenuto degno.']]}
  ]},
 solcarune:{
  title:'Gerarchia dei Solcarune',source:'Tomo III — Fazioni: I Solcarune, pp. 16–17',
  intro:'La società distingue leadership dei clan, comando militare, guida spirituale e prestigio runico. Non sono un’unica scala di grado.',
  groups:[
   {label:'Vertice',roles:[['Runvörd','Capo supremo, scelto secondo il volere divino; unisce i clan e decide in materia di pace e guerra.']]},
   {label:'Organo collegiale',roles:[['Consiglio delle Rune','Riunisce il Runvörd, i capi clan più saggi, il Vördleder e il Völur; assume le decisioni fondamentali seguendo l’interpretazione runica.']]},
   {label:'Cariche e responsabilità distinte',roles:[['Vörd','Nobili fondatori e capi dei clan; ne curano la guida morale e militare. Ogni Vörd è associato a una runa.'],['Vördleder','Comandante militare, scelto ogni anno mediante una competizione fra guerrieri.'],['Völur','Custodisce e interpreta le rune e guida le scelte spirituali.']]},
   {label:'Prestigio nella Runa — scala sociale separata dalle cariche',roles:[['Runa Dorata','Massimo prestigio, riservato ai più valorosi.']]},
   {link:'↓ grado inferiore di prestigio',roles:[['Runa Argentata','Riconoscimento per meriti eccezionali.']]},
   {link:'↓ rango iniziale',roles:[['Runa di Ferro','Grado acquisito con l’età adulta, a dodici anni.']]},
   {label:'Appartenenza ai clan',roles:[['Clan delle Ombre','Chi raggiunge la maggiore età senza scegliere una runa guida viene assegnato a questo clan privo di diritti.']]}
  ]},
 rivargento:{
  title:'Gerarchia di Rivargento',source:'Tomo III — Fazioni: I Rivargento, p. 19',
  intro:'La guida politica dell’Arconte si affianca al potere delle famiglie nobili e del Consiglio Velato. I mandati sono distinti.',
  groups:[
   {label:'Vertice del potere',roles:[['Arconte','Capo della fazione scelto dai Patriarchi.'],['Consiglio Velato','Maghi, mercanti e politici mascherati; orienta le decisioni della fazione tramite un controllo riservato.']]},
   {label:'Potere delle famiglie nobiliari',roles:[['Patriarchi','Famiglie che detengono il potere economico e politico; scelgono l’Arconte.']]},
   {label:'Mandato conferito dal Consiglio Velato',roles:[['Gran Provveditore','Sacerdote scelto dal Consiglio Velato; rappresenta Rivargento davanti al Culto e alle Accademie ed è il referente del Culto nella fazione.']]},
   {label:'Comando militare temporaneo',roles:[['Patrizio','Nominato quando serve un capo d’armata; deve poter contare sul sostegno della maggioranza dei nobili per l’intero incarico.']]}
  ]}
};
const academies210=[['rc8-academy-frontiers-hierarchy','frontiers','Gerarchia delle Nuove Frontiere','Livello 1 — Rettore: scelto per merito sul campo, rappresenta l’Accademia e può nominare un vice.\nLivello 2 — Vice: eventuale figura nominata dal Rettore.\nLivello 3 — Coppie esperte: guidano le coppie meno esperte; i Maestri affiancano i membri meritevoli e possono essere esperti esterni.\nLivello 4 — Cercatori e creazionisti: collaborano in coppia; avanzano in base alla reputazione, senza una scala rigida di cariche.','Ufficiale','Tomo III, p. 25'],
['rc8-academy-clerics-hierarchy','clerics','Struttura della Dogma Purpurea','Livello 1 — Priore: guida l’Accademia e mantiene il rapporto con Vox e Ardente secondo l’ordinamento del manuale.\nLivello 2 — Trittici e chierici: unità autogestite di tre chierici ove possibile; non vi sono ulteriori cariche fisse.\nLivello 3 — Apprendisti: ciascun membro può guidarne uno.','Ufficiale','Tomo III, p. 26'],
['rc8-academy-arms-hierarchy','arms','Gerarchia della Caserma d’Acciaio','Livello 1 — Comandante Supremo: dirige l’Accademia e ha responsabilità per la protezione dei Regnanti.\nLivello 2 — Capitani Mentori: formano le reclute e in particolare i Condottieri Scelti.\nLivello 3 — Condottieri Scelti: veterani alla guida dei Plotoni.\nLivello 4 — Condottieri: membri effettivi e combattenti.\nLivello 5 — Cadetti: aspiranti o neofiti.','Ufficiale','Tomo III, p. 27'],
['rc8-academy-magic-hierarchy','magic','Gerarchia della Loggia di Cristallo','Livello 1 — Arcimago: rappresenta la Loggia, guida il Consiglio e coordina i rapporti con Regno e Culto.\nLivello 2 — Consiglio della Loggia: maghi del Circolo dell’Arcimago; supervisiona promozioni e misure correttive.\nLivello 3 — Mentore Arcano: mago esperto che guida gli apprendisti.\nLivello 4 — Mago: membro effettivo dopo il percorso da apprendista.\nLivello 5 — Apprendista: nuovo arrivato, anche non ancora membro.','Ufficiale','Tomo III, p. 28'],].map(([id,section,title,body,category,source])=>({id,section,title,body,category,source,local210:true}));
const emblems210=[
'<path d="M32 3 57 17v30L32 61 7 47V17Z M32 15 46 23v18l-14 8-14-8V23Z M32 3v12M7 17l11 6M57 17l-11 6M7 47l11-6M57 47l-11-6M32 49v12"/>',
'<circle cx="32" cy="32" r="29"/><path fill="currentColor" stroke="none" d="M32 3l3 21 6-2-2 7 22 3-22 3 2 7-6-2-3 21-3-21-6 2 2-7-22-3 22-3-2-7 6 2Z"/>',
'<circle cx="32" cy="32" r="29"/><circle cx="32" cy="32" r="24"/><circle cx="32" cy="32" r="7"/><path d="M15 15h34M10 23h44M8 32h17m14 0h17M10 41h44M15 49h34"/>',
'<circle cx="32" cy="32" r="29"/><path fill="currentColor" stroke="none" fill-rule="evenodd" d="M32 7a25 25 0 1 0 .01 0M44 16a3.3 3.3 0 1 0 .01 0"/>'];
const ellax210=[
['Origini','history','Segui gli esuli oltre i Portali e scopri la promessa di un ritorno.','I primi uomini che raggiunsero Eos attraverso i Portali fondarono la Teocrazia. Secondo la leggenda, Principio li guidò nei primi anni, poi affidò il regno a Theris Velmar. I discendenti del primo Prescelto Mistico regnano ancora, in attesa del ritorno di Principio.','Ellax è una fazione non giocabile. I personaggi giocanti non possono provenirne, nemmeno come infiltrati o traditori.'],
['Governo','roles','Chi può parlare al Prescelto? Qui trovi la corte e il governo delle province.','Livello 1 — Prescelto Mistico: unica figura nobile, guida divina e autorità politica assoluta. Custodisce il bastone luminoso di Principio.\nLivello 2 — Gran Vizir: consigliere e unico interlocutore diretto del Prescelto, fa da tramite con il popolo.\nLivello 2 — Varyk: governano i territori conquistati. Vengono scelti fra le élite locali fedeli al Prescelto.','Il Vizir opera a corte e i Varyk nelle province. La tradizione attribuisce al Vizir un legame telepatico con il Prescelto.'],
['Honra','traditions','Quattro leggi e tre ideali regolano la vita della Teocrazia.','All’ingresso del palazzo sono incisi quattro dettami. Vietano di uccidere i fratelli, chiedono di accettare la morte come volontà divina, consentono ogni energia nel rispetto del Creato e affidano agli uomini il giudizio su chi sia degno di proseguire il cammino.','Rispetto, Libertà e Vendetta completano l’Honra, il codice d’onore di Ellax. La giustizia, i riti di passaggio e la guida del Prescelto sono sacri.'],
['Accademia','academies','Una sola Accademia riunisce tre scuole. Scopri chi viene formato in ciascuna.','Sciagura · Forma guerrieri e sicari.','Battito · Riunisce chi incanala le energie, senza separare i due tipi di magia dal potere della Fiamma.','Osservazione · Esploratori, creazionisti, inventori e teorici contribuiscono allo sviluppo della Teocrazia.'],
['Zarion','arms','Riconosci le truppe d’élite e scopri cosa distingue le Sentinelle Cremisi.','Gli Zarion formano il nucleo dell’esercito della Teocrazia. La loro forza è legata a riti primordiali e a misteriosi tatuaggi arcani.','Tra loro si distinguono le Sentinelle Cremisi, che non avvertono fame, sonno, fatica o paura.'],
['Conflitto','energy','Esplora la disputa con Solaris e le diverse interpretazioni della Tessitrice.','Oltre alle contese per risorse e territori, i due regni si dividono su chi possa parlare in nome della Tessitrice. Per la Teocrazia si chiama Ellax e la sua voce è il Prescelto Mistico. Per Solaris è Selis e il Culto riconosce l’Ardente.','L’uso libero della Magia Selvaggia nella Teocrazia allarma Solaris, che ne limita la pratica.']
];
names.ellax='Teocrazia di Ellax';
window.libraryEntries210=()=>[...guardianRecords211.map(r=>{const section=r.section,group=section==='roles'?'dromaya':'morker';r=section==='guardians-macro'?records211(section)[0]:r;return {label:r.title,body:r.body,kind:names[group],open:()=>detail(group,section,topics[group].find(x=>x[0]===section)[1],r.id)}}),...ellax210.map(([title,icon,hint,...texts],i)=>({label:title+' · Ellax',body:texts.join(' '),kind:names.ellax,open:()=>detail('ellax','ellax'+i,title)})),...academies210.filter(a=>!loreStore200.visible().some(r=>r.id===a.id)).map(a=>({label:a.title,body:a.body,kind:'Accademie',open:()=>detail('academies',a.section,topics.academies.find(t=>t[0]===a.section)[1])}))];
topics.ellax=ellax210.map(([title,icon,hint],i)=>{const id='ellax'+i;sectionGuide208[id]=[hint,'Qui puoi approfondire «'+title+'» e aprire la pagina del Tomo III.'];return [id,title,icon]});
worldGuide208.ellax=[[null,'Oltre Solaris','I discendenti dei primi esuli attendono ancora il ritorno della loro guida.'],[null,'Una fede contesa','Anche qui si onora la Tessitrice. Cambiano il suo nome e la voce che la rappresenta.']];
function academyList210(screen){
 topics.academies.forEach(([id,label],i)=>{const b=button('',()=>detail('academies',id,label));b.className='academy210';b.dataset.loreTopic=id;b.innerHTML='<svg aria-hidden="true" viewBox="0 0 64 64" stroke="currentColor" fill="none" stroke-width="2.7">'+emblems210[i]+'</svg>';b.append(el('span','',label));screen.append(b)})
}
function ellaxPage210(screen,id){
 const i=Number(id.slice(5)),[name,icon,hint,...texts]=ellax210[i],fig=el('figure','loreSketch200'),img=el('img');img.src='assets/ellax210-'+i+'.webp';img.alt='Schizzo · '+name;fig.append(img);screen.append(fig);
 const card=el('article','panel');if(i===1)card.append(hierarchy204({title:'Gerarchia',body:texts.shift()}));for(const t of texts)card.append(el('p','loreBody200',t));
 card.append(button('Consulta fonte · Tomo III, p. 34',()=>window.openManualPage200(3,34)));screen.append(card);
 const related=el('div');screen.append(related);
 function refresh(){
 related.replaceChildren();const records=loreStore200.visible().filter(r=>/\b(ellax|teocrazia|zarion|varyk|theris velmar|prescelto mistico|gran vizir|honra|sentinelle cremisi)\b/i.test(r.title+' '+r.body));
 if(!records.length)return;const d=el('details','panel');d.append(el('summary','','Ellax negli archivi · '+records.length));
 for(const r of records){const a=el('details','panel');a.append(el('summary','',r.title),linkedBody200(r.body),el('small','muted',r.source||''),button('Consulta fonte',()=>window.openLoreSource200(r.source,r.id)));d.append(a)}related.append(d)}
 refresh();const update=()=>{if(screen.isConnected)refresh();else window.removeEventListener('ravnash:lore-sync',update)};window.addEventListener('ravnash:lore-sync',update);
}

function factionHierarchy205(key){
 const spec=factionHierarchies205[key];if(!spec)return null;
 const panel=el('article','panel factionHierarchy205');panel.append(el('h2','h',spec.title),el('span','badge','Ufficiale · struttura del Tomo'),el('p','muted',spec.intro));
 const wrap=el('div','hierarchy204');
 for(const g of spec.groups){
  if(g.link)wrap.append(el('p','factionRelation205',g.link));
  if(g.label)wrap.append(el('h3','factionTierLabel205',g.label));
  const row=el('div','hierarchyTier204');
  for(const [name,desc] of g.roles){const node=el('div','hierarchyRole204');node.append(el('strong','',name),el('p','',desc));row.append(node)}
  wrap.append(row);
 }
 panel.append(wrap);
 const source=el('div','source200');source.append(el('small','muted','Fonte: '+spec.source),button('Consulta fonte',()=>window.openLoreSource200(spec.source)));panel.append(source);return panel;
}
function memberCards204(r){
 const title=r.title.toLowerCase(),body=String(r.body||'');
 if(!['fallen','missing','pilgrims'].includes(r.section)&&!/(^|\b)(colioni|membri|componenti|elenco (?:dei |delle )?(?:personaggi|membri|fratelli|sorelle))\b/i.test(title))return null;
 // Only split explicitly enumerated names; never discard free-text notes.
 const chunks=body.split(/;|\n+|\.\s+(?=[A-ZÀ-Ö])/).map(x=>x.trim().replace(/\.$/,'')).filter(Boolean);
 if(!chunks.length||chunks.some(x=>x.length>180))return null;
 const list=el('div','memberList204');
 for(const chunk of chunks){const m=/^(.+?)\s*\(([^()]+)\)\s*(.*)$/.exec(chunk);const card=el('div','memberCard204');if(m){card.append(el('strong','',m[1]),el('span','memberAlias204',m[2]));if(m[3])card.append(el('span','memberNote204',m[3].replace(/^[:,]\s*/,'')))}else{card.append(linkedBody200(chunk));}list.append(card)}
 return list;
}
// The historic title refers to an official structure that is still in force.
function isMorkerGuardians207(r){
 return r.id==='rc2-morker-guida'||(r.section==='history'&&/^gerarchia (?:storica |vigente )?dei guardiani(?: di morker)?$/i.test(String(r.title||'').trim()));
}
function morkerGuardians207(r,macro=false){
 const wrap=el('div','hierarchy204 morkerHierarchy207');
 wrap.append(el('p','muted','Struttura storica tuttora vigente. Le frecce indicano la linea di comando; il Gessan ha una funzione culturale distinta.'));
 const card=(name,desc)=>{const n=el('div','hierarchyRole204');n.append(el('strong','',name),el('p','',desc));return n};
 const tier=(...nodes)=>{const n=el('div','hierarchyTier204');n.append(...nodes);wrap.append(n);return n};
 const arrow=()=>wrap.append(el('div','hierarchyArrow204','↓'));
 tier(card('Taishar','Guida unificatrice del popolo, scelta ogni quattro anni.'));
 arrow();
 tier(card('Shefy','Comandanti delle carovane; tre Shefy guidano le macrocarovane.'));
 arrow();
 tier(card('Capo spedizione','Coordina e guida la spedizione; il comando militare è affidato a chi gode del maggior sostegno secondo il Tomo.'));
 arrow();
 const nobles=card('Nobili','Nobili dei rispettivi gruppi della carovana, fra cui il Baruvan della Dromaya Ravnash.');
 const baruvan=el('div','morkerBaruvan207');
 baruvan.append(el('strong','','Baruvan — Dromaya Ravnash'),el('p','','Nome del nobile di riferimento della Dromaya; non è una carica aggiuntiva rispetto agli altri nobili.'));
 baruvan.append(el('small','morkerMega207','Nota: se il Baruvan diventa anche capo spedizione, assume ufficialmente il titolo di Mega Baruvan.'));
 nobles.append(baruvan);tier(nobles);
 wrap.append(el('h3','factionTierLabel205','Funzione culturale distinta dalla linea di comando'));
 tier(card('Gessan','Custode delle storie, delle tradizioni e delle conoscenze della fazione.'));
 if(macro){wrap.append(el('h3','factionTierLabel205','Appartenenze delle carovane (scheda aggiornata)'),linkedBody200(r.body));}
 wrap.append(el('p','morkerSource207','Fonte: Tomo III, p. 21 (Taishar, Shefy, Gessan e comando delle spedizioni); struttura vigente, nobili, Baruvan e Mega Baruvan precisati dalla Dromaya Ravnash.'));
 if(!macro){const source=el('details','hierarchySource204');source.append(el('summary','','Testo integrale della scheda originale'),linkedBody200(r.body));wrap.append(source);}
 return wrap;
}
function hierarchy204(r){
 if(r.id==='local-macro-211'||r.id==='morker-macro'){const lines=String(r.body).split(/\n+/).map(l=>/^([^:]+):\s*(.+)$/.exec(l));if(lines.some(l=>!l))return null;const wrap=el('div','hierarchy204');for(const [,title,groups] of lines){const row=el('div','hierarchyRole204');row.append(el('strong','',title));for(const g of groups.replace(/\.$/,'').split(';').map(x=>x.trim()).filter(Boolean))row.append(el('p','',g));wrap.append(row)}return wrap}
 
 if(isMorkerGuardians207(r))return morkerGuardians207(r);
 if(r.id==='morker-macro')return morkerGuardians207(r,true);
 const b=String(r.body||''), tiers=[];
 const role=(name,who,description)=>[name,who,description];
 if(r.id==='morker-gerarchia'){
  const m=/Baruvan:\s*(.*?)\.\s*Vice:\s*(.*?);\s*secondo Vice provvisorio\s*(.*?),\s*anche Bashavel\.\s*Khamari:\s*(.*?)\.\s*Orim:\s*(.*?)\.\s*Khamari, Bashavel e Orim sono sullo stesso livello\./i.exec(b);
  if(!m)return null;
  tiers.push([role('Baruvan',m[1],'Nobile di riferimento della Dromaya; se diventa anche capo spedizione assume il titolo ufficiale di Mega Baruvan.')],[role('Vice',m[2],'Affianca il Baruvan.'),role('Secondo Vice provvisorio',m[3],'Affianca il Baruvan; ricopre anche il ruolo di Bashavel.')],[role('Khamari',m[4],'Accompagna i membri nella Grande Opera.'),role('Bashavel',m[3],'Custodisce e tramanda le storie della carovana.'),role('Orim',m[5],'Sostiene i fratelli con il sapere acquisito.')]);
 }else if(r.id==='solaris-concilio'&&/sovrano.*Concilio del Trono.*Primo Cavaliere, Ardente e Maestro del Conio/s.test(b)){
  tiers.push([role('Sovrano','','Al centro del governo del Regno.')],[role('Concilio del Trono','','Organo di governo che affianca il sovrano.')],[role('Primo Cavaliere','','Responsabilità militari.'),role('Ardente','','Responsabilità spirituali (ruolo storico).'),role('Maestro del Conio','','Responsabilità economiche.')]);
 }else if(r.id==='selis-gerarchia'&&/Ardente guida spiritualmente.*Vox custodisce.*Primarca cura/s.test(b)){
  tiers.push([role('Ardente (storico)','','Guida spirituale del Culto, partecipa al Concilio per la fede.')],[role('Vox','','Custodisce l’armonia del Canto.'),role('Primarca','','Cura i rapporti politici.')]);
 }else if(r.id==='ellax-istituzioni'&&/Prescelto Mistico esercita.*Gran Vizir è il suo tramite/s.test(b)){
  tiers.push([role('Prescelto Mistico','','Esercita il potere politico.')],[role('Gran Vizir','','Tramite fra il Prescelto e il popolo.')]);
 }else if(/gerarchia|organigramma|cariche|struttura/i.test(r.title)){
  // New editable hierarchies: a role per line, optionally "Livello N — Ruolo: descrizione".
  const lines=b.split(/\n+/).map(x=>x.trim()).filter(Boolean), parsed=lines.map(x=>/^Livello\s+(\d+)\s*[-—:]\s*([^:]+):\s*(.+)$/i.exec(x));
  if(!parsed.length||parsed.some(x=>!x))return null;
  const groups=new Map();for(const m of parsed){const k=Number(m[1]);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(role(m[2],'',m[3]))}
  for(const [,v] of [...groups].sort((a,b)=>a[0]-b[0]))tiers.push(v);
 }else return null;
 const wrap=el('div','hierarchy204');
 const legend=el('p','muted','Le caselle affiancate indicano funzioni sul medesimo livello di lettura; i collegamenti mostrano l’articolazione dei ruoli descritta dalla fonte.');
 wrap.append(legend);
 tiers.forEach((tier,i)=>{if(i)wrap.append(el('div','hierarchyArrow204','↓'));const row=el('div','hierarchyTier204');for(const [name,who,desc] of tier){const card=el('div','hierarchyRole204');card.append(el('strong','',name));if(who)card.append(el('b','hierarchyHolder204',who));card.append(el('p','',desc));row.append(card)}wrap.append(row)});
 const source=el('details','hierarchySource204');source.append(el('summary','','Testo integrale della scheda'),linkedBody200(b));wrap.append(source);return wrap;
}
function linkedBody200(body){const p=el('p','loreBody200');for(const part of String(body||'').split(/(\[\[[a-zA-Z0-9_-]{1,90}\]\])/g)){const match=/^\[\[([a-zA-Z0-9_-]{1,90})\]\]$/.exec(part);const r=match&&loreStore200.visible().find(x=>x.id===match[1]);if(r)p.append(button(r.title,()=>window.openLoreRecord200(r.id)));else p.append(document.createTextNode(part))}return p}
function detail(group,id,label,focusId){current=id;parent=group;let screen=shell(label);if(group==="ellax"){ellaxPage210(screen,id);return}if(id!=='guardians-macro'&&canEditSection208(id)){const add=button('Nuova scheda',()=>form(null));add.classList.add('loreNew208');screen.append(add)}if(id==='fallen')screen.append(el('p','loreMemorial200','Il loro ritorno a Morker continua con noi'));const sketch=sketches204[id]||'morker-lur';if(sketch){const fig=el('figure','loreSketch200');const img=el('img');img.src=sketchSrc205(sketch);img.alt='Schizzo illustrativo della sezione '+label;fig.append(img,el('figcaption','muted','Illustrazione interpretativa, non immagine ufficiale.'));screen.append(fig)}if(id==='city'){const map=window.morkerMapPanel203?.();if(map)screen.append(map)}const msg=el('p','muted');if(focusId)screen.append(button('Mostra tutta la sezione',()=>detail(group,id,label)));const factionChart=factionHierarchy205(id);if(factionChart)screen.append(factionChart);const list=el('div');screen.append(list);const attachments=window.attachmentsPanel200?.(id);if(attachments)screen.append(attachments);
function canEdit(){return canEditSection208(id)}
function form(old){const d=el('div','panel');const title=el('input'),body=el('textarea'),source=el('input'),category=el('select');for(const x of ['Ufficiale','Scoperta in gioco','Tradizione della carovana','Testimonianza','Teoria','Confutata'].filter(x=>x!=='Ufficiale'||window.loreAPI200?.editor()||window.loreAPI200?.admin())){const o=el('option','',x);category.append(o)}title.placeholder='Titolo';title.maxLength=160;body.placeholder='Contenuto (per un nuovo schema: Livello 1 — Ruolo: descrizione, una riga per ruolo)';body.maxLength=12000;source.placeholder='Fonte';source.maxLength=500;for(const [n,label,v] of [[title,'Titolo',old?.title],[body,'Contenuto',old?.body],[source,'Fonte',old?.source],[category,'Categoria',old?.category]]){const l=el('label','',label);l.append(n);d.append(l);if(v)n.value=v}d.append(button('Annulla',()=>d.remove()),button('Salva modifica',async()=>{try{loreStore200.enqueue({section:old?.section||id,title:title.value,body:body.value,source:source.value,category:category.value},old?.version||0,old?.id);d.remove();try{await loreStore200.flush()}catch(e){msg.textContent='Modifica in attesa: '+e.message}draw()}catch(e){msg.textContent=e.message}}));screen.append(d);d.scrollIntoView({block:'start',behavior:'smooth'});title.focus({preventScroll:true})}
function draw(){list.replaceChildren();const records=[...records211(id),...loreStore200.visible().filter(r=>visible211(r)&&route211(r)===id&&(!['history','city'].includes(id)||r.category==='Ufficiale'))].filter(r=>!focusId||r.id===focusId);const official=academies210.find(r=>r.section===id);if(!focusId&&official&&!records.some(r=>r.id===official.id))records.unshift(official);for(const r of records){const card=el('article','panel');card.append(el('h2','h',isMorkerGuardians207(r)?'Gerarchia vigente dei Guardiani':r.title),el('span','badge',r.category),(hierarchy204(r)||memberCards204(r)||linkedBody200(r.body)));if(!r.local210&&canEdit()&&(r.category!=='Ufficiale'||window.loreAPI200?.editor()||window.loreAPI200?.admin()))card.append(button('Modifica',()=>form(r)));if(!r.local210&&window.loreAPI200?.admin())card.append(button('Mostra cronologia',async(e)=>{const b=card.querySelector('.loreHistoryToggle200');const existing=card.querySelector('.loreHistory200');if(existing){existing.remove();b.textContent='Mostra cronologia';return}try{const data=await loreAPI200.call('loreHistory200',{id:r.id});const h=el('div','loreHistory200');for(const x of data){const d=el('details');d.append(el('summary','',x.date||'Versione precedente'),el('p','loreBody200',x.before?.body||'Creazione'));h.append(d)}if(!data.length)h.append(el('p','','Nessuna modifica precedente'));card.insertBefore(h,card.querySelector('.source200'));b.textContent='Nascondi cronologia'}catch(e){msg.textContent=e.message}}));if(!r.local210&&window.loreAPI200?.admin())card.lastChild.classList.add('loreHistoryToggle200');if(!r.local210&&!r.fixed211&&window.loreAPI200?.admin())card.append(button('Elimina',async()=>{if(!confirm('Eliminare questa scheda?'))return;try{loreStore200.enqueue(null,r.version,r.id,true);await loreStore200.flush();draw()}catch(e){msg.textContent=e.message;draw()}}));const source=el('div','source200');source.append(el('small','muted','Fonte: '+r.source),button('Consulta fonte',()=>window.openLoreSource200(r.source,r.id)));card.append(source);list.append(card)}if(!records.length)list.append(el('p','muted','Nessuna scheda pubblicata in questa sezione. Le schede mancanti non vengono inventate; consulta l’Archivio delle fonti o aggiorna la libreria.'));const count=loreStore200.read().pending.length;if(count){list.append(el('p','muted',count+' modifiche in attesa di sincronizzazione.'));for(const q of loreStore200.read().pending){const row=el('div','panel');row.append(el('p','',q.data?.title||'Eliminazione: '+q.id),...(q.error?[el('p','warning',q.error)]:[]),button('Annulla modifica in attesa',()=>{if(confirm('Scartare definitivamente questa modifica locale?')){loreStore200.discard(q.operation);draw()}}));list.append(row)}}}
screen.append(button('Aggiorna lore',async()=>{try{await loreStore200.sync();msg.textContent='Archivio aggiornato.';if(screen.isConnected)draw()}catch(e){msg.textContent=e.message}}));screen.append(msg);draw();if((!loreStore200.read().verified||!loreStore200.visible().length||!loreStore200.visible().some(r=>r.section===id))&&window.loreAPI200?.online()&&Date.now()-lastPull200>30000){lastPull200=Date.now();loreStore200.refresh().then(()=>{if(screen.isConnected)draw()}).catch(e=>msg.textContent=e.message)} }
window.loreSearchVisible211=()=>loreStore200.visible().filter(visible211);
window.openLoreRecord200=id=>{const r=loreStore200.visible().find(x=>x.id===id);if(!r)return;if(id==='morker-macro'){detail('morker','guardians-macro','Carovane maggiori');return}if(isMorkerGuardians207(r)){detail('morker','guardians-organization','Gerarchia');return}const section=route211(r),group=Object.keys(topics).find(k=>topics[k].some(x=>x[0]===section))||'';const label=topics[group]?.find(x=>x[0]===section)?.[1]||r.title;const uid=window.loreAPI200?.uid();if(uid)try{const k='ravnashRecent200:'+uid;const v=JSON.parse(localStorage.getItem(k)||'[]');localStorage.setItem(k,JSON.stringify([id,...v.filter(x=>x!==id)].slice(0,30)))}catch{}detail(group,section,label,id)};
window.openMorker200=()=>{switchTab('home');wheel('morker')};
window.openArchive200=()=>{archiveOrigin211='settings';wheel('archive')};
window.openLoreSection200=(id,label)=>detail(Object.keys(topics).find(k=>topics[k].some(x=>x[0]===id))||'',id,label);
function faction(key){detail('',key,names[key])}
const old=render;render=function(){current='';parent='';dialog?.remove();dialog=null;old();if(tab==='home'){const home=main.querySelector('.hero');if(!home)return;home.querySelector('.homeHelp130')?.remove();for(const [selector,key] of [['.sun','solaris'],['.c1','morker'],['.c2','luxia'],['.c3','solcarune'],['.c4','rivargento']]){const crest=home.querySelector(selector);if(!crest)continue;crest.tabIndex=0;crest.setAttribute('role','button');crest.setAttribute('aria-label','Esplora '+names[key]);crest.onclick=()=>topics[key]?wheel(key):faction(key);crest.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();crest.click()}}}}
if(tab==='settings'){const screen=main.querySelector('.screen');if(screen){const panel=el('details','panel');panel.id='loreAdmin200';panel.append(el('summary','','Archivio Ravnash e gestione delle fonti'));const msg=el('p','muted');if(window.loreAPI200?.admin())panel.append(button('Controlla fonti Drive',async()=>{try{const r=await loreAPI200.call('loreSources200');msg.textContent='Guida: '+r.guideModified+' · '+r.rumors.length+' file Dicerie. '+(r.manuals||[]).map(x=>'Tomo '+x.tome+': '+x.status).join(' · ')+'. Verifica editoriale necessaria.'}catch(e){msg.textContent=e.message}}));if(window.loreAPI200?.admin()){const preview=el('div');const scan=async()=>{preview.replaceChildren();try{const plan=await loreAPI200.call('guidePreview200');if(!plan.changes.length)preview.append(el('p','','Nessuna differenza.'));for(const c of plan.changes){const box=el('div','panel');box.append(el('h3','',c.title),el('p','muted',({import:'Drive → app',export:'App → Drive',baseline:'Allineamento',conflict:'Conflitto: verifica manuale'})[c.direction]));for(const [label,value] of [['Guida',c.body],['App',c.appBody]]){const d=el('details');d.append(el('summary','',label),el('p','loreBody200',value||'Assente'));box.append(d)}if(c.direction!=='conflict')box.append(button('Conferma questa modifica',async()=>{if(!confirm('Applicare la modifica a '+c.title+'?'))return;try{await loreAPI200.call('guideApply200',{id:c.id,digest:plan.digest});await loreStore200.refresh();await scan()}catch(e){msg.textContent=e.message}}));preview.append(box)}}catch(e){msg.textContent=e.message}};panel.append(button('Confronta Guida al buon Ravnash',scan),preview)}panel.append(msg);panel.append(button('Archivio Ravnash',()=>window.openArchive200()));const rec=el('details');rec.append(el('summary','','Ultime consultazioni lore'));try{const ids=JSON.parse(localStorage.getItem('ravnashRecent200:'+window.loreAPI200?.uid())||'[]');for(const id of ids){const r=loreStore200.visible().find(x=>x.id===id);if(r)rec.append(button(r.title,()=>window.openLoreRecord200(id)))}}catch{}panel.append(rec);screen.append(panel);const devices=el('details','panel');devices.id='devicesPanel200';devices.append(el('summary','','Dispositivi autorizzati'));const slots=el('div');devices.append(button('Mostra dispositivi',()=>window.showDeviceSettings200(slots)),slots);screen.querySelector('#accountInfo')?.closest('.panel')?.append(devices)}}
document.querySelector('#avatar200')?.remove();};
})();
