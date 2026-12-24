// Motor Defense | fixed-step combat model, with no DOM / canvas dependencies.
(() => {
  'use strict';
  const path = [[-55,238],[477,238],[477,660],[1123,660],[1123,238],[1460,238]];
  const bays = [[145,374],[318,374],[318,521],[695,316],[905,316],[695,489],
    [905,489],[1283,374],[1283,521],[1456,374],[530,788],[1070,788]];
  const depth = .76;
  const d2 = (x,y,u,v) => (x-u)**2 + ((y-v)/depth)**2;
  // Parallel lanes of equal length. The paired turns keep the run to the gate
  // identical whether an enemy marches along the inside or outside curb.
  const lanes = [-22,0,22].map(offset => {
    const points=path.map(([x,y],i)=>[x+offset*[0,1,1,-1,-1,0][i],y-offset*depth]);
    const lengths=points.slice(1).map(([x,y],i)=>Math.sqrt(d2(x,y,...points[i])));
    return {points,lengths};
  });
  const finish = lanes[1].lengths.reduce((a,b) => a+b,0);
  const cost = 50, keep = 20;
  // Damage is per projectile. Twin-mounted bikes fire two rounds per volley.
  const stats = [
    [{range:306,damage:8,interval:.42,shots:1},
     {range:351,damage:15,interval:.70,shots:2},
     {range:410,damage:30,interval:.61,shots:2}],
    [{range:294,damage:23,interval:1.54,radius:202},
     {range:349,damage:52,interval:1.5,radius:226},
     {range:385,damage:114,interval:1.43,radius:245}],
    [{range:326,damage:9,interval:.72,chill:.23},
     {range:364,damage:20,interval:.68,chill:.33},
     {range:389,damage:44,interval:.65,chill:.43}],
    [{range:337,damage:19,interval:1.5,crit:2.6},
     {range:399,damage:43,interval:1.46,crit:2.6},
     {range:441,damage:96,interval:1.4,crit:2.6}],
    // Builders use hydraulic tethers. Pull is measured along the road.
    [{range:336,damage:22,interval:1.57,pull:34},
     {range:388,damage:50,interval:1.52,pull:55},
     {range:458,damage:112,interval:1.46,pull:82}]
  ];
  // 0 Signal, 1 Cone, 2 STOP, 3 Speed Limit, 4 Gantry.
  // The numbers encode the launch order. Time between spawns varies by wave.
  const waves = [
    ['000000',                2.24,  75],
    ['00101010',              2.02, 145],
    ['020010120',             1.94, 229],
    ['0013012100',            1.79, 378],
    ['20031102010',           1.66, 481],
    ['011021130020',          1.58, 588],
    ['203012110230',          1.55, 818],
    ['3100201210310',         1.47, 910],
    ['21030121021130',        1.45, 1120],
    ['210340102101',          1.64, 856]
  ];
  const hpScale = [1,.63,1.59,1.16,7.3];
  const speeds = [106,143,88,103,77];
  const bounties = [12,12,19,16,100];
  const damage = [2,1,3,2,20];
  const windup = [.60,.43,.48,.56,1.14];
  const duration = [.33,1.07,2.06,1.95,.55];
  const recovery = [5.3,3.15,3.18,2.85,5.12];

  function random(s,key='seed') {
    s[key] = (s[key] + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s[key] ^ (s[key] >>> 15), 1 | s[key]);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function deal(s) {
    if (!s.deck.length) {
      // Each bag guarantees two of every line. Fully merging the first two
      // bags yields five Apex rigs. The third bag needs at most five more bays.
      s.deck = stats.flatMap((_,line)=>[line,line]);
      for (let i=s.deck.length-1; i>0; --i) {
        const j = Math.floor(random(s)*(i+1));
        [s.deck[i],s.deck[j]] = [s.deck[j],s.deck[i]];
      }
      if (s.deployed>=6*stats.length) {
        // Only two free bays remain after 30 purchases (one III and one II
        // per line). Deal the next bag as pairs for a guaranteed merge.
        s.deck=[...new Set(s.deck)].flatMap(line=>[line,line]);
      }
    }
    return s.deck.shift();
  }
  function create(seed = Date.now()) {
    return {
      seed:seed>>>0, timingSeed:(seed^0xDC5F31AA)>>>0, serial:0, phase:'prep', wave:1, hp:keep, coins:150,
      units:Array(bays.length).fill(null), enemies:[], next:0, deck:[0,1,4,2,3,1,4,2,3],
      kills:0, merges:0, deployed:0, leaks:0, reward:0, events:[],
      time:0, elapsed:0, total:waves[0][0].length, remaining:waves[0][0].length,
      spawned:0, spawnAt:0
    };
  }
  const playable = s => s.phase==='prep' || s.phase==='battle';
  const valid = n => Number.isInteger(n) && n>=0 && n<bays.length;
  function vehicle(s,line,tier) {
    return {id:++s.serial,line,tier,stun:0,slow:false,target:null,cooldown:0,
      burst:false,volley:0};
  }
  function deploy(s,bay) {
    if (!playable(s) || !valid(bay) || s.units[bay] || s.coins<cost) return false;
    s.units[bay] = vehicle(s,s.next,1);
    s.coins -= cost;
    s.deployed++;
    s.next = deal(s);
    return true;
  }
  function move(s,from,to) {
    if (!playable(s) || !valid(from) || !valid(to) || from===to) return false;
    const a=s.units[from], b=s.units[to];
    if (!a) return false;
    if (b && a.line===b.line && a.tier===b.tier) {
      if (a.tier===3) return 'max';
      s.units[to] = vehicle(s,a.line,a.tier+1);
      s.units[from] = null;
      s.merges++;
      return 'merge';
    }
    // Preserve reloads and existing stuns on swaps. Only merging cleanses.
    a.target=null;
    if (b) b.target=null;
    s.units[from]=b;
    s.units[to]=a;
    return b ? 'swap' : 'move';
  }
  function start(s) {
    if (s.phase!=='prep') return false;
    s.phase='battle';
    s.elapsed=s.spawnAt=s.spawned=0;
    s.total=s.remaining=waves[s.wave-1][0].length;
    return true;
  }
  function spawn(s,type) {
    const hp=Math.round(hpScale[type]*waves[s.wave-1][2]);
    s.enemies.push({id:++s.serial,type,x:path[0][0],y:path[0][1],dx:1,dy:0,
      p:0,lane:type===4?1:(s.spawned%2)*2,hp,maxHp:hp,
      mode:'walk',chill:0,frost:0,shield:false,aim:null,
      haul:0,haulTime:0,pullLock:0,nextPullAt:0,
      timer:1.25+random(s,'timingSeed')*1.9});
  }
  function point(e) {
    const {points,lengths}=lanes[e.lane];
    let d=e.p, i=0;
    while(i<lengths.length-1 && d>=lengths[i]) d-=lengths[i++];
    const [x,y]=points[i], [u,v]=points[i+1];
    e.dx=Math.sign(u-x);
    e.dy=Math.sign(v-y);
    e.x=x+e.dx*Math.min(d,lengths[i]);
    e.y=y+e.dy*Math.min(d,lengths[i])*depth;
  }
  function nearestBay(s,e,maxDist) {
    let best=null, r2=maxDist*maxDist;
    for (let i=0; i<bays.length; ++i) {
      const unit=s.units[i];
      if (!unit || unit.stun>0) continue;
      const d=d2(e.x,e.y,...bays[i]);
      if (d<=r2) { best=i; r2=d; }
    }
    return best;
  }
  function beam(s,e,bay,time) {
    s.events.push({kind:'beam',enemy:e,bay});
    const u=s.units[bay];
    if (u) u.stun=Math.max(u.stun,time);
  }
  function advanceMode(s,e) {
    const k=e.type;
    if (e.mode==='walk') {
      if (k===0 || k===4) {
        // Fire at a marked bay, not the vehicle. Timely movement dodges a beam.
        e.aim=nearestBay(s,e,k===0?327:512);
        if (e.aim===null) { e.timer=.18; return; }
      }
      e.mode='warn';
      e.timer=windup[k];
    } else if (e.mode==='warn') {
      if (k===0 || k===4) {
        e.mode='attack';
        beam(s,e,e.aim,k===0?1.14:1.87);
        if (k===4) {
          for (let i=0;i<bays.length;i++) {
            if (i!==e.aim && s.units[i] && d2(...bays[i],...bays[e.aim])<=288**2)
              beam(s,e,i,1.33);
          }
        }
      } else {
        e.mode='special';
        e.shield=k===2;
      }
      e.timer=duration[k];
    } else {
      e.aim=null;
      e.shield=false;
      e.mode='walk';
      e.timer=recovery[k];
    }
  }
  function march(s,e,dt,limit) {
    e.timer-=dt;
    if (e.timer<=0) advanceMode(s,e);
    e.chill=Math.max(0,e.chill-dt);
    let speed=speeds[e.type];
    if (e.type===1 && e.mode==='special') speed*=1.62;
    if (e.mode==='attack') speed*=.28;
    if (e.chill>0) speed*=1-e.frost;
    e.pullLock=Math.max(0,e.pullLock-dt);
    if (e.haulTime>0) {
      // Interpolate along the lane so even a hook at a bend retraces the turn.
      const step=e.haul*Math.min(1,dt/e.haulTime);
      e.p-=step;
      e.haul-=step;
      e.haulTime=Math.max(0,e.haulTime-dt);
    } else e.p=Math.max(e.p,Math.min(limit,e.p+dt*speed));
    point(e);
    if (e.p<finish) return;
    const amount=Math.min(s.hp,damage[e.type]);
    s.hp-=amount;
    s.leaks++;
    s.remaining--;
    e.hp=0;
    s.events.push({kind:'leak',enemy:e,amount});
    if (s.hp<=0) s.phase='lost';
  }
  function grapple(s,e,distance) {
    if (!distance || e.hp<=0 || e.pullLock>0 || e.p<e.nextPullAt) return 0;
    // Leave room for the next unit in the lane and for both sides of a gantry.
    let floor=105;
    for (const other of s.enemies) {
      if (other===e || other.hp<=0 || other.p>e.p) continue;
      if (e.type===4 || other.type===4) floor=Math.max(floor,other.p+155);
      else if (e.lane===other.lane) floor=Math.max(floor,other.p+105);
    }
    const pull=Math.min(distance*(e.type===4 ? .35 : 1),e.p-floor);
    if (pull<=0) return 0;
    e.haul=pull;
    e.haulTime=.22;
    e.pullLock=1.1;
    // Even several cranes with freeze support cannot pin a unit forever.
    e.nextPullAt=e.p+16;
    return pull;
  }
  function hit(s,e,power,crit) {
    const amount=Math.round(power*(e.shield ? .46 : 1));
    e.hp=Math.max(0,e.hp-amount);
    s.events.push({kind:'hit',enemy:e,amount,crit});
    if (e.hp>0) return;
    const reward=bounties[e.type];
    s.kills++;
    s.remaining--;
    s.coins+=reward;
    s.reward+=reward;
    s.events.push({kind:'kill',enemy:e,reward});
  }
  function fire(s,u,bay,dt) {
    const spec=stats[u.line][u.tier-1];
    const [x,y]=bays[bay];
    u.stun=Math.max(0,u.stun-dt);
    u.slow=s.enemies.some(e=>e.hp>0 && e.type===3 && e.mode==='special'
      && d2(e.x,e.y,x,y)<370**2);
    const enemy=s.enemies.find(e=>e.hp>0 && e.p>=105 && d2(e.x,e.y,x,y)<=spec.range**2);
    u.target=enemy ? enemy.id : null;
    if (u.stun>0) return;
    u.cooldown-=dt*(u.slow ? .56 : 1);
    if (!enemy) {
      u.cooldown=Math.max(0,u.cooldown);
      return;
    }
    if (u.cooldown>0) return;
    if (!u.burst) u.volley++;
    const crit=!!spec.crit && u.volley%3===0;
    const shot={kind:'shot',bay,enemy,crit};
    s.events.push(shot);
    hit(s,enemy,spec.damage*(crit?spec.crit:1),crit);
    if (spec.pull) shot.pull=grapple(s,enemy,spec.pull);
    if (spec.chill) {
      const frost=spec.chill*(enemy.type===4 ? .6 : 1);
      if (!enemy.chill || frost>=enemy.frost || enemy.chill<.16) {
        enemy.frost=frost;
        enemy.chill=1.57;
      }
    }
    if (spec.radius) {
      for (const other of s.enemies) {
        if (other!==enemy && other.hp>0 &&
          d2(other.x,other.y,enemy.x,enemy.y)<=spec.radius**2) {
          hit(s,other,spec.damage*.68,false);
        }
      }
    }
    const gap=.113;
    if (spec.shots===2 && !u.burst) {
      u.burst=true;
      u.cooldown+=gap;
    } else {
      u.cooldown+=spec.interval-(u.burst?gap:0);
      u.burst=false;
    }
  }
  function clear(s) {
    const bonus=25;
    s.coins+=bonus;
    s.reward+=bonus;
    s.events.push({kind:'clear',bonus});
    for (const u of s.units) {
      if (!u) continue;
      u.stun=u.cooldown=0;
      u.slow=u.burst=false;
      u.target=null;
    }
    if (s.wave===waves.length) {
      s.phase='won';
    } else {
      s.phase='prep';
      s.wave++;
      s.spawned=s.spawnAt=s.elapsed=0;
      s.total=s.remaining=waves[s.wave-1][0].length;
    }
  }
  function step(s,dt) {
    if (s.phase!=='battle' || !(dt>0) || !Number.isFinite(dt)) return;
    const [order,interval]=waves[s.wave-1];
    s.time+=dt;
    s.elapsed+=dt;
    if (s.spawned<s.total && s.elapsed>=s.spawnAt) {
      spawn(s,Number(order[s.spawned++]));
      s.spawnAt+=interval;
    }
    const limits=[finish,finish,finish];
    for (const e of s.enemies) {
      march(s,e,dt,limits[e.lane]);
      // Fast runners can overtake in the other lane. The gantry straddles
      // both lanes, so its escort gathers behind it under sustained fire.
      // Reserve the entire retreat before followers advance into the gap.
      const rear=e.p-e.haul;
      if (e.type===4) limits.fill(rear-155);
      else {
        limits[e.lane]=rear-105;
        limits[1]=Math.min(limits[1],rear-155);
      }
      if (s.phase==='lost') {
        s.enemies=s.enemies.filter(e=>e.hp>0);
        return;
      }
    }
    // Overtaking runners can change the lead every step.
    s.enemies.sort((a,b)=>b.p-a.p || a.id-b.id);
    for(let i=0;i<bays.length;i++) {
      const u=s.units[i];
      if (u) fire(s,u,i,dt);
    }
    s.enemies=s.enemies.filter(e=>e.hp>0);
    if (!s.remaining) clear(s);
  }
  globalThis.MD={path,bays,stats,create,step,deploy,move,start,
    cost,keep,finish,waves,damage,bounties};
})();
