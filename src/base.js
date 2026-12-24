'use strict';
const frame=document.getElementById('frame'),view=document.getElementById('view'),g=view.getContext('2d',{alpha:false});
const controls=document.getElementById('controls'),live=document.getElementById('live');
const packed=/* PORTABLE */ null;
const url=file=>packed?packed[file]:'assets/'+file;
const pics={}, buffers={}, cooldowns={};
let audioContext,master,voiceBus;
const key='jc.motorDefense.1';
function loadPrefs() {
  let rec={};
  try{ rec=JSON.parse(localStorage.getItem(key)||'{}')||{} }catch{}
  return {zh:/^zh/i.test(navigator.language),sound:true,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,
    voice:true,best:0,wins:0,...rec};
}
const prefs=loadPrefs();
const tr=(en,tw)=>prefs.zh?tw:en;
function save(){try{localStorage.setItem(key,JSON.stringify(prefs))}catch{} document.documentElement.lang=tr('en','zh-Hant')}
function unlockAudio(){
  if(audioContext){if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});return}
  try{
    const ac=audioContext=new (window.AudioContext||window.webkitAudioContext)();
    master=ac.createGain(); master.gain.value=prefs.sound?.72:0; master.connect(ac.destination);
    voiceBus=ac.createGain(); voiceBus.gain.value=prefs.voice?1:0;voiceBus.connect(master);
    for(const name of 'pew zap thud break boom bell clink coin button select power bonus warning whoosh voiceGo voiceWin voiceOver'.split(' ')){
      fetch(url(name+'.mp3')).then(r=>r.arrayBuffer()).then(data=>ac.decodeAudioData(data)).then(b=>buffers[name]=b).catch(()=>{});
    }
  }catch{}
}
function sound(name,volume=.64,delay=0){
  const ac=audioContext;
  if(!prefs.sound||!ac||!buffers[name]||ac.currentTime<(cooldowns[name]||0))return;
  cooldowns[name]=ac.currentTime+(['pew','zap','break','thud'].includes(name)?.095:.055);
  const src=ac.createBufferSource(),gain=ac.createGain();
  src.buffer=buffers[name];gain.gain.value=volume;
  src.connect(gain);gain.connect(name.startsWith('voice')?voiceBus:master);
  src.start(ac.currentTime+delay);
}
function setAudio(){
  if(master)master.gain.value=prefs.sound?.72:0;
  if(voiceBus)voiceBus.gain.value=prefs.voice?1:0;
  save();
}
let W=1600,H=900,portrait=false,scale=1,topY=0;
let scene='home',panel='',backPanel='',page=0,bookTab=0,s=MD.create(),speed=1,selected=-1,hover='',focusId='',press=null;
let notice='',noticeFor=0,clock=0,wall=0,flash=0,shake=0,victoryTimer=0;
let targets=[],effects=[],tweens={},poses={},hits={},rafTime=0,accum=0;
const cyan='#70f6ff',gold='#ffca47',ice='#eaf6ff',muted='#a4bfd2',red='#ff745b',dark='#091524';
const PI=Math.PI,TAU=2*PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const vehicleNames=()=>tr([
 ['Scooter','Mid Motorcycle','Large Motorcycle'],['Forklift','Bulldozer','Mining Truck'],
 ['Patrol Car','Fire Engine','Crash Tender'],['Mini Hatch','Sport Sedan','GT Supercar'],
 ['Mini Excavator','Full-Size Excavator','Ultra-Heavy-Lift Crane']
],[
 ['輕型速克達','中型重機','大型重機'],['堆高機','推土機','礦用卡車'],
 ['巡邏車','消防車','機場消防車'],['迷你掀背車','運動房車','GT 超跑'],
 ['迷你挖土機','大型挖土機','超重型起重機']
]);
const unitName=u=>vehicleNames()[u.line][u.tier-1];
const roles=()=>tr(['RAPID FIRE','SPLASH','SLOW','CRITICAL','WINCH PULL'],['高速連射','範圍轟擊','緩速水砲','精準暴擊','絞盤牽引']);
const lines=()=>tr(['Motorcycles','Construction','Emergency','Sports cars','Builders'],['機車','工程車','緊急車輛','跑車','營建車隊']);
const enemyNames=()=>tr(['Signal Warrior','Cone Runner','Stop Guard','Speed Trap','Overlord'],['號誌戰士','三角錐疾兵','停車護衛','速限機甲','龍門架霸主']);
const enemyHeights=[107,89,115,108,162];
function resize(){
  const w=window.innerWidth,h=window.innerHeight;
  portrait=w/h<1.16;
  W=portrait?820:1600;H=portrait?clamp(820*h/w,1100,1790):900;
  scale=W/1600;topY=portrait?Math.round(H*.46-225):0;
  const k=Math.min(w/W,h/H),r=Math.min(1.65,Math.max(.65,k*(devicePixelRatio||1)));
  frame.style.width=W*k+'px';frame.style.height=H*k+'px';
  view.width=Math.round(W*r);view.height=Math.round(H*r);g.setTransform(view.width/W,0,0,view.height/H,0,0);
  press=null;hover='';focusId='';
}
function say(v,t=1.7){notice=v;noticeFor=t;live.textContent=v}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function grad(y,h,...colors){
  const L=g.createLinearGradient(0,y,0,y+h);
  colors.forEach((c,i)=>L.addColorStop(i/(colors.length-1),c));return L;
}
function glow(x,y,r,c,alpha=1,sy=1){
  g.save();g.translate(x,y);g.scale(1,sy);g.globalAlpha*=alpha;
  const a=g.createRadialGradient(0,0,0,0,0,r);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=a;g.fillRect(-r,-r,2*r,2*r);g.restore();
}
function poly(points,fill,stroke,w=1,close=true){
  g.beginPath();g.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
  if(close)g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
}
const stroke=(p,c,w=2)=>poly(p,null,c,w,false);
function ellipse(x,y,w,h,fill,stroke,width=1){
  g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);
  if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}
}
function plate(x,y,w,h,fill,edge='#658297',cut=12,lw=2){
  poly([x+cut,y,x+w,y,x+w,y+h-cut,x+w-cut,y+h,x,y+h,x,y+cut],fill,edge,lw)
}
function box(x,y,w,h,alpha=1){
  g.save();g.globalAlpha*=alpha;
  plate(x,y+5,w,h,'#020811ad','#030915a8',14,3);
  plate(x,y,w,h,grad(y,h,'#192c40fa','#091423fa'),'#678195',14,2);
  stroke([x+1,y+34,x+1,y+14,x+14,y+1,x+56,y+1],cyan,3);
  g.restore()
}
function textFit(str,x,y,size,color=ice,align='left',max=1600,weight=800,italic=false,outline=0){
  g.save();g.font=(italic?'italic ':'')+weight+' '+size+'px "Avenir Next","Arial","PingFang TC","Heiti TC",sans-serif';
  g.textAlign=align;g.textBaseline='middle';g.lineJoin='round';g.fillStyle=color;
  if(outline){g.lineWidth=outline;g.strokeStyle='#081121';g.strokeText(str,x,y,max)}
  g.fillText(str,x,y,max);g.restore();
}
function spaced(str,x,y,size,color,spacing=3){
  g.save();g.font='800 '+size+'px Arial,"Heiti TC",sans-serif';g.textBaseline='middle';g.fillStyle=color;
  for(const ch of str){g.fillText(ch,x,y);x+=g.measureText(ch).width+spacing}g.restore()
}
function chevs(x,y,sz,color,n=2){
  for(let j=0;j<n;j++){let a=x+j*sz*.53;
    poly([a,y-sz/2,a+sz*.25,y-sz/2,a+sz*.62,y,a+sz*.25,y+sz/2,a,y+sz/2,a+sz*.35,y],color)
  }
}
function coin(x,y,r=20){
 g.save();g.translate(x,y);g.scale(r/20,r/20);
 ellipse(0,2,20,20,'#9e4903','#ffb62d',2);
 ellipse(0,-1,20,20,grad(-20,40,'#ffffc4','#ffb434','#cc7413'),'#ffe49a',2);
 ellipse(0,-1,15,15,grad(-16,30,'#b55e0c','#ffb624'),'#865320',1.8);
 poly([-2,-13,6,-13,1,-4,8,-4,-6,12,-2,2,-9,2],'#fff3ac','#9a601e',1);g.restore()
}
function crest(x,y,size,c=gold){
  g.save();g.translate(x,y);g.scale(size/60,size/60);
  poly([-28,-21,0,-28,28,-21,25,8,0,29,-25,8],'#0b1926',c,4);
  poly([-19,5,-19,-14,-10,-14,0,-3,10,-14,19,-14,19,5,12,10,12,-4,0,10,-12,-4,-12,10],c);
  g.restore();
}
function icon(type,x,y,z,color=ice){
  g.save();g.translate(x,y);g.scale(z/40,z/40);g.lineJoin='round';g.lineCap='round';
  const line=p=>stroke(p,color,3.6);
  switch(type){
    case 'pause':rect(-13,-15,9,30,color);rect(4,-15,9,30,color);break;
    case 'go':poly([-11,-16,16,0,-11,16],color);break;
    case 'close':line([-12,-12,12,12]);line([12,-12,-12,12]);break;
    case 'left':line([6,-13,-7,0,6,13]);break;
    case 'right':line([-6,-13,7,0,-6,13]);break;
    case 'full':for(let a=0;a<4;a++){line([-15,-6,-15,-15,-6,-15]);g.rotate(PI/2)}break;
    case 'sound':case 'off':
      poly([-18,-7,-10,-7,0,-16,0,16,-10,7,-18,7],color);
      if(type==='off'){line([7,-6,18,6]);line([7,6,18,-6])}
      else for(const r of [10,17]){g.beginPath();g.arc(-2,0,r,-.77,.77);g.strokeStyle=color;g.lineWidth=3.5;g.stroke()}break;
    case 'book':line([0,14,-7,11,-18,11,-18,-13,-7,-13,0,-10,7,-13,18,-13,18,11,7,11,0,14,0,-10]);break;
    case 'gear':for(let a=0;a<8;a++){rect(-3,-19,6,7,color);g.rotate(PI/4)}
      ellipse(0,0,13,13,null,color,6);break;
    case 'cross':line([-11,0,11,0]);line([0,-11,0,11]);break;
    case 'home':line([-17,-1,0,-16,17,-1]);line([-12,-2,-12,14,12,14,12,-2]);break;
    case 'retry':g.beginPath();g.arc(0,0,14,-1.58,3.3);g.strokeStyle=color;g.lineWidth=4;g.stroke();poly([1,-21,1,-7,-10,-14],color);break;
  }
  g.restore()
}
// Front and rear cells have different silhouettes. Fit each without stretching the boom.
const builderCells=[
  [[18,80,454,410],[490,4,530,484],[1030,5,504,484]],
  [[24,595,433,423],[479,510,536,508],[1028,509,502,510]]
];
function sprite(line,tier,x,y,size,flip=false,rear=false){
  if(line===4){
    const [sx,sy,w,h]=builderCells[+rear][tier-1],k=size/Math.max(w,h);
    g.save();g.translate(x,y);if(flip)g.scale(-1,1);
    g.drawImage(pics.builders,sx,sy,w,h,-w*k/2,-h*k/2,w*k,h*k);
    g.restore();return
  }
  const b=rear?[0,354,719,1086]:[0,362,724,1086];
  const sx=(rear?[[0,362,724,1086,1448],[0,354,724,1086,1448],[0,357,724,1086,1448]]:
    [[0,362,724,1086,1448],[0,360,723,1086,1448],[0,362,724,1086,1448]])[tier-1];
  g.save();g.translate(x,y);if(flip)g.scale(-1,1);
  g.drawImage(rear?pics.rear:pics.front,sx[line]+1,b[tier-1]+1,sx[line+1]-sx[line]-2,b[tier]-b[tier-1]-2,-size/2,-size/2,size,size);g.restore();
}
function hot(id,label,x,y,w,h,action,disabled=false){
  const on=hover===id||focusId===id;
  targets.push({id,label,x,y,w,h,action,disabled});
  return on&&!disabled;
}
function btn(id,label,x,y,w,h,fn,style='steel',glyph='',size=27,disabled=false){
  const on=hot(id,label,x,y,w,h,fn,disabled),down=press?.id===id;
  const lit=style==='gold',blue=style==='blue',bright=(lit||blue)&&!disabled;
  const c=disabled?'#8ba2b6':bright?'#061626':on?cyan:ice;
  const bg=disabled?['#263646','#14202c']:lit?['#fff28d','#ffc32a','#ff9415']:blue?['#acfffd','#43ebfe','#27acce']:on?['#335365','#163448']:['#233a50','#0b1727'];
  const edge=disabled?'#5a7186':on?'#ffffff':lit?'#ffdc77':blue?cyan:'#7392aa';
  g.save();if(down)g.translate(0,3);
  if(bright){g.shadowColor=lit?'#ff95184a':'#0ae9ff44';g.shadowBlur=on?32:15}
  plate(x,y+4,w,h,'#020c1a','#030914',13,5);g.shadowBlur=0;
  plate(x,y,w,h,grad(y,h,...bg),edge,13,on?4:2);
  stroke([x+14,y+3,x+w-3,y+3],bright?'#ffffff94':'#ffffff22',2);
  if(on)rect(x+3,y+16,4,h-21,bright?dark:cyan);
  if(glyph)icon(glyph,x+(label?34:w/2),y+h*.5,Math.min(h*.53,37),c);
  if(label)textFit(label,x+w/2+(glyph?17:0),y+h*.51,size,c,'center',w-(glyph?95:28),900,lit);
  g.restore()
}
function square(id,title,x,y,size,glyph,fn){
  btn(id,'',x,y,size,size,fn,'steel',glyph);targets.at(-1).label=title
}
