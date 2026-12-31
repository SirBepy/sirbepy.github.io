/* Handcrafted boards. Islands: [name, x, y, owner, units, extras]. owner: 0 defenders, 1 jellies, -1 neutral. */
(function (g) {
  const U = (g.UTS = g.UTS || {});
  U.MAPS = {
    /* 180-degree symmetric. Elbow Crossing (1) and Knee Junction (7) each feed a whole branch.
       The top and bottom lanes are the two ways around Belly Button (12). */
    belly: {
      nodes: [
        ['Home Base', 92, 300, 0, 40, { core: 0 }],
        ['Elbow Crossing', 280, 300, 0, 12],
        ['Shoulder Shelf', 245, 128, -1, 10],
        ['Tickle Rib', 405, 88, -1, 11],
        ['Hip Harbor', 178, 472, -1, 10],
        ['Giggle Gland', 380, 482, -1, 14],
        ['Jelly Core', 908, 300, 1, 40, { core: 1 }],
        ['Knee Junction', 720, 300, 1, 12],
        ['Shin Shoal', 755, 472, -1, 10],
        ['Toe Tip', 595, 512, -1, 11],
        ['Ear Nook', 822, 128, -1, 10],
        ['Nose Nub', 620, 118, -1, 14],
        ['Belly Button', 500, 300, -1, 19],
      ],
      links: [[0, 1], [0, 4], [1, 2], [2, 3], [4, 5], [1, 12], [5, 12], [3, 11],
              [6, 7], [6, 10], [7, 8], [8, 9], [10, 11], [7, 12], [11, 12], [9, 5]],
      start: [[0, 1], [6, 7]],
      rocks: [['marble', 330, 393, 25], ['button', 670, 207, 25]],
    },
    /* Mirror symmetric, inside a heart. Everything sways; both cores drift. m: [ampX, ampY, period, phase] */
    heart: {
      nodes: [
        ['Home Base', 215, 200, 0, 40, { core: 0, m: [34, 26, 21, 0] }],
        ['Left Flutter', 372, 118, -1, 10, { m: [10, 8, 23, 1] }],
        ['Lefty Pouch', 178, 352, -1, 13, { type: 'pouch', m: [8, 6, 17, 2] }],
        ['Left Bounce', 352, 288, 0, 12, { type: 'fast', m: [18, 24, 23, 3] }],
        ['Left Valve', 340, 446, -1, 11, { m: [12, 6, 17, 4] }],
        ['Jelly Core', 785, 200, 1, 40, { core: 1, m: [-34, 26, 21, 0] }],
        ['Right Flutter', 628, 118, -1, 10, { m: [-10, 8, 23, 1] }],
        ['Righty Pouch', 822, 352, -1, 13, { type: 'pouch', m: [-8, 6, 17, 2] }],
        ['Right Bounce', 648, 288, 1, 12, { type: 'fast', m: [-18, 24, 23, 3] }],
        ['Right Valve', 660, 446, -1, 11, { m: [-12, 6, 17, 4] }],
        ['Upper Thump', 500, 222, -1, 18, { m: [0, 26, 23, 0] }],
        ['Lower Thump', 500, 392, -1, 18, { m: [0, 22, 23, 2.2] }],
        ['Tippy Toe', 500, 530, -1, 10, { m: [0, 8, 17, 0] }],
      ],
      links: [[0, 1], [0, 2], [0, 3], [1, 10], [3, 10], [3, 11], [2, 4], [4, 11], [4, 12],
              [5, 6], [5, 7], [5, 8], [6, 10], [8, 10], [8, 11], [7, 9], [9, 11], [9, 12]],
      start: [[0, 3], [5, 8]],
      rocks: [],
      heart: true,
    },
    /* A ring around an open lunchbox. */
    lunch: {
      nodes: [
        ['Home Base', 90, 300, 0, 40, { core: 0 }],
        ['Pickle Pass', 250, 205, 0, 12],
        ['Juice Jetty', 235, 440, -1, 10],
        ['Crust Cove', 345, 75, -1, 10],
        ['Napkin Knoll', 395, 300, -1, 13],
        ['Sauce Spot', 420, 495, -1, 11],
        ['Jelly Core', 910, 300, 1, 40, { core: 1 }],
        ['Raisin Reef', 750, 395, 1, 12],
        ['Grape Gulf', 765, 160, -1, 10],
        ['Seed Shoal', 655, 525, -1, 10],
        ['Cookie Quay', 605, 300, -1, 13],
        ['Cheese Chip', 580, 105, -1, 11],
      ],
      links: [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [5, 4], [3, 11],
              [6, 7], [6, 8], [7, 9], [7, 10], [8, 11], [11, 10], [9, 5]],
      start: [[0, 1], [6, 7]],
      rocks: [['lunchbox', 500, 300, 44]],
      box: [500, 300],
    },
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
