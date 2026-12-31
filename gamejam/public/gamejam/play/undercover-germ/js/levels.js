// Levels are vessels: round rooms joined by tubes. Units are pixels.
// rooms: name:[x,y,radius]  tubes: [a,b,halfWidth]  posts: [x,y,radius] (things to hide behind)
// valves: [a,b,where 0..1,coat]  cells: [coat,room,count]
// patrols: list of stops (room name or [x,y]). A single stop is a sentry that sweeps; add a facing angle.
globalThis.LEVELS = [
  {
    name: 'The scratch', learn: 1, w: 1310, h: 830, start: 'A', exit: 'D',
    intro: 'You got in through a scratch. The heart is a long way off.',
    rooms: { A: [170, 320, 125], B: [640, 320, 165], C: [640, 670, 110], D: [1130, 320, 120] },
    tubes: [['A', 'B', 48], ['B', 'C', 46], ['B', 'D', 48]],
    posts: [[640, 320, 48]],
    valves: [['A', 'B', .42, 'red'], ['B', 'D', .56, 'platelet']],
    cells: [['red', 'A', 4], ['red', 'B', 2], ['platelet', 'C', 4]],
    patrols: [[[640, 210], [755, 320], [640, 430], [525, 320]]],
  },
  {
    name: 'The vein', learn: 1.3, w: 1880, h: 860, start: 'A', exit: 'G',
    intro: 'Two ways round, and three coat changes either way. White cells remember what they see.',
    rooms: { A: [170, 430, 115], B: [560, 220, 120], C: [560, 640, 120], D: [960, 430, 165], E: [1350, 220, 115], F: [1350, 640, 115], G: [1720, 430, 110] },
    tubes: [['A', 'B', 46], ['A', 'C', 46], ['B', 'D', 46], ['C', 'D', 46], ['D', 'E', 46], ['D', 'F', 46], ['E', 'G', 46], ['F', 'G', 46]],
    posts: [[960, 430, 52], [560, 220, 30], [560, 640, 30]],
    valves: [['A', 'B', .5, 'red'], ['A', 'C', .5, 'red'], ['B', 'D', .4, 'platelet'], ['C', 'D', .4, 'platelet'], ['E', 'G', .5, 'red'], ['F', 'G', .5, 'red']],
    cells: [['red', 'A', 3], ['platelet', 'B', 3], ['platelet', 'C', 3], ['platelet', 'D', 3], ['red', 'E', 3], ['red', 'F', 3]],
    patrols: [[[560, 290], [960, 330], [1060, 430], [960, 530], [560, 570], [860, 430]], [[1060, 430], 'E', [1060, 430], 'F']],
  },
  {
    name: 'The liver', learn: 1.6, w: 1930, h: 1060, start: 'A', exit: 'X',
    intro: 'Nerve cells live up top, platelets down below. The valves want them the other way round.',
    rooms: { A: [160, 520, 110], H: [760, 520, 350], L: [1330, 220, 115], M: [1330, 830, 115], X: [1770, 520, 110] },
    tubes: [['A', 'H', 46], ['H', 'L', 48], ['H', 'M', 48], ['L', 'X', 46], ['M', 'X', 46]],
    posts: [[620, 400, 50], [860, 360, 56], [740, 560, 62], [580, 690, 48], [900, 710, 54], [960, 530, 34]],
    valves: [['A', 'H', .35, 'red'], ['L', 'X', .5, 'platelet'], ['M', 'X', .5, 'nerve']],
    cells: [['red', 'A', 3], ['red', 'H', 7], ['nerve', 'L', 4], ['platelet', 'M', 4]],
    patrols: [[[740, 270], [500, 480], [620, 570], [740, 440]], [[1020, 640], [740, 800], [780, 660], [860, 460]], ['L', [1040, 440], [1030, 640], 'M', [1030, 640], [1040, 440]], [[1385, 165], 2.5], [[1385, 885], -2.5]],
  },
  {
    name: 'The lung', learn: 1.7, w: 1950, h: 990, start: 'A', exit: 'H',
    intro: 'Some white cells stand guard and never leave. Watch where they look.',
    rooms: { A: [160, 800, 110], B: [530, 800, 120], C: [530, 370, 125], D: [940, 370, 150], E: [940, 800, 130], F: [1370, 640, 150], G: [1370, 200, 115], H: [1780, 200, 110] },
    tubes: [['A', 'B', 46], ['B', 'C', 46], ['C', 'D', 46], ['B', 'E', 46], ['D', 'E', 46], ['E', 'F', 46], ['D', 'G', 46], ['F', 'G', 46], ['G', 'H', 46]],
    posts: [[940, 370, 46], [1370, 640, 46], [530, 800, 28]],
    valves: [['B', 'C', .5, 'platelet'], ['B', 'E', .4, 'red'], ['F', 'G', .5, 'red'], ['D', 'G', .5, 'platelet'], ['G', 'H', .5, 'nerve']],
    cells: [['platelet', 'A', 2], ['red', 'A', 2], ['red', 'C', 3], ['platelet', 'D', 3], ['nerve', 'E', 4], ['red', 'F', 3], ['nerve', 'G', 2]],
    patrols: [[[530, 725], 'E', [940, 480], 'E'], ['C', [940, 260], [1050, 370], [940, 480], [830, 370]], [[1370, 750], [1480, 640], [1370, 530], [1260, 640]], [[1370, 130], 1.57]],
  },
  {
    name: 'The heart', learn: 1.7, w: 1660, h: 1130, start: 'A', exit: 'O',
    intro: 'It is right there in the middle. So is everyone else.',
    rooms: { A: [150, 565, 100], W: [540, 565, 115], N: [980, 160, 115], R: [1420, 565, 125], S: [980, 970, 115], O: [980, 565, 160] },
    tubes: [['A', 'W', 46], ['W', 'N', 48], ['N', 'R', 48], ['R', 'S', 48], ['S', 'W', 48], ['N', 'O', 46], ['S', 'O', 46]],
    posts: [[1420, 565, 34], [540, 565, 28]],
    valves: [['A', 'W', .4, 'red'], ['W', 'N', .4, 'platelet'], ['W', 'S', .4, 'platelet'], ['N', 'O', .5, 'fat'], ['S', 'O', .5, 'nerve']],
    cells: [['red', 'A', 3], ['platelet', 'W', 2], ['red', 'N', 2], ['platelet', 'N', 2], ['fat', 'R', 3], ['nerve', 'R', 2], ['platelet', 'S', 2], ['red', 'S', 2]],
    patrols: [[[540, 490], 'N', [1340, 565], 'S'], [[1500, 565], 'N', [540, 640], 'S'], [[980, 80], 1.57], [[980, 1050], -1.57], [[980, 450], [1095, 565], [980, 680], [865, 565]]],
  },
];
