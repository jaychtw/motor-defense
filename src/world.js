'use strict';
const tierColors=['#60f5e7','#4bafff','#ff684b'];
const linesVfx=['#ffe475','#ff9c3c','#58efff','#eb99ff','#80ff9e'];
const bayOrder=[3,6,4,5,2,8,1,7,10,11,0,9];
function pair(a,b){return a&&b&&a!==b&&a.line===b.line&&a.tier===b.tier&&a.tier<3}
function hasPair(){return s.units.some(u=>u&&s.units.some(v=>pair(u,v)))}
function moveTo(id,from,duration=.26){
  tweens[id]={t:clock,d:prefs.motion?duration:.01,from}
}
function feedback(k,x,y,c,life,more={}){
  effects.push({k,x,y,c,t:clock,d:life,...more})
}
function sparks(x,y,c,n=9,big=1){
  if(!prefs.motion)return;
  for(let i=0;i<n;i++){
    const a=TAU*i/n+Math.random()*.6,r=(24+Math.random()*58)*big;
    feedback('spark',x,y,Math.random()<.45?'#fff2b0':c,.17+Math.random()*.36,{vx:r*Math.cos(a),vy:r*Math.sin(a)-21})
  }
}
function facing(u,i,e){
  const [x,y]=MD.bays[i];
  let pose=poses[u.id];
  if(!pose)pose=poses[u.id]={flip:(x>477&&x<800)||x>1123,rear:y<478||y>690,t:-5};
  if(e){
    if(Math.abs(e.x-x)>16)pose.flip=e.x<x;
    if(Math.abs(e.y-y)>26)pose.rear=e.y<y;
  }
  return pose
}
function vSize(u){return [114,139,165][u.tier-1]*(u.line===0?.94:1)}
function muzzle(i,u,e){
  const [x,y]=MD.bays[i],pose=facing(u,i,e),d=vSize(u);
  // Weapon mount centers in each original 3/4 sprite, in fractions of sprite size.
  const mount=pose.rear?[
    [[.42,-.30],[.42,-.20],[.42,-.28]],[[.18,-.31],[.22,-.4],[.12,-.36]],
    [[.36,-.25],[.42,-.41],[.38,-.42]],[[.28,-.32],[.34,-.30],[.34,-.3]],
    [[.36,.06],[.34,.07],[.38,.06]]
  ]:[
    [[.34,-.26],[.39,-.07],[.39,.04]],[[.19,-.14],[.15,-.38],[.14,-.34]],
    [[.33,-.05],[.38,-.37],[.37,-.34]],[[.21,-.29],[.21,-.22],[.29,-.22]],
    [[.335,.275],[.31,.318],[.389,.139]]
  ];
  const [a,b]=mount[u.line][u.tier-1];
  return [x+(pose.flip?-1:1)*d*a,y+19-d*.27+d*b]
}
function dispatch(ev){
  const {kind,bay,enemy:e,crit}=ev;
  if(kind==='clear'){
    say(tr('WAVE CLEARED   +','成功擊退   +')+ev.bonus+tr(' COINS',' 金幣'),2.8);
    sound('bonus',.48);prefs.best=Math.max(prefs.best,s.phase==='won'?10:s.wave-1);save();return
  }
  const x=e.x,y=e.y,h=enemyHeights[e.type],cy=y-h*.51;
  if(kind==='shot'){
    const u=s.units[bay],c=u.line===0?[gold,'#50bcff','#ff7046'][u.tier-1]:crit?gold:linesVfx[u.line];
    const [mx,my]=muzzle(bay,u,e);
    poses[u.id].t=clock;
    const heavy=u.tier===3||crit;
    if(u.line===4){
      feedback('winch',mx,my,c,ev.pull?.32:.17,{e,h,locked:ev.pull>0,tier:u.tier,id:u.id,bay});
      sparks(x,cy,c,heavy?11:6,.74);
      sound('whoosh',.27);sound('thud',heavy?.41:.24,.03);
      if(ev.pull)sound('clink',.24,.075);
      return
    }
    feedback('bolt',mx,my,c,u.line===2?.17:.113,{tx:x,ty:cy,weight:heavy?6:3,line:u.line});
    if(u.line===1){
      feedback('ring',x,cy,c,.36,{r:MD.stats[1][u.tier-1].radius*.68});
      sparks(x,cy,c,9,1.28);sound('thud',.26)
    }else sound(u.line===0&&u.tier===1?'pew':'zap',heavy?.20:.14);
    if(crit)sound('clink',.23)
  }else if(kind==='beam'){
    const [tx,ty]=MD.bays[bay];
    feedback('beam',x,y,'#ff3e21',e.type===4?.49:.31,{tx,ty:ty-19,e,h});
    sparks(tx,ty-18,red);sound('zap',.49);sound('warning',.21,.06)
  }else if(kind==='hit'){
    hits[e.id]=clock;
    feedback('hit',x,cy,crit?gold:'#fff4ce',.13);
    if(crit||ev.amount>=30)feedback('number',x+(Math.random()-.5)*42,cy-26,crit?gold:ice,.6,{str:(crit?'✦ ':'')+'−'+ev.amount,bold:crit});
    sparks(x,cy,gold,4,.45)
  }else if(kind==='kill'){
    const boss=e.type===4;
    feedback('ring',x,cy,gold,.36,{r:boss?183:71});feedback('boom',x,cy,'#fc6b13',.35,{big:boss?2:1});
    feedback('number',x,y-h-9,gold,.77,{str:'+'+ev.reward,coin:true});
    sparks(x,cy,'#ff6e22',boss?32:14,boss?2:1);
    sound(boss?'boom':'break',boss?.68:.26);sound('coin',.18,.065);
    if(boss)shake=8;
  }else if(kind==='leak'){
    flash=.46;shake=7;sound('boom',.64);feedback('number',1454,201,red,.86,{str:'−'+ev.amount+' HP',bold:true});sparks(1470,226,red,22,1.6)
  }
}
function drawBay(i){
  const [x,y]=MD.bays[i],u=s.units[i],isSel=i===selected,over=hover==='b'+i||focusId==='b'+i;
  const match=pair(s.units[selected],u),mark=isSel||over||match;
  const c=mark?cyan:u?tierColors[u.tier-1]:'#adc7db';
  const opacity=(.7+.25*Math.cos(clock*6));
  const base=u?'#091d2e80':'#0c203581';
  g.save();g.translate(x,y);g.scale(1,.762);
  if(u||mark)glow(0,10,113,c,match?opacity:.30);
  plate(-74,-70,148,140,base,'#0b192b99',11,5);
  if(!u&&!mark)g.setLineDash([10,9]);
  plate(-72,-68,144,136,(mark||u)?c+(match?'45':'1a'):null,c+(u||mark?'ff':'82'),11,mark?4:2.1);g.setLineDash([]);
  if(!u)icon('cross',0,0,32,mark?cyan:'#bccfdcaa');
  for(const sx of [-1,1])for(const sy of [-1,1]){
    g.save();g.scale(sx,sy);stroke([49,62,66,62,66,43],u||mark?c:'#b2c4d791',4);g.restore()
  }
  if(mark||u){g.shadowColor=c;g.shadowBlur=10;stroke([-42,66,42,66],c,4)}
  g.restore();
}
function drawRange(i){
 const u=s.units[i],p=MD.bays[i];if(!p)return;
 const a=MD.stats[u?.line??s.next][u?u.tier-1:0],r=a.range;
 g.save();g.setLineDash([9,8]);ellipse(...p,r,r*.76,'#51f6ff12','#75f4ffcc',2.5);g.restore();
}
function drawCar(u,i){
 const [tx,ty]=MD.bays[i],tw=tweens[u.id];
 const t=tw?clamp((clock-tw.t)/tw.d,0,1):1,rem=(1-t)**3;
 let x=tw?.from?lerp(tx,tw.from[0],rem):tx,y=tw?.from?lerp(ty,tw.from[1],rem):ty;
 if(t===1)delete tweens[u.id];
 let target=s.enemies.find(e=>e.id===u.target),pose=facing(u,i,target);
 const size=vSize(u);
 const recoil=prefs.motion?Math.max(0,1-(clock-pose.t)/.11)*5:0;
 const jump=tw?.from?Math.sin(t*PI)*25:0;
 glow(x,y+23,size*.62,'#020713',.96,.36);
 g.save();g.translate(x,y+20);g.rotate((pose.flip!==pose.rear?-1:1)*.28);ellipse(0,0,size*.4,size*.135,'#020811a6');glow(-size*.18,0,size*.29,'#02050c',.92,.44);glow(size*.18,3,size*.29,'#02050c',.89,.39);g.restore();
 g.save();g.translate(x+(pose.flip?recoil:-recoil),y+19-size*.27-jump);
 if(!tw?.from&&t<1){let m=.32+.68*t+.26*Math.sin(t*PI);g.scale(m,m)}
 if(u.stun>0)g.globalAlpha=.69;
 sprite(u.line,u.tier,0,0,size,pose.flip,pose.rear);
 g.restore();
 const c=tierColors[u.tier-1];
 plate(x-27,y+37,54,23,'#07111fee',c,5,1.7);
 for(let j=0;j<u.tier;j++){
  let l=x+13*(j-(u.tier-1)*.5);
  poly([l-6,y+54,l-2,y+43,l+6,y+43,l+2,y+54],c)
 }
 if(u.stun>0||u.slow){
  const color=u.stun>0?'#ff5758':'#68dcff';
  const af=u.stun>0?tr('STUN','暈眩'):tr('SLOW','減速');
  plate(x-43,y+34,86,28,'#111826',color,5);
  textFit(af,x,y+49,18,color,'center',83,900);
  if(u.stun>0)for(let a=0;a<3;a++){
    const t=clock*6+a*TAU/3;
    glow(x+46*Math.cos(t),y-25+25*Math.sin(t),14,'#ff331c');ellipse(x+46*Math.cos(t),y-25+25*Math.sin(t),4,4,'#fff2a6')
  }
 }
}
function drawFoe(e){
 const {x,y,type}=e,h=enemyHeights[type],boss=type===4;
 glow(x,y,h*.49,'#01040d',.9,.30);
 ellipse(x,y,h*.30,h*.072,'#00061295');
 drawEnemy(g,e,x,y,h,clock);
 if(hits[e.id]!=null&&clock-hits[e.id]<.085)glow(x,y-h*.5,h*.53,'#ffd064',.53);
 if(e.hp<e.maxHp||boss){
   const w=boss?132:56;
   if(boss&&y<292)return;
   rect(x-w/2-2,y-h-12,w+4,11,'#040c19');rect(x-w/2,y-h-10,w,7,'#492331');
   rect(x-w/2,y-h-10,w*e.hp/e.maxHp,7,e.shield?'#ffdf79':'#ff6464');
   
 }
}
function telegraph(e){
 const [x,y]=MD.bays[e.aim],m=enemyMuzzle(e,e.x,e.y,enemyHeights[e.type],clock);
 const r=40+Math.min(e.timer,.7)*46;
 g.save();g.setLineDash([10,8]);stroke([...m,x,y-12],'#ffb349',3);
 g.setLineDash([]);ellipse(x,y-12,r,r*.78,'#ff49131c','#ffb534',3);
 for(let i=0;i<4;i++){
   const a=i*PI/2;stroke([x+(r-11)*Math.cos(a),y-12+(r-11)*.78*Math.sin(a),x+(r+9)*Math.cos(a),y-12+(r+9)*.78*Math.sin(a)],'#fff4a0',4)
 }g.restore()
}
function winch(o,f){
 const {x,y,e,h,c,locked,tier}=o;
 if(s.units[o.bay]?.id!==o.id)return;
 const ex=e.x,ey=e.y-h*.51;
 const dx=ex-x,dy=ey-y,length=Math.hypot(dx,dy);
 if(length<2)return;
 // The cable follows the same target through a bend before retracting.
 const reach=prefs.motion?clamp(Math.min(f*7,(1-f)*4),0,1):1;
 const tip=length*reach,thick=tier===3?7:5;
 g.globalAlpha=Math.min(1,(1-f)*6);
 g.translate(x,y);g.rotate(Math.atan2(dy,dx));
 glow(0,0,22,c,.76);
 stroke([0,0,tip,0],'#061522',thick+3);
 stroke([0,0,tip,0],locked?c:'#cedeeb',thick);
 g.save();g.setLineDash([3,8]);g.lineDashOffset=prefs.motion?f*48:0;
 stroke([0,0,tip,0],'#273c4a',thick-1);g.restore();
 stroke([0,-1,tip,-1],'#eaffff',1.25);
 if(locked&&reach===1){
   const r=13+3*tier;
   glow(tip,0,r*2,c,.57);
   ellipse(tip,0,r,r,null,'#072027',5);
   ellipse(tip,0,r,r,null,c,3);
   for(const side of [-1,1])stroke([tip-8,r*side,tip+4,r*side,tip+10,(r-8)*side],'#fff294',4)
 }
 plate(tip-15,-6,16,12,gold,'#152036',3,2);
 stroke([tip-11,4,tip-7,-4,tip-4,-4],'#142231',3)
}
function fxDraw(o){
 const f=clamp((clock-o.t)/o.d,0,1),{x,y,c,k,tx,ty}=o;
 g.save();
 if(k==='winch')winch(o,f);
 else if(k==='spark'){
   const px=x+o.vx*f,py=y+o.vy*f+46*f*f;
   g.globalAlpha=1-f;stroke([px,py,px-o.vx*.14,py-(o.vy+92*f)*.14],c,3);glow(px,py,6,c);
 }else if(k==='ring'){
   const r=(1-(1-f)**2)*o.r;g.globalAlpha=1-f;
   ellipse(x,y,r,r*.64,c+'18',c,5*(1-f)+1);ellipse(x,y,r*.81,r*.52,null,'#fff9df',2)
 }else if(k==='boom'){
   glow(x,y,92*o.big,c,1-f);glow(x,y,57*o.big,'#fffbc2',(1-f)**2)
 }else if(k==='hit')glow(x,y,39,c,1-f);
 else if(k==='beam'||k==='bolt'){
   g.globalCompositeOperation='lighter';
   const [ax,ay]=k==='beam'?enemyMuzzle(o.e,o.e.x,o.e.y,o.h,clock):[x,y];
   const w=k==='beam'?5.4:o.weight;
   const p=[ax,ay,tx,ty];g.globalAlpha=(1-f*.86);
   for(const [c1,d]of [[c+'29',4],[c+'95',1.95],['#fff8d2',.64]])stroke(p,c1,w*d);
   glow(ax,ay,5*w,c);glow(tx,ty,7*w,c);glow(ax,ay,w*2.6,'#ffffff');
   if(k==='bolt')glow(lerp(ax,tx,f),lerp(ay,ty,f),3.4*w,'#ffffff')
 }else if(k==='number'){
   const py=y-(prefs.motion?f*57:6);
   g.globalAlpha=Math.min(1,(1-f)*3);
   if(o.coin)coin(x-33,py,11);
   textFit(o.str,x,py,o.bold?33:o.coin?21:24,c,'center',175,900,true,5)
 }
 g.restore()
}
function arc(a,b,match){
 const [x,y]=a,[X,Y]=b,mid=(x+X)/2,peak=Math.min(y,Y)-109;
 const c=match?cyan:'#ffc254';
 g.save();g.lineCap='round';g.shadowColor=c;g.shadowBlur=18;
 g.beginPath();g.moveTo(x,y-34);g.quadraticCurveTo(mid,peak-50,X,Y-37);g.strokeStyle=c;g.lineWidth=7;g.stroke();
 g.strokeStyle='#ecffff';g.lineWidth=2.5;g.stroke();
 const t=prefs.motion?(clock*1.65)%1:.5;
 const px=lerp(x,X,t),py=(1-t)**2*(y-34)+2*t*(1-t)*(peak-50)+t*t*(Y-37);
 ellipse(px,py,6,6,'#fff');
 const my=clamp(Math.min((y+Y)*.25+peak*.5-52,Math.min(y,Y)-65),118,726);
 plate(mid-67,my-22,134,42,'#06192c',c,8);
 textFit(match?tr('MERGE','合併'):tr('SWAP','交換'),mid,my,24,c,'center',115,900,true);g.restore()
}
function world(){
 g.save();g.translate(0,topY);g.scale(scale,scale);
 if(shake>0&&prefs.motion){g.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake)}
 g.drawImage(pics.yard,0,0,1600,900);
 rect(0,0,1600,900,grad(0,900,'#06112370','#0912281a','#03112426','#040f1e07','#05152967'));
 // Lighting runs along the same centerline as the three parallel marching lanes.
 if(s.phase==='prep'){
   g.save();g.globalAlpha=.45;
   for(let i=1;i<5;i++){
     const [x,y]=MD.path[i],[u,v]=MD.path[i+1];
     const t=prefs.motion?.4+((clock*.45+i*.27)%1)*.19:.51;
     g.save();g.translate(lerp(x,u,t),lerp(y,v,t));g.rotate(Math.atan2(v-y,u-x));chevs(-23,0,27,'#ffc947',3);g.restore()
   }g.restore()
 }
 const hp=s.hp/20;
 plate(1421,116,169,58,'#0b1625f2','#a08b65',8);
 textFit(tr('MOTOR KEEP','動力堡壘'),1505,135,19,ice,'center',155,900);
 bar(1435,151,140,12,hp,hp>.3?'#5cffa6':'#ff6a58',10);
 if(selected!==-1)drawRange(selected);
 if(s.phase==='prep'){
   const order=MD.waves[s.wave-1][0],types=[...new Set(order)].map(Number);
   // Holographic briefing, shown only before launch.
   g.save();
   for(let n=0;n<types.length;n++){
     const i=types[n],x=61+85*n,h=i===4?92:86;
     glow(x,240,64,'#48cbff',.38,.33);
     ellipse(x,238,34,10,'#3fcaea44','#6ad9fcbb',1.8);
     g.globalAlpha=.92;
     previewEnemy(i,x,233,h);
     g.globalAlpha=1;
     textFit('×'+[...order].filter(t=>+t===i).length,x,265,21,ice,'center',66,900,false,4)
   }
   g.restore()
 }
 MD.bays.forEach((_,i)=>drawBay(i));
 if(s.units[selected]===null && s.coins>=MD.cost){
    const [bx,by]=MD.bays[selected];
    g.save();g.globalAlpha=.58;
    sprite(s.next,1,bx,by-13,113,(bx>477&&bx<800)||bx>1123,by<478||by>690);
    g.restore()
 }
 const order=[];
 s.enemies.forEach(e=>order.push([e.y,()=>drawFoe(e)]));
 const drag=press?.drag?press.from:-1;
 s.units.forEach((u,i)=>{if(u&&drag!==i)order.push([MD.bays[i][1]+28,()=>drawCar(u,i)])});
 order.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]());
 s.enemies.forEach(e=>{if(e.aim!==null&&e.mode==='warn')telegraph(e)});
 effects=effects.filter(o=>clock-o.t<o.d);effects.forEach(fxDraw);
 const source=s.units[selected];
 if(source){
   const pick=hover[0]==='b'?Number(hover.slice(1)):-1;
   const matches=s.units.map((v,i)=>pair(v,source)?i:-1).filter(i=>i!==-1);
   if(drag!==-1){
     const [mx,my]=[(press.mx/scale),(press.my-topY)/scale],size=vSize(source);
     glow(mx,my,size*.63,'#061429',.88,.33);sprite(source.line,source.tier,mx,my-55,size*1.08,poses[source.id]?.flip,poses[source.id]?.rear)
   }
   if(matches.length||pick>=0&&s.units[pick]&&pick!==selected){
      const dest=pick>=0&&pick!==selected&&s.units[pick]?pick:matches[0];
      if(matches.includes(dest)||s.units[dest].line!==source.line||s.units[dest].tier!==source.tier)
        arc(MD.bays[selected],MD.bays[dest],matches.includes(dest))
   }
 }
 if(flash>0)rect(0,0,1600,900,'rgba(255,41,12,'+flash*.48+')');
 g.restore();
}
