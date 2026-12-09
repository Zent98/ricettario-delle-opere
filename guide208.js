// RC7.1 — contextual, non-scrolling tutorial overlay.
// Geometry is pure so it can also be tested independently of the DOM.
(() => {
'use strict';
const rect=(l,t,r,b)=>({left:l,top:t,right:r,bottom:b,width:r-l,height:b-t});
const intersects=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
const clamp=(v,l,r)=>Math.max(l,Math.min(r,v));
const inside=(a,b)=>a.left>=b.left&&a.right<=b.right&&a.top>=b.top&&a.bottom<=b.bottom;
const pad=(r,n)=>rect(r.left-n,r.top-n,r.right+n,r.bottom+n);
function freeRects(bounds,obstacles){
 const blocks=obstacles.filter(x=>intersects(x,bounds));
 const xs=[...new Set([bounds.left,bounds.right,...blocks.flatMap(r=>[clamp(r.left,bounds.left,bounds.right),clamp(r.right,bounds.left,bounds.right)])])].sort((a,b)=>a-b);
 const ret=[];
 for(let i=0;i<xs.length-1;i++)for(let j=i+1;j<xs.length;j++){
  const l=xs[i],r=xs[j];if(r-l<24)continue;
  const ys=blocks.filter(o=>o.left<r&&o.right>l).map(o=>[clamp(o.top,bounds.top,bounds.bottom),clamp(o.bottom,bounds.top,bounds.bottom)]).sort((a,b)=>a[0]-b[0]);
  let t=bounds.top;for(const [a,b] of ys){if(a>t)ret.push(rect(l,t,r,a));t=Math.max(t,b)}if(t<bounds.bottom)ret.push(rect(l,t,r,bounds.bottom));
 }
 return ret;
}
function arrowCandidates(target,bounds,blocks){
 if(!target||!intersects(target,bounds))return [];
 const x=(target.left+target.right)/2,y=(target.top+target.bottom)/2;
 const a=[['down',rect(x-9,target.top-26,x+9,target.top-4)],['up',rect(x-9,target.bottom+4,x+9,target.bottom+26)],['right',rect(target.left-26,y-9,target.left-4,y+9)],['left',rect(target.right+4,y-9,target.right+26,y+9)]];
 return a.filter(([,r])=>inside(r,bounds)&&!blocks.some(o=>intersects(o,r))).map(([dir,r])=>({dir,...r}));
}
function plan(bounds,obstacles,target){
 const blocks=obstacles.map(r=>pad(r,3));
 if(target&&!obstacles.some(r=>r===target||inside(target,r)))blocks.push(pad(target,3));
 const arrows=arrowCandidates(target,bounds,blocks);
 // A highlight alone is preferable to a pointer that would cover a button.
 const pointers=[...arrows,null];let best=null;
 for(const arrow of pointers){
  const occupied=arrow?[...blocks,pad(arrow,3)]:blocks;
  for(const area of freeRects(bounds,occupied)){
   const w=Math.min(430,area.width),h=Math.min(218,area.height);
   const usableW=Math.min(330,w),usableH=Math.min(175,h);
   const score=usableW*usableH*(w<140?.28:w<190?.72:1)*(h<62?.15:h<104?.58:1)+Math.min(w,430)*.4+h*.1+(arrow?1500:0);
   if(best&&score<=best.score)continue;
   const mid=target?(target.left+target.right)/2:(bounds.left+bounds.right)/2;
   const l=clamp(mid-w/2,area.left,area.right-w);
   const t=area.top+(area.height-h)*.16;
   best={score,arrow,card:rect(l,t,l+w,t+h),occupied};
  }
 }
 if(!best)return null;
 // Place the avatar in a genuinely separate free area; otherwise a small
 // illustration in the card is used, never a floating image over controls.
 let avatar=null,avatarScore=0;
 for(const area of freeRects(bounds,[...best.occupied,pad(best.card,5)])){
  const h=Math.min(185,area.height,area.width*1.35),w=h/1.35;
  if(h<65)continue;
  const l=clamp(best.card.left-w-5,area.left,area.right-w);
  const t=clamp(best.card.top,area.top,area.bottom-h);
  const score=h*100-Math.hypot(l+w/2-(best.card.left+best.card.right)/2,t+h/2-(best.card.top+best.card.bottom)/2);
  if(score>avatarScore){avatar=rect(l,t,l+w,t+h);avatarScore=score}
 }
 return {card:best.card,arrow:best.arrow,avatar};
}
const node=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n};
const viewport=()=>{const v=window.visualViewport;return rect(8+(v?.offsetLeft||0),8+(v?.offsetTop||0),(v?.offsetLeft||0)+(v?.width||innerWidth)-8,(v?.offsetTop||0)+(v?.height||innerHeight)-8)};
const fromEl=e=>{if(!e||!e.isConnected||e.hidden||!e.getClientRects().length)return null;const q=e.getBoundingClientRect();return q.width>0&&q.height>0?rect(q.left,q.top,q.right,q.bottom):null};
function position(el,r){if(!r){el.hidden=true;return}el.hidden=false;Object.assign(el.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})}
function guided(steps,{title='Guida',finish=null,finishLabel='Termina',kind='home',pose=0,finishOnSkip=false}={}){
 if(!steps?.length||document.querySelector('.tour102')||document.querySelector('#protectedApp')?.hidden)return;
 const app=document.querySelector('#protectedApp'),activeBefore=document.activeElement,initialScreen=app?.querySelector('#main')?.firstElementChild;
 const d=node('div','tour102 guide208');d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label',title);d.tabIndex=-1;
 const arrow=node('div','guidePointer208'),halo=node('div','guideHalo208');arrow.setAttribute('aria-hidden','true');halo.setAttribute('aria-hidden','true');
 const avatar=node('img','guideAvatar208');avatar.alt='';
 const card=node('div','guideCard208');const header=node('div','guideHeader208'),portrait=node('img','guidePortrait208');portrait.alt='';
 const h=node('strong');header.append(portrait,h);
 const body=node('p','guideText208'),footer=node('div','guideFooter208');
 const counter=node('small','guideCount208'),prev=node('button','guideControl208','‹'),next=node('button','guideControl208','Avanti'),skip=node('button','guideControl208 guideSkip208','Salta');
 prev.type=next.type=skip.type='button';prev.setAttribute('aria-label','Vignetta precedente');next.setAttribute('aria-label','Avanti');footer.append(counter,prev,next,skip);card.append(header,body,footer);d.append(halo,arrow,avatar,card);
 document.body.append(d);let i=0,closed=false,frame=0;
 function close(){if(closed)return;closed=true;cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('resize',schedule);window.removeEventListener('scroll',schedule);window.visualViewport?.removeEventListener('resize',schedule);window.visualViewport?.removeEventListener('scroll',schedule);d.remove();if(activeBefore?.isConnected)activeBefore.focus({preventScroll:true})}
 function move(delta){if(delta===1&&i===steps.length-1){close();if(finish)finish();return}i=clamp(i+delta,0,steps.length-1);draw()}
 function layout(){
  if(closed)return;if(!app.isConnected||app.hidden){close();return}
  const scope=kind==='home'?'.hero .crest,.hero .sun,.hero .homeTools200 button':kind==='wheel'?'.loreNode200':'.lorePage204 button,.lorePage204 input,.lorePage204 select,.lorePage204 textarea';
  const obstacles=[...app.querySelectorAll('.top,.nav,.helpbar101 button,'+scope)].map(fromEl).filter(Boolean);
  const bounds=viewport(),step=steps[i],target=step[0]?fromEl(app.querySelector(step[0])):null;
  const p=plan(bounds,obstacles,target);
  // On extreme zoom/split screens, do not cover a control just to fit a guide.
  if(!p||p.card.width<130||p.card.height<78){close();if(finishOnSkip&&finish)finish();return}
  position(halo,target&&inside(target,bounds)?pad(target,2):null);
  if(p.arrow){arrow.dataset.dir=p.arrow.dir;position(arrow,p.arrow)}else position(arrow,null);
  position(card,p.card);position(avatar,p.avatar);portrait.hidden=!!p.avatar;
  d.classList.toggle('guideCompact208',p.card.height<112||p.card.width<200);
  d.classList.toggle('guideNarrow208',p.card.width<180);
 }
 function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(layout)}
 function draw(){
  const [selector,name,description]=steps[i];h.textContent=name;body.textContent=description;body.scrollTop=0;counter.textContent=(i+1)+'/'+steps.length;prev.hidden=i===0;next.textContent=i===steps.length-1?finishLabel:'Avanti';next.setAttribute('aria-label',next.textContent);
  const src='assets/ravnash-guide-'+(1+(pose+i)%40)+'.webp';avatar.src=portrait.src=src;layout();
 }
 prev.onclick=e=>{e.stopPropagation();move(-1)};next.onclick=e=>{e.stopPropagation();move(1)};skip.onclick=e=>{e.stopPropagation();close();if(finishOnSkip&&finish)finish()};
 d.onclick=e=>{if(e.target===d||e.target===avatar||e.target===halo||e.target===arrow)move(1)};
 // Keep gestures on the tutorial, not on the screen beneath it. Only the text can scroll.
 for(const event of ['touchmove','wheel'])d.addEventListener(event,e=>{if(!body.contains(e.target))e.preventDefault()},{passive:false});
 d.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();close()}else if(e.key==='ArrowRight'){e.preventDefault();move(1)}else if(e.key==='ArrowLeft'){e.preventDefault();move(-1)}else if(e.key==='Tab'){const buttons=[...footer.querySelectorAll('button:not([hidden])')];const n=buttons.indexOf(document.activeElement);e.preventDefault();(buttons[(n+(e.shiftKey?-1:1)+buttons.length)%buttons.length]||next).focus({preventScroll:true})}};
 const observer=new MutationObserver(()=>{if(app.hidden||app.querySelector('#main')?.firstElementChild!==initialScreen||!d.isConnected){close();return}schedule()});
 observer.observe(app,{attributes:true,attributeFilter:['hidden'],childList:true,subtree:true});
 window.addEventListener('resize',schedule);window.addEventListener('scroll',schedule,{passive:true});window.visualViewport?.addEventListener('resize',schedule);window.visualViewport?.addEventListener('scroll',schedule);
 draw();if(!closed)next.focus({preventScroll:true});
}
window.guide208={open:guided,plan};
})();
