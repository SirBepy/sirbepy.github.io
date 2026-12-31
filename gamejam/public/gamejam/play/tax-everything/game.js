'use strict';
const $=i=>document.getElementById(i), H=900, W=1600, clamp=(v,a,b)=>v<a?a:v>b?b:v;
const fmt=n=>{ n=Math.floor(n); if(n<10000) return '$'+n.toLocaleString('en-US'); const u=['','K','M','B','T']; let i=0; while(n>=1000&&i<4){n/=1000;i++} return '$'+(n<10?n.toFixed(2):n<100?n.toFixed(1):Math.floor(n))+u[i] };
const MAIN=Object.keys(KINDS).filter(k=>!KINDS[k].riot);
let G; // saved state
const fresh=()=>({money:0,total:0,taxed:{},zone:0,anger:0,tree:{},beat:0,seen:{},time:0,revolts:0,won:0,started:0});
const S={paused:true,people:[],ents:[],coins:[],agents:[],marks:{},shots:[],fx:[],bubbles:[],riot:null,earned:0,ema:0,got:0,emaGot:0,cam:0,keys:{},conq:false,shake:0,evT:20,sayT:0,saveT:0};
const count=()=>MAIN.reduce((n,k)=>n+(G.taxed[k]!==undefined?1:0),0);
const has=k=>G.taxed[k]!==undefined;
const own=n=>!!G.tree[n];
const RATE=.3, mult=()=>(own('p1')?1.5:1)*(own('p2')?1.5:1)*(own('p4')?2:1)*(own('p5')?2.5:1)*(own('p6')?3:1);
const troops=()=>(own('a1')?2:0)+(own('a3')?3:0)+(own('a5')?5:0);
const cooling=()=>.25*(own('c1')?2:1)*(own('c4')?2:1);

/* ---------- dodging: which stage of a chain is this person or thing on? ---------- */
const taxedIn=c=>{const a=CHAINS[c];let k=0;while(k<a.length&&has(a[k]))k++;return k};
function stage(c,r){ const a=CHAINS[c],k=taxedIn(c); if(!k) return 0; if(k>=a.length) return Math.floor(r*997%1*a.length);
  if(KINDS[a[k]].z>G.zone) return k-1; if(G.time-G.taxed[a[k-1]]<2+r*6) return k-1; return r<.75?k:k-1; }
const kindOf=(c,r)=>CHAINS[c][stage(c,r)];
function price(k){ const K=KINDS[k]; return K.riot?Math.ceil(Math.max(K.p,S.ema*(k==='protest'?60:22))):K.p }
function offered(k){ const K=KINDS[k]; if(has(k)||K.z>G.zone) return false; if(K.riot) return !!S.riot&&!S.riot.over&&CHAINS.riot[taxedIn('riot')]===k&&k!=='protest'||(k==='protest'&&has('sign')&&!!S.riot);
  if(k==='nothing') return MAIN.every(m=>m==='nothing'||has(m)); if(K.c&&K.i){const q=CHAINS[K.c][K.i-1]; return has(q)&&G.time-G.taxed[q]>3.5} return true }

/* ---------- sound ---------- */
let AC,mute=false; const tone=(f,d,t='square',v=.05,to)=>{ if(mute||!AC) return; const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime; o.type=t; o.frequency.setValueAtTime(f,n); if(to) o.frequency.exponentialRampToValueAtTime(to,n+d); g.gain.setValueAtTime(v,n); g.gain.exponentialRampToValueAtTime(.0001,n+d); o.connect(g).connect(AC.destination); o.start(n); o.stop(n+d) };
let lastC=0; const sfx={coin(){const n=performance.now(); if(n-lastC>45){lastC=n;tone(rnd(900,1250),.07,'square',.02)}}, stamp(){tone(150,.18,'square',.13,45);setTimeout(()=>[660,880].forEach((f,i)=>setTimeout(()=>tone(f,.12,'triangle',.08),i*80)),90)}, no(){tone(160,.12,'sawtooth',.04,110)}, buy(){tone(500,.1,'triangle',.09,900)}, horn(){[220,220,330].forEach((f,i)=>setTimeout(()=>tone(f,.3,'sawtooth',.08),i*230))}, win(){[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.25,'square',.06),i*130))}, land(){tone(90,.5,'sawtooth',.16,30)} };

/* ---------- pixi scene ---------- */
const app=new PIXI.Application(); const world=box(), back=box(), main=box(), over=box(), P={}; let coinTex;
main.sortableChildren=true;
const T=(t,size,fill,stroke)=>{const x=new PIXI.Text({text:t,style:{fontFamily:'Bowlby One, Impact',fontSize:size,fill,stroke:stroke?{color:stroke,width:5,join:'round'}:undefined},resolution:2});x.anchor.set(.5);return x};
const view=()=>{const w=app.screen.width,h=app.screen.height,s=Math.max(h/H,w/W);return{s,w:w/s,h:h/s}};

const seq={}; // spread the dodgers evenly, so something always keeps paying
function ent(o){ const q=o.zone+(o.c||''); seq[q]=(seq[q]||0)+1; o.r=o.c?[.5,.9,.2,.7,.35,.8][(seq[q]-1)%6]:Math.random(); o.t=rnd(0,5); o.every=o.every||5; o.hr=o.hr||45; o.hy=o.hy===undefined?-40:o.hy; o.z0=o.y; const n=o.node=box(); o.g=gfx(); n.addChild(o.g); n.position.set(o.x,o.y); n.zIndex=o.flat?-1000:o.y; (o.sky?back:main).addChild(n); S.ents.push(o); if(o.k) DRAW[o.k](o.g,o); return o }
function buildZone(i){ const X=i*W, z=ZONES[i]; const c=drawZone(z,i); c.x=X; back.addChild(c);
  z.flags=[]; for(let j=0;j<9;j++){ const n=drawFlag(); n.position.set(X+70+j*182,j%2?500:660); n.zIndex=n.y; n.visible=false; n.scale.set(0); main.addChild(n); z.flags.push(n) }
  if(i<3){ const m=box(),l=T('Goal: the Moon',15,0xffffff,INK); l.y=50; m.addChild(drawMoon(),l); m.position.set(X+(i===1?262:95),130); back.addChild(m); z.moon=m }
  const roofs=[0xe2583e,0x3f6fd1,0x8a5cf6,0x19977d,0xd68a22], cols=[0xffe2a8,0xffffff,0xffc7b8,0xcdeeff,0xd9f3c4];
  if(i<3) ent({k:'sun',sky:1,zone:i,x:X+1330,y:112,hy:0,hr:62,pay:0});
  [340,760,1130].forEach((x,j)=>i<3&&ent({k:'cloud',sky:1,zone:i,x:X+x,y:150-j%2*35,hy:0,hr:60,drift:8+j*3,every:5}));
  if(i===0){ [150,400,650,1230,1470].forEach((x,j)=>ent({c:'home',style:'house',zone:0,x:X+x,y:385,col:cols[j],roof:roofs[j],hr:80,hy:-70}));
    ent({c:'lemon',zone:0,x:X+560,y:505,every:2,hr:60}); ent({c:'lemon',zone:0,x:X+1320,y:520,every:2,hr:60}); [[40,470],[770,430],[1110,455],[1570,490],[300,720],[1390,700]].forEach(([x,y])=>ent({k:'tree',zone:0,x:X+x,y,hy:-60})); [[230,480],[830,690],[1190,480],[620,740]].forEach(([x,y])=>ent({k:'flower',zone:0,x:X+x,y,hy:-15})); }
  if(i===1){ [120,330,590,1210,1420].forEach((x,j)=>ent({c:'home',style:'tower',th:[210,170,230,190,240][j],zone:1,x:X+x,y:385,col:[0xf2b48c,0xa9c7e8,0xe8d9a8,0xd7a8a8,0xb5d6c0][j],roof:roofs[j],hr:85,hy:-100}));
    [[460,490],[1330,500]].forEach(([x,y])=>ent({c:'food',food:1,zone:1,x:X+x,y,every:2.5,hr:60})); ent({k:'statue',zone:1,x:X+720,y:700,hy:-70,hr:55}); for(let j=0;j<4;j++) ent({c:'road',zone:1,x:X+j*400,y:j%2?608:566,vx:j%2?130:-120,col:SHIRT[j],hc:[0x9b6243,0xe8d6bd,0x6b4a3a,0xc98a4b][j],every:3,hr:55,hy:-35}); [[60,480],[1560,480]].forEach(([x,y])=>ent({k:'tree',zone:1,x:X+x,y,hy:-60})) }
  if(i===2){ ent({k:'sea',zone:2,x:X,y:232,flat:1,cx:1240,cy:70,hr:0,every:4}); [150,390,640,1230,1460].forEach((x,j)=>ent({c:'home',style:'hut',zone:2,x:X+x,y:450,col:roofs[j],roof:roofs[(j+2)%5],hr:65,hy:-60})); [[270,620],[1180,690],[700,740]].forEach(([x,y])=>ent({k:'castle',zone:2,x:X+x,y})); ent({k:'ball',zone:2,x:X+560,y:600,bounce:1,hy:-40,every:3}); [[420,720],[1000,620],[1400,620]].forEach(([x,y])=>ent({k:'crab',zone:2,x:X+x,y,crab:1,hy:-16,hr:36})); [[40,530],[800,500],[1560,560]].forEach(([x,y])=>ent({k:'tree',palm:1,zone:2,x:X+x,y,hy:-90})) }
  if(i===3){ ent({k:'earth',sky:1,zone:3,x:X+1300,y:120,hy:0,hr:60}); [150,400,640,900,1120,1520].forEach((x,j)=>ent({k:'star',sky:1,zone:3,x:X+x,y:70+j*37%110,hy:0,hr:26})); [170,430,1240,1470].forEach((x,j)=>ent({c:'home',style:'dome',zone:3,x:X+x,y:400,roof:roofs[j],hr:80,hy:-50})); [[300,600],[1250,640],[760,730]].forEach(([x,y])=>ent({k:'crater',flat:1,zone:3,x:X+x,y,hy:0,hr:50})); [[90,680],[600,520],[1130,520],[1510,560]].forEach(([x,y])=>ent({k:'rock',zone:3,x:X+x,y,hy:-20,hr:36})); for(let j=0;j<6;j++) ent({c:'alien',zone:3,x:X+rnd(150,1450),y:rnd(480,740),wander:1,every:3,hr:36,hy:-40}); ent({k:'nothing',zone:3,x:X+1050,y:640,hr:0,hy:-20}) }
  if(i!==3) [0,1,2].forEach(j=>ent({k:'bird',sky:1,zone:i,x:X+j*500+rnd(0,300),y:rnd(150,215),drift:rnd(50,90),flap:1,hy:0,hr:34,every:5}));
  z.hq=ent({k:'hq',zone:i,x:X+930,y:440,hy:-70,hr:85,every:3}); z.hq.up=0; z.hq.node.visible=i<=G.zone;
  for(let j=0;j<20;j++){ const p={zone:i,x:X+rnd(80,1520),y:rnd(470,745),t:rnd(0,3),wait:rnd(0,2),ph:rnd(0,6),rs:{}}; for(const c in CHAINS) p.rs[c]=Math.random(); p.tx=p.x;p.ty=p.y; makePerson(p); main.addChild(p.node); S.people.push(p);
    if(j<5&&i<3){ const d=ent({c:'pet',zone:i,x:p.x,y:p.y,owner:p,col:pick([0xd9964f,0xf1e3cf,0x8a6a55,0xc9743a]),every:3,hr:32,hy:-20}); d.node.addChildAt(shadow(gfx(),24),0) } }
}
const drawEnt=(e,s)=>{ if(e.c==='home') drawHouse(e,s); else if(e.c==='pet') drawDog(e,s); else if(e.c==='road') drawCar(e,s); else if(e.c==='alien') drawAlien(e,s); else drawStand(e,s) };
const entKind=e=>e.k||kindOf(e.c,e.r);
const PCH=['move','sun','talk','mood','air']; const chZ={move:0,sun:0,talk:1,mood:1,air:2};
const personKinds=p=>PCH.filter(c=>chZ[c]<=G.zone&&!(c==='sun'&&p.zone===3&&!has('umbrella'))).map(c=>kindOf(c,p.rs[c]));

/* ---------- effects ---------- */
function float(x,y,t,col=0xffffff,size=20,life=.9){ if(S.sim) return; if(S.fx.length>34) return; const n=T(t,size,col,INK); n.position.set(x,y); over.addChild(n); S.fx.push({n,t:0,life,up:46}) }
function stampFx(x,y,big){ if(S.sim) return; const n=box(),t=T('TAXED',big?34:20,RED); const g=gfx(); g.roundRect(-t.width/2-9,-t.height/2-2,t.width+18,t.height+4,5).fill({color:PAPER,alpha:.92}).stroke({color:RED,width:4}); n.addChild(g,t); n.rotation=rnd(-.3,.1); n.position.set(x,y); over.addChild(n); S.fx.push({n,t:0,life:big?1.3:.9,up:0,pop:1}) }
function bubble(p,txt){ const old=S.bubbles.find(b=>b.p===p); if(old||S.sim) return; const t=T(txt,15,INK); const n=box(),g=gfx(),w=t.width/2+10; g.roundRect(-w,-14,w*2,28,9).fill(0xffffff).stroke(thin).moveTo(-6,13).lineTo(0,24).lineTo(7,13).fill(0xffffff).stroke(thin).rect(-6,9,13,5).fill(0xffffff); n.addChild(g,t); over.addChild(n); S.bubbles.push({p,n,t:2.6}) }
let newsT=0; function news(t,flash){ $('news').textContent=t; $('news').className=flash?'flash':''; newsT=flash?6:4 }
function banner(t){ $('banner').firstElementChild.textContent=t; $('banner').classList.add('on'); clearTimeout(banner.t); banner.t=setTimeout(()=>$('banner').classList.remove('on'),1900) }

/* ---------- money ---------- */
function pay(x,y,v,zone,label){ v*=RATE*mult(); if(v<=0) return; S.earned+=v;
  if(zone<G.zone){ bank(v); if(Math.random()<.12) float(x,y-70,'+'+fmt(Math.max(1,v)),GOLD,16); return }
  coin(x,y,v); if(label&&Math.random()<.2) float(x,y-84,label,0xffffff,14,.8) }
function bank(v){ G.money+=v; G.total+=v; S.got+=v }
function coin(x,y,v){ if(S.coins.length>200){ pick(S.coins).v+=v; return } const n=new PIXI.Sprite(coinTex); n.anchor.set(.5); n.position.set(x,y); main.addChild(n); S.coins.push({n,x,y,v,h:40,vh:rnd(110,190),vx:rnd(-60,60),vy:rnd(-24,34),age:0}) }
function burst(x,y,v,n){ for(let i=0;i<n;i++) coin(x+rnd(-20,20),y+rnd(-8,14),v/n) }

/* ---------- taxing ---------- */
function tryTax(k,x,y){ const c=price(k); if(G.money<c){ news(`${KINDS[k].n}: you need ${fmt(c)}`); sfx.no(); return false } G.money-=c; G.taxed[k]=G.time; if(S.sim){ landTax(k,x,y); return true }
  const n=box(),g=gfx(); g.roundRect(-16,-11,32,22,3).fill(PAPER).stroke(O).moveTo(-9,-3).lineTo(9,-3).moveTo(-9,4).lineTo(4,4).stroke({color:RED,width:3}); n.addChild(g); over.addChild(n); S.shots.push({n,k,x,y,sx:P.x+40,sy:P.y-34-P.h,t:0,d:clamp(Math.hypot(x-P.x,y-P.y)/1700,.12,.5)}); P.face=x<P.x?-1:1; tone(700,.12,'triangle',.07,250); return true }
function landTax(k,x,y){ const K=KINDS[k]; news(K.say,true); sfx.stamp(); S.shake=9; stampFx(x,y,true);
  if(K.riot){ if(k!=='protest'&&S.riot) endRiot(true); return }
  const back=own('p3')?S.ema*8:0; if(back>1){ burst(x,y+30,back,10); float(x,y-60,'Back taxes '+fmt(back),GOLD,22,1.4) }
  G.anger=Math.min(100,G.anger+(own('c2')?9:15)); let n=0;
  for(const p of S.people) if(p.zone===G.zone&&n<10&&personKinds(p).includes(k)){ stampFx(p.x,p.y-60); n++ }
  for(const e of S.ents) if(e.zone===G.zone&&n<16&&e.hr&&entKind(e)===k&&Math.abs(e.x-x)>40){ stampFx(e.x,e.y+e.hy); n++ }
  if(k==='nothing') victory(); else checkBoss(); save() }
function checkBoss(){ if(G.zone<3&&!S.conq&&!S.boss&&count()>=ZONES[G.zone].need) startBoss() }

/* ---------- the rich boss: hit them, find their disguise, hit them again ---------- */
const hits=()=>own('b4')?3:5;
function startBoss(){ const X=G.zone*W; if(S.riot) endRiot(true); const p={zone:G.zone,x:X+(P.x-X<800?1350:250),y:620,ph:0,hits:0,mv:0,t:0}; makePerson(p); p.long=false; p.hair=0xdcdcdc; p.shirt=0x5b2a86; drawPerson(p,{mood:0,sun:0,air:0,talk:0,wpn:-1,rich:1}); p.node.scale.set(1.45); main.addChild(p.node); S.boss=p; bossRun(p); sfx.horn(); banner(ZONES[G.zone].boss); news('The richest one here refuses to pay. Click them',true) }
function bossRun(p){ p.hid=0; p.node.visible=true; if(p.dis){p.dis.destroy({children:true});p.dis=null} p.t=0; p.tx=p.zone*W+rnd(120,1480); p.ty=rnd(500,730) }
function bossHide(p){ p.hid=1; p.t=0; const X=p.zone*W; let x,y,n=0; do{ x=rnd(160,1440); y=rnd(520,730) }while(++n<20&&Math.abs(X+x-p.x)<350); p.x=X+x; p.y=y; p.node.visible=false; p.dis=drawDisguise(ZONES[p.zone].hide[(p.hits>>1)%2]); main.addChild(p.dis); news(ZONES[p.zone].boss+' is hiding as scenery. Find the fake one and click it',true) }
function bossStep(dt){ const p=S.boss; p.t+=dt; if(p.hid) return; const dx=p.tx-p.x,dy=p.ty-p.y,l=Math.hypot(dx,dy); if(l<12){ p.tx=p.zone*W+rnd(120,1480); p.ty=rnd(500,730) } else { p.x+=dx/l*(200+p.hits*18)*dt; p.y+=dy/l*(200+p.hits*18)*dt; p.face=dx<0?-1:1 } p.go=1 }
function bossHit(){ const p=S.boss; p.hits++; const v=Math.max(20,S.ema*4); burst(p.x,p.y,v,12); stampFx(p.x,p.y-60); float(p.x,p.y-130,pick(['My yacht!','My lawyers!','Not the gold!','I know people!']),0xffffff,20,1.3); sfx.stamp(); S.shake=9; if(p.hits>=hits()){ dropBoss(); conquer(); save() } else if(p.hid) bossRun(p); else bossHide(p) }
function dropBoss(){ const p=S.boss; if(!p) return; if(p.dis) p.dis.destroy({children:true}); p.node.destroy({children:true}); if(p.tag) p.tag.destroy({children:true}); S.boss=null }
function conquer(){ S.conq=true; news(ZONES[G.zone].boss+' paid up. White flags everywhere',true); G.beat=Math.max(G.beat,G.zone+1); banner(ZONES[G.zone].n+' surrenders'); sfx.win(); for(const e of S.ents) if(e.zone===G.zone&&e.c==='home'){e.flag=1;e.sig=-1} }
function invade(){ if(!S.conq||G.zone>2) return; for(const c of S.coins){ bank(c.v); c.n.destroy() } S.coins=[]; if(S.riot) endRiot(false); for(const p of S.people) p.ev=0; G.zone++; S.conq=false; G.anger=Math.min(G.anger,40); arrive(); save() }
function arrive(){ const z=ZONES[G.zone],X=G.zone*W; P.x=X+(G.zone?780:690); P.y=560; P.h=900; P.tx=null; S.cam=null; z.hq.node.visible=true; z.hq.h=1300; z.hq.up=1; S.agents.forEach((a,i)=>{ a.x=X+rnd(300,1300); a.y=rnd(500,730); a.h=900+i*130; a.to=null }); sfx.horn(); if(!S.sim){ banner('Invading '+z.n.replace(/^The /,'the ')); const n=drawPlane(); over.addChild(n); S.plane={n,x:X-300,y:300} }
  news(['Click the lemonade stand to tax it','Maple Street now sends you its money by itself. New things to tax here','Even the sea looks undertaxed','One small step for tax. Tax everything here, then tax nothing'][G.zone]) }
function victory(){ G.won=1; sfx.win(); if(S.sim) return; $('stats').textContent=`${count()} taxes, ${fmt(G.total)} collected and ${G.revolts} revolts, in ${Math.floor(G.time/60)} minutes.`; setTimeout(()=>{ $('end').hidden=false; S.paused=true },1800) }
function addAgent(drop){ const n=makeTrooper(false); main.addChild(n); S.agents.push({n,x:G.zone*W+rnd(350,1250),y:rnd(490,730),h:drop?850:0,ph:rnd(0,6)}) }
const canBuy=n=>!own(n)&&(!TREE[n].from||own(TREE[n].from))&&G.money>=TREE[n].p;
function buyNode(n){ if(!canBuy(n)) return false; G.money-=TREE[n].p; G.tree[n]=1; sfx.buy(); while(S.agents.length<troops()) addAgent(true); if(n==='k1'&&!S.sim) news('Your desk has arrived. Open it at the bottom to tax things from a list',true); save(); return true }

/* ---------- revolts ---------- */
function victim(){ return pick(MAIN.filter(k=>has(k)&&k!=='lemon'&&k!=='walk'&&(!KINDS[k].c||taxedIn(KINDS[k].c)===KINDS[k].i+1))) }
function startRiot(){ G.revolts++; const w=taxedIn('riot'), ps=S.people.filter(p=>p.zone===G.zone&&!p.ev).sort(()=>Math.random()-.5).slice(0,8+G.zone*2);
  S.riot={ps,w,hp:100,t:0,k:w<3?victim():null}; ps.forEach(p=>{p.riot=1;p.wait=0}); sfx.horn(); banner(w>=4?'Taxable protest':'Revolt');
  if(!G.seen.riot&&!S.sim){ G.seen.riot=1; S.paused=true; $('riotBox').hidden=false } }
function endRiot(calm){ const R=S.riot; if(!R) return; R.ps.forEach(p=>{p.riot=0;p.wait=1}); S.riot=null; G.anger=calm?20:35; ZONES[G.zone].hq.node.x=ZONES[G.zone].hq.x }
function refund(p){ const c=G.money*.02; G.money-=c; p.riot=0; p.wait=2; float(p.x,p.y-90,'Refund '+fmt(c),0xb6ff9c,18); sfx.buy(); S.riot.ps=S.riot.ps.filter(q=>q!==p); if(!S.riot.ps.length){ news('Revolt over. You kept all your taxes'); endRiot(true) } }
function riotStep(dt){ const R=S.riot; R.t+=dt; const hq=ZONES[G.zone].hq;
  if(R.w>=3){ if(has('protest')) for(const p of R.ps) if(Math.random()<dt*1.6) pay(p.x,p.y,6*S.riotV,G.zone,'Protesting'); if(R.t>14){ news('The protest went home for dinner'); endRiot(true) } return }
  const n=R.ps.filter(p=>p.atHq).length; R.hp-=n*dt*(own('c3')?.45:.9); if(n) hq.node.x=hq.x+rnd(-2,2);
  if(R.hp<=0){ const k=R.k; if(k){ delete G.taxed[k]; banner('Tax cancelled'); news(`Your office broke, so ${KINDS[k].n.toLowerCase()} are tax free again. Buy that tax back for ${fmt(price(k))}`,true) } sfx.land(); S.shake=14; endRiot(false) } }

/* ---------- simulation ---------- */
function step(dt){ G.time+=dt; const z=G.zone, X=z*W;
  if(S.riot) riotStep(dt); else { G.anger=clamp(G.anger-cooling()*dt,0,100); if(G.anger>=99&&!S.boss&&!S.conq&&P.h<=0) startRiot() }
  if(S.boss) bossStep(dt);
  if(own('a6')&&(S.bombT=(S.bombT||0)-dt)<0){ S.bombT=15; if(!S.sim&&!S.plane){ const n=drawPlane(); over.addChild(n); S.plane={n,x:X-300,y:300} } const v=S.ema*5; for(let q=0;q<16;q++) coin(X+rnd(80,1520),rnd(480,730),v/16) }
  S.riotV=Math.max(20,S.ema/10/RATE/mult());
  for(const p of S.people) if(p.zone<=z) personStep(p,dt);
  for(const e of S.ents) if(e.zone<=z) entStep(e,dt);
  // evader with a bag of money
  if(!S.riot&&!S.boss&&(S.evT-=dt)<0&&count()>3){ S.evT=rnd(22,38)*(own('e1')?.5:1); const p=pick(S.people.filter(p=>p.zone===z&&!p.riot)); p.ev=1; p.x=X+30; p.y=rnd(500,730); p.evt=0; news('Tax evader! Click them before they reach the edge with the money',true) }
  if(own('a4')) for(const p of S.people) if(p.ev&&(p.evt=(p.evt||0)+dt)>2.5) catchEv(p);
  // player
  if(P.h>0){ P.h=Math.max(0,P.h-dt*(P.h>60?520:260)); if(!P.h){S.shake=5;tone(120,.12,'square',.08,60)} }
  else { let dx=(S.keys.d||0)-(S.keys.a||0),dy=(S.keys.s||0)-(S.keys.w||0); if(dx||dy) P.tx=null; else if(P.tx!==null){ dx=P.tx-P.x;dy=P.ty-P.y; if(Math.hypot(dx,dy)<8){P.tx=null;dx=dy=0} } const l=Math.hypot(dx,dy); P.mv=l>0; if(l){ P.x+=dx/l*330*dt; P.y+=dy/l*330*dt; if(Math.abs(dx)>5||S.keys.a||S.keys.d) P.face=dx<0?-1:1 } P.x=clamp(P.x,(z===3?3*W:0)+30,X+W-30); P.y=clamp(P.y,462,770) }
  // agents walk up to people and audit them for a bit extra
  for(const a of S.agents){ if(a.h>0){ a.h=Math.max(0,a.h-dt*330); continue } if(a.rest>0){ a.rest-=dt; a.mv=0; continue } if(!a.to||a.to.zone!==z||a.to.ev||a.to.riot) a.to=pick(S.people.filter(p=>p.zone===z&&!p.ev&&!p.riot))||null; a.mv=!!a.to; if(a.to){ const dx=a.to.x-a.x,dy=a.to.y+3-a.y,l=Math.hypot(dx,dy); if(l<34){ coin(a.to.x,a.to.y,Math.max(1,S.ema*.06)); if(Math.random()<.35) float(a.to.x,a.to.y-84,'Audit',0xffffff,14,.8); a.to=null; a.rest=.7 } else { const v=own('a2')?230:145; a.x+=dx/l*v*dt; a.y+=dy/l*v*dt; a.face=dx<0?-1:1 } } }
  // coins pop out, then fly to the tax office on their own
  const Q=ZONES[z].hq; for(const c of S.coins){ c.age+=dt; if(c.age<.75){ if(c.h>0||c.vh>0){ c.vh-=520*dt; c.h=Math.max(0,c.h+c.vh*dt); c.x+=c.vx*dt; c.y=Math.max(455,c.y+c.vy*dt) } } else { const dx=Q.x-c.x,dy=Q.y+6-c.y,l=Math.hypot(dx,dy),v=Math.min(1100,260+(c.age-.75)*900)*dt; c.h+=(22-c.h)*Math.min(1,dt*5); if(l<v+20) grab(c); else { c.x+=dx/l*v; c.y+=dy/l*v } } }
  if(S.coins.some(c=>c.dead)) S.coins=S.coins.filter(c=>!c.dead);
  S.emT=(S.emT||0)+dt; if(S.emT>1){ S.ema+=(S.earned/S.emT-S.ema)*.18; S.emaGot+=(S.got/S.emT-S.emaGot)*.25; S.earned=S.got=S.emT=0 }
  const cnt=count(); for(let i=0;i<=z;i++){ const Z=ZONES[i],pv=i?ZONES[i-1].need:0; Z.f=i<z||S.conq?1:clamp((cnt-pv)/(Z.need-pv),0,1); Z.flags.forEach((n,j)=>{ const on=Z.f*9>=j+1; n.scale.set(n.scale.x+((on?1:0)-n.scale.x)*Math.min(1,dt*7)); n.visible=n.scale.x>.02&&(z<3||i===3) }) }
  if((S.saveT+=dt)>5){S.saveT=0;save()} }
function grab(c){ if(c.dead) return; c.dead=1; c.n.destroy(); bank(c.v); sfx.coin() }
const SPEED=[62,78,30,125,0];
function catchEv(p){ p.ev=0; p.wait=2; const v=Math.max(25,S.ema*8)*(own('e2')?3:1); burst(p.x,p.y,v,14); float(p.x,p.y-90,'Caught! '+fmt(v),GOLD,26,1.4); stampFx(p.x,p.y-50); sfx.stamp(); news('Evader caught. That money is yours now') }
function personStep(p,dt){ const ks=personKinds(p), mv=stage('move',p.rs.move), hq=ZONES[p.zone].hq; p.mv=mv; let sp=SPEED[mv]; p.atHq=0;
  if(p.riot){ const a=p.ph; p.tx=hq.x+Math.cos(a)*120; p.ty=hq.y+45+Math.abs(Math.sin(a))*45; sp=105; if(Math.hypot(p.tx-p.x,p.ty-p.y)<14){ p.atHq=1; sp=0 } }
  else if(p.ev){ sp=165; p.tx=p.zone*W+W-10; p.ty=p.y; if(p.x>p.tx-20){ p.ev=0; p.x=p.zone*W+100; news('The evader got away with the money') } }
  else if(p.wait>0){ p.wait-=dt; sp=0 }
  else if(Math.hypot(p.tx-p.x,p.ty-p.y)<8){ p.wait=rnd(.5,3); p.tx=p.zone*W+rnd(70,1530); p.ty=rnd(470,748) }
  p.go=sp>0; if(sp){ const dx=p.tx-p.x,dy=p.ty-p.y,l=Math.hypot(dx,dy)||1; p.x+=dx/l*sp*dt; p.y+=dy/l*sp*dt; p.face=dx<0?-1:1 }
  if(p.cool>0) p.cool-=dt;
  if(!p.riot&&!p.ev&&(p.t-=dt)<0){ p.t=rnd(1.8,2.8); let v=0; const on=ks.filter(k=>has(k)); for(const k of on) v+=KINDS[k].v; if(v) pay(p.x,p.y,v,p.zone,KINDS[pick(on)].n) } }
function entStep(e,dt){ if(e.h>0){ e.h=Math.max(0,e.h-1000*dt); if(!e.h){ S.shake=16; sfx.land() } }
  if(e.drift){ e.x+=e.drift*dt; if(e.x>e.zone*W+W-(e.flap?20:70)) e.x=e.zone*W+(e.flap?20:70) }
  if(e.vx){ e.x+=e.vx*dt; const l=e.zone*W; if(e.x>l+W-60) e.x=l+60; if(e.x<l+60) e.x=l+W-60 }
  if(e.owner){ const o=e.owner,dx=o.x-46-e.x,dy=o.y+6-e.y,l=Math.hypot(dx,dy); e.go=l>12; if(e.go){ const s=Math.min(l*2.5,170); e.x+=dx/l*s*dt; e.y+=dy/l*s*dt; e.face=dx<0?-1:1 } }
  if(e.wander||e.crab){ if(e.tx===undefined||Math.abs(e.tx-e.x)<6) e.tx=e.zone*W+rnd(100,1500); e.x+=Math.sign(e.tx-e.x)*(e.crab?60:40)*dt; e.go=1 }
  const k=entKind(e); if(k!=='sun'&&has(k)&&(e.t-=dt)<0){ e.t=e.every*rnd(.8,1.2); const low=e.sky||e.flat, x=e.x+(e.cx||0); pay(low&&e.k==='sea'?e.x+rnd(100,1500):x, low?rnd(480,720):e.y+16, KINDS[k].v, e.zone, KINDS[k].n) } }

/* ---------- drawing each frame ---------- */
function anim(n,o,t,mv,go){ // legs, bob and the silly ways of getting around
  const b=n.b||n, sw=go?Math.sin(t*11+(o.ph||0)):0, s=o.face||1; b.scale.x=s; b.rotation=0; b.y=0; b.x=0; let L1=sw*.7,L2=-sw*.7;
  if(mv===1&&go){ b.y=-Math.abs(Math.sin(t*6+o.ph))*34; L1=L2=.25 } else if(mv===2){ b.rotation=1.35*s; b.y=-12; b.x=-24*s; L1=sw*.4;L2=-L1 } else if(mv===3&&go){ const a=(t*7+o.ph)*s; b.rotation=a; b.x=-Math.sin(a)*36; b.y=-34+Math.cos(a)*36 } else if(go) b.y=-Math.abs(sw)*4;
  return[L1,L2] }
function render(t){ const v=view(), z=G.zone; const lo=z===3?3*W:0, hi=(z+1)*W; let cx=clamp(P.x-v.w/2,lo,Math.max(lo,hi-v.w)); S.cam=S.cam===null?cx:S.cam+(cx-S.cam)*.12; let cy=v.h<H?clamp(P.y-v.h*.55,0,H-v.h):0; if(S.shake>.3) S.shake*=.86; else S.shake=0; const q=reduce?0:S.shake;
  world.scale.set(v.s); world.position.set((-S.cam+rnd(-q,q))*v.s,(-cy+rnd(-q,q))*v.s); S.v=v; S.cy=cy;
  const vis=(x,m=170)=>x>S.cam-m&&x<S.cam+v.w+m;
  for(const p of S.people){ const n=p.node; if(!(n.visible=vis(p.x)&&p.zone<=z&&(z<3||p.zone===3))) continue; const st=c=>chZ[c]<=z?stage(c,p.rs[c]):0;
    const s={mood:st('mood'),sun:p.zone===3&&!has('umbrella')?0:st('sun'),air:st('air'),talk:st('talk'),sack:!!p.ev,wpn:p.riot?S.riot?Math.min(S.riot.w,3)===3?-1:S.riot.w:-1:-1,suit:p.zone===3}; const sig=Object.values(s).join(); if(sig!==p.sig){p.sig=sig;drawPerson(p,s)}
    const m=p.riot||p.ev?0:p.mv,[a,b]=anim(p,p,t,m,p.go||m===2); p.l1.rotation=a;p.l2.rotation=b; if(p.zone===3) p.b.y-=12+Math.sin(t*2+p.ph)*9; n.position.set(p.x,p.y); n.zIndex=p.y }
  for(const e of S.ents){ const n=e.node; if(e.k==='sea'||e.k==='hq'&&e.zone>z){ if(e.k==='hq') n.visible=false; continue } if(!(n.visible=vis(e.x,220)&&(e.zone<=z&&(z<3||e.zone===3)||e.sky&&e.zone<3&&z<3))) continue;
    if(e.c){ const s=stage(e.c,e.r); if(s!==e.sig){ e.sig=s; drawEnt(e,s) } } if(e.c==='home') n.zIndex=e.y; else if(!e.flat) n.zIndex=e.y;
    n.y=e.y-(e.h||0); if(!(e.k==='hq'&&S.riot)) n.x=e.x; if(e.k==='sun') e.g.rotation=Math.sin(t*.5)*.12; if(e.flap) n.scale.y=.75+Math.sin(t*9+e.r*9)*.4; if(e.bounce) n.y=e.y-Math.abs(Math.sin(t*2.6))*90; if(e.vx||e.owner||e.wander){ e.g.scale.x=(e.vx||e.face||1)<0?-1:1; e.g.y=e.go||e.sig===1&&e.vx?-Math.abs(Math.sin(t*9+e.r*9))*6:0 } }
  if(!P.n){ P.n=makeTrooper(true); main.addChild(P.n); P.n.addChildAt(gfx().ellipse(0,0,34,13).fill({color:RED,alpha:.25}).stroke({color:RED,width:4}),0) }
  for(const a of[P,...S.agents]){ const n=a.n; n.position.set(a.x,a.y); n.zIndex=a.y+(a.h>0?2000:0); const[l1,l2]=anim(n,a,t,0,a.mv&&!a.h); n.b.y-=a.h; n.l1.rotation=l1; n.l2.rotation=l2; n.ch.visible=a.h>0; n.scale.set(a===P?1.18:1) }
  for(const c of S.coins){ c.n.position.set(c.x,c.y-c.h-8); c.n.zIndex=c.y; c.n.scale.x=.5*Math.cos(t*5+c.x); c.n.scale.y=.5 }
  for(const s of S.shots){ s.t+=1/60/s.d; const k=Math.min(1,s.t); s.n.position.set(s.sx+(s.x-s.sx)*k,s.sy+(s.y-s.sy)*k-Math.sin(k*Math.PI)*60); s.n.rotation+=.35; if(k>=1){ s.done=1; s.n.destroy({children:true}); landTax(s.k,s.x,s.y) } } S.shots=S.shots.filter(s=>!s.done);
  for(const f of S.fx){ f.t+=1/60; const k=f.t/f.life; if(f.pop) f.n.scale.set(k<.15?2.2-k*8:1); else f.n.y-=f.up/60; f.n.alpha=k>.65?Math.max(0,1-(k-.65)/.35):1; if(k>=1){ f.done=1; f.n.destroy({children:true}) } } S.fx=S.fx.filter(f=>!f.done);
  for(const b of S.bubbles){ b.t-=1/60; b.n.position.set(b.p.x,b.p.y+(b.p.c==='home'?-150:b.p.hy?-78:-118)); if(b.t<0){ b.done=1; b.n.destroy({children:true}) } } S.bubbles=S.bubbles.filter(b=>!b.done);
  for(const p of S.people) tag(p,p.zone===z&&p.ev?'Tax evader! Click':p.riot&&S.riot&&S.riot.w<3?'Click':null,t);
  if(S.boss){ const p=S.boss; if(p.hid){ const w=p.t>5?Math.sin(t*22)*.09:Math.sin(t*3)*.02; p.dis.position.set(p.x,p.y); p.dis.zIndex=p.y; p.dis.rotation=w } else { const[a,b]=anim(p,p,t,0,1); p.l1.rotation=a; p.l2.rotation=b; p.node.position.set(p.x,p.y); p.node.zIndex=p.y } tag(p,!p.hid||p.t>10?ZONES[z].boss+'! Click':null,t,170) }
  hpBar();
  if((S.sayT-=1/60)<0&&!S.riot&&!S.boss){ S.sayT=1; const ps=S.people.filter(p=>p.zone===z&&vis(p.x,-60)&&!p.riot&&!p.ev), p=pick(ps); if(p){ const o=personKinds(p).filter(k=>!has(k)&&KINDS[k].tip&&offered(k)); if(o.length) bubble(p,KINDS[pick(o)].tip); else if(z>0&&stage('talk',p.rs.talk)===0) bubble(p,pick(['Blah blah','Is this deductible?','Lovely weather','Did you hear?','Who are these guys?'])); } const e=pick(S.ents.filter(e=>e.zone===z&&vis(e.x,-60)&&e.c&&!has(entKind(e))&&KINDS[entKind(e)].z<=z&&KINDS[entKind(e)].tip)); if(e&&Math.random()<.6) bubble(e,KINDS[entKind(e)].tip) }
  if(S.plane){ const a=S.plane; a.x+=11; a.n.position.set(a.x,a.y-60); if(a.x>(z+1)*W+400){ a.n.destroy({children:true}); S.plane=null } }
  marks(t,vis); hud() }

/* ---------- red "click this" tags ---------- */
function tag(p,txt,t,up=120){ if(p.tag&&p.tag.txt!==txt){ p.tag.destroy({children:true}); p.tag=null } if(!txt) return; if(!p.tag){ const n=box(),l=T(txt,16,0xffffff),g=gfx(),w=l.width/2+11; l.y=-26; g.moveTo(-9,-13).lineTo(0,2).lineTo(9,-13).fill(RED).stroke(O).roundRect(-w,-41,w*2,29,6).fill(RED).stroke(O); n.addChild(g,l); n.txt=txt; over.addChild(n); p.tag=n } p.tag.position.set(clamp(p.x,S.cam+90,S.cam+S.v.w-90),p.y-up+(reduce?0:Math.abs(Math.sin(t*6))*-9)) }
function hpBar(){ const R=S.riot&&S.riot.w<3; if(!S.hpG) over.addChild(S.hpG=gfx()); const g=S.hpG; g.clear(); if(!R) return; const q=ZONES[G.zone].hq; g.roundRect(q.x-90,q.y-196,180,20,6).fill(0xffffff).stroke({color:INK,width:4}).rect(q.x-86,q.y-192,172*Math.max(0,S.riot.hp)/100,12).fill(RED) }

/* ---------- price tags ---------- */
function rep(k){ const K=KINDS[k], z=G.zone; if(K.c==='riot') return S.riot&&S.riot.ps[0]; const inV=o=>{const x=o.x+(o.cx||0);return x>S.cam+70&&x<S.cam+S.v.w-70};
  const c=[]; for(const e of S.ents) if(e.zone===z&&e.k===k||e.zone===z&&e.c&&K.c===e.c&&entKind(e)===k) c.push(e); if(k!=='sun') for(const p of S.people) if(p.zone===z&&!p.ev&&!p.riot&&K.c&&PCH.includes(K.c)&&kindOf(K.c,p.rs[K.c])===k) c.push(p); return c.find(inV)||c[0] }
const TOPOF={window:-190,brick:-190,hole:-190,paint:-190,tent:-80,burrow:-70,plant:-80,tree:-120,sun:-30,cloud:-10,hq:-190,statue:-130,castle:-90,car:-72,horse:-112,lemon:-112,jar:-112,hotdog:-112,sandwich:-112,earth:10,star:16,bird:12,sea:70,alien:-90,stache:-100,flower:-40,crab:-46,ball:-60,rock:-48,crater:-26,dog:-54,cat:-60,baby:-56,nothing:-30};
function marks(t,vis){ let off=S.boss?[]:Object.keys(KINDS).filter(k=>offered(k)&&(!S.riot||KINDS[k].riot)); // keep the screen clear for bosses and mobs
  const m=G.money; const yes=off.filter(k=>price(k)<=m||KINDS[k].riot), no=off.filter(k=>!yes.includes(k)).sort((a,b)=>price(a)-price(b)).slice(0,3); const show=new Set([...yes.sort((a,b)=>price(b)-price(a)).slice(0,10),...no]); if(S.hover&&off.includes(S.hover)) show.add(S.hover);
  for(const k in S.marks) if(!show.has(k)){ S.marks[k].n.destroy({children:true}); delete S.marks[k] }
  const placed=[]; for(const k of show){ let o=S.marks[k], K=KINDS[k], c=price(k), ok=c<=m; if(!o){ o=S.marks[k]={n:box(),k}; over.addChildAt(o.n,0) }
    o.chk=(o.chk||0)-1; if(!o.e||o.chk<0){ o.chk=20; const st=o.e&&(o.e.zone===G.zone)&&(o.e.k===k||(o.e.c?entKind(o.e)===k:o.e.rs&&(K.riot?o.e.riot:!o.e.riot&&!o.e.ev&&kindOf(K.c,o.e.rs[K.c])===k)))&&vis(o.e.x+(o.e.cx||0),-60); if(!st) o.e=rep(k) } if(!o.e){ o.n.visible=false; continue } o.n.visible=true;
    const sig=ok+fmt(c); if(o.sig!==sig){ o.sig=sig; o.n.removeChildren().forEach(x=>x.destroy()); const a=T(K.n,17,INK), b=T(c?fmt(c):'Free',19,ok?RED:0x6b6f80), w=Math.max(a.width,b.width)/2+12, g=gfx(); a.y=-46; b.y=-24; g.moveTo(-9,-12).lineTo(0,2).lineTo(9,-12).fill(ok?GOLD:0xe4e2dc).stroke(O).roundRect(-w,-62,w*2,52,7).fill(ok?GOLD:0xe4e2dc).stroke(O); o.n.addChild(g,a,b); o.w=w; o.n.alpha=1 }
    const e=o.e; let x=e.x+(e.cx||0), y=e.y+(e.cy||0)+(e.rs?-118:TOPOF[k]||-60)-(e.h||0); if(K.riot) y-=16; y=Math.max(y,S.cy+178); for(let i=0;i<5;i++){ const h=placed.find(q=>Math.abs(q.x-x)<q.w+o.w+4&&Math.abs(q.y-y)<58); if(!h) break; y=h.y+(i%2||h.y<S.cy+290?60*(1+(i>>1)):-60) } y=Math.max(y,S.cy+178); placed.push({x,y,w:o.w}); o.x=o.x===undefined?x:o.x+(x-o.x)*.35; o.y=o.y===undefined?y:o.y+(y-o.y)*.25; o.n.position.set(o.x,o.y+(ok&&!reduce?Math.sin(t*5+x*.01)*3:0)); o.n.scale.set(1) } }

/* ---------- input ---------- */
const toWorld=ev=>({x:ev.clientX/S.v.s+S.cam,y:ev.clientY/S.v.s+S.cy});
function hit(x,y){ if(S.boss){ const p=S.boss; if(Math.abs(x-p.x)<62&&y>p.y-155&&y<p.y+22) return{boss:1} }
  for(const k in S.marks){ const o=S.marks[k]; if(o.n.visible&&Math.abs(x-o.x)<o.w+3&&y>o.y-66&&y<o.y+4) return{kind:k,x:o.e.x+(o.e.cx||0),y:o.e.y+(o.e.hy||o.e.cy||-40)} }
  let b=null,bd=1e9; for(const p of S.people){ if(p.zone!==G.zone) continue; const d=Math.hypot(x-p.x,(y-p.y+36)*.8)-(p.ev||p.riot?46:30); if(d<0&&d-(p.ev||p.riot?99:0)<bd){bd=d-(p.ev||p.riot?99:0);b={p}} } if(b) return b;
  for(const e of S.ents){ if(e.zone!==G.zone||!e.node.visible||!e.hr) continue; const d=Math.hypot(x-e.x,y-e.y-e.hy)/e.hr; if(d<1&&d<bd){bd=d;b={e}} } if(b) return b; if(G.zone===2&&y>232&&y<350) return{e:S.ents.find(e=>e.k==='sea')}; return null }
function audit(p){ p.cool=own('b3')?1.2:3; coin(p.x,p.y,Math.max(1,S.ema*.08)*(own('b1')?2:1)); float(p.x,p.y-84,'Spot audit',0xffffff,15) }
function click(x,y){ if(P.h>0) return; const h=hit(x,y); if(h){ if(h.boss){ bossHit(); return } if(h.kind){ tryTax(h.kind,h.x,h.y); return }
    if(h.p){ const p=h.p; if(p.riot&&S.riot){ if(S.riot.w<3) refund(p); return } if(p.ev){ catchEv(p); return }
      const o=personKinds(p).filter(k=>offered(k)&&price(k)<=G.money).sort((a,b)=>price(a)-price(b))[0]; if(o){ tryTax(o,p.x,p.y-40); return }
      if(!(p.cool>0)){ audit(p); if(own('b2')) S.people.filter(q=>q.zone===G.zone&&q!==p&&!q.ev&&!q.riot&&!(q.cool>0)&&Math.hypot(q.x-p.x,q.y-p.y)<170).slice(0,4).forEach(audit);  tone(400,.06) } return }
    if(h.e){ const k=entKind(h.e); if(offered(k)){ tryTax(k,h.e.x+(h.e.cx||0),h.e.y+(h.e.cy||h.e.hy)); return } if(!has(k)&&KINDS[k].z<=G.zone){ return } } }
  P.tx=x; P.ty=Math.max(462,y) }
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- hud ---------- */
let hudT=0; function hud(){ if(hudT++%5) return; const z=ZONES[G.zone],pv=G.zone?ZONES[G.zone-1].need:0,c=count(); $('money').textContent=fmt(G.money); $('ps').textContent=fmt(S.emaGot)+' a second';
  const left=Math.max(0,z.need-c),B=S.boss; $('zn').textContent=`Stop ${G.zone+1} of 4: ${z.n}`; $('zc').textContent=S.conq?'Conquered':B?`${B.hits} of ${hits()} hits`:`${Math.max(0,c-pv)} of ${z.need-pv}`; $('zb').style.width=S.conq?'100%':(B?B.hits/hits():clamp((c-pv)/(z.need-pv),0,1))*100+'%';
  $('goal').textContent=S.conq?'This place is yours. Move on when you are ready':B?`Catch ${z.boss.replace(/^The /,'the ')}`:G.zone<3?(left>0?`Tax ${left} more thing${left>1?'s':''} to flush out ${z.boss.replace(/^The /,'the ')}`:'They are coming out'):G.won?'You own everything':left>1?`Tax the last ${left} things there are`:'Only one thing is left to tax: nothing';
  const R=S.riot; $('al').textContent=G.anger>75&&!R?'Revolt soon':'Anger'; $('ab').style.width=(R?100:G.anger)+'%'; $('anger').className='panel'+(G.anger>75||R?' hot':'');
  $('alert').hidden=!R; $('news').hidden=!!R; if(R){ const f=R.w<3; $('at').textContent=R.w>=4?'They are protesting. Protesting is taxed!':f?'Click the rioters to send them home':'A protest with nothing to hold'; $('ad').textContent=R.w>=4?'Every protester is paying you':f?(R.k?`If your office breaks, you lose the ${KINDS[R.k].n.toLowerCase()} tax`:'Protect your office'):`They can't hurt you. Tax protesting for ${fmt(price('protest'))}`; $('aw').hidden=!f; $('ah').style.width=Math.max(0,R.hp)+'%' }
  $('go').hidden=!S.conq||S.paused; if(S.conq) $('go').textContent='Invade '+ZONES[G.zone+1].n.replace(/^The /,'the ');
  const rd=Object.keys(TREE).filter(canBuy).length; $('upBtn').className='panel big'+(rd?' ready':''); $('upN').textContent=rd?`${rd} ready to buy`:'Save up for more';
  const n0=count(); $('upBtn').hidden=n0<3; $('deskBtn').hidden=!own('k1'); $('anger').style.visibility=n0<4?'hidden':''; if(!own('k1')) $('desk').hidden=true;
  if(n0>=3&&!G.seen.up){ G.seen.up=1; news('Upgrades unlocked. Each one tells you what it does',true) }
  if(n0>=4&&!G.seen.anger){ G.seen.anger=1; news('New taxes make people angry. Watch the bar at the top right',true) }
  if(!$('desk').hidden){ const off=Object.keys(KINDS).filter(offered).sort((a,b)=>price(a)-price(b)), sg=off.map(k=>k+fmt(price(k))+(price(k)<=G.money)).join(); if(sg!==S.dsig){ S.dsig=sg; $('dlist').innerHTML=off.map(k=>`<button data-k="${k}" class="${price(k)<=G.money?'can':''}"><span>${KINDS[k].n}${KINDS[k].i>0&&!KINDS[k].riot?'<small>New dodge</small>':''}</span><b>${price(k)?fmt(price(k)):'Free'}</b></button>`).join('')||'<p>Nothing to tax right now</p>' } }
  if(newsT>0&&(newsT-=5/60)<=0){ $('news').className=''; const off=Object.keys(KINDS).filter(k=>offered(k)&&!KINDS[k].riot).sort((a,b)=>price(a)-price(b)); const d=off.find(k=>KINDS[k].i>0); $('news').textContent=S.conq?'This place is yours. Keep taxing or move on':!has('lemon')?'Click the lemonade stand to tax it':!has('walk')?'Money flies to your office by itself. Click people for a spot audit':S.boss?(S.boss.hid?'Look for scenery with eyes and a top hat':'Click '+ZONES[G.zone].boss):G.anger>75?'People are furious. Wait a bit before the next tax, or face a revolt':d?`New dodge: ${KINDS[d].n.toLowerCase()}. Tax it for ${fmt(price(d))}`:off[0]?`Next up: tax ${KINDS[off[0]].n.toLowerCase()} for ${fmt(price(off[0]))}`:'' ; newsT=3 } }

/* ---------- save ---------- */
const KEY='tax-everything-1'; // saves from the first version have no tree, see boot
 function save(){ if(S.sim||!G.started) return; try{localStorage.setItem(KEY,JSON.stringify(G))}catch{} } function load(){ try{return JSON.parse(localStorage.getItem(KEY))}catch{return null} }
function reset(g){ G=g; for(const a of S.agents) a.n.destroy({children:true}); S.agents=[]; for(const c of S.coins) c.n.destroy(); S.coins=[]; S.riot=null; dropBoss(); S.conq=false; S.bombT=15; S.ema=S.emaGot=0; S.evT=20; for(const p of S.people){p.riot=0;p.ev=0} for(const e of S.ents) if(e.flag){ e.flag=0; e.sig=-1 } for(const Z of ZONES) for(const n of Z.flags){ n.visible=false; n.scale.set(0) }; while(S.agents.length<troops()) addAgent(false); for(const e of S.ents) if(e.zone<G.zone&&e.c==='home') e.flag=1; if(G.started&&G.beat>G.zone&&G.zone<3) conquer(); else if(G.started&&!S.sim) setTimeout(checkBoss,4000) }
const JUMP=[[0,''],[1500,'a1 b1 p1 c1 k1 a2'],[25000,'a1 b1 p1 c1 k1 a2 b2 p2 e1 a3 b3 c2 p3 a4'],[400000,'a1 b1 p1 c1 k1 a2 b2 p2 e1 a3 b3 c2 p3 a4 c3 p4 e2 a5 b4 c4']];
const treeFor=i=>Object.fromEntries(JUMP[i][1].split(' ').filter(Boolean).map(n=>[n,1]));
function jump(i){ const j=JUMP[i],g=fresh(); g.zone=i; g.money=j[0]; g.tree=treeFor(i); g.beat=i; g.seen=G&&G.seen||{}; g.started=1; if(i){ const need=ZONES[i-1].need; MAIN.filter(k=>KINDS[k].z<i).sort((a,b)=>KINDS[a].p-KINDS[b].p).filter(k=>!KINDS[k].c||true).slice(0,need).forEach(k=>g.taxed[k]=-99) } reset(g); arrive(); for(const b of['menuBox','intro','end','treeBox','riotBox']) $(b).hidden=true; S.paused=false; save() }

/* ---------- boot ---------- */
(async()=>{ await Promise.race([document.fonts.load('20px "Bowlby One"').catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);
  await app.init({resizeTo:window,background:0x7fd6e8,antialias:true,resolution:Math.min(devicePixelRatio||1,2),autoDensity:true,preference:'webgl'}); $('stage').append(app.canvas); app.stage.addChild(world); world.addChild(back,main,over);
  const cg=gfx(); cg.circle(0,0,24).fill(GOLD).stroke({color:INK,width:5}).circle(0,0,15).stroke({color:0xd98e12,width:3}).rect(-3,-10,6,20).fill(0xd98e12); coinTex=app.renderer.generateTexture({target:cg,resolution:2});
  G=fresh(); Object.assign(P,{x:780,y:560,h:0,tx:null,face:1}); for(let i=0;i<4;i++) buildZone(i); ZONES[0].hq.h=1300; S.cam=0;
  $('tree').innerHTML='<svg></svg><div class="root big">Tax office</div>'; let sel='a1';
  const drawTree=()=>{ $('treeCash').textContent=fmt(G.money); for(const n in TREE){ const N=TREE[n],b=$('n-'+n),open=!N.from||own(N.from); b.className='nd '+(own(n)?'own':canBuy(n)?'can':open?'open':'')+(n===sel?' sel':''); b.lastElementChild.textContent=own(n)?'Bought':fmt(N.p) }
    const N=TREE[sel]; $('idesc').innerHTML=`<b>${N.n}</b><br>${N.d}`; $('buy').disabled=!canBuy(sel); $('buy').textContent=own(sel)?'Bought':N.from&&!own(N.from)?`Needs ${TREE[N.from].n}`:`Buy for ${fmt(N.p)}`;
    const R=$('tree').getBoundingClientRect(),mid=e=>{const q=e.getBoundingClientRect();return[q.x+q.width/2-R.x,q.y-R.y,q.bottom-R.y]}; $('tree').firstElementChild.innerHTML=Object.keys(TREE).map(n=>{ const N=TREE[n],[x,y]=mid($('n-'+n)),par=N.from?mid($('n-'+N.from)):mid($('tree').children[1]); const px=N.from?par[0]:clamp(x,par[0]-R.width*.27,par[0]+R.width*.27); return `<path d="M${px} ${par[2]}V${(par[2]+y)/2}H${x}V${y}" fill="none" stroke="${own(n)?'#2f9e57':'#1c2238'}" stroke-width="4"/>` }).join('') };
  for(const n in TREE){ const N=TREE[n],b=document.createElement('button'); b.id='n-'+n; b.style.gridArea=`${N.y+1}/${N.x+1}`; b.innerHTML=`${N.n}<span></span>`; b.onclick=()=>{ if(sel===n) buyNode(n); sel=n; drawTree() }; b.onpointerenter=e=>{ if(e.pointerType==='mouse'){ sel=n; drawTree() } }; $('tree').append(b) }
  $('deskBtn').onclick=()=>{ $('desk').hidden=!$('desk').hidden; S.dsig='' }; $('deskX').onclick=()=>$('desk').hidden=true;
  $('dlist').onpointerdown=e=>{ const b=e.target.closest('button'); if(!b||S.paused) return; const k=b.dataset.k; if(!offered(k)) return; const m=rep(k); tryTax(k,m?m.x+(m.cx||0):P.x,m?m.y+(m.hy||-40):P.y) };
  $('dlist').onkeydown=e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); $('dlist').onpointerdown(e) } };
  $('buy').onclick=()=>{ buyNode(sel); drawTree() }; $('upBtn').onclick=()=>{ $('treeBox').hidden=false; S.paused=true; const c=Object.keys(TREE).filter(canBuy)[0]; if(c) sel=c; drawTree() }; $('treeClose').onclick=()=>{ $('treeBox').hidden=true; S.paused=false }; addEventListener('resize',()=>{ if(!$('treeBox').hidden) drawTree() });
  $('riotOk').onclick=()=>{ $('riotBox').hidden=true; S.paused=false };
  ZONES.forEach((z,i)=>{ const b=document.createElement('button'); b.className='panel'; b.textContent=i?z.n:'New game'; b.onclick=()=>jump(i); $('jumps').append(b) });
  const s=load(); if(s&&s.started&&s.taxed){ if(!s.tree){ s.tree=treeFor(s.zone); s.beat=s.zone; delete s.up; delete s.rate } $('resume').hidden=false; $('start').textContent='New invasion'; $('resume').onclick=()=>{ boot(); reset(Object.assign(fresh(),s)); arrive(); $('intro').hidden=true; S.paused=false } }
  const boot=()=>{ try{AC=AC||new(window.AudioContext||webkitAudioContext)();AC.resume()}catch{} };
  $('start').onclick=()=>{ boot(); jump(0) }; $('again').onclick=()=>jump(0); $('keep').onclick=()=>{ $('end').hidden=true; S.paused=false }; $('go').onclick=invade;
  $('menu').onclick=()=>{ boot(); $('menuBox').hidden=false; S.paused=true }; $('close').onclick=()=>{ $('menuBox').hidden=true; S.paused=!$('intro').hidden };
  const spk=()=>$('snd').innerHTML=`<svg viewBox="0 0 24 24" fill="#1c2238" stroke="#1c2238" stroke-width="2.5" stroke-linecap="round"><path d="M3 9h4l5-4v14l-5-4H3z"/>${mute?'<path d="M16 9l5 6M21 9l-5 6"/>':'<path fill="none" d="M16 9q3 3 0 6M19 6q5 6 0 12"/>'}</svg>`; spk(); $('snd').onclick=()=>{ mute=!mute; spk() };
  const cv=app.canvas; cv.addEventListener('pointerdown',e=>{ if(S.paused) return; const p=toWorld(e); click(p.x,p.y) }); cv.addEventListener('pointermove',e=>{ if(S.paused||e.pointerType!=='mouse') return; const p=toWorld(e),h=hit(p.x,p.y); S.hover=h?h.boss?null:h.kind||(h.e?entKind(h.e):personKinds(h.p).filter(offered).sort((a,b)=>price(a)-price(b))[0]):null; cv.style.cursor=h?'pointer':'crosshair' });
  const map={ArrowLeft:'a',ArrowRight:'d',ArrowUp:'w',ArrowDown:'s',KeyA:'a',KeyD:'d',KeyW:'w',KeyS:'s'}; const key=v=>e=>{ if(e.target.tagName==='INPUT'&&e.code.startsWith('Arrow')) return; const k=map[e.code]; if(k){ S.keys[k]=v; if(e.code.startsWith('Arrow')) e.preventDefault() } }; addEventListener('keydown',key(1)); addEventListener('keyup',key(0)); addEventListener('blur',()=>S.keys={});
  app.ticker.add(tk=>{ if(S.sim) return; const dt=Math.min(.05,tk.deltaMS/1000); if(!S.paused) step(dt); render(performance.now()/1000) }); window.READY=1;
})();
