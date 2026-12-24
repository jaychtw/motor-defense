// Trafficon rig. All bones and sockets are in a 200-unit, feet-anchored frame.
// Cache the enamel and machined parts. Lamps, exhaust and signs animate every frame.
(() => {
  'use strict';
  const tau = 2 * Math.PI, frames = 16;
  const ink = '#0d1620', black = '#152130', rim = '#f5fdff';
  const iron = ['#394855','#9dafb8','#eef8fc','#93a5ab','#536573','#24303d'];
  const alloy = ['#344555','#b9c9ce','#73868d','#5c6c73','#243442'];
  const carbon = ['#111b28','#34495c','#647582','#384855','#162434','#0b121b'];
  const gold = ['#9c5111','#ffc048','#fff4aa','#ffbe35','#df8718','#6e390e'];
  const flame = ['#982812','#ff7330','#ffc596','#ff6519','#d9330a','#791b0c'];
  const red = ['#8d1712','#ff6850','#ffcbb8','#ed301e','#be180e','#5f110b'];
  const cobalt = ['#163a82','#37bcec','#c4fcfb','#43b3fa','#1677d0','#132954'];
  const palettes = [gold,flame,red,cobalt,gold];
  const banks = new Map();
  let c;
  function paint(f,s=ink,w=2) {
    if (f) { c.fillStyle=f; c.fill() }
    if (s && w>0) { c.lineWidth=w; c.strokeStyle=s; c.stroke() }
  }
  function path(a,closed) {
    c.beginPath(); c.moveTo(a[0],a[1]);
    for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
    if (closed)c.closePath();
  }
  function poly(a,f,s,w) { path(a,true);paint(f,s,w) }
  function line(a,s,w=1) { path(a,false);paint(null,s,w) }
  function rect(x,y,w,h,r,f,s,t) {
    c.beginPath(); c.roundRect(x,y,w,h,r); paint(f,s,t);
  }
  function disk(x,y,r,f,s,w,ry=r) {
    c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);paint(f,s,w)
  }
  function grad(x,y,dx,dy,p) {
    const g = c.createLinearGradient(x,y,x+dx,y+dy);
    for(let i=0;i<p.length;i++)g.addColorStop(i/(p.length-1),p[i]);
    return g;
  }
  function metal(x,w,p=iron) { return grad(x,0,w,0,p) }
  function edge(y,h,p=iron) { return grad(0,y,0,h,p) }
  function glow(x,y,r,rgb,intensity=1,stretch=1) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba('+rgb+','+intensity+')');
    g.addColorStop(.26,'rgba('+rgb+','+.53*intensity+')');
    g.addColorStop(.6,'rgba('+rgb+','+.17*intensity+')');
    g.addColorStop(1,'rgba('+rgb+',0)');
    c.save();c.translate(x,y);c.scale(stretch,1);c.translate(-x,-y);
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
  }
  function bolt(x,y,r=1.5) {
    disk(x,y,r,black,null);disk(x-.2,y-.4,r*.55,'#d9e2df',null);
  }
  function joint(x,y,r,p=iron) {
    disk(x,y,r,edge(y-r,r*2,p));
    disk(x,y,r*.65,metal(x-r*.7,r*1.4,carbon),ink,1);
    bolt(x,y,r*.34);
  }
  function hazard(x,y,w,h,step=9) {
    rect(x,y,w,h,1,'#ffbd26',ink,1);
    c.save();c.clip();
    for(let i=x-step;i<x+w+h;i+=step)
      poly([i,y,i+step*.54,y,i+step*.54-h*.67,y+h,i-h*.67,y+h],black,null);
    c.restore();line([x,y,x+w,y],'#ffeca18f',.8);
  }
  function strut(x,y,xx,yy,w,p,armored=false) {
    const h=Math.hypot(xx-x,yy-y);
    c.save();c.translate(x,y);c.rotate(Math.atan2(y-yy,x-xx)+Math.PI/2);
    rect(-w*.39,1,w*.78,h-2,2,metal(-w*.39,w*.78,iron),ink,2.5);
    line([w*.16,4,w*.16,h-4],ink,w*.12);
    const a=w*.5,b=h*.71;
    poly([-a*.74,4,a*.72,4,a,8,a*.82,b-1,a*.46,b+2,-a*.83,b,-a,8],metal(-a,w,p),ink,1.8);
    line([-a*.73,b-.8,-a*.89,8,-a*.58,4.8,a*.57,4.8],rim,1);
    if(armored) {
      poly([-a*.1,7,a*.6,7,a*.35,b-4,-a*.15,b-2], '#3b1e1549', null);
      bolt(-a*.43,8,1.2);bolt(-a*.42,b-3,1.35);
    }
    rect(-a*.68,b-.3,a*1.36,h*.1,1,edge(b,h*.11,carbon),ink,1);
    c.restore();
  }
  function leg(side,hip,a,p) {
    const stride=a.s*side, rise=Math.max(0,a.k*side), amp=a.run?1.24:1;
    const tx=side*11,ty=hip-side*2;
    const foot=side*19+stride*(a.s>0?21:8)*a.side*amp-4*rise;
    const fy=-11-side*5+stride*(a.vertical*14+4)-rise*15*amp;
    const kx=(tx+foot)*.5+8+rise*10+side*5;
    const ky=(ty+fy)*.5-5-rise*5;
    c.save();
    strut(tx,ty,kx,ky,a.type===2?22:15,p,true);
    strut(kx,ky,foot,fy,a.type===2?20:15,p,true);
    joint(kx-1,ky,a.type===2?10:7.6);
    poly([kx-3,ky-7,kx+4,ky-8,kx+9,ky-4,kx+6,ky+4,kx-1,ky+6,kx-4,ky+2],edge(ky-8,15,p),ink,1.6);
    line([kx-2,ky-5,kx+4,ky-6,kx+7,ky-4],'#fff8c6',1);
    bolt(kx,ky);
    c.translate(foot,fy);c.rotate(-rise*.19-stride*.14);
    if(a.type===2)c.scale(1.25,1.12);
    joint(0,0,5.5,carbon);
    poly([-8,0,1,-3,13,2,17,8,15,11,-5,10,-9,7],edge(-5,15,carbon),ink,2);
    poly([-3,0,5,-2,12,1,15,6,5,7,-2,5],edge(-4,12,p),ink,1.4);
    line([-5,7,5,8,13,8],'#c3d7d8',1);
    line([4,1,6,6],ink,1.5);bolt(-4,2);
    if(a.type===3) {
      joint(-4,3,9,carbon);
      disk(-4,3,5,'#225486','#61dbf9',1.4);
      bolt(-4,3,2.5);
    }
    c.restore();
  }
  function arm(side,hip,a,p) {
    const sx=a.x+23*side, sy=hip-45-side*3;
    const swing=-side*a.s;
    const ex=sx+side*14+swing*(a.run?16:10)-4;
    const ey=sy+24-Math.abs(swing)*3;
    const fx=sx+side*19+swing*(a.run?20:15)+5;
    const fy=ey+22-6*swing-6*a.run;
    strut(sx,sy,ex,ey,13,alloy);
    joint(ex,ey,7);
    strut(ex,ey,fx,fy,a.type===2?24:17,p,true);
    c.save();c.translate(fx,fy);c.rotate(-swing*.39+side*.19);
    rect(-6,-5,12,13,3,metal(-6,12,carbon),ink,1.8);
    for(let k=-1;k<=1;k++) {
      const x=k*5;
      const v=[x,5,x*1.5,10,x*1.4+1,15-Math.abs(k),x*1.2+3,16-Math.abs(k)];
      line(v,ink,4.5);line(v,'#98a6aa',1.8);
    }
    rect(-6,-1,12,6,1,edge(-1,7,p),ink,1.2);
    c.restore();
    joint(sx,sy,11.5,carbon);
    const x=sx+side*3;
    disk(x,sy,10.5,metal(x-10.5,21,p),ink,2);
    disk(x+side*4,sy,6,edge(sy-5,12,alloy),ink,1.5,7.4);
    bolt(x+side*5,sy,3);
    line([x-7,sy-6,x-4,sy-8,x+2,sy-9],rim,1.4);
    if(a.type===2) {
      c.save();c.translate(x,sy);c.scale(side,1);
      poly([-12,-9,7,-12,15,-7,19,3,8,12,-11,7],metal(-12,31,red),ink,2.5);
      hazard(-8,-6,20,6);bolt(7,5,2.3);c.restore();
    }
  }
  function chassis(a,p) {
    const h=a.hip;
    leg(1,h,a,p);
    arm(1,h,a,p);
    leg(-1,h,a,p);
    c.save();c.translate(0,h);c.transform(1,0,-a.x/45,1,0,0);
    // Spine, coolant hose, pole flanges & inspection lug
    rect(-23,-51,46,13,5,edge(-51,13,carbon));
    rect(-6,-64,12,26,3,metal(-6,12,carbon));
    rect(-11,-49,22,48,5,metal(-11,22));
    line([-11,-38,-15,-33,-15,-21,-9,-17],ink,4);
    line([-11,-38,-15,-33,-15,-21,-9,-17],'#97a4aa',1.3);
    for(const y of [-55,-50,-14])rect(-13,y,26,5,2,edge(y,5,alloy),ink,1.5);
    bolt(-5,-32);bolt(6,-22);
    rect(1,-43,8,11,1,metal(1,8,p),ink,1.2);
    line([5,-41,5,-37],ink,2);disk(5,-34.5,1,ink,null);
    if(a.type===2) {
      poly([-20,-45,0,-49,21,-45,16,-17,0,-10,-17,-18],metal(-20,41,red),ink,2.4);
      poly([-14,-39,14,-39,12,-20,0,-14,-12,-20],edge(-40,26,carbon),ink,1.8);
      hazard(-11,-35,22,8);line([-7,-24,0,-21,7,-24],'#f6ead5',2.5);
    }
    if(a.type===3) {
      rect(-16,-41,32,23,5,metal(-16,32,cobalt),ink,2);
      rect(-13,-38,26,15,3,edge(-37,15,carbon),ink,1.5);
      for(let i=0;i<3;i++)line([-7+i*6,-35,-11+i*6,-27],i===0?'#f8fdff':'#51e5ff',2.8);
    }
    rect(-16,-10,33,18,6,edge(-10,18,alloy));
    rect(-5,-7,13,14,3,metal(-5,13,carbon),ink,1.2);
    joint(-12,0,9);joint(12,-2,7);
    c.restore();
    arm(-1,h,a,p);
  }
  function signal() {
    // Galvanized housing with recessed, hooded lenses. The center is green.
    poly([-25,-65,-13,-70,18,-70,24,-64,24,-4,18,2,-14,2,-25,-3],metal(-25,50,carbon),ink,3.5);
    poly([-24,-65,-13,-70,17,-70,23,-65,-11,-62],edge(-71,10,iron),ink,1.5);
    poly([-25,-64,-11,-61,-11,1,-25,-4],metal(-25,14,alloy),ink,1.5);
    hazard(-23,-51,10,34,9);
    for(const y of [-59,-13]) {
      rect(-27,y,18,6,1,edge(y,6,iron),ink,1.5);
      bolt(-24,y+3,1.3);bolt(-13,y+3,1.3);
    }
    rect(-12,-66,36,69,5,metal(-12,36,alloy),ink,2.7);
    rect(-9,-63,30,63,4,metal(-9,30,carbon),ink,1.2);
    line([-10,-46,-10,-62,-8,-64,19,-64],rim,1.8);
    for(const y of [-53,-32,-11]) {
      disk(6,y,10.7,edge(y-11,22,iron),ink,2);
      disk(6,y,9.6,ink,null);
      c.beginPath();c.moveTo(-5,y+2);c.bezierCurveTo(-8,y-14,19,y-17,20,y-2);
      c.lineTo(17,y+1);c.quadraticCurveTo(13,y-10,0,y-5);c.closePath();
      paint(edge(y-11,10,alloy),ink,1.4);
      line([-3,y-6,2,y-10,10,y-10,15,y-8],'#f8fffc',1.4);
    }
    for(const x of [-8,20])for(const y of [-62,-1])bolt(x,y,1.5);
  }
  function cone() {
    rect(-30,-14,65,16,6,edge(-14,16,carbon),ink,3);
    poly([-24,-11,-6,-63,3,-68,10,-64,28,-11],metal(-23,50,flame),ink,3);
    poly([-17,-31,-12,-45,16,-45,21,-31],metal(-17,38,['#a4b1bc','#fff','#fff9f3','#a3b5c4']),ink,1.5);
    rect(-6,-67,17,7,3,edge(-68,9,flame),ink,1.5);
    line([-19,-19,-5,-59],'#fff5c8',2);
    poly([-25,-18,-8,-20,4,-15,21,-21,29,-18,25,-5,5,0,-20,-4],edge(-20,20,alloy),ink,2.5);
    poly([-20,-16,5,-11,25,-17,22,-7,5,-4,-17,-8],ink,null);
    for(const x of [-25,29])bolt(x,-7,2);
    hazard(-13,-1,35,6);
  }
  function octagon(x,y,r,f,s,w) {
    const k=r*.414;
    poly([x-r,y-k,x-k,y-r,x+k,y-r,x+r,y-k,x+r,y+k,x+k,y+r,x-k,y+r,x-r,y+k],f,s,w);
  }
  function stop() {
    octagon(-4,-31,36,metal(-40,74,alloy),ink,3);
    octagon(3,-32,36,edge(-68,72,iron),ink,2.5);
    octagon(3,-32,32,edge(-64,66,['#ff5742','#d82419','#b60d1a','#76111d']),rim,3.2);
    poly([-26,-46,-10,-61,15,-61,27,-49,-26,-24],'#fff4ef25',null);
    c.save();c.translate(3,-32);c.lineJoin='round';c.lineCap='square';
    const letters=[
      [-17,-7,-24,-7,-26,-5,-26,-2,-24,0,-19,0,-17,2,-17,5,-19,7,-26,7],
      [-12,-7,-3,-7],[-7.5,-6,-7.5,7],
      [5,-7,9,-7,11,-5,11,5,9,7,5,7,2,5,2,-5,5,-7],
      [17,7,17,-7,24,-7,26,-5,26,-1,24,1,17,1]
    ];
    for(const path of letters)line(path,rim,3.65);
    c.restore();
    for(const y of [-53,-10])bolt(3,y,2.2);
  }
  function speed() {
    disk(-4,-32,35,metal(-40,72,iron),ink,3);
    disk(3,-32,35,'#f4fafb',ink,3);
    disk(3,-32,30,'#f5f9fa','#eb221a',7);
    c.save();c.translate(3,-32);c.lineJoin='round';c.lineCap='square';
    line([-18,-10,-15,-12,-8,-12,-4,-8,-4,-4,-8,0,-13,0],ink,5.5);
    line([-9,0,-4,4,-4,8,-8,12,-15,12,-18,10],ink,5.5);
    rect(4,-12,14,24,6,null,ink,5.4);
    c.restore();
    for(const y of [-54,-9])bolt(3,y,1.7);
    poly([-24,-50,-13,-60,13,-61,26,-52,-26,-27],'#ffffff25',null);
    rect(-15,-5,38,10,3,edge(-5,10,alloy),ink,2);
    rect(-10,-3,27,6,2,ink,null);
  }
  function gantry(a) {
    const h=a.hip-4;
    for(const side of [1,-1]) {
      const stride=a.s*side, lift=Math.max(0,a.k*side), dx=side*38+stride*12*a.side;
      const dy=-18-lift*10-side*3+stride*(a.vertical*6+1.5), knee=side*39+lift*6+5;
      const ox=side*15;
      line([side*28+ox,h-2,knee+ox,h+28,dx+ox,dy+3],ink,12);
      line([side*28+ox,h-2,knee+ox,h+28,dx+ox,dy+3],'#84969e',6);
      line([side*28+ox,h-2,knee+ox,h+28,dx+ox,dy+3],rim,1.5);
      strut(side*24,h,knee,h+30,37,iron,true);
      strut(knee,h+30,dx,dy,31,carbon,true);
      joint(knee,h+30,16,gold);
      disk(knee,h+30,5,'#fc5408','#591908',1);
      disk(knee,h+30,3,'#fffcb7',null);
      rect(dx-21,dy-6,50,20,6,edge(dy-6,20,carbon),ink,3);
      rect(dx-18,dy-4,45,12,4,edge(dy-6,17,iron),ink,2);
      hazard(dx-11,dy-3,30,9);
      for(let i=0;i<4;i++)rect(dx-16+i*10,dy+10,7,6,1,'#313e46',ink,1);
    }
    c.save();c.translate(a.x*.4,h);
    rect(-44,-25,88,38,9,edge(-25,38,carbon),ink,3);
    rect(-50,-16,100,26,5,edge(-16,26,alloy),ink,3);
    hazard(-30,-11,60,15,14);
    for(const side of [1,-1]) {
      c.save();c.scale(side,1);
      rect(53,-97,16,82,3,metal(53,18),ink,3);
      for(let yy=-90;yy<=-50;yy+=10)rect(52,yy,18,5,1,edge(yy,6,carbon),ink,1);
      joint(51,-38,23);
      const lift=side*a.s*4;
      c.translate(63,-34+lift);c.rotate(-.1);
      rect(-13,-19,33,64,5,metal(-13,36,carbon),ink,3);
      rect(-16,-12,40,50,5,metal(-16,40,gold),ink,3);
      rect(-18,-7,44,11,2,edge(-7,11,carbon),ink,2);
      hazard(-13,-6,34,8);
      joint(5,24,19);
      disk(5,24,13,ink,null);
      for(const dx of [-5,5])for(const dy of [-5,5])disk(5+dx,24+dy,3.5,'#f7651b','#982b12',1);
      c.restore();
    }
    poly([-53,-71,-39,-81,39,-81,53,-71,44,-22,22,-9,-21,-9,-44,-22],metal(-54,108,alloy),ink,3.5);
    poly([-44,-61,44,-61,36,-23,14,-17,-13,-17,-36,-23],edge(-60,48,carbon),ink,2);
    for(const side of [-1,1]) {
      c.save();c.scale(side,1);
      poly([26,-77,48,-75,42,-33,22,-21],metal(22,24,gold),ink,2);
      for(let yy=-57;yy<=-37;yy+=7)line([28,yy,39,yy-2],ink,3);
      bolt(40,-65,3);c.restore();
    }
    joint(0,-41,25);disk(0,-41,18,ink,'#ce410e',2.5);
    c.restore();
    c.save();c.translate(a.x*.4,h-80);
    // Overhead lattice, twin arrow boards and a central no-entry projector.
    rect(-94,-27,188,46,3,metal(-94,188,alloy),ink,3);
    for(let i=-88;i<=56;i+=24) {
      poly([i,-24,i+18,-24,i+9,13],ink,null);
      poly([i+12,13,i+30,13,i+21,-24],ink,null);
    }
    for(const side of [-1,1]) {
      c.save();c.scale(side,1);
      rect(18,-29,64,52,4,edge(-29,54,carbon),ink,3);
      rect(23,-23,54,40,2,'#0a3631','#abdfc6',2);
      rect(28,-21,44,35,3,'#062722',null);
      for(let i=0;i<6;i++)line([29,-19+i*6,70,-19+i*6],'#12634d',.7);
      rect(26,20,48,8,2,edge(20,8,iron),ink,1.5);
      hazard(32,21,36,6,8);
      rect(83,-35,11,17,3,metal(83,11,red),ink,2);
      rect(81,-19,15,6,2,edge(-19,6,iron),ink,2);
      c.restore();
    }
    octagon(0,-4,27,edge(-31,54,iron),ink,3);
    octagon(0,-4,23,'#320912',ink,2);
    for(let i=-17;i<=17;i+=6)line([-18,i-4,18,i-4],'#641523',1);
    c.restore();
  }
  function rig(e,t) {
    const type=e.type|0;
    const run=type===1?1:0, boss=type===4;
    // Track distance rather than time so a slowing, stopped or sprinting enemy never skips a stride.
    const walk=Number.isFinite(e.p)?e.p/(boss?94:run?68:58):t*(boss?.77:run?2.13:1.42);
    const step=walk+(e.id||0)*.17;
    const i=(Math.floor(step*frames)%frames+frames)%frames;
    const s=Math.sin(i*tau/frames),k=Math.cos(i*tau/frames);
    const vertical=e.dy||0, side=vertical?.47:1, flip=(e.dx<0||vertical<0)?-1:1;
    const hip=-76+Math.abs(s)*(boss?2.8:4)-2;
    const x=side*(run?12:boss?2:5)+s*(boss?1.6:2.2), y=hip-54;
    const rot=side*(run?.115:.034)+s*.025;
    return {type,i,s,k,vertical,side,flip,hip,x,y,rot,run,boss};
  }
  function headSpace(a) {
    c.translate(a.x,a.y);c.rotate(a.rot);
  }
  function body(a) {
    // Directional sprite sheets are generated lazily, one gait pose at a time.
    const key=a.type*10+a.vertical+1+(a.flip<0?4:0);
    const w=a.boss?202:166,h=a.boss?224:238,ox=a.boss?101:72,oy=208;
    let b=banks.get(key);
    if(!b) {
      const canvas=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w*4,h*4):document.createElement('canvas');
      if(canvas.width!==w*4)canvas.width=w*4;
      if(canvas.height!==h*4)canvas.height=h*4;
      b={canvas,ctx:canvas.getContext('2d'),ready:0};
      banks.set(key,b);
    }
    const ix=(a.i%4)*w,iy=Math.floor(a.i/4)*h;
    if(!(b.ready&(1<<a.i))) {
      const out=c;c=b.ctx;c.save();c.lineJoin='round';c.lineCap='round';
      c.beginPath();c.rect(ix,iy,w,h);c.clip();c.translate(ix+ox,iy+oy);
      if(a.boss)gantry(a);
      else {
        chassis(a,palettes[a.type]);
        headSpace(a);
        if(a.type>=2)c.scale(a.flip,1); // keep roadside lettering readable
        [signal,cone,stop,speed][a.type]();
      }
      c.restore();b.ready|=1<<a.i;c=out;
    }
    c.drawImage(b.canvas,ix,iy,w,h,-ox,-oy,w,h);
  }
  const lamps = [
    ['#8c1811','#ff190a','#ff7450','255,40,14'],
    ['#076331','#07eb70','#8dffbe','25,255,102'],
    ['#a56205','#ffad00','#ffe145','255,181,0']
  ];
  function lens(x,y,r,j,on,amp) {
    const p=lamps[j];
    if(on)glow(x,y,r*2.9,p[3],.75*amp);
    const g=c.createRadialGradient(x-r*.3,y-r*.4,0,x,y,r);
    g.addColorStop(0,on?'#fffedb':p[2]);g.addColorStop(.55,on?p[2]:p[0]);g.addColorStop(1,on?p[1]:'#171725');
    disk(x,y,r,g,on?p[2]:ink,on?1.7:1.2);
    disk(x-r*.29,y-r*.45,r*.23,on?'#ffffff':'#fff9ecab',null,0,r*.14);
    if(on) {
      glow(x,y,r*2,p[3],.48*amp,1.8);
      disk(x,y,r*.36,'#ffffdc',null);
    }
  }
  function glowSign(a,mode,t) {
    const pulse=.76+.24*Math.sin(t*10), warn=mode==='warn', fire=mode==='attack', active=mode==='special'||fire;
    if(a.boss) {
      c.translate(a.x*.4,a.hip-4);
      const live=fire||warn||active;
      const wave=live?Math.cos(t*28)*.3+.7:pulse;
      for(const s of [-1,1]) {
        c.save();c.scale(s,1);
        lens(88,-107,4.6,0,live,wave);
        c.translate(49,-84);
        const color=warn?'#ffbc23':active?'#ff2510':'#25ef8b',p=warn?2:active?0:1;
        glow(0,0,28,lamps[p][3],.6*wave);
        line([0,-12,0,11],color,8);line([-12,1,0,12,12,1],color,8);
        line([0,-12,0,10],rim,1.5);
        c.restore();
      }
      glow(0,-84,33,'255,32,5',wave);
      for(const s of [-1,1]) {
        line([-12,-84-12*s,12,-84+12*s],'#ff2302',8);
        line([-12,-84-12*s,12,-84+12*s],'#ffc4a8',2.2);
      }
      lens(0,-41,active?16:warn?13:10,warn?2:0,true,wave);
      if(live) {
        const p=warn?2:0;
        glow(0,-41,9,lamps[p][3],wave,8);
        for(let s of [-1,1]) {
          const path=[s*87,-108,s*83,-55+6*Math.sin(t*39),s*57,-60,s*49,-38,s*22,-43,0,-41];
          line(path,lamps[p][1],4.6);line(path,rim,1.5);
        }
      }
      return;
    }
    c.save();headSpace(a);
    if(a.type===0) {
      const j=fire?0:warn?2:1;
      for(let i=0;i<3;i++)lens(6,-53+21*i,8.5,i,i===j,warn?.68+.32*Math.sin(t*34):pulse);
      if(fire||warn) {
        const y=fire?-53:-11;
        glow(6,y,23,lamps[j][3],pulse,1.4);glow(6,y,4.5,lamps[j][3],1,8);
        disk(6,y,4.3,rim,null);
      }
    }
    if(a.type===1) {
      glow(5,-10,9,active?'255,56,0':'255,148,12',pulse,3.2);
      const path=[-16,-13,5,-8,22,-14];
      line(path,active?'#ff2a00':'#ff9a08',4.6);line(path,'#fff7cc',2);
      if(active||warn)lens(2,-65,4.7,warn?2:0,true,pulse);
    }
    if(a.type===2 && (active||warn)) {
      c.scale(a.flip,1);
      octagon(3,-32,38,null,'rgba(255,47,18,'+pulse+')',6);
      octagon(3,-32,38,null,'#ffdfb2',1.8);
      lens(3,-53,4.8,warn?2:0,true,pulse);
    }
    if(a.type===3) {
      c.scale(a.flip,1);
      const n=active||warn;
      const p=n?warn?2:0:1;
      line([-7,-.3,13,-.3],lamps[p][1],3);
      glow(3,0,6,lamps[p][3],pulse,3);
      if(n) {
        disk(3,-32,35,null,'rgba(255,44,22,'+pulse+')',5);
        disk(3,-32,35,null,'#fff7d0',1.6);
      }
    }
    c.restore();
  }
  function powers(a,e,t) {
    const active=e.mode==='special'||e.mode==='attack';
    const pulse=.7+.3*Math.sin(t*12);
    if(a.type===1 && active) {
      for(let s of [-1,1]) {
        const x=s*21-3,y=-29+Math.max(0,a.k*s)*-13;
        const v=[x,y,x-14*a.side,y-4-a.vertical*16,x-38*a.side,y-11-a.vertical*35];
        line(v,'#ff681179',10);line(v,'#ffa32f',4);line(v,'#fffbde',1.5);
      }
    }
    if(a.type===3 && active) {
      for(let k=0;k<2;k++) {
        const f=(t*1.33+k*.5)%1;
        const r=32+f*70;
        disk(0,0,r,null,'rgba(79,181,255,'+(1-f)+')',3.5,r*.4);
        disk(0,0,r-4,null,'rgba(25,252,248,'+(1-f)*.5+')',1.5,(r-4)*.4);
      }
    }
    if(a.type===4 && active) {
      const f=(t*1.7)%1,r=43+f*94;
      disk(0,-2,r,null,'rgba(255,82,14,'+(1-f)+')',5,r*.37);
    }
    if(e.chill>0) {
      const r=a.boss?78:42;
      disk(0,0,r,'#38e6ff32','#81f5ff',2.2,r*.36);
      for(let i=0;i<7;i++) {
        const p=i*tau/7+t*2,x=Math.cos(p)*r,y=Math.sin(p)*r*.36;
        poly([x-3,y,x,y-8*pulse,x+3,y,x,y+4],'#e1ffff','#66f0ff',1.4);
      }
    }
  }
  function barrier(a,t) {
    // Retractable collision shield. Source of the STOP unit's armor.
    c.save();c.translate(6,a.hip-15+Math.cos(t*9)*1.6);
    const p=[-50,-17,-28,-27,0,-23,29,-27,50,-17,43,15,0,35,-43,15];
    const f=grad(0,-23,0,58,['#ffefcf70','#ff402436','#ff5a2158','#ff2a16a3']);
    poly(p,f,'#ff3116',6);poly(p,null,'#fff2ce',2.1);
    line([-27,-23,-23,22,0,33,22,23,27,-23],'#ffdf9869',2);
    for(let j=0;j<2;j++)line([-17,-10+j*12,0,-3+j*12,17,-10+j*12],'#fff0b8',4);
    c.restore();
  }
  globalThis.drawEnemy=(ctx,e,x,y,height,clock=0)=>{
    const a=rig(e,clock);
    c=ctx;c.save();c.translate(x,y);c.scale(a.flip*height/200,height/200);
    c.lineJoin='round';c.lineCap='round';
    powers(a,e,clock);body(a);glowSign(a,e.mode,clock);
    if(a.type===2&&(e.mode==='special'||e.mode==='attack'))barrier(a,clock);
    c.restore();c=null;
  };
  globalThis.enemyMuzzle=(e,x,y,height,clock=0)=>{
    const a=rig(e,clock),r=height/200;
    if(a.boss)return [x+a.flip*a.x*.4*r,y+(a.hip-45)*r];
    const u=[6,5,3*a.flip,3*a.flip][a.type],v=[-53,-8,-53,0][a.type];
    const co=Math.cos(a.rot),si=Math.sin(a.rot);
    return [x+a.flip*r*(a.x+u*co-v*si),y+r*(a.y+u*si+v*co)];
  };
})();
