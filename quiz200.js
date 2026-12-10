(()=>{'use strict';
const questions=[
['Quante Schegge vale un Pezzo?',['1','10','100'],1,'Economia di gioco'],
['Quanti Pezzi vale un Intero?',['10','100','1'],0,'Economia di gioco'],
['Quante Schegge valgono tre Interi?',['30','300','3000'],1,'Economia di gioco'],
['Quale fazione è organizzata in carovane dopo la perdita della capitale?',['Luxia','Guardiani di Morker','Solcarune'],1,'Tomo III, pp. 20–22'],
['Qual è il simbolo dei Guardiani di Morker?',['La mela','La spada','La moneta'],0,'Tomo III, pp. 20–22'],
['Qual è la capitale di Luxia?',['Morker','Urbex','Solmeria'],1,'Tomo III, p. 14'],
['Quale Accademia comprende i creazionisti?',['Nuove Frontiere','Caserma d’Acciaio','Dogma Purpurea'],0,'Tomo III, pp. 24–25'],
['Quale Tomo contiene le regole fondamentali?',['Tomo III','Tomo II','Tomo I'],2,'Tomo I, copertina'],
['Quale Tomo contiene le abilità e gli incantesimi?',['Tomo II','Tomo III','Tomo I'],0,'Tomo II, copertina'],
['Che cosa sono i PX liberi?',['Punti non ancora investiti','Punti resistenza','Mana già consumato'],0,'Tomo I, pag. PDF 13'],
['Quale Accademia organizza i Plotoni?',['Dogma Purpurea','Caserma d’Acciaio','Loggia di Cristallo'],1,'Tomo III, p. 27'],
['Chi dirige la Loggia di Cristallo?',['Rettore','Arconte','Arcimago'],2,'Tomo III, p. 28'],
['Chi guida la Dogma Purpurea secondo il manuale?',['Priore','Patrizio','Gessan'],0,'Tomo III, p. 26'],
['Quali figure lavorano in coppia nel Sindacato?',['Chierici e nobili','Cercatori di materiali e creazionisti','Arconti e cavalieri'],1,'Tomo III, p. 25'],
['Quale condizione si può evitare curando un Morente con una pozione?',['Ferito','Camuffato','Pietrificato'],0,'Tomo I, pag. PDF 24'],
['Lo Squarcio è…',['Una fenditura nel terreno','Una dimensione accessibile attraverso varchi','Una valuta'],1,'Ambientazione; chiarimento del curatore']];
const el=(t,s)=>{const x=document.createElement(t);x.textContent=s||'';return x};window.openQuiz200=()=>{if(document.querySelector('#protectedApp').hidden)return;const d=el('dialog');d.className='personal130';let i=0,score=0;const shuffled=[...questions];for(let j=shuffled.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[shuffled[j],shuffled[k]]=[shuffled[k],shuffled[j]]}function draw(){d.replaceChildren();d.append(el('h2','Quiz di consultazione'));if(i===shuffled.length){d.append(el('p','Risultato: '+score+' / '+i));const again=el('button','Riprova');again.onclick=()=>{d.close();window.openQuiz200()};d.append(again)}else{const [q,opts,right,src]=shuffled[i];d.append(el('p',(i+1)+' / '+shuffled.length),el('h3',q));const buttons=opts.map((s,n)=>{const b=el('button',s);b.onclick=()=>{buttons.forEach(x=>x.disabled=true);if(n===right)score++;d.append(el('p',(n===right?'Corretto!':'Risposta: '+opts[right])+ ' · '+src));const next=el('button','Avanti');next.onclick=()=>{i++;draw()};d.append(next)};return b});d.append(...buttons)}const close=el('button','Chiudi');close.onclick=()=>d.close();d.append(close)}d.onclose=()=>d.remove();document.querySelector('#protectedApp').append(d);draw();d.showModal()};})();
