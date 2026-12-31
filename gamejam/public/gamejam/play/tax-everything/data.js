// Everything that can be taxed. p = price, v = what one payment is worth before the tax rate.
// A chain is a list of dodges: once stage 1 is taxed, most people switch to stage 2, and so on.
const KINDS = {
  // chain: lemonade
  lemon:   {n:'Lemonade',        p:0,     v:6.6,   z:0, say:'LEMONADE TAXED. Kids, 8 and 6, "cooperating with officials"'},
  jar:     {n:'Donation jars',   p:180,   v:35.2,  z:0, tip:'It\'s FREE lemonade!', say:'DONATIONS TAXED. Generosity down 100%'},
  // chain: getting around
  walk:    {n:'Walking',         p:16,    v:2.2,   z:0, say:'WALKING TAXED. Residents seen looking at their knees'},
  hop:     {n:'Hopping',         p:83,    v:6.6,   z:0, tip:'Hopping isn\'t walking!', say:'HOPPING TAXED. "Technically two feet," court rules'},
  crawl:   {n:'Crawling',        p:380,   v:17.6,   z:0, tip:'Can\'t tax crawling!', say:'CRAWLING TAXED. Babies hit hardest'},
  roll:    {n:'Rolling',         p:1300,  v:44,  z:0, tip:'We roll now!', say:'ROLLING TAXED. Hills reclassified as vehicles'},
  stand:   {n:'Standing still',  p:4400,  v:121,  z:0, tip:'Fine. I won\'t move.', say:'STANDING STILL TAXED. Statues demand to know their rights'},
  // chain: pets
  dog:     {n:'Dogs',            p:57,    v:8.8,   z:0, say:'DOGS TAXED. Every dog in town suddenly "a cat"'},
  cat:     {n:'"Cats"',          p:260,   v:24.2,  z:0, tip:'Meow?', say:'CATS TAXED. Officials note the cats bark'},
  baby:    {n:'Hairy babies',    p:990,   v:66,  z:0, tip:'Goo goo, officer', say:'BABIES TAXED. Several asked to stop fetching sticks'},
  plant:   {n:'Barking plants',  p:21000,  v:190, z:1, tip:'I am a fern', say:'PLANTS TAXED. One of them bit an inspector'},
  // chain: homes. The brick part really happened in England after the 1696 window tax.
  window:  {n:'Windows',         p:130,   v:19.8,   z:0, say:'WINDOWS TAXED. Bricklayers fully booked'},
  brick:   {n:'Bricks',          p:580,   v:66,  z:0, tip:'What windows?', say:'BRICKS TAXED. Families knock holes in the wall instead'},
  hole:    {n:'Holes in walls',  p:1600,  v:120, z:0, tip:'It\'s a draft, not a window', say:'HOLES TAXED. They are charged by the metre of nothing'},
  paint:   {n:'Painted windows', p:3900,  v:230, z:0, tip:'It\'s only a painting', say:'PAINTED WINDOWS TAXED. Families give up on houses'},
  tent:    {n:'Tents',           p:56000, v:420, z:1, tip:'We\'re just camping', say:'TENTS TAXED. Outdoors now officially indoors'},
  burrow:  {n:'Underground homes',p:5600000,v:1500,z:2, tip:'Nobody lives down here', say:'BURROWS TAXED. Moles hire a lawyer'},
  // chain: sun
  sun:     {n:'Sunlight',        p:3100,  v:57.2,  z:0, say:'SUNLIGHT TAXED. Umbrella shares soar'},
  umbrella:{n:'Umbrellas',       p:9400,  v:143,  z:0, tip:'No sun on me!', say:'UMBRELLAS TAXED. Everyone buys a very big hat'},
  hat:     {n:'Enormous hats',   p:720000, v:119, z:1, tip:'It\'s just a hat', say:'BIG HATS TAXED. Doorways relieved'},
  // singles in town
  tree:    {n:'Trees',           p:36,    v:8.8,   z:0, say:'TREES TAXED. They were just standing there'},
  flower:  {n:'Flowers',         p:100,   v:15.4,   z:0, say:'FLOWERS TAXED. Bees under investigation'},
  bird:    {n:'Birds',           p:440,   v:57.2,  z:0, say:'BIRDS TAXED. Flying south counts as fleeing the country'},
  cloud:   {n:'Clouds',          p:1800,  v:187,  z:0, say:'CLOUDS TAXED. Rain now a taxable refund'},
  hq:      {n:'This tax office', p:5700,  v:572, z:0, say:'TAX OFFICE TAXED. We have received our letter and we are furious'},
  // downtown
  hotdog:  {n:'Hot dogs',        p:72000,  v:105, z:1, say:'HOT DOGS TAXED. Vendors insist it is a sandwich'},
  sandwich:{n:'Long sandwiches', p:260000,  v:336, z:1, tip:'It\'s a SANDWICH', say:'SANDWICHES TAXED. Hot dog debate finally settled'},
  car:     {n:'Cars',            p:130000,  v:119, z:1, say:'CARS TAXED. Horses return to the high street'},
  horse:   {n:'Horses',          p:480000, v:392, z:1, tip:'Neigh problem', say:'HORSES TAXED. They voted neigh'},
  talk:    {n:'Talking',         p:200000,  v:38.5,  z:1, say:'TALKING TAXED. City now full of mimes'},
  mime:    {n:'Mimes',           p:680000, v:105, z:1, tip:'...', say:'MIMES TAXED. They had no comment'},
  statue:  {n:'Public art',      p:360000, v:1050,z:1, say:'ART TAXED. Critics call it "a bold new period"'},
  smile:   {n:'Smiling',         p:880000, v:126, z:1, say:'SMILING TAXED. Honestly nobody was going to anyway'},
  frown:   {n:'Frowning',        p:2100000, v:294, z:1, tip:'Tax this face', say:'FROWNING TAXED. Botox deductible'},
  // beach
  castle:  {n:'Sandcastles',     p:7200000, v:840,z:2, say:'SANDCASTLES TAXED as second homes'},
  ball:    {n:'Fun',             p:13000000, v:3600,z:2, say:'FUN TAXED. Ball unavailable for comment'},
  crab:    {n:'Crabs',           p:20000000, v:1920,z:2, say:'CRABS TAXED. They keep sidestepping the question'},
  sea:     {n:'The entire sea',  p:36000000,v:10400,z:2,say:'SEA TAXED. Waves now charged per wave'},
  breath:  {n:'Breathing',       p:28000000,v:520,z:2, say:'BREATHING TAXED. Residents hold their breath in protest'},
  blue:    {n:'Not breathing',   p:64000000,v:1320,z:2, tip:'Mmmf!', say:'NOT BREATHING TAXED. A collective gasp'},
  // moon
  rock:    {n:'Moon rocks',      p:25000000,v:24000,z:3,say:'MOON ROCKS TAXED. They have been here 4 billion years. Back taxes due'},
  crater:  {n:'Craters',         p:40000000,v:40000,z:3,say:'CRATERS TAXED as swimming pools'},
  alien:   {n:'Aliens',          p:50000000, v:48000,z:3,say:'ALIENS TAXED. We came in peace, with forms'},
  stache:  {n:'Moustached men',  p:100000000, v:120000,z:3,tip:'I am human man', say:'MOUSTACHES TAXED. "Greg" from accounts has four eyes'},
  star:    {n:'Stars',           p:60000000, v:85000,z:3,say:'STARS TAXED. Bill arrives in 40,000 years'},
  earth:   {n:'Planet Earth',    p:150000000, v:640000,z:3,say:'EARTH TAXED. All of it. The whole thing'},
  nothing: {n:'Nothing',         p:300000000, v:0,   z:3, say:'NOTHING TAXED'},
  // riots: these only show up when anger boils over
  fork:    {n:'Pitchforks',      p:120,   v:0,   z:0, riot:1, say:'PITCHFORKS TAXED. Riot postponed for budget reasons'},
  torch:   {n:'Torches',         p:900,   v:0,   z:0, riot:1, say:'TORCHES TAXED. Mob now in the dark'},
  sign:    {n:'Angry signs',     p:6000,  v:0,   z:0, riot:1, say:'SIGNS TAXED per letter. New signs just say "N"'},
  protest: {n:'Protesting',      p:20000, v:0,   z:0, riot:1, say:'PROTESTING TAXED. Please riot more often'},
};
const CHAINS = {
  lemon:['lemon','jar'], move:['walk','hop','crawl','roll','stand'], pet:['dog','cat','baby','plant'],
  home:['window','brick','hole','paint','tent','burrow'], sun:['sun','umbrella','hat'], food:['hotdog','sandwich'],
  road:['car','horse'], talk:['talk','mime'], mood:['smile','frown'], air:['breath','blue'],
  alien:['alien','stache'], riot:['fork','torch','sign','protest'],
};
for (const c in CHAINS) CHAINS[c].forEach((k,i)=>{KINDS[k].c=c;KINDS[k].i=i});
for (const k in KINDS) KINDS[k].id=k;

// need = total taxes that make the zone surrender
const ZONES = [
  {n:'Maple Street', boss:'Old Mr. Moneybags', hide:['tree','flower'], need:9,  sky:0x7fd6e8, far:0x5fb86a, land:0x86cf58, edge:0x6db544},
  {n:'Downtown', boss:'The Mayor', hide:['statue','tree'],   need:19, sky:0x8ecbf0, far:0x7d93b8, land:0xc9ccd6, edge:0xaeb3c2},
  {n:'The Beach', boss:'The Yacht Lady', hide:['castle','ball'],   need:29, sky:0x5fd0f0, far:0x2aa7cf, land:0xf6dc92, edge:0xe5c471},
  {n:'The Moon',     need:47, sky:0x15122e, far:0x6e6a8c, land:0xb9b5cf, edge:0x9d98b8},
];
// The upgrade tree. x and y are grid cells, from = the upgrade that unlocks it.
const TREE = {
  a1:{n:'First agents',   x:0,y:1,p:40,    d:'2 agents parachute in and audit people for extra money.'},
  a2:{n:'Running shoes',  x:0,y:2,p:220,   from:'a1',d:'Agents move 60% faster, so they audit more people.'},
  a3:{n:'Agent squad',    x:0,y:3,p:1800,   from:'a2',d:'3 more agents parachute in.'},
  a4:{n:'Sniffer agents', x:0,y:4,p:9000,  from:'a3',d:'Agents catch tax evaders for you.'},
  a5:{n:'Tax battalion',  x:0,y:5,p:52000, from:'a4',d:'5 more agents parachute in.'},
  a6:{n:'Money bomber',   x:0,y:6,p:700000,from:'a5',d:'Every 15 seconds the plane drops 5 seconds of extra income.'},
  b1:{n:'Heavy stamp',    x:1,y:1,p:60,    d:'Your spot audits (clicking on people) pay double.'},
  b2:{n:'Group audit',  x:1,y:2,p:300,   from:'b1',d:'A spot audit also hits everyone standing nearby.'},
  b3:{n:'Strong coffee',  x:1,y:3,p:3600,  from:'b2',d:'You can audit the same person again much sooner.'},
  b4:{n:'Private detective',x:1,y:5,p:120000, from:'b3',d:'Rich bosses give up after 3 hits instead of 5.'},
  p1:{n:'Extra forms',    x:2,y:1,p:120,   d:'Every tax pays 50% more.'},
  p2:{n:'Small print',    x:2,y:2,p:700,   from:'p1',d:'Every tax pays another 50% more.'},
  p3:{n:'Back taxes',     x:2,y:3,p:6000,  from:'p2',d:'A new tax pays out 8 seconds of income on the spot.'},
  p4:{n:'Triple copies',  x:2,y:4,p:30000, from:'p3',d:'Every tax pays double.'},
  p5:{n:'Tax on tax',     x:2,y:5,p:320000,from:'p4',d:'Every tax pays 2.5 times as much.'},
  p6:{n:'Infinite form',  x:2,y:6,p:5000000,from:'p5',d:'Every tax pays 3 times as much.'},
  k1:{n:'Your own desk',  x:3,y:1,p:160,   d:'Unlocks a desk with a list of everything you can tax, so you never have to go looking.'},
  e1:{n:'Wanted posters', x:3,y:2,p:500,   from:'k1',d:'Tax evaders show up twice as often.'},
  e2:{n:'Offshore radar', x:3,y:4,p:40000, from:'e1',d:'Caught evaders drop 3 times the money.'},
  c1:{n:'Smiling posters',x:4,y:1,p:90,    d:'Anger cools down twice as fast.'},
  c2:{n:'Free balloons',  x:4,y:2,p:1100,  from:'c1',d:'New taxes make people 40% less angry.'},
  c3:{n:'Sandbags',       x:4,y:3,p:14000,  from:'c2',d:'Your office takes half the damage in a revolt.'},
  c4:{n:'Tax TV',         x:4,y:5,p:180000, from:'c3',d:'Anger cools down twice as fast again.'},
};
