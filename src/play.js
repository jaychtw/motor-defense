'use strict';
const canFull=()=>!!(document.fullscreenEnabled&&document.documentElement.requestFullscreen);
function full(){
 if(!canFull())return;
 const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
 p?.catch(()=>{})
}
function lang(){prefs.zh=!prefs.zh;noticeFor=0;save()}
function toggleSound(){prefs.sound=!prefs.sound;setAudio();if(prefs.sound)sound('select')}
function toggleSpeed(){speed=speed===1?2:1;sound('button');live.textContent=speed+'×'}
function openPanel(name){backPanel=panel;panel=name;press=null;focusId=hover=''}
function openBook(n){bookTab=n;page=0;openPanel('book')}
function closePanel(){
 if(panel==='end')return;
 panel=backPanel;backPanel='';focusId=hover='';press=null
}
function pause(){if(scene==='game'&&!panel)openPanel('pause')}
function resume(){panel=backPanel='';focusId=hover='';press=null}
function newGame(){
 s=MD.create();clock=accum=0;effects=[];tweens={};poses={};hits={};
 flash=shake=noticeFor=victoryTimer=0;
 speed=1;scene='game';selected=-1;resume();sound('select');
 live.textContent=tr('Wave 1. Deploy a scooter.','第一波。請部署速克達。')
}
function goHome(){scene='home';resume();s=MD.create();noticeFor=0;selected=-1}
function launch(){
 if(s.phase!=='prep')return;
 if(!s.deployed){say(tr('Deploy your first vehicle','請先部署第一輛車'));sound('warning');return}
 if(MD.start(s)){
   selected=-1;noticeFor=0;
   if(s.wave===10){say(tr('BOSS INBOUND  /  OVERLORD','首領現身  /  龍門架霸主'),2.4);sound('boom',.44)}
   else say(tr('WAVE ','第 ')+s.wave+tr('  /  ENGAGE',' 波  /  迎擊'),1.48);
   sound('voiceGo',.68);sound('whoosh',.42)
 }
}
function deploy(){
 if(s.coins<50){sound('warning');say(tr('Need 50 coins to deploy','部署需要 50 枚金幣'));return}
 const to=selected!==-1&&!s.units[selected]?selected:bayOrder.find(i=>!s.units[i]);
 if(to===undefined){say(hasPair()?tr('Merge a pair to free a bay','先合併車輛，騰出車位'):tr('All bays at capacity','所有車位已滿'));sound('warning');return}
 if(!MD.deploy(s,to))return;
 const u=s.units[to];moveTo(u.id,null,.31);selected=-1;noticeFor=0;
 feedback('ring',...MD.bays[to],cyan,.4,{r:100});sound('thud',.46);sound('select',.34);
 live.textContent=unitName(u)+tr(' deployed in bay ',' 部署於車位 ')+(to+1)
}
function transfer(a,b){
 const result=MD.move(s,a,b);
 if(!result)return;
 selected=-1;
 if(result==='max'){sound('warning');say(tr('Apex vehicles cannot merge','頂級車輛無法再合併'));return}
 const u=s.units[b];
 if(result==='merge'){
   const [x,y]=MD.bays[b];
   feedback('ring',x,y,cyan,.48,{r:132});feedback('ring',x,y,gold,.34,{r:94});
   sparks(x,y,cyan,23,1.55);moveTo(u.id,null,.32);
   sound('power',.61);sound('clink',.72);if(u.tier===3)sound('bell',.29,.09);
   say(tr('TIER ','等級 ')+(u.tier===2?'II':'III')+'   /   '+unitName(u).toUpperCase(),1.47)
 }else{
   moveTo(u.id,MD.bays[a]);if(result==='swap')moveTo(s.units[a].id,MD.bays[b]);
   sound('whoosh',.38);live.textContent=unitName(u)+tr(' moved to bay ',' 移至車位 ')+(b+1)
 }
}
function bayClick(i){
 if(selected===i){selected=-1;return}
 if(selected!==-1&&s.units[selected])transfer(selected,i);
 else{
   sound('button');selected=i;noticeFor=0;
   const u=s.units[i];
   live.textContent=tr('Bay ','車位 ')+(i+1)+'  '+(u?unitName(u):tr('Selected','已選取'))
 }
}
function endWave(){
 const won=s.phase==='won';
 if(won){prefs.wins++;prefs.best=10;sound('voiceWin',.82,.39)}else{sound('voiceOver',.73,.39);sound('boom',.62)}
 save();selected=-1;press=null;victoryTimer=.68;noticeFor=0
}
function update(dt){
 wall+=dt;if(scene!=='game'||panel)return;
 if(victoryTimer>0){
   clock+=dt;victoryTimer-=dt;shake=Math.max(0,shake-24*dt);flash=Math.max(0,flash-dt);
   if(victoryTimer<=0)openPanel('end');return
 }
 if(noticeFor>0)noticeFor-=dt;
 const rate=s.phase==='battle'?speed:1;
 accum+=dt*rate;shake=Math.max(0,shake-dt*23);flash=Math.max(0,flash-dt);
 while(accum>=1/60){
   clock+=1/60;accum-=1/60;
   if(s.phase==='battle'){
     MD.step(s,1/60);
     for(const ev of s.events)dispatch(ev);
     s.events.length=0;
     if(s.phase==='won'||s.phase==='lost'){endWave();break}
   }
 }
}
function render(){
 targets=[];rect(0,0,W,H,'#081423');
 if(panel==='end')debrief();
 else if(scene==='home')home();
 else {
   if(portrait){
     g.save();g.globalAlpha=.14;g.drawImage(pics.yard,W/2-H*8/9,0,H*16/9,H);g.restore()
   }
   world();
   MD.bays.forEach(([x,y],i)=>{
     const u=s.units[i],label=tr('Bay ','車位 ')+(i+1)+' · '+(u?unitName(u)+tr(' tier ',' 等級 ')+u.tier:tr('empty','空車位'));
     hot('b'+i,label,(x-79)*scale,(y-83)*scale+topY,158*scale,148*scale,()=>bayClick(i))
   });
   hud()
 }
 if(panel&&panel!=='end')modal();
 if(victoryTimer>0)targets=[];
 const t=targets.find(t=>t.id===focusId);
 if(t){
   g.save();g.lineJoin='round';g.strokeStyle='#021322';g.lineWidth=7;g.strokeRect(t.x-3,t.y-3,t.w+6,t.h+6);
   g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(t.x-3,t.y-3,t.w+6,t.h+6);g.restore()
 }
 syncControls()
}
const accessible=new Map();
function syncControls(){
 for(const [id,el] of accessible){
   if(!targets.some(t=>t.id===id)){el.remove();accessible.delete(id)}
 }
 for(const t of targets){
   let el=accessible.get(t.id);
   if(!el){
     el=document.createElement('button');el.type='button';el.id='control-'+t.id;
     el.onfocus=()=>{focusId=t.id};el.onblur=()=>{if(focusId===t.id)focusId=''};
     el.onclick=()=>activate(targets.find(b=>b.id===t.id));
     accessible.set(t.id,el);controls.append(el)
   }
   const signature=[t.label,t.x,t.y,t.w,t.h,W,H].join('/');
   if(el.signature!==signature){
     el.signature=signature;el.setAttribute('aria-label',t.label);
     Object.assign(el.style,{left:t.x/W*100+'%',top:t.y/H*100+'%',width:t.w/W*100+'%',height:t.h/H*100+'%'})
   }
 }
 const status=scene==='game'?tr('Motor Keep. HP ','動力堡壘，耐久值 ')+s.hp+tr('. Wave ','，第 ')+s.wave+tr('. Coins ',' 波，金幣 ')+s.coins:'Motor Defense';
 if(view.getAttribute('aria-label')!==status)view.setAttribute('aria-label',status);
}
function activate(t){
 if(!t||t.disabled||victoryTimer>0)return;
 unlockAudio();
 if(!['deploy','wave','speed'].includes(t.id)&&!/^b\d/.test(t.id))sound('button',.55);
 t.action();render()
}
const point=e=>{const r=view.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
function findAt(x,y){
 for(let i=targets.length-1;i>=0;i--){
   const t=targets[i];if(x>=t.x&&x<t.x+t.w&&y>=t.y&&y<t.y+t.h)return t
 }
}
function pointerMove(e){
 if(press&&e.pointerId!==press.pointer)return;
 const [x,y]=point(e),target=findAt(x,y);
 hover=target?.id||'';
 view.style.cursor=press?.drag?'grabbing':hover?(hover[0]==='b'&&s.units[+hover.slice(1)]?'grab':'pointer'):'default';
 if(!press)return;
 press.mx=x;press.my=y;
 if(!press.drag&&press.from>=0&&s.units[press.from]&&Math.hypot(x-press.x,y-press.y)>(e.pointerType==='touch'?17:9)){
   selected=press.from;press.drag=true;
 }
}
view.addEventListener('pointerdown',e=>{
 if(press||e.button!==0||victoryTimer>0)return;
 e.preventDefault();unlockAudio();focusId='';document.activeElement?.blur?.();
 const [x,y]=point(e);const t=findAt(x,y);
 if(!t){selected=-1;return}
 view.setPointerCapture(e.pointerId);
 hover=t.id;
 press={pointer:e.pointerId,id:t.id,x,y,mx:x,my:y,drag:false,from:/^b\d/.test(t.id)?+t.id.slice(1):-1};
});
view.addEventListener('pointermove',pointerMove);
view.addEventListener('pointerup',e=>{
 if(!press||press.pointer!==e.pointerId)return;
 pointerMove(e);const hold=press,t=findAt(...point(e));press=null;
 if(e.pointerType!=='mouse')hover='';
 if(hold.drag){
   if(t&&/^b\d/.test(t.id)&&+t.id.slice(1)!==hold.from)transfer(hold.from,+t.id.slice(1));
   else selected=-1;
 }else if(t?.id===hold.id)activate(t)
});
view.addEventListener('pointercancel',()=>{press=null;selected=-1;hover=''});
view.addEventListener('pointerleave',()=>{if(!press)hover=''});
view.addEventListener('contextmenu',e=>e.preventDefault());
function navigate(k){
 const prev=targets.find(t=>t.id===focusId);let next;
 if(prev){
   const x=prev.x+prev.w/2,y=prev.y+prev.h/2,v=k==='ArrowDown'||k==='ArrowUp',a=k==='ArrowDown'||k==='ArrowRight'?1:-1;
   let min=Infinity;
   for(const b of targets){
     const dx=b.x+b.w/2-x,dy=b.y+b.h/2-y,primary=(v?dy:dx)*a,dist=primary+Math.abs(v?dx:dy)*2;
     if(primary>5 && dist<min){next=b;min=dist}
   }
 }
 next=next||prev||targets.find(t=>t.id===(scene==='game'?'deploy':'start'))||targets[0];
 if(next)accessible.get(next.id)?.focus()
}
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||press||!targets.length)return;
 const k=e.key.toLowerCase();
 if(k==='tab')return;
 if(e.key.startsWith('Arrow')){e.preventDefault();navigate(e.key);return}
 if(e.repeat)return;
 unlockAudio();
 if(k==='escape'||k==='p'){
   if(panel)closePanel();else if(selected>=0&&k==='escape')selected=-1;else pause()
 }else if(k==='enter'||(k===' '&&focusId&&(panel||scene==='home'))){
   e.preventDefault();activate(targets.find(t=>t.id===focusId)||targets.find(t=>t.id==='start'))
 }else if(!panel){
   if(scene==='game'){
     if(k==='d')deploy();
     else if(k===' '){e.preventDefault();launch()}
     else if(k==='f')toggleSpeed();
   }
   if(k==='m')toggleSound();
   if(k==='h')openBook(0)
 }
});
window.addEventListener('resize',resize);
function background(){
 if(scene==='game'&&s.phase==='battle'&&!panel)pause();
 press=null;rafTime=0;hover=''
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)background()});
window.addEventListener('blur',background);
let lastPaint=0;
function loop(ts){
 const dt=rafTime?Math.min((ts-rafTime)/1000,.1):0;
 rafTime=ts;update(dt);
 const idle=scene==='home'||panel;
 if(!idle||ts-lastPaint>=1000/32){render();lastPaint=ts}
 requestAnimationFrame(loop)
}
async function init(){
 resize();save();let count=0;
 const images=['keyart','yard','front','rear','victory','defeat','builders'];
 await Promise.all(images.map(name=>new Promise((resolve,reject)=>{
   const image=pics[name]=new Image();
   image.onload=()=>{document.getElementById('progress').textContent=tr('LOADING','載入中')+'   '+Math.round(++count*100/images.length)+'%';resolve()};
   image.onerror=()=>reject(new Error(name));image.src=url(name+'.webp')
 })));
 render();document.getElementById('loading').remove();requestAnimationFrame(loop)
}
init().catch(err=>{document.getElementById('progress').textContent=tr('LOAD FAILED · RELOAD TO RETRY','載入失敗，請重新整理');console.error(err)});
