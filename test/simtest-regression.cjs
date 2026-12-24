// Run with node --test test/simtest-regression.cjs. No browser or packages needed.
'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
require('../src/sim.js');
const game = globalThis.MD;
const middleFirst = [5,6,3,4,2,8,1,7,10,11,0,9];
const dt=1/60;

// Merge in place with a preference for the island. Use the exact player API.
function reinforce(s) {
  while (true) {
    let paired=false;
    for (const i of middleFirst) {
      const a=s.units[i];
      if (!a || a.tier===3) continue;
      const j=middleFirst.find(j=>j!==i && s.units[j]?.line===a.line &&
                                    s.units[j].tier===a.tier);
      if (j!==undefined) {
        assert.equal(game.move(s,j,i),'merge');
        paired=true;
        break;
      }
    }
    if (paired) continue;
    const free=middleFirst.find(i=>!s.units[i]);
    if (s.coins<game.cost || free===undefined) break;
    assert.ok(game.deploy(s,free));
  }
}

test('deployment is transactional and the opening pair is guaranteed', () => {
  const s=game.create(0);
  assert.equal(s.coins,150);
  assert.equal(s.hp,20);
  assert.equal(s.phase,'prep');
  for (const pos of [-1,0.5,NaN,12]) assert.equal(game.deploy(s,pos),false);
  assert.equal(game.move(s,1,3),false);
  assert.ok(game.deploy(s,5));
  const snapshot=JSON.stringify(s);
  assert.equal(game.deploy(s,5),false);
  assert.equal(JSON.stringify(s),snapshot);
  assert.ok(game.deploy(s,6));
  assert.ok(game.deploy(s,3));
  assert.equal(game.deploy(s,4),false);
  assert.equal(s.coins,0);
  assert.deepEqual([5,6,3].map(i=>s.units[i].line),[0,0,1]);
  assert.equal(s.next,4);
});

test('repositioning and swapping preserve debuffs, merging purges them', () => {
  const s=game.create(1);
  for (const i of [0,1,2]) game.deploy(s,i);
  const a=s.units[0];
  a.stun=1;
  a.slow=true;
  assert.equal(game.move(s,0,3),'move');
  assert.equal(game.move(s,3,2),'swap');
  assert.equal(s.units[2],a);
  assert.equal(s.units[2].stun,1);
  s.units[1].stun=1;
  assert.equal(game.move(s,2,1),'merge');
  assert.equal(s.units[2],null);
  assert.equal(s.units[1].tier,2);
  assert.equal(s.units[1].stun,0);
  assert.equal(s.units[1].slow,false);
  assert.equal(s.merges,1);
});

test('every tier gains more damage than a pair of its predecessors', () => {
  assert.equal(game.stats.length,5);
  for (const line of game.stats) {
    assert.equal(line.length,3);
    let previous=0;
    for (const unit of line) {
      const avgCrit=unit.crit?(2+unit.crit)/3:1;
      const dps=unit.damage*(unit.shots||1)*avgCrit/unit.interval;
      assert.ok(dps>2*previous);
      previous=dps;
    }
  }
});

test('five-line bags evolve Builders on schedule and leave room to merge', () => {
  const maxGold=150+game.waves.reduce((sum,[order])=>sum+25+
    [...order].reduce((a,k)=>a+game.bounties[k],0),0);
  for (let seed=0;seed<512;seed++) {
    const s=game.create(seed);
    s.coins=8*game.cost;
    reinforce(s);
    assert.equal(s.deployed,8);
    assert.ok(s.units.some(u=>u?.line===4&&u.tier===2));
    s.coins=12*game.cost;
    reinforce(s);
    assert.equal(s.deployed,20);
    for(let line=0;line<game.stats.length;line++){
      assert.ok(s.units.some(u=>u?.line===line&&u.tier===3));
    }
    s.coins=maxGold-s.deployed*game.cost;
    reinforce(s);
    assert.ok(s.coins<game.cost,'no mergeable pair on full board, seed '+seed);
    assert.equal(s.deployed,s.units.reduce((n,u)=>n+(u?2**(u.tier-1):0),0));
    const apex=s.units.findIndex((u,i)=>u?.tier===3 && s.units.some((v,j)=>
      j!==i && v?.tier===3 && v.line===u.line));
    assert.ok(apex>=0);
    const twin=s.units.findIndex((u,i)=>i!==apex && u?.tier===3 &&
                                             u.line===s.units[apex].line);
    assert.ok(twin>=0);
    assert.equal(game.move(s,twin,apex),'max');
    assert.equal(s.units[twin].tier,3);
    assert.equal(s.units[apex].tier,3);
  }
});

// Isolate the first corner. On the outer lane the first turn is at p=554.
function hookEncounter({boss=false,escort=false,tier=3,twin=false}={}){
  const s=game.create(17);
  s.next=4;
  game.deploy(s,1);
  s.units[1].tier=tier;
  if(twin){
    s.next=4;
    game.deploy(s,3);
    s.units[3].tier=tier;
  }
  game.start(s);
  game.step(s,dt);
  const e=s.enemies[0];
  Object.assign(e,{hp:5000,maxHp:5000,p:574,timer:10,type:boss?4:0,lane:boss?1:2});
  if(escort)s.enemies.push({...e,id:++s.serial,type:0,lane:2,p:574-(boss?155:105)-17});
  s.events.length=0;
  game.step(s,dt);
  return {s,e,p:e.p,pulls:s.events.filter(ev=>ev.kind==='shot').map(ev=>ev.pull)};
}

test('Builder tethers retrace the turn and stop simultaneous pulls from stacking',()=>{
  for(let tier=1;tier<=3;tier++){
    const {s,e,p,pulls}=hookEncounter({tier,twin:true});
    assert.deepEqual(pulls,[game.stats[4][tier-1].pull,0]);
    assert.equal(e.dy,1);
    assert.equal(e.x,499);
    for(let i=0;i<14;i++)game.step(s,dt);
    assert.ok(Math.abs(e.p-p+pulls[0])<1e-6);
    assert.equal(e.dx,1);
    assert.ok(e.x<499);
    assert.equal(e.hp,5000-2*game.stats[4][tier-1].damage);
  }
});

test('gantry resistance and lane spacing limit the available pull distance',()=>{
  const bossHit=hookEncounter({boss:true});
  assert.equal(bossHit.pulls[0],game.stats[4][2].pull*.35);
  for(const boss of [true,false]){
    const {s,e,pulls}=hookEncounter({boss,escort:true});
    assert.ok(pulls[0]>0 && pulls[0]<=17.01);
    for(let i=0;i<18;i++){
      game.step(s,dt);
      assert.ok(e.p-s.enemies[1].p>=(boss?155:105)-1e-6);
    }
  }
});

test('the red-light warning marks a bay and a timely dodge avoids the stun', () => {
  const s=game.create(3);
  game.deploy(s,0);
  game.start(s);
  let dodged=false;
  for (let n=0;n<600 && !dodged;n++) {
    game.step(s,dt);
    const front=s.enemies[0];
    if (front.mode!=='warn') continue;
    assert.equal(front.aim,0);
    assert.equal(game.move(s,0,9),'move');
    while (front.mode==='warn' && s.elapsed<10) game.step(s,dt);
    assert.equal(front.mode,'attack');
    assert.ok(s.events.some(e=>e.kind==='beam' && e.enemy===front && e.bay===0));
    assert.equal(s.units[9].stun,0);
    dodged=true;
  }
  assert.ok(dodged);
});

test('empty defenses lose, follow all four turns, and permit a clean retry', () => {
  const s=game.create(5);
  const turns=[];
  for (let n=0;n<7200 && s.phase!=='lost';n++) {
    if (s.phase==='prep') assert.ok(game.start(s));
    game.step(s,dt);
    const e=s.enemies.find(e=>e.id===1);
    if (!e) continue;
    const direction=[e.dx,e.dy].join(',');
    if (direction!==turns.at(-1)) turns.push(direction);
  }
  assert.deepEqual(turns,['1,0','0,1','1,0','0,-1','1,0']);
  assert.equal(s.phase,'lost');
  assert.equal(s.hp,0);
  assert.equal(game.start(s),false);
  assert.equal(game.deploy(s,1),false);
  const retry=game.create(5);
  assert.equal(retry.wave,1);
  assert.equal(retry.hp,20);
  assert.equal(retry.kills+retry.leaks+retry.events.length,0);
  assert.ok(game.start(retry));
});

function campaign(seed) {
  const s=game.create(seed);
  const modes=new Set(),events=new Set(),effects=new Set();
  let clears=0;
  for (let n=0;n<60*600 && (s.phase==='prep'||s.phase==='battle');n++) {
    if (s.phase==='prep') {
      reinforce(s);
      assert.ok(game.start(s));
      assert.equal(game.start(s),false);
    } else if (n%300===0) reinforce(s);
    game.step(s,dt);
    if (s.phase==='battle') {
      assert.equal(s.remaining,s.total-s.spawned+s.enemies.length);
      assert.ok(s.enemies.every((e,i)=>!i || e.p<=s.enemies[i-1].p));
    }
    for (const e of s.enemies) {
      modes.add(e.type+':'+e.mode);
      if (e.shield) effects.add('shield');
      if (e.chill>0) effects.add('chill');
    }
    for (const u of s.units) {
      if (u?.slow) effects.add('slow');
      if (u?.stun) effects.add('stun');
    }
    for (const e of s.events) {
      events.add(e.kind);
      if (e.crit) effects.add('crit');
      if (e.kind==='clear') clears++;
    }
    s.events.length=0;
    assert.equal(s.coins,150+s.reward-s.deployed*game.cost);
  }
  assert.equal(s.phase,'won');
  assert.equal(clears,10);
  assert.equal(s.kills+s.leaks,game.waves.reduce((n,[order])=>n+order.length,0));
  assert.equal(s.remaining,0);
  assert.ok(s.hp>0 && s.time>240);
  for (const name of ['shot','beam','hit','kill','clear']) assert.ok(events.has(name));
  for (const name of ['stun','slow','shield','chill','crit']) assert.ok(effects.has(name));
  for (let type=0;type<=4;type++) {
    assert.ok(modes.has(type+':warn'));
    assert.ok(modes.has(type+(type===0||type===4?':attack':':special')));
  }
  const result=JSON.stringify(s);
  game.step(s,dt);
  assert.equal(game.start(s),false);
  assert.equal(JSON.stringify(s),result);
  return result;
}

test('a full ten-wave campaign is winnable and reproducible', () => {
  assert.equal(campaign(3),campaign(3));
});
