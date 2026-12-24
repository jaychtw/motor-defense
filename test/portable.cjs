'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),os=require('node:os');
const root=path.resolve(__dirname,'..');

test('portable build embeds every source asset byte for byte',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'motor-defense-'));
  try {
    const out=path.join(dir,'game.html');
    require('node:child_process').execFileSync(process.execPath,[path.join(root,'build.cjs'),out]);
    const page=fs.readFileSync(out,'utf8');
    assert.doesNotMatch(page,/<script src=/);
    const data=JSON.parse(page.match(/const packed=(\{.*\});/)[1]);
    const assets=fs.readdirSync(path.join(root,'assets')).filter(f=>/\.(mp3|webp)$/.test(f));
    assert.equal(assets.length,24);
    assert.ok(data['builders.webp'].startsWith('data:image/webp;base64,'));
    for(const a of assets){
      const bytes=Buffer.from(data[a].split(',')[1],'base64');
      assert.equal(bytes.equals(fs.readFileSync(path.join(root,'assets',a))),true,a);
    }
    const scripts=[...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(v=>v[1]);
    assert.equal(scripts.length,6);
    new vm.Script(scripts.join('\n'));
  } finally {fs.rmSync(dir,{recursive:true,force:true})}
});

// Button routing and modal state can be checked without a browser. Canvas calls
// are deliberately no-ops here. This test makes no claims about rendered pixels.
function runInput(w,h,lang){
  const events={};
  const pass=()=>{};
  const ctx=new Proxy({measureText:()=>({width:12}),createRadialGradient:()=>({addColorStop:pass}),createLinearGradient:()=>({addColorStop:pass})},{get:(o,k)=>o[k]??pass});
  function node(){return {addEventListener:(n,f)=>events[n]=f,setPointerCapture:pass,style:{},remove:pass,append:pass,setAttribute:pass,getAttribute:pass,getContext:()=>ctx,getBoundingClientRect:()=>({width:w,height:h,left:0,top:0})}}
  const sandbox={document:{...node(),documentElement:{},createElement:node,getElementById:node},navigator:{language:lang},innerWidth:w,innerHeight:h,devicePixelRatio:1,Path2D:class{},matchMedia:()=>({matches:false}),addEventListener:(n,f)=>events[n]=f,requestAnimationFrame:pass,Image:class{}};
  sandbox.window=sandbox;
  const c=vm.createContext(sandbox);
  const run=code=>vm.runInContext(code,c);
  for(const source of ['sim','enemy','base','ui','world','play'])run(fs.readFileSync(path.join(root,'src',source+'.js'),'utf8'));
  function pt(id){
    const t=run('targets').find(x=>x.id===id);assert.ok(t,id);
    return {clientX:(t.x+t.w/2)*w/run('W'),clientY:(t.y+t.h/2)*h/run('H'),button:0,pointerId:3,pointerType:'touch',preventDefault:pass};
  }
  function click(id,to){
    run('render()');const a=pt(id),b=to?pt(to):a;
    events.pointerdown(a);if(to)events.pointermove(b);events.pointerup(b);
  }
  click('guide');click('tab1');click('line4');
  assert.equal(run('lines()[page]'),lang==='en'?'Builders':'營建車隊');
  assert.equal(run('vehicleNames()[page][2]'),lang==='en'?'Ultra-Heavy-Lift Crane':'超重型起重機');
  click('next');assert.equal(run('page'),0);
  click('prev');assert.equal(run('page'),4);
  click('line1');assert.equal(run('page'),1);
  click('close');click('settings');click('set0');click('done');
  click('start');click('b0');click('deploy');click('b1');click('deploy');
  click('b1','b0');assert.equal(run('s.units[0].tier'),2);
  click('b2');click('deploy');click('b0');click('b2');assert.equal(run('s.units[0].line'),1);
  click('b2','b3');assert.equal(run('s.units[3].tier'),2);
  // Use the actual opening deck and merge via both pointer paths.
  run('s.coins=250');
  for(const i of [4,5,6,7,8]){click('b'+i);click('deploy')}
  assert.equal(run('s.units[4].line'),4);
  assert.equal(run('s.units[8].line'),4);
  click('b4','b8');assert.equal(run('s.units[8].tier'),2);
  run('s.coins=100;s.next=4;s.deck.unshift(4)');
  for(const i of [4,9]){click('b'+i);click('deploy')}
  click('b4');click('b9');click('b9','b8');
  assert.equal(run('s.units[8].line'),4);
  assert.equal(run('s.units[8].tier'),3);
  click('b8','b0');assert.equal(run('s.units[0].line'),4);
  click('speed');click('wave');run('update(.05)');assert.equal(run('speed'),2);
  assert.equal(run('s.phase'),'battle');
  events.blur();assert.equal(run('panel'),'pause');
  const time=run('s.time');run('update(.1)');assert.equal(run('s.time'),time);
  click('book');click('close');click('resume');run('update(.05)');assert.ok(run('s.time')>time);
}
test('landscape pointer and pause flow',()=>runInput(1440,810,'en'));
test('portrait touch and pause flow',()=>runInput(390,844,'zh-TW'));
