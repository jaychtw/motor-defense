// Hand-lettered, beveled Motor Defense insignia.
const letters={
 M:'M0 100V0H34L50 39L66 0H100V100H73V46L55 85H45L27 46V100Z',
 O:'M0 16L16 0H84L100 16V84L84 100H16L0 84ZM29 29V71L34 76H66L71 71V29L66 24H34Z',
 T:'M0 0H100V25H65V100H35V25H0Z',
 R:'M0 100V0H85L100 15V50L85 64L103 100H70L54 68H29V100ZM29 23V45H66L71 40V28L66 23Z',
 D:'M0 0H78L100 20V80L78 100H0ZM29 24V76H61L71 67V33L61 24Z',
 E:'M0 0H100V23H30V38H92V61H30V77H100V100H0Z',
 F:'M0 0H100V24H30V42H90V65H30V100H0Z',
 N:'M0 0H31L71 52V0H100V100H70L29 49V100H0Z',
 S:'M100 0V24H34L29 28V36L35 39H82L100 55V84L84 100H0V76H66L71 72V64L66 61H17L0 46V16L16 0Z'
};
const emblemPaths=Object.fromEntries(Object.entries(letters).map(([k,p])=>[k,new Path2D(p)]));
function logo(x,y,width){
 g.save();g.translate(x,y);g.scale(width/675,width/675);g.transform(1,0,-.18,1,38,0);
 function word(str,x,y,w,h,amber){
   const dw=w/(str.length*108-8);
   for(let l=0;l<4;l++)[...str].forEach((ch,i)=>{
     const p=emblemPaths[ch];g.save();g.translate(x+108*dw*i,y+(l===0?10:l===1?6:0));g.scale(dw,h/100);
     g.lineJoin='round';
     if(l!==3){
       g.lineWidth=[12,5,6][l];g.strokeStyle=['#041127',amber?'#9b380c':'#344961','#061120'][l];
       g.fillStyle=g.strokeStyle;g.stroke(p);g.fill(p,'evenodd');
     }else{
       const gradient=g.createLinearGradient(0,0,0,100);
       const tones=amber?['#fff698','#ffcb28','#ffb21f','#ff920c','#ff7822']:['#ffffff','#f0fcff','#e5f3ff','#adbecd','#e9f5ff'];
       [0,.42,.51,.52,1].forEach((t,k)=>gradient.addColorStop(t,tones[k]));
       g.fillStyle=gradient;g.fill(p,'evenodd');g.lineWidth=1.5;g.strokeStyle=amber?'#ffdf68':'#ffffff';g.stroke(p)
     }g.restore()
   });
 }
 word('MOTOR',0,0,622,110,false);
 word('DEFENSE',0,122,622,102,true);
 for(let i=0;i<4;i++)rect(625-i*19,244,12,7,'#ffaf18');
 poly([0,244,550,244,533,251,0,251],grad(244,7,gold,'#e85516'));
 g.restore()
}
function home(){
 const p=portrait;
 rect(0,0,W,H,'#081426');
 if(!p)g.drawImage(pics.keyart,0,0,W,H);
 else {
   const height=H*.565;
   g.drawImage(pics.keyart,W-height*16/9,0,height*16/9,height);
   rect(0,height*.62,W,height*.39,grad(height*.62,height*.39,'#07132300','#081426'));
 }
 let v=g.createLinearGradient(0,0,W,0);
 v.addColorStop(0,'#010810a6');v.addColorStop(.38,'#02091362');v.addColorStop(.62,'#02081300');
 if(!p)rect(0,0,W,H,v);
 rect(0,H*.78,W,H*.22,grad(H*.78,H*.22,'#03091700','#030917cf'));
 if(prefs.motion){
  g.save();g.globalCompositeOperation='lighter';
  for(let i=1;i<45;i++){
   const f=(i*.38196+wall*(.055+i%8*.013))%1;
   const x=(i*247%1570)/1600*W+95*f,y=(p?H*.51:H)-f*(p?H*.39:H*.6);
   g.globalAlpha=Math.sin(f*PI)*.8;glow(x,y,5+i%5,'#ff6f10',.8);
   stroke([x,y,x+2+i%3,y-3-i%6],'#ffbc68',1+i%2)
  }g.restore()
 }
 const toolsY=p?27:35;
 if(!p){crest(78,65,52);spaced('JOLLY CHUBBY STUDIO',120,68,17,'#e2edf8',3.4)}
 btn('language',tr('繁 中','EN'),(p?25:1378),toolsY,p?111:74,p?62:56,lang,'steel','',24);
 square('sound',tr('Sound','音效'),(p?149:1462),toolsY,p?62:56,prefs.sound?'sound':'off',toggleSound);
 square('settings',tr('Settings','設定'),(p?224:1528),toolsY,p?62:56,'gear',()=>openPanel('settings'));
 if(!p && canFull())square('full',tr('Fullscreen','全螢幕'),W-92,H-92,60,'full',full);
 const ly=p?H*.428:201,lw=p?Math.min(697,H*.56):654;
 const lx=p?(W-lw)/2:76;
 logo(lx,ly,lw);
 const by=p?ly+lw*.405+42:516;
 const bx=p?106:88,bw=p?608:451,bh=p?100:89;
 const on=hot('start',tr('Start defense','開始防守'),bx,by,bw,bh,newGame);
 g.save();g.translate(bx,by+(press?.id==='start'?4:0));g.transform(1,0,-.16,1,10,0);
 g.shadowColor=on?'#ffbb2fbb':'#ff891e72';g.shadowBlur=on?36:21;
 plate(-4,-4,bw+8,bh+9,'#071528',on?'#fff':'#ffb021',11,2.5);
 g.shadowBlur=0;
 plate(0,0,bw,bh,grad(0,bh,'#fff074',on?'#ffe14b':'#ffc22a','#ff9716'),'#ffe689',10,2);
 for(let i=0;i<3;i++)poly([6+i*13,17,13+i*13,17,13+i*13,bh-13,6+i*13,bh-13],'#b863131f');
 chevs(bw-72,bh/2,36,'#151d24');
 textFit(tr('START DEFENSE','開始防守'),bw*.46,bh*.52,p?45:37,'#0a1721','center',bw-117,900);
 g.restore();
 const sy=by+bh+26;
 btn('guide',tr('FIELD MANUAL','戰地手冊'),bx,sy,bw*.595,p?84:70,()=>openBook(0),'steel','book',p?30:23);
 btn('garage',tr('GARAGE','車庫'),bx+bw*.625,sy,bw*.375,p?84:70,()=>openBook(1),'steel','',p?29:23);
 if(sy+bh+62<H){
  const note=prefs.best?tr('BEST  ·  '+prefs.best+' / 10 WAVES     '+prefs.wins+' WINS','最佳防守  ·  '+prefs.best+' / 10 波     勝利 '+prefs.wins+' 次'):tr('MOTOR KEEP MUST STAND.','誓死守住動力堡壘。');
  if(p)textFit(note,W/2,sy+bh+46,23,muted,'center',700);
  else spaced(note,bx,sy+118,16,'#b7cde2',2.9)
 }
 if(p&&H>1450){crest(228,H-71,50);spaced('JOLLY CHUBBY STUDIO',274,H-68,19,ice,3)}
}
function bar(x,y,w,h,frac,color,split=0){
 rect(x-2,y-2,w+4,h+4,'#030b13');rect(x,y,w,h,'#452533');
 if(frac>0)rect(x,y,w*frac,h,grad(y,h,color,color,'#0e513ec9'));
 for(let k=1;k<split;k++)rect(x+w*k/split,y,2,h,'#071320cf');
}
function hud(){
 const p=portrait,prep=s.phase==='prep',fullBay=!s.units.includes(null);
 const top=p?Math.max(13,topY-179):22;
 if(p&&top>190)intel(top);
 const x=p?14:27,w=p?474:513,y=top;
 box(x,y,w,87);crest(x+49,y+44,55,cyan);
 textFit(tr('MOTOR KEEP','動力堡壘'),x+88,y+28,20,ice,'left',119);
 textFit(s.hp+' / 20',x+291,y+29,20,s.hp<=6?red:ice,'right',75);
 bar(x+88,y+51,203,17,s.hp/20,s.hp<=6?'#ff6655':'#60f6a1',10);
 rect(x+310,y+15,2,57,'#52677b');
 textFit(tr('WAVE','波次'),x+330,y+27,18,muted);
 textFit(String(s.wave).padStart(2,'0')+' / 10',x+330,y+59,34,ice,'left',132,900,true);
 if(!p)textFit(prep?tr('READY','備戰'):tr('LIVE','戰鬥'),x+491,y+27,16,prep?gold:cyan,'right',85);
 const cx=p?502:1150,cy=top;box(cx,cy,p?146:176,85);coin(cx+35,cy+42,21);
 textFit(String(s.coins),cx+(p?91:108),cy+44,35,gold,'center',p?75:99,900);
 const sx=p?660:1341;
 btn('speed',speed+'×',sx,cy,p?70:106,p?84:85,toggleSpeed,speed===2?'blue':'steel','',34);
 square('pause',tr('Pause','暫停'),p?741:1463,cy,p?68:85,'pause',pause);
 
 if(p){
   rect(0,topY-6,W,4,'#3e637b');rect(0,topY+900*scale,W,3,'#3e637b');
   textFit(tr('MOTOR DEFENSE','動力防線'),24,topY-40,27,ice,'left',320,900,true);
   textFit(prep?tr('PREPARATION','整備階段'):tr(s.remaining+' HOSTILES LEFT','剩餘 '+s.remaining+' 名敵軍'),W-25,topY-40,25,prep?gold:cyan,'right',410);
 }
 const dy=p?topY+900*scale+26:768;
 const dx=p?21:631,dw=p?391:338,dh=p?100:101;
 const allowed=!fullBay&&s.coins>=50;
 const dc=allowed?gold:'#859eb2',hoverD=hot('deploy',tr('Deploy ','部署 ')+vehicleNames()[s.next][0]+tr(' for 50 coins','，50 金幣'),dx,dy,dw,dh,deploy);
 g.save();if(press?.id==='deploy')g.translate(0,4);
 g.shadowColor=allowed?'#ff910fab':'#02091390';g.shadowBlur=allowed?18:5;
 plate(dx-4,dy-4,dw+8,dh+9,'#07121d',hoverD?ice:dc,14,2);
 g.shadowBlur=0;plate(dx,dy,dw,dh,allowed?grad(dy,dh,'#ffe775','#ffbc23','#fc8415'):grad(dy,dh,'#31485c','#1d2d40'),'#fff4be66',13,2);
 const ink=allowed?'#121d26':'#cfe1f0';
 plate(dx+7,dy+7,95,dh-14,'#0b1624d9',null,10);
 sprite(s.next,1,dx+54,dy+48,84);
 textFit(tr('DEPLOY UNIT','部署車輛'),dx+dw*.65,dy+34,p?32:27,ink,'center',dw-125,900,true);
 coin(dx+dw*.65-24,dy+72,15);textFit('50',dx+dw*.65,dy+73,27,ink);
 g.restore();
 const wx=p?432:1212,wy=p?dy:772,ww=p?367:352,wh=p?dh:90;
 if(prep){
   const startLabel=tr('START WAVE ','開始第 ')+s.wave+tr('',' 波');
   btn('wave',startLabel,wx,wy,ww,wh,launch,'blue','go',30);
 }else{
   box(wx,wy,ww,wh);
   textFit(tr('HOSTILES LEFT','剩餘敵軍'),wx+22,wy+30,21,ice,'left',ww-134);
   textFit(s.remaining+' / '+s.total,wx+ww-22,wy+30,25,cyan,'right',114);
   bar(wx+22,wy+57,ww-44,12,s.remaining/s.total,cyan);
 }
 const ux=p?22:28,uy=p?dy+dh+21:745,uw=p?W-44:383,uh=119;
 const u=s.units[selected];
 box(ux,uy,uw,uh);
 if(u){
   const a=MD.stats[u.line][u.tier-1];
   sprite(u.line,u.tier,ux+57,uy+55,91);
   textFit(unitName(u)+'  '+['Ⅰ','Ⅱ','Ⅲ'][u.tier-1],ux+113,uy+28,25,gold,'left',uw-126);
   textFit(roles()[u.line],ux+113,uy+59,21,cyan,'left',uw-129);
   textFit(tr('DMG ','傷害 ')+a.damage+(a.shots===2?'×2':'')+tr('    RANGE ','    射程 ')+a.range,ux+113,uy+90,19,ice,'left',uw-132)
 }else{
   let a,b,c;
   if(selected>=0){a=tr('BAY ','車位 ')+(selected+1)+tr(' SELECTED',' 已選取');b=s.coins>=50?tr('Deploy to park here.','部署下一輛車到此處。'):tr('Earn 50 coins to deploy here.','累積 50 枚金幣後即可部署。');c=tr('Tap again to deselect.','再點一次取消選取。')}
   else if(s.deployed===0){a=tr('DEPLOY A SCOOTER','部署速克達');b=tr('Tap a bay to choose its position','點選空車位來指定位置');c=tr('or deploy to place it automatically.','也可以直接部署，由系統選位。')}
   else if(s.deployed===1){a=tr('BUILD A PAIR','再部署一輛');b=tr('Deploy the second scooter.','再部署一輛速克達。');c=tr('Drag one onto the other to merge.','把兩輛相同的車拖曳合併。')}
   else if(hasPair()){a=tr('MERGE AVAILABLE','可合併升級');b=tr('Drag matching vehicles together','拖曳兩輛同款同級的車輛');c=tr('or tap them one after another.','或依序點選，合併升級。')}

   else {
     const types=[...new Set(MD.waves[s.wave-1][0])].map(Number);
     a=prep?tr('INCOMING','敵軍預告'):tr('DEFENDING','防守中');
     if(s.wave===10)a=tr('BOSS WAVE','首領來襲');
     b=types.slice(0,2).map(t=>enemyNames()[t]).join('  ·  ');
     c=types.length>2?types.slice(2).map(t=>enemyNames()[t]).join('  ·  '):tr('Move a marked unit to dodge.','移動被標記的車輛來閃避。')
   }
   textFit(a,ux+20,uy+27,23,gold,'left',uw-37,900,true);
   textFit(b,ux+20,uy+61,21,ice,'left',uw-39,600);
   textFit(c,ux+20,uy+90,21,ice,'left',uw-39,600);
 }
 if(p&&uy+uh+106<H){
   btn('manual',tr('MANUAL','手冊'),23,uy+uh+23,238,75,()=>openBook(0),'steel','book',25);
   btn('fleet',tr('GARAGE','車庫'),279,uy+uh+23,251,75,()=>openBook(1));
   btn('set',tr('SETTINGS','設定'),547,uy+uh+23,250,75,()=>openPanel('settings'),'steel','gear',24)
 }
 const boss=s.enemies.find(e=>e.type===4);
 if(boss&&noticeFor<=0){
   const my=p?topY+29:60;
   plate(W/2-225,my-34,450,68,'#0a1624f5','#ff8651',11);
   textFit(tr('OVERLORD','龍門架霸主'),W/2-203,my-11,22,'#ff8557','left',240,900,true);
   textFit(boss.hp+' / '+boss.maxHp,W/2+202,my-11,20,ice,'right',145);
   rect(W/2-203,my+9,406,10,'#482e3b');rect(W/2-203,my+9,406*boss.hp/boss.maxHp,10,'#ff794e')
 }
 if(noticeFor>0){
  const ny=p?topY+27:57;
  g.save();g.globalAlpha=clamp(noticeFor*4,0,1);plate(W/2-260,ny-30,520,60,'#071626ed','#75f2ff',11);
  textFit(notice,W/2,ny+2,25,ice,'center',492,900,true);g.restore()
 }
}
function rules(){
 return tr([
 ['01','DEPLOY','Tap an empty bay, then Deploy Unit.','Skip bay selection for automatic placement.'],
 ['02','MERGE','Combine two identical vehicles of the same tier.','Drag or tap both. Merging clears stuns. Tier III is the cap.'],
 ['03','DEFEND','Start each wave when ready. Attack is automatic.','Move or swap vehicles at any time, even during a wave.'],
 ['04','SURVIVE','Defend the gate for 10 waves. Kills earn coins.','Dodge red beams by moving a marked vehicle.']
 ],[
 ['01','部署','點選空車位，再按「部署車輛」。','未指定車位時，系統會自動選位。'],
 ['02','合併','合併兩輛同款同級的車，最高可升到三級。','拖曳或依序點選兩車就能合併，並解除暈眩。'],
 ['03','防守','準備好就開始下一波。車輛會自動攻擊。','隨時都能移動車輛或交換車位，交戰時也可以。'],
 ['04','生存','守住十波攻勢。擊倒敵軍可以賺取金幣。','看見鎖定警示就移動車輛，閃避紅光。']
 ])
}
function previewEnemy(t,x,y,h){
 const e={type:t,id:42,dx:1,dy:0,mode:t===0?'walk':'special',chill:0};
 glow(x,y,85,'#01050a',.8,.19);drawEnemy(g,e,x,y,h,prefs.motion?wall:0)
}
function manual(){
 const w=760,h=808,x=(W-w)/2,y=(H-h)/2;
 box(x,y,w,h);rect(x+23,y+22,7,40,gold);
 textFit(tr('FIELD MANUAL','戰地手冊'),x+49,y+43,36,ice,'left',575,900,true);
 square('close',tr('Close','關閉'),x+w-84,y+13,64,'close',closePanel);
 const tabs=tr(['HOW TO PLAY','GARAGE','TRAFFICON'],['玩法','車庫','號誌軍團']);
 tabs.forEach((t,i)=>btn('tab'+i,t,x+22+i*241,y+93,232,62,()=>{bookTab=i;page=0},i===bookTab?'blue':'steel','',23));
 if(!bookTab){
  rules().forEach(([n,title,a,b],i)=>{
    const ty=y+195+i*125;
    textFit(n,x+24,ty+28,43,'#6385a4','left',66,900,true);
    textFit(title,x+100,ty,24,gold);
    textFit(a,x+100,ty+34,23,ice,'left',633,600);
    textFit(b,x+100,ty+65,22,'#c4d9e8','left',633,500);
    rect(x+23,ty+96,w-46,1,'#365265')
  });
  textFit(tr('D   Deploy      Space   Wave      F   Speed      P   Pause','D  部署     空白鍵  開始     F  倍速     P  暫停'),W/2,y+710,21,cyan,'center',696);
  textFit(tr('Tab or arrows to select   /   Enter to confirm   /   Esc to go back','Tab 或方向鍵選取    /    Enter 確認    /    Esc 返回'),W/2,y+754,20,ice,'center',681,600)
 }else if(bookTab===1){
   const line=page,roster=lines(),n=roster.length;
   textFit(String(line+1).padStart(2,'0')+' / '+String(n).padStart(2,'0'),x+34,y+211,21,muted);
   textFit(roster[line].toUpperCase(),W/2,y+211,35,ice,'center',395,900,true);
   textFit(roles()[line],x+w-34,y+211,20,gold,'right',142,900,true);
   const desc=tr(['Locks on to the lead target. Twin plasma guns from tier II.','Mortars hit nearby enemies for 68% splash damage.','Water cannons slow targets so other units can fire longer.','Every third volley hits for 2.6 times normal damage.','Winches pull enemies back along the road. Bosses resist the pull.'],['瞄準最前方的敵人。二級起配備雙管電漿砲。','迫擊砲對目標周圍的敵軍造成 68% 濺射傷害。','水砲讓敵軍減速，延長其他車輛的攻擊時間。','每第三次射擊造成 2.6 倍暴擊傷害。','絞盤會將敵軍沿原路往回拉。首領被拉回的距離較短。']);
   textFit(desc[line],W/2,y+259,22,muted,'center',700,600);
   for(let i=0;i<3;i++){
     const a=MD.stats[line][i],cx=x+143+i*236,cy=y+437,co=[cyan,'#7cbfff','#ff975a'][i];
     plate(cx-111,y+299,222,366,'#071523b9','#4b667f',11);
     glow(cx,cy,132,co,.21,.85);glow(cx,cy+68,92,'#010407',.84,.28);
     textFit(['I','II','III'][i],cx,y+331,25,co,'center',50,900);
     sprite(line,i+1,cx,cy,153+i*21);
     textFit(vehicleNames()[line][i],cx,y+550,22,ice,'center',202);
     const ability=a.pull?tr('PULL ','牽引距離 ')+a.pull:a.radius?'Ø '+a.radius*2:a.chill?'−'+Math.round(a.chill*100)+'%':a.crit?'×'+a.crit:['≤ 100 cc','≤ 500 cc','> 1000 cc'][i];
     textFit(ability,cx,y+584,19,co,'center',200);
     textFit((a.shots===2?'2 × ':'')+a.damage+tr(' DMG',' 傷害')+' / '+a.interval+tr(' s',' 秒'),cx,y+626,19,ice,'center',199,700);
   }
   square('prev',tr('Previous line','上一車系'),x+27,y+696,82,'left',()=>{page=(page+n-1)%n});
   roster.forEach((name,j)=>{
     const cx=W/2+(j-(n-1)/2)*103;
     const on=hot('line'+j,name,cx-46,y+696,92,82,()=>{page=j});
     plate(cx-46,y+696,92,82,j===page?'#18505c':'#0a1929',on?ice:j===page?cyan:'#466079',11,j===page?3:2);
     sprite(j,1,cx,y+736,71);
     if(j===page)rect(cx-29,y+775,58,4,cyan);
   });
   square('next',tr('Next line','下一車系'),x+w-109,y+696,82,'right',()=>{page=(page+1)%n});
 }else{
   const copy=tr([
    ['Green marches. Yellow marks a bay.','Red fires a stun beam at the marked bay.'],
    ['Flashes amber, then sprints past the pack.','Slow it down with an emergency vehicle.'],
    ['Raises a STOP shield to absorb 54% of damage.','A sustained burst can break through.'],
    ['Pulsing digits lower nearby fire rates by 44%.','Move attackers outside its radius.'],
    ['An EMP stuns multiple bays. Spread out.','If it reaches the gate, Motor Keep falls.']
   ],[
    ['綠燈行軍，黃燈鎖定車格。','紅燈發射光束，暈眩鎖定車格上的車輛。'],
    ['閃爍黃光後會加速超車。','用緊急車輛的水砲讓它減速。'],
    ['舉起停車標誌，吸收 54% 傷害。','集火攻擊以突破防線。'],
    ['速限數字閃爍時，附近車輛射速降低 44%。','移動車輛，離開干擾範圍。'],
    ['電磁脈衝會暈眩多個車位。請分散部署。','一旦抵達大門，動力堡壘立刻失守。']
   ]);
   copy.forEach(([a,b],i)=>{
    const yy=y+177+i*124;
    previewEnemy(i,x+87,yy+102,i===4?102:98);
    textFit(enemyNames()[i],x+171,yy+18,25,i===4?red:gold);
    textFit('−'+MD.damage[i]+' HP',x+w-26,yy+18,19,red,'right');
    textFit(a,x+171,yy+53,22,ice,'left',550,600);textFit(b,x+171,yy+82,22,muted,'left',550,600);
    if(i<4)rect(x+157,yy+109,w-189,1,'#375266')
   })
 }
}
function modal(){
 rect(0,0,W,H,'#010915bb');targets=[];
 if(panel==='book'){manual();return}
 const settings=panel==='settings';
 const w=663,h=settings?638:panel==='confirm'?385:577,x=(W-w)/2,y=(H-h)/2;
 box(x,y,w,h);
 const title=settings?tr('SETTINGS','設定'):panel==='confirm'?tr('LEAVE BATTLE?','退出戰鬥？'):tr('PAUSED','暫停');
 textFit(title,W/2,y+73,49,gold,'center',480,900,true);
 square('close',tr('Back','返回'),x+w-82,y+16,63,'close',closePanel);
 if(settings){
  const rows=[
   [tr('Language','語言'),tr('English','繁體中文'),lang],
   [tr('Sound effects','音效'),prefs.sound,toggleSound],
   [tr('English announcer','英語播報'),prefs.voice,()=>{prefs.voice=!prefs.voice;setAudio();sound('voiceGo')}],
   [tr('Screen shake & motion','畫面震動與動態效果'),prefs.motion,()=>{prefs.motion=!prefs.motion;save()}]
  ];if(canFull())rows.push([tr('Fullscreen','全螢幕'),!!document.fullscreenElement,full]);
  rows.forEach(([a,b,f],i)=>{
    textFit(a,x+42,y+161+i*82,26,ice,'left',345);
    btn('set'+i,typeof b==='boolean'?b?tr('ON','開啟'):tr('OFF','關閉'):b,x+417,y+127+i*82,206,65,f,b===true?'blue':'steel','',24)
  });
  btn('done',tr('DONE','完成'),x+42,y+h-103,w-84,73,closePanel,'gold')
 }else if(panel==='confirm'){
  textFit(tr('You will lose this run.','此局進度將會消失。'),W/2,y+134,24,ice,'center');
  btn('stay',tr('KEEP PLAYING','繼續遊戲'),x+43,y+185,w-86,70,resume,'gold');
  btn('leave',tr('LEAVE','退出'),x+43,y+275,w-86,70,goHome)
 }else{
  textFit(tr('WAVE ','波次 ')+s.wave+' / 10     ·     '+s.kills+tr(' KILLS',' 擊毀'),W/2,y+126,22,muted,'center');
  btn('resume',tr('RESUME','繼續遊戲'),x+43,y+169,w-86,84,resume,'gold','go');
  btn('book',tr('FIELD MANUAL','戰地手冊'),x+43,y+272,w-86,74,()=>openBook(0),'steel','book');
  btn('settings',tr('SETTINGS','設定'),x+43,y+365,w-86,74,()=>openPanel('settings'),'steel','gear');
  btn('home',tr('MAIN MENU','主選單'),x+43,y+458,w-86,74,()=>openPanel('confirm'),'steel','home')
 }
}
function intel(top){
 const order=MD.waves[s.wave-1][0],kinds=[...new Set(order)].map(Number);
 const wide=top>282;
 const title=tr('WAVE INTEL','敵軍情報');
 const start=(top-(wide?245:174))/2;
 if(wide){spaced(title,36,start+16,23,gold,3);stroke([236,start+15,779,start+15],'#7ca4bd88',2)}
 const y=start+(wide?65:5);
 for(let i=0;i<kinds.length;i++){
   const t=kinds[i],x=410+(i-(kinds.length-1)/2)*154;
   previewEnemy(t,x,y+102,108);
   textFit(enemyNames()[t],x,y+129,21,ice,'center',142);
   textFit('× '+[...order].filter(c=>Number(c)===t).length,x,y+159,22,cyan,'center',143)
 }
}

// The debrief has its own composition so the battlefield stays readable through the last hit.
function debrief(){
 const win=s.phase==='won',p=portrait,accent=win?gold:'#ff8366',img=win?pics.victory:pics.defeat;
 const iw=p?H*.57*16/9:W,ih=p?H*.57:H;
 rect(0,0,W,H,'#081527');
 g.drawImage(img,W-iw,0,iw,ih);
 if(p)rect(0,ih*.56,W,ih*.45,grad(ih*.56,ih*.45,'#08152700','#081527'));
 else{
   const shade=g.createLinearGradient(0,0,W*.68,0);
   shade.addColorStop(0,'#030c19fa');shade.addColorStop(.53,'#031122ec');shade.addColorStop(1,'#02112100');
   rect(0,0,W,H,shade)
 }
 if(prefs.motion){
   for(let i=0;i<43;i++){
     const f=(wall*(.052+(i%7)*.014)+i*.169)%1,px=W*.38+(i*137%907)/907*W*.6+f*41,py=ih*(1-f);
     glow(px,py,7,win?'#ffb83b':'#ff5f28',Math.sin(f*PI));
   }
 }
 const x=p?77:90,w=p?666:572,y=p?Math.min(H-694,H*.453):108;
 if(!p){crest(x+29,y+1,52,accent);spaced('JOLLY CHUBBY STUDIO',x+70,y+3,16,ice,3.5)}
 const offset=p?y:y+101;
 const wonTitle=s.hp===20?tr('PERFECT DEFENSE','完美防守'):tr('KEEP SECURED','防守成功');
 textFit(win?wonTitle:tr('KEEP BREACHED','堡壘失守'),x,offset+6,67,accent,'left',w,900,true,7);
 textFit(win?tr('All 10 waves repelled.','成功擊退十波敵軍。'):tr('Trafficon broke through in wave ','號誌軍團突破防線，波次 ')+s.wave,x,offset+72,29,ice,'left',w,600);
 const list=[[tr('Gate integrity','堡壘耐久'),s.hp+' / 20'],[tr('Trafficon destroyed','擊毀敵軍'),s.kills],[tr('Merges','合併次數'),s.merges],[tr('Coins earned','獲得金幣'),s.reward]];
 box(x,offset+122,w,250,.94);
 list.forEach(([label,val],i)=>{
   textFit(label,x+33,offset+163+i*56,26,'#c7deee');
   textFit(String(val),x+w-33,offset+163+i*56,31,ice,'right',150,900,true);
   if(i<3)rect(x+33,offset+192+i*56,w-66,1,'#385673')
 });
 btn('again',win?tr('PLAY AGAIN','再玩一次'):tr('RETRY','重新挑戰'),x,offset+403,w,89,newGame,'gold','retry',32);
 btn('home',tr('MAIN MENU','主選單'),x,offset+515,w,77,goHome,'steel','home',28);
}
