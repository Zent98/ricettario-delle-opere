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
function arrowCandidates(target,bounds){
 if(!target||!intersects(target,bounds))return [null];
 const x=clamp((target.left+target.right)/2,bounds.left+12,bounds.right-12),y=clamp((target.top+target.bottom)/2,bounds.top+12,bounds.bottom-12);
 const a=[['down',rect(x-13,target.top-39,x+13,target.top-5)],['up',rect(x-13,target.bottom+5,x+13,target.bottom+39)]];
 return a.filter(([,r])=>inside(r,bounds)&&!intersects(r,target)).map(([dir,r])=>({dir,...r}));
}
function avatarSize(w,h){const aw=Math.floor(Math.min(188,w*.43,w>h?h*.30:188));return {aw,ah:Math.round(aw*440/360)}}
function splitSteps(steps){
 return steps.flatMap(([selector,title,description,prepare])=>{
  const words=String(description||'').trim().split(/\s+/),parts=[];let chunk='';
  for(const word of words){if(chunk&&(chunk.length+word.length+1>132||(chunk.length>=65&&/[.!?]$/.test(chunk)))){parts.push(chunk);chunk=''}chunk+=(chunk?' ':'')+word}
  if(chunk||!parts.length)parts.push(chunk);
  return parts.map((part,i)=>[selector,title,part,i===0?prepare:undefined]);
 });
}
function plan(bounds,obstacles,target,options={}){
 // Only the active target is protected. Other tiles may be covered.
 const {aw,ah}=options.avatar||avatarSize(bounds.width,bounds.height),gap=12;
 const length=(options.body||"").length, title=(options.title||"").length, preferred=Math.min(250,Math.max(164,150+length*.68,title*7+20));
 let best=null;
 for(const arrow of arrowCandidates(target,bounds)){
  const occupied=[...(target?[pad(target,4)]:[]),...(arrow?[pad(arrow,3)]:[])];
  for(const area of freeRects(bounds,occupied)){
   for(const side of ['above','left','right']){
    const cw=Math.min(preferred,area.width-(side==='above'?0:aw+gap));
    const desiredH= Math.max(104, 55+Math.ceil(Math.max(1,length)/Math.max(1,(cw-20)/7))*18+Math.ceil(Math.max(1,title)/Math.max(1,(cw-20)/8))*17);
    const ch=Math.min(desiredH,area.height-(side==='above'?ah+gap:0));
    if(cw<145||ch<104||area.width<aw||area.height<ah)continue;
    const w=side==='above'?Math.max(cw,aw):cw+aw+gap,h=side==='above'?ch+ah+gap:Math.max(ch,ah);
    const tx=target?(target.left+target.right)/2:(bounds.left+bounds.right)/2,ty=target?(target.top+target.bottom)/2:(bounds.top+bounds.bottom)/2;
    const x=clamp(tx-w/2,area.left,area.right-w),y=clamp(ty-h/2,area.top,area.bottom-h);
    const card=side==='above'?rect(x+(w-cw)/2,y,x+(w+cw)/2,y+ch):rect(x+(side==='right'?aw+gap:0),y+(h-ch)/2,x+(side==='right'?aw+gap:0)+cw,y+(h+ch)/2);
    const ax=side==='above'?x+(w-aw)/2:x+(side==='left'?cw+gap:0),ay=side==='above'?y+ch+gap:y+(h-ah)/2;
    const avatar=rect(ax,ay,ax+aw,ay+ah);
    const score=(arrow?.dir===(options.up?'up':'down')?450:0)-(desiredH-ch)*100-(preferred-cw)*18-Math.hypot(x+w/2-tx,y+h/2-ty)*1.5+(side!=='above'&&length<95?260:0);
    if(!best||score>best.score)best={score,card,avatar,arrow,side};
   }
  }
 }
 return best;
}
const node=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n};
const viewport=()=>{const v=window.visualViewport;return rect(8+(v?.offsetLeft||0),8+(v?.offsetTop||0),(v?.offsetLeft||0)+(v?.width||innerWidth)-8,(v?.offsetTop||0)+(v?.height||innerHeight)-8)};
const fromEl=e=>{if(!e||!e.isConnected||e.hidden||!e.getClientRects().length)return null;const q=e.getBoundingClientRect();return q.width>0&&q.height>0?rect(q.left,q.top,q.right,q.bottom):null};
function position(el,r){if(!r){el.hidden=true;return}el.hidden=false;Object.assign(el.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})}
function guided(steps,{title='Guida',finish=null,finishLabel='Termina',kind='home',pose=0,finishOnSkip=false,onClose=null}={}){
 if(!steps?.length||document.querySelector('.tour102')||document.querySelector('#protectedApp')?.hidden)return;
 steps=splitSteps(steps);
 const poseIndices=steps.map((step,j)=>j===0||step[0]!==steps[j-1][0]?j:0);for(let j=1;j<steps.length;j++)if(steps[j][0]===steps[j-1][0])poseIndices[j]=poseIndices[j-1];
 const stableAvatar=avatarSize(document.documentElement.clientWidth-16,window.screen?.height-16||innerHeight-16);
 const app=document.querySelector('#protectedApp'),activeBefore=document.activeElement;let initialScreen=app?.querySelector('#main')?.firstElementChild;
 const d=node('div','tour102 guide208');d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label',title);d.tabIndex=-1;
 const arrow=node('div','guidePointer208'),halo=node('div','guideHalo208');arrow.setAttribute('aria-hidden','true');halo.setAttribute('aria-hidden','true');
 const avatar=node('img','guideAvatar208'),nextAvatar=node('img','guideAvatar208 guideNext211');avatar.alt=nextAvatar.alt='';nextAvatar.hidden=true;let poseTicket=0;const poseCache=new Map();for(let j=0;j<Math.min(steps.length,40);j++){const src='assets/ravnash-guide-'+(1+(pose+j)%40)+'.webp';const img=new Image();img.src=src;const ready=img.decode?img.decode().catch(()=>{}):Promise.resolve();poseCache.set(src,ready)}
 const card=node('div','guideCard208');const header=node('div','guideHeader208');
 const h=node('strong');header.append(h);
 const body=node('p','guideText208'),footer=node('div','guideFooter208');
 const counter=node('small','guideCount208'),more=node('button','guideControl208',finishLabel),skip=node('button','guideControl208 guideSkip208','Salta');
 more.type=skip.type='button';more.hidden=true;footer.append(counter,more,skip);d.setAttribute('aria-description','Tocca la vignetta o lo schermo per proseguire.');card.append(header,body,footer);d.append(halo,arrow,avatar,nextAvatar,card);
 document.body.append(d);let i=0,closed=false,frame=0;
 function close(){if(closed)return;closed=true;cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('resize',schedule);window.removeEventListener('scroll',schedule);window.visualViewport?.removeEventListener('resize',schedule);window.visualViewport?.removeEventListener('scroll',schedule);d.remove();if(activeBefore?.isConnected)activeBefore.focus({preventScroll:true});if(onClose)onClose()}
 function move(delta){if(delta===1&&i===steps.length-1){close();if(finish)finish();return}i=clamp(i+delta,0,steps.length-1);draw()}
 function layout(){
  if(closed)return;if(!app.isConnected||app.hidden){close();return}
  const obstacles=[];
  const bounds=viewport(),step=steps[i],options={up:kind==='home'&&/data-tab|personalHeader|search200|sectionHelp|brand/.test(step[0]),body:step[2],title:step[1],avatar:stableAvatar},fallback=kind==='wheel'?'.loreCenter200':kind==='home'?'.hero-title':kind==='page'?'#main h1':'.lorePage204 h1';
  const element=app.querySelector(step[0]||fallback);let target=fromEl(element);
  if(!target||!intersects(target,bounds))target=fromEl(app.querySelector(fallback))||fromEl(app.querySelector('#sectionHelp101'));
  if(!target||!intersects(target,bounds))target=fromEl(app.querySelector('#sectionHelp101'));
  if(!target||!intersects(target,bounds))target=[...app.querySelectorAll('.nav button,.top button')].map(fromEl).find(r=>r&&inside(r,bounds))||null;
  let p=target?plan(bounds,obstacles,target,options):null;
  // A large content panel is represented by its heading/first meaningful control.
  if(!p&&kind==='page'&&element){const anchor=element.querySelector('summary,h2,h3,h4,label,button');const r=fromEl(anchor);if(r&&inside(r,bounds)){const candidate=plan(bounds,obstacles,r,options);if(candidate){target=r;p=candidate}}}
  // On extreme zoom/split screens, do not cover a control just to fit a guide.
  if(!p){close();if(finishOnSkip&&finish)finish();return}
  position(halo,target&&inside(target,bounds)?pad(target,2):null);
  if(p.arrow){arrow.dataset.dir=p.arrow.dir;position(arrow,p.arrow)}else position(arrow,null);
  position(card,p.card);position(avatar,p.avatar);if(!nextAvatar.hidden)position(nextAvatar,p.avatar);d.dataset.side=p.side;
  d.classList.toggle('guideCompact208',p.card.height<140||p.card.width<200);
  d.classList.toggle('guideNarrow208',p.card.width<180);
 }
 function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(layout)}
 function draw(){
  const [selector,name,description,prepare]=steps[i];if(prepare)prepare();initialScreen=app.querySelector('#main')?.firstElementChild;if((kind==='page'||kind==='section'||kind==='academy')&&selector){const target=app.querySelector(selector);const r=target?.getBoundingClientRect();if(r&&(r.top<8||r.bottom>innerHeight-8))target.scrollIntoView({block:'center',behavior:'instant'})}h.textContent=name;body.textContent=description;body.scrollTop=0;counter.textContent=(i+1)+'/'+steps.length;more.hidden=!(finish&&i===steps.length-1&&finishLabel!=='Termina');
  const src='assets/ravnash-guide-'+(1+(pose+poseIndices[i])%40)+'.webp';layout();const ticket=++poseTicket;nextAvatar.hidden=true;if(!avatar.getAttribute('src')){avatar.src=src;return}if(avatar.getAttribute('src')===src)return;const show=()=>{if(closed||ticket!==poseTicket)return;nextAvatar.src=src;nextAvatar.hidden=false;position(nextAvatar,{left:parseFloat(avatar.style.left),top:parseFloat(avatar.style.top),width:parseFloat(avatar.style.width),height:parseFloat(avatar.style.height)});nextAvatar.classList.remove('fade211');void nextAvatar.offsetWidth;nextAvatar.classList.add('fade211');setTimeout(()=>{if(!closed&&ticket===poseTicket){avatar.src=src;nextAvatar.hidden=true}},170)};Promise.resolve(poseCache.get(src)).then(show);
 }
 more.onclick=e=>{e.stopPropagation();move(1)};skip.onclick=e=>{e.stopPropagation();close();if(finishOnSkip&&finish)finish()};
 d.onclick=e=>{if(!e.target.closest('button'))move(1)};
 // Keep gestures on the tutorial, not on the screen beneath it. Only the text can scroll.
 for(const event of ['touchmove','wheel'])d.addEventListener(event,e=>{if(!body.contains(e.target))e.preventDefault()},{passive:false});
 d.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();close()}else if(e.key==='ArrowRight'||(e.key==='Enter'||e.key===' ')&&e.target===d){e.preventDefault();move(1)}else if(e.key==='ArrowLeft'){e.preventDefault();move(-1)}else if(e.key==='Tab'){const buttons=[...footer.querySelectorAll('button:not([hidden])')];const n=buttons.indexOf(document.activeElement);e.preventDefault();(buttons[(n+(e.shiftKey?-1:1)+buttons.length)%buttons.length]||skip).focus({preventScroll:true})}};
 const observer=new MutationObserver(()=>{if(app.hidden||app.querySelector('#main')?.firstElementChild!==initialScreen||!d.isConnected){close();return}schedule()});
 observer.observe(app,{attributes:true,attributeFilter:['hidden'],childList:true,subtree:true});
 window.addEventListener('resize',schedule);window.addEventListener('scroll',schedule,{passive:true});window.visualViewport?.addEventListener('resize',schedule);window.visualViewport?.addEventListener('scroll',schedule);
 draw();if(!closed)d.focus({preventScroll:true});
}
window.guide208={open:guided,plan,avatarSize,splitSteps};
})();
