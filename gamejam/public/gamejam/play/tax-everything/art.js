// All drawing. Everything is PixiJS Graphics, origin at the feet, y goes up as negative.
const INK=0x1c2238, RED=0xd92b2b, PAPER=0xfff4d9, GOLD=0xffc93c;
const pick=a=>a[Math.random()*a.length|0], rnd=(a,b)=>a+Math.random()*(b-a);
const O={color:INK,width:3,join:'round',cap:'round'}, thin={color:INK,width:2.5,cap:'round',join:'round'};
const gfx=()=>new PIXI.Graphics(), box=()=>new PIXI.Container();
const SKIN=[0xf6cfa8,0xd99a6c,0x9b6243,0xffdcbd,0x70452f], SHIRT=[0xff7b54,0x3f8efc,0x8a5cf6,0x19b394,0xffb52e,0xf05d9b,0x5a6acf], HAIR=[0x3b2a20,0x7a4a24,0xe0a63a,0x222222,0xb8452b,0xdcdcdc];
const shadow=(g,w)=>g.ellipse(0,0,w,w*.32).fill({color:0x101430,alpha:.2});

function makePerson(p){
  const n=p.node=box(); p.sh=shadow(gfx(),19); p.b=box(); p.l1=gfx(); p.l2=gfx(); p.g=gfx(); p.b.addChild(p.l1,p.l2,p.g);
  n.addChild(p.sh,p.b); p.skin=pick(SKIN); p.shirt=pick(SHIRT); p.hair=pick(HAIR); p.long=Math.random()<.45;
  for(const l of[p.l1,p.l2]) l.roundRect(-4,0,8,17,3).fill(0x3a4470).stroke(thin);
  p.l1.position.set(-6,-17); p.l2.position.set(6,-17); p.sig='';
}
// s = {mood,sun,air,talk,sack,wpn,suit}
function drawPerson(p,s){
  const g=p.g; g.clear(); const sk=s.air===1?0x5fa8f5:s.talk===1?0xffffff:p.skin;
  if(s.sack) g.circle(-19,-36,16).fill(0xb98a4b).stroke(O).rect(-24,-55,10,6).fill(0xb98a4b).stroke(thin).moveTo(-15,-41).lineTo(-22,-39).lineTo(-16,-34).lineTo(-23,-31).stroke({color:0x2f7d3a,width:3});
  g.roundRect(-13,-42,26,28,8).fill(s.suit?0xf3f3fa:s.talk===1?0xffffff:p.shirt).stroke(O);
  if(s.talk===1&&!s.suit) g.rect(-12,-37,24,4).rect(-12,-29,24,4).fill(INK);
  if(p.long) g.roundRect(-17,-70,34,34,12).fill(p.hair).stroke(O);
  g.circle(0,-56,16).fill(sk).stroke(O);
  if(s.air===1) g.circle(-12,-50,6).circle(12,-50,6).fill(sk);
  g.moveTo(-16,-58).quadraticCurveTo(-15,-76,2,-75).quadraticCurveTo(17,-73,16,-58).quadraticCurveTo(4,-68,-16,-58).fill(p.hair).stroke(thin);
  g.circle(-5,-56,2.4).circle(7,-56,2.4).fill(INK);
  if(s.wpn>=0){ g.moveTo(-10,-63).lineTo(-2,-60).moveTo(12,-63).lineTo(4,-60).stroke(thin); g.ellipse(1,-47,5,4).fill(0x7b1c1c).stroke(thin)}
  else if(s.air===1) g.circle(1,-48,2.5).stroke(thin);
  else if(s.mood===1) g.moveTo(-5,-46).quadraticCurveTo(1,-53,7,-46).stroke(thin);
  else g.moveTo(-5,-50).quadraticCurveTo(1,-43,7,-50).stroke(thin);
  if(s.suit) g.circle(0,-57,22).fill({color:0xbfe9ff,alpha:.3}).stroke(O);
  if(s.rich){ g.circle(7,-56,7).stroke({color:GOLD,width:3}).moveTo(13,-52).lineTo(16,-40).stroke({color:GOLD,width:2}); g.rect(-20,-76,40,6).rect(-13,-100,26,25).fill(INK).rect(-13,-82,26,6).fill(GOLD); g.moveTo(-8,-49).quadraticCurveTo(0,-54,1,-49).quadraticCurveTo(4,-54,12,-49).stroke({color:0xffffff,width:4}); }
  if(s.sack) g.rect(-15,-61,30,8).fill(INK).circle(-5,-57,2).circle(7,-57,2).fill(0xffffff);
  if(s.sun===1){ g.moveTo(16,-30).lineTo(16,-92).stroke(O); g.moveTo(-26,-88).quadraticCurveTo(16,-134,58,-88).quadraticCurveTo(48,-94,37,-88).quadraticCurveTo(26,-94,16,-88).quadraticCurveTo(4,-94,-6,-88).quadraticCurveTo(-16,-94,-26,-88).fill(p.shirt===0xff7b54?0x3f8efc:0xf05d9b).stroke(O)}
  if(s.sun===2){ g.ellipse(0,-70,46,11).fill(0xe9bd5b).stroke(O); g.roundRect(-15,-93,30,24,9).fill(0xe9bd5b).stroke(O).rect(-14,-77,28,6).fill(RED)}
  if(s.wpn>=0){ g.moveTo(20,-12).lineTo(20,-84).stroke({color:0x6b4423,width:5});
    if(s.wpn===0) g.moveTo(11,-98).lineTo(11,-84).lineTo(29,-84).lineTo(29,-98).moveTo(20,-98).lineTo(20,-84).stroke({color:0x4b5268,width:4});
    if(s.wpn===1) g.moveTo(10,-84).quadraticCurveTo(8,-100,21,-114).quadraticCurveTo(34,-98,30,-84).fill(0xff8a1f).stroke(thin).circle(20,-90,5).fill(GOLD);
    if(s.wpn>=2) g.rect(-6,-122,52,38).fill(0xffffff).stroke(O).moveTo(4,-93).lineTo(4,-112).lineTo(17,-93).lineTo(17,-112).stroke({color:RED,width:4}).circle(32,-103,8).stroke({color:RED,width:4}); }
  g.circle(-15,-30,4.5).circle(15,-30,4.5).fill(sk).stroke(thin);
}
function drawDog(e,s){ const g=e.g; g.clear(); const c=e.col;
  g.moveTo(-18,-20).quadraticCurveTo(-30,-26,-27,-38).stroke({color:INK,width:8,cap:'round'}).moveTo(-18,-20).quadraticCurveTo(-30,-26,-27,-38).stroke({color:c,width:4,cap:'round'});
  for(const x of[-13,-5,8,15]) g.roundRect(x-3,-12,6,12,2).fill(c).stroke(thin);
  g.roundRect(-20,-28,40,19,9).fill(c).stroke(O); g.circle(22,-32,13).fill(c).stroke(O);
  g.ellipse(30,-28,8,6).fill(0xfff1dc).stroke(thin).circle(35,-31,3).fill(INK).circle(23,-36,2.4).fill(INK);
  if(s===0) g.ellipse(13,-34,5,11).fill(0x5a3a22).stroke(thin);
  if(s===1) g.moveTo(11,-41).lineTo(12,-57).lineTo(21,-46).fill(0xff9ecb).stroke(thin).moveTo(23,-46).lineTo(31,-57).lineTo(33,-41).fill(0xff9ecb).stroke(thin).moveTo(30,-26).lineTo(45,-30).moveTo(30,-25).lineTo(45,-23).stroke({color:INK,width:1.8});
  if(s===3){ g.moveTo(-24,-16).lineTo(24,-16).lineTo(17,8).lineTo(-17,8).closePath().fill(0xc4633a).stroke(O); for(const[x,y]of[[-22,-44],[-8,-56],[8,-60]]) g.moveTo(0,-18).quadraticCurveTo(x-6,y+16,x,y).quadraticCurveTo(x+12,y+18,0,-18).fill(0x35a35a).stroke(thin) }
  if(s===2) g.moveTo(26,-46).quadraticCurveTo(8,-52,8,-34).quadraticCurveTo(8,-20,20,-20).quadraticCurveTo(13,-32,26,-46).fill(0xff9ecb).stroke(thin).circle(37,-24,5).fill(0x7cd4ff).stroke(thin).roundRect(-21,-24,20,17,6).fill(0xffffff).stroke(thin);
}
function win(g,x,y,w,h,look){ // 0 glass, 1 bricked up, 2 smashed hole, 3 a crooked painting of a window
  if(look===2){ const p=[[.05,.1],[.3,-.06],[.52,.08],[.8,-.05],[1.05,.2],[.94,.5],[1.08,.85],[.7,1.06],[.45,.94],[.12,1.07],[-.07,.7],[.06,.42]]; p.forEach(([a,b],i)=>g[i?'lineTo':'moveTo'](x+a*w,y+b*h)); g.closePath().fill(0x2a2438).stroke(O); g.circle(x+w*.38,y+h*.55,3).circle(x+w*.66,y+h*.55,3).fill(0xffffff); return }
  if(look===3){ g.moveTo(x-3,y+4).lineTo(x+w+1,y-4).lineTo(x+w+4,y+h-3).lineTo(x+1,y+h+4).closePath().fill(0x9fe0ff).stroke({color:0xf05d9b,width:5}).moveTo(x+w/2-2,y+1).lineTo(x+w/2+3,y+h).moveTo(x,y+h/2+3).lineTo(x+w+2,y+h/2-3).stroke({color:0xf05d9b,width:3}).moveTo(x+4,y+h).lineTo(x+3,y+h+9).moveTo(x+w-3,y+h-2).lineTo(x+w-3,y+h+12).stroke({color:0xf05d9b,width:3,cap:'round'}); return }
  if(!look){g.rect(x,y,w,h).fill(0xaee6ff).stroke(O).moveTo(x+w/2,y).lineTo(x+w/2,y+h).moveTo(x,y+h/2).lineTo(x+w,y+h/2).stroke(thin); return }
  g.rect(x,y,w,h).fill(0xb5523b).stroke(O); for(let i=1;i<4;i++) g.moveTo(x,y+h*i/4).lineTo(x+w,y+h*i/4).stroke({color:0xf0c9ae,width:2}); for(let i=0;i<4;i++) g.moveTo(x+w*(i%2?.33:.6),y+h*i/4).lineTo(x+w*(i%2?.33:.6),y+h*(i+1)/4).stroke({color:0xf0c9ae,width:2}); }
function drawHouse(e,s){ const g=e.g; g.clear(); const c=e.col,b=Math.min(s,3);
  if(e.style==='house'){ g.rect(38,-178,20,40).fill(0xa24a3a).stroke(O); g.rect(-72,-98,144,98).fill(c).stroke(O); g.moveTo(-90,-94).lineTo(-46,-162).lineTo(46,-162).lineTo(90,-94).closePath().fill(e.roof).stroke(O); g.roundRect(-16,-58,32,58,4).fill(0x7a4a2c).stroke(O).circle(9,-28,3).fill(GOLD); win(g,-60,-74,32,34,b); win(g,28,-74,32,34,b); win(g,-15,-146,30,30,b); }
  if(e.style==='tower'){ const h=e.th; g.rect(-66,-h,132,h).fill(c).stroke(O).rect(-74,-h-10,148,14).fill(e.roof).stroke(O); for(let y=-h+18;y<-70;y+=44) for(const x of[-52,-14,24]) win(g,x,y,28,28,b); g.rect(-50,-46,100,46).fill(0x39425f).stroke(O).rect(-58,-58,116,14).fill(e.roof).stroke(O); }
  if(e.style==='hut'){ g.rect(-46,-84,92,84).fill(0xffffff).stroke(O); for(const x of[-46,-8,30]) g.rect(x,-83,16,82).fill(c); g.rect(-46,-84,92,84).stroke(O).moveTo(-58,-80).lineTo(0,-130).lineTo(58,-80).closePath().fill(e.roof).stroke(O); win(g,-17,-72,34,30,b); }
  if(e.style==='dome'){ g.moveTo(-84,0).quadraticCurveTo(-80,-110,0,-112).quadraticCurveTo(80,-110,84,0).closePath().fill(0xe9ecf7).stroke(O).rect(-88,-8,176,12).fill(e.roof).stroke(O).roundRect(-17,-50,34,50,12).fill(0x59607f).stroke(O); win(g,-58,-62,28,28,b); win(g,30,-62,28,28,b); }
  if(s===5) g.ellipse(34,20,54,22).fill(0x8a5a34).stroke(O).ellipse(34,14,30,11).fill(0x2a2438).stroke(thin).moveTo(66,14).lineTo(66,-32).lineTo(84,-32).stroke({color:INK,width:13,join:'round'}).moveTo(66,14).lineTo(66,-32).lineTo(82,-32).stroke({color:0x8d93a8,width:7,join:'round'}).circle(26,12,3).circle(40,12,3).fill(0xffffff);
  if(s===4) g.moveTo(-12,34).lineTo(34,-34).lineTo(80,34).closePath().fill(0xff9d2e).stroke(O).moveTo(22,34).lineTo(34,-10).lineTo(46,34).closePath().fill(INK);
  if(e.flag) g.moveTo(-60,-90).lineTo(-60,-200).stroke({color:INK,width:5}).moveTo(-60,-200).quadraticCurveTo(-35,-212,-14,-198).lineTo(-14,-164).quadraticCurveTo(-35,-176,-60,-164).closePath().fill(0xffffff).stroke(O);
}
const DRAW={
  tree(g,e){ shadow(g,34); g.rect(-7,-38,14,38).fill(0x8a5a34).stroke(O); if(e.palm){ g.clear(); shadow(g,30); g.moveTo(-6,0).quadraticCurveTo(-14,-60,6,-110).lineTo(16,-108).quadraticCurveTo(2,-60,10,0).closePath().fill(0xb07a45).stroke(O); for(const[a,b]of[[-60,-96],[-48,-136],[72,-92],[66,-138],[10,-160]]) g.moveTo(10,-108).quadraticCurveTo((a+10)/2,b-24,a,b+14).quadraticCurveTo((a+10)/2+4,b+8,10,-108).fill(0x35a35a).stroke(thin)} else g.circle(-20,-58,24).circle(20,-58,24).circle(0,-84,30).fill(0x2f9e57).stroke(O).circle(0,-64,26).fill(0x2f9e57).circle(-8,-92,7).fill(0x56c178); },
  flower(g){ for(const[x,y,c]of[[-16,0,0xff5d8f],[0,8,0xffd23f],[17,-2,0xffffff]]){ g.moveTo(x,y).lineTo(x,y-20).stroke({color:0x2f7d3a,width:4}); for(let i=0;i<5;i++) g.circle(x+Math.cos(i*1.257)*7,y-24+Math.sin(i*1.257)*7,5.5).fill(c).stroke({color:INK,width:1.5}); g.circle(x,y-24,4).fill(0xf08a1d)} },
  bird(g){ g.moveTo(-26,-8).quadraticCurveTo(-14,-24,0,-4).quadraticCurveTo(14,-24,26,-8).quadraticCurveTo(12,-10,0,8).quadraticCurveTo(-12,-10,-26,-8).fill(0xffffff).stroke(O) },
  cloud(g){ g.circle(-38,0,24).circle(-8,-16,32).circle(30,-4,28).roundRect(-60,-2,118,26,13).stroke({color:INK,width:6}).fill(0xffffff); },
  sun(g){ for(let i=0;i<12;i++){const a=i*Math.PI/6;g.moveTo(Math.cos(a)*52,Math.sin(a)*52).lineTo(Math.cos(a)*68,Math.sin(a)*68).stroke({color:GOLD,width:9,cap:'round'})} g.circle(0,0,44).fill(GOLD).stroke(O).circle(-14,-6,4).circle(14,-6,4).fill(INK).moveTo(-14,10).quadraticCurveTo(0,24,14,10).stroke(O) },
  statue(g){ shadow(g,44); g.rect(-38,-34,76,34).fill(0x8d93a8).stroke(O); g.moveTo(-20,-34).lineTo(-14,-96).lineTo(14,-96).lineTo(20,-34).closePath().fill(0x6fbfa4).stroke(O).circle(0,-112,17).fill(0x6fbfa4).stroke(O).moveTo(12,-90).lineTo(40,-126).stroke({color:INK,width:12,cap:'round'}).moveTo(12,-90).lineTo(40,-126).stroke({color:0x6fbfa4,width:6,cap:'round'}) },
  castle(g){ shadow(g,42); g.rect(-34,-34,68,34).fill(0xe2ad4d).stroke(O); for(const x of[-42,0,42]) g.rect(x-13,-56,26,56).fill(0xefc065).stroke(O).rect(x-15,-66,8,12).rect(x-4,-66,8,12).rect(x+7,-66,8,12).fill(0xefc065).stroke(thin); g.moveTo(0,-66).lineTo(0,-96).stroke(O).moveTo(0,-96).lineTo(24,-88).lineTo(0,-80).fill(RED).stroke(thin) },
  ball(g){ g.circle(0,-22,22).fill(0xffffff).moveTo(0,-44).quadraticCurveTo(-26,-22,0,0).quadraticCurveTo(-8,-22,0,-44).fill(RED).moveTo(0,-44).quadraticCurveTo(26,-22,0,0).quadraticCurveTo(10,-22,0,-44).fill(0x3f8efc).circle(0,-22,22).stroke(O) },
  crab(g){ shadow(g,26); for(const s of[-1,1]){ for(let i=0;i<3;i++) g.moveTo(s*14,-10).lineTo(s*(26+i*3),-2-i*5).stroke(O); g.circle(s*28,-30,9).fill(0xff5a3c).stroke(O).moveTo(s*6,-24).lineTo(s*7,-34).stroke(O).circle(s*7,-36,4).fill(0xffffff).stroke(thin)} g.ellipse(0,-15,21,13).fill(0xff5a3c).stroke(O) },
  crater(g){ g.ellipse(0,0,64,25).fill(0x8d88a8).stroke(O).ellipse(0,5,48,16).fill(0x6e698c) },
  rock(g){ shadow(g,32); g.moveTo(-30,0).lineTo(-24,-28).lineTo(-4,-42).lineTo(20,-32).lineTo(31,0).closePath().fill(0xdedbea).stroke(O).moveTo(-4,-42).lineTo(2,-20).lineTo(20,-32).stroke(thin) },
  star(g){ for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?8:19; g[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)} g.closePath().fill(0xffe98a).stroke(O) },
  earth(g){ g.circle(0,0,56).fill(0x2f86e8).moveTo(-40,-26).quadraticCurveTo(-10,-50,4,-26).quadraticCurveTo(-4,2,-22,8).quadraticCurveTo(-46,0,-40,-26).fill(0x4cc06a).moveTo(8,8).quadraticCurveTo(40,-4,42,18).quadraticCurveTo(24,46,6,38).closePath().fill(0x4cc06a).circle(0,0,56).stroke(O) },
  hq(g){ shadow(g,110); g.rect(-92,-104,184,104).fill(PAPER).stroke({color:INK,width:4}); for(const x of[-78,-42,24,60]) g.rect(x,-96,18,82).fill(0xffffff).stroke(O); g.roundRect(-18,-60,36,60,4).fill(INK); g.rect(-104,-14,70,14).rect(34,-14,70,14).fill(0xe6d3a8).stroke(O); g.moveTo(-110,-104).lineTo(0,-166).lineTo(110,-104).closePath().fill(RED).stroke({color:INK,width:4}); g.moveTo(0,-160).lineTo(0,-240).stroke({color:INK,width:6}).moveTo(0,-240).lineTo(66,-226).lineTo(0,-200).closePath().fill(RED).stroke(O) },
  sea(g){ g.rect(0,0,1600,120).fill(0x2aa7cf); for(let i=0;i<36;i++){const x=rnd(20,1560),y=rnd(12,100);g.moveTo(x,y).quadraticCurveTo(x+10,y-7,x+20,y).quadraticCurveTo(x+30,y-7,x+40,y).stroke({color:0xbdf0ff,width:3})} g.moveTo(0,120); for(let x=0;x<=1600;x+=40) g.quadraticCurveTo(x-20,136,x,118); g.stroke({color:0xffffff,width:8}) },
  nothing(){},
};
function drawStand(e,s){ const g=e.g; g.clear(); shadow(g,54);
  const c=e.food?RED:0xffd23f; g.rect(-46,-94,6,94).rect(40,-94,6,94).fill(0xffffff).stroke(thin); g.rect(-50,-42,100,42).fill(e.food?0xd8dceb:0xc98a4b).stroke(O);
  for(let i=0;i<5;i++) g.moveTo(-58+i*23.2,-104).lineTo(-34.8+i*23.2,-104).lineTo(-34.8+i*23.2,-80).quadraticCurveTo(-46.4+i*23.2,-70,-58+i*23.2,-80).closePath().fill(i%2?0xffffff:c).stroke(thin);
  if(e.food){ g.circle(-28,0,12).circle(28,0,12).fill(0x39425f).stroke(O); g.roundRect(-26,-60,52,16,8).fill(0xe8ab56).stroke(O).roundRect(-30,-66,60,10,5).fill(0xc8442c).stroke(thin)}
  else if(s===0) g.roundRect(-14,-66,24,24,4).fill(0xfff06b).stroke(O).circle(16,-54,6).stroke(O);
  else g.roundRect(-14,-70,28,28,6).fill({color:0xdff6ff,alpha:.9}).stroke(O).circle(-4,-50,5).circle(5,-49,5).fill(GOLD).stroke(thin);
}
function drawCar(e,s){ const g=e.g; g.clear(); shadow(g,60);
  if(s===0){ g.moveTo(-34,-34).lineTo(-22,-62).lineTo(22,-62).lineTo(38,-34).fill(0xaee6ff).stroke(O).moveTo(0,-62).lineTo(0,-34).stroke(O).roundRect(-64,-38,128,30,10).fill(e.col).stroke(O).circle(58,-26,5).fill(GOLD); for(const x of[-34,36]) g.circle(x,-9,13).fill(INK).circle(x,-9,5).fill(0xd8dceb)}
  else { for(const x of[-34,-20,20,33]) g.rect(x-5,-30,10,30).fill(e.hc).stroke(O); g.roundRect(-46,-66,92,40,18).fill(e.hc).stroke(O).moveTo(28,-54).lineTo(48,-104).lineTo(66,-100).lineTo(82,-82).lineTo(74,-72).lineTo(60,-78).lineTo(46,-36).closePath().fill(e.hc).stroke(O).circle(62,-90,3).fill(INK).moveTo(30,-60).quadraticCurveTo(30,-96,50,-110).stroke({color:0x3b2a20,width:8}).moveTo(-46,-56).quadraticCurveTo(-68,-46,-62,-18).stroke({color:0x3b2a20,width:8,cap:'round'}); g.roundRect(-64,-36,26,16,3).fill(0xffffff).stroke(thin)}
}
function drawAlien(e,s){ const g=e.g; g.clear(); shadow(g,22); g.roundRect(-12,-32,24,30,9).fill(s?0x39425f:0x54c96a).stroke(O).ellipse(0,-50,24,19).fill(0x6fe085).stroke(O);
  for(const[x,y]of[[-12,-54],[-4,-46],[5,-54],[13,-46]]) g.circle(x,y,4.5).fill(0xffffff).stroke(thin).circle(x+1,y,1.8).fill(INK);
  if(s) g.moveTo(0,-38).quadraticCurveTo(-8,-46,-20,-34).quadraticCurveTo(-8,-32,0,-36).quadraticCurveTo(8,-32,20,-34).quadraticCurveTo(8,-46,0,-38).fill(0x3b2a20).stroke(thin).rect(-20,-70,40,5).rect(-12,-86,24,18).fill(INK).moveTo(0,-30).lineTo(-4,-14).lineTo(0,-10).lineTo(4,-14).fill(RED);
  else g.moveTo(-10,-67).lineTo(-16,-80).moveTo(10,-67).lineTo(16,-80).stroke(O).circle(-16,-82,4).circle(16,-82,4).fill(GOLD).stroke(thin);
}
function makeTrooper(boss){ const n=box(); n.sh=shadow(gfx(),20); const b=n.b=box(); n.l1=gfx(); n.l2=gfx();
  for(const l of[n.l1,n.l2]) l.roundRect(-4.5,0,9,17,3).fill(INK).stroke(thin); n.l1.position.set(-6,-17); n.l2.position.set(6,-17);
  const g=gfx(); g.roundRect(-14,-43,28,29,7).fill(boss?0x262e4f:0x59658e).stroke(O).moveTo(-6,-43).lineTo(0,-34).lineTo(6,-43).fill(0xffffff).moveTo(0,-36).lineTo(-4,-22).lineTo(0,-17).lineTo(4,-22).closePath().fill(RED);
  g.circle(0,-56,15).fill(0xf6cfa8).stroke(O).moveTo(-19,-58).quadraticCurveTo(-17,-80,0,-80).quadraticCurveTo(17,-80,19,-58).closePath().fill(boss?RED:0x6d7f4e).stroke(O).rect(-6,-74,12,9).fill(PAPER);
  g.roundRect(-10,-57,9,7,2).roundRect(3,-57,9,7,2).fill(0xffffff).stroke(thin).moveTo(-4,-46).lineTo(6,-46).stroke(thin);
  if(boss) g.roundRect(13,-34,26,9,4).fill(0x262e4f).stroke(thin).circle(38,-30,6).fill(0xf6cfa8).stroke(thin).roundRect(33,-62,11,30,5).fill(0xb06a35).stroke(O).circle(38,-64,9).fill(0xb06a35).stroke(O).rect(20,-26,37,13).fill(0xb06a35).stroke(O).rect(18,-13,41,8).fill(RED).stroke(O); // a rubber stamp
  else g.roundRect(10,-26,24,18,3).fill(0x8a5a34).stroke(O).rect(18,-30,8,5).stroke(thin);
  n.ch=gfx(); n.ch.moveTo(-44,-128).lineTo(0,-50).lineTo(44,-128).moveTo(0,-50).lineTo(0,-130).stroke({color:INK,width:2}).moveTo(-52,-124).quadraticCurveTo(-46,-180,0,-182).quadraticCurveTo(46,-180,52,-124).quadraticCurveTo(26,-136,0,-124).quadraticCurveTo(-26,-136,-52,-124).fill(RED).stroke(O); 
  b.addChild(n.ch,n.l1,n.l2,g); n.addChild(n.sh,b); return n; }
function drawPlane(){ const g=gfx(); g.moveTo(-150,-6).quadraticCurveTo(-150,-44,-110,-44).lineTo(110,-44).quadraticCurveTo(168,-34,172,-8).quadraticCurveTo(150,14,100,14).lineTo(-110,10).closePath().fill(0x59658e).stroke({color:INK,width:4}).moveTo(-146,-30).lineTo(-176,-92).lineTo(-140,-92).lineTo(-98,-44).closePath().fill(RED).stroke({color:INK,width:4}).moveTo(-30,-6).lineTo(-66,40).lineTo(-22,40).lineTo(46,-6).closePath().fill(0x46517a).stroke({color:INK,width:4}).moveTo(118,-36).lineTo(146,-28).lineTo(150,-16).lineTo(118,-16).closePath().fill(0xaee6ff).stroke(O);
  const c=box(); c.addChild(g); const t=new PIXI.Text({text:'TAXES',style:{fontFamily:'Bowlby One',fontSize:26,fill:0xffffff}}); t.anchor.set(.5); t.position.set(30,-26); c.addChild(t); return c; }
function drawZone(z,i){ const c=box(), g=gfx(), Z=z; g.rect(0,0,1602,240).fill(Z.sky);
  if(i===0){ g.moveTo(0,240); for(let x=0;x<=1600;x+=200) g.quadraticCurveTo(x-100,150+(x%400?0:20),x,205); g.lineTo(1600,240).fill(Z.far) }
  if(i===1) for(let x=0;x<1600;x+=70){const h=60+((x*37)%90); g.rect(x,240-h,64,h).fill(Z.far)}
  if(i===2) g.rect(0,200,1602,40).fill(Z.far);
  if(i===3){ for(let k=0;k<110;k++) g.circle(rnd(0,1600),rnd(0,215),rnd(.8,2.4)).fill(0xffffff); g.moveTo(0,240); for(let x=0;x<=1600;x+=160) g.quadraticCurveTo(x-80,185,x,222); g.lineTo(1600,240).fill(Z.far) }
  g.rect(0,230,1602,700).fill(Z.land);
  for(let k=0;k<70;k++){const x=rnd(10,1580),y=rnd(380,880); i===3?g.ellipse(x,y,rnd(4,14),rnd(2,5)).fill(Z.edge):i===0?g.moveTo(x-5,y).lineTo(x-2,y-9).lineTo(x+1,y).lineTo(x+5,y-8).lineTo(x+7,y).fill(Z.edge):g.circle(x,y,2.4).fill(Z.edge)}
  if(i<2){ g.rect(0,535,1602,82).fill(i?0x5b6178:0xe9d3a0); if(i) for(let x=20;x<1600;x+=90) g.rect(x,573,46,6).fill(0xffffff); if(i) g.rect(0,527,1602,9).rect(0,616,1602,9).fill(0xe9ecf4)}
  c.addChild(g); return c; }
// One flag goes up for every bit of the area you take over
function drawFlag(){ const c=box(),g=gfx(); shadow(g,16); g.rect(-15,-8,30,9).fill(0x8d93a8).stroke(thin).moveTo(0,-6).lineTo(0,-128).stroke({color:INK,width:7,cap:'round'}).circle(0,-132,6).fill(GOLD).stroke(thin).moveTo(3,-124).quadraticCurveTo(28,-136,62,-122).lineTo(62,-82).quadraticCurveTo(28,-94,3,-82).closePath().fill(RED).stroke(O); const t=new PIXI.Text({text:'TAX',style:{fontFamily:'Bowlby One',fontSize:18,fill:0xffffff},resolution:2}); t.anchor.set(.5); t.position.set(33,-107); c.addChild(g,t); return c }
// The rich boss of each area, pretending to be scenery
function drawDisguise(kind){ const c=box(),g=gfx(); DRAW[kind](g,{}); c.addChild(g); const f=gfx(),y={tree:-68,flower:-26,statue:-64,castle:-26,ball:-24}[kind],k=kind==='flower'?1.7:1.15; f.ellipse(-12,2,10,5).ellipse(12,2,10,5).fill(INK).circle(-9,y,6.5).circle(9,y,6.5).fill(0xffffff).stroke(thin).circle(-7,y,2.6).circle(11,y,2.6).fill(INK); const top={tree:-112,flower:-46,statue:-126,castle:-68,ball:-42}[kind]; f.rect(-17,top-2,34,5).rect(-11,top-22,22,21).fill(INK).rect(-11,top-8,22,5).fill(GOLD); c.addChild(f); c.scale.set(k); return c }
function drawMoon(){ const g=gfx(); g.circle(0,0,34).fill(0xf3f0ff).stroke(O).circle(-10,-10,8).circle(12,4,6).circle(-6,14,5).fill(0xcfc9e6); return g }
