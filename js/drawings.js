/* More sticker drawings, and which words bring them out. Same rules as the ones in stickers.js: each stands on y = 0,
   [width, height, parts], and a part is [path, fill, line width, line colour, dashes]; a fill of 0 is a drawn line. */
(function () {
  const SZ = window.SZ,
    n = SZ.n;
  SZ.drawings = ({ rr, ci, star }) => {
    const RED = '#d9362b',
      GOLD = '#ffc928',
      LEAF = '#3a9a55',
      WOOD = '#a8693a',
      DARK = '#6b4430',
      STEEL = '#c3c9cf',
      GREY = '#8f979f',
      WHITE = '#fff',
      CREAM = '#fff4dc',
      SKY = '#a9d7ee';
    /* copies of a path moved along */
    const each = (l, fn) => l.flatMap(fn);
    return {
      /* food and drink */
      burger: [
        210,
        180,
        () => [
          ['M-88 -44H88V-30q0 24 -24 24H-64q-24 0 -24 -24Z', '#e2994a'],
          [rr(-96, -72, 192, 32, 14), DARK],
          ['M-94 -88H94L62 -76L34 -56L6 -76H-94Z', GOLD, 4],
          ['M-100 -90q14 -18 28 0t29 0t29 0t29 0t29 0t28 0t28 0q0 -20 -16 -20H-84q-16 0 -16 20Z', '#6cbf4f'],
          ['M-92 -106C-92 -156 -50 -176 0 -176S92 -156 92 -106Z', '#eeab55'],
          ['M-44 -142l8 4M-10 -156l9 2M28 -150l8 -3M-14 -128l8 2M50 -128l8 4', 0, 6, CREAM],
        ],
      ],
      noodles: [
        220,
        200,
        (c) => [
          ['M20 -116L92 -194M44 -112L108 -178', 0, 10, WOOD],
          [ci(0, -108, 100, 26), '#ffe2a0'],
          ['M-74 -112q18 -20 36 0t36 0t36 0t36 0M-56 -98q16 -14 32 0t32 0t32 0', 0, 5, '#d99a35'],
          ['M-52 -124a26 20 0 0 1 52 0q-26 14 -52 0Z', '#fffaf0', 4],
          [ci(-26, -124, 10, 7), '#ffab1f', 3],
          ['M-100 -106C-96 -46 -60 -14 -36 -14H36C60 -14 96 -46 100 -106A100 26 0 0 1 -100 -106Z', c.b],
          ['M-84 -62q14 -16 28 0t28 0t28 0t28 0t28 0t28 0', 0, 6, WHITE],
          [rr(-38, -14, 76, 11, 3), c.b],
        ],
      ],
      wine: [
        120,
        230,
        () => [
          ['M0 -100V-12', 0, 9],
          ['M-44 -4q0 -12 44 -12t44 12Z', WHITE],
          ['M-44 -224H44C58 -150 44 -94 0 -94S-58 -150 -44 -224Z', '#f4f8fb'],
          ['M-49 -168H49C48 -122 32 -99 0 -99S-48 -122 -49 -168Z', '#8f1f3b', 3],
          ['M-30 -204q-4 18 -3 30', 0, 6, WHITE],
        ],
      ],
      cocktail: [
        180,
        210,
        () => [
          ['M0 -96V-12', 0, 9],
          ['M-46 -4q0 -12 46 -12t46 12Z', WHITE],
          ['M-88 -188H88L0 -90Z', '#f4f8fb'],
          ['M-62 -162H62L0 -94Z', '#f28ba5', 3],
          ['M-6 -128L56 -206', 0, 6],
          [ci(26, -170, 15), '#8aa83a', 4],
          [ci(30, -174, 4), RED, 0.1],
        ],
      ],
      doughnut: [
        190,
        170,
        () => [
          [ci(0, -82, 88, 76), '#e2994a'],
          [
            'M-82 -92C-80 -140 -40 -156 0 -156S80 -140 82 -92q-6 26 -24 14q-10 30 -30 14q-14 20 -30 4q-18 18 -32 -2q-20 14 -28 -14q-16 6 -20 -10Z',
            '#f58bb0',
          ],
          [ci(0, -98, 25, 18), '#b9692f'],
          ['M-52 -116l10 -6M-30 -136l10 4M30 -138l9 6M56 -112l-2 11M-54 -88l9 5M34 -76l10 -5', 0, 7, WHITE],
          ['M-6 -140h11M48 -128l8 -5M-34 -72l10 3', 0, 7, GOLD],
        ],
      ],
      croissant: [
        230,
        150,
        () => [
          [
            'M-108 -18C-120 -70 -90 -112 -52 -122L-34 -62C-56 -56 -66 -40 -70 -14Q-92 -2 -108 -18Z',
            '#e2994a',
          ],
          ['M108 -18C120 -70 90 -112 52 -122L34 -62C56 -56 66 -40 70 -14Q92 -2 108 -18Z', '#e2994a'],
          ['M-74 -108Q-50 -140 -18 -142L-14 -62Q-32 -62 -44 -50Q-66 -74 -74 -108Z', '#efb060'],
          ['M74 -108Q50 -140 18 -142L14 -62Q32 -62 44 -50Q66 -74 74 -108Z', '#efb060'],
          ['M-28 -140Q0 -154 28 -140L20 -58Q0 -64 -20 -58Z', '#f8c67e'],
        ],
      ],
      tongs: [
        120,
        260,
        (c) => [
          ['M-6 -250C-60 -180 -46 -90 -30 -34', 0, 23],
          ['M6 -250C60 -180 46 -90 30 -34', 0, 23],
          ['M-6 -250C-60 -180 -46 -90 -30 -34', 0, 13, STEEL],
          ['M6 -250C60 -180 46 -90 30 -34', 0, 13, STEEL],
          ['M-44 -40L-16 -46L-10 -6L-24 -14L-34 -4Z', STEEL],
          ['M44 -40L16 -46L10 -6L24 -14L34 -4Z', STEEL],
          [rr(-20, -258, 40, 34, 10), c.b],
        ],
      ],
      strawberries: [
        190,
        170,
        () => [
          [
            'M-40 -136C-90 -146 -104 -96 -84 -58C-72 -34 -54 -18 -40 -12C-26 -18 -8 -34 4 -58C24 -96 10 -146 -40 -136Z',
            RED,
          ],
          [
            'M46 -112C2 -120 -8 -78 8 -46C18 -24 34 -10 46 -4C58 -10 74 -24 84 -46C100 -78 90 -120 46 -112Z',
            '#e8483b',
          ],
          ['M-40 -124L-78 -132L-56 -146L-58 -166L-40 -152L-22 -166L-24 -146L-2 -132Z', LEAF],
          ['M46 -102L14 -108L32 -120L30 -138L46 -126L62 -138L60 -120L78 -108Z', LEAF],
          [
            'M-62 -100v7M-40 -92v7M-18 -100v7M-52 -66v7M-28 -66v7M28 -76v7M46 -68v7M64 -76v7M38 -44v7M54 -44v7',
            0,
            5,
            '#ffe08a',
          ],
        ],
      ],
      watermelon: [
        230,
        140,
        () => [
          ['M-110 -116H110A110 110 0 0 1 -110 -116Z', '#2f8a4e'],
          ['M-98 -116H98A98 98 0 0 1 -98 -116Z', '#e6f3cf', 0.1],
          ['M-86 -116H86A86 86 0 0 1 -86 -116Z', '#ee4b55', 0.1],
          ['M-52 -98l3 9M-18 -98l1 9M18 -98l-1 9M52 -98l-3 9M-34 -68l3 9M0 -64v9M34 -68l-3 9', 0, 8],
          ['M-110 -116H110', 0, 5],
        ],
      ],
      /* music, stage and screen */
      electric: [
        140,
        300,
        (c) => [
          [rr(-8, -262, 16, 150), DARK],
          ['M-14 -258L-20 -296Q6 -306 18 -286L12 -258Z', c.b],
          [
            'M-20 -138C-46 -170 -62 -140 -54 -112C-48 -94 -60 -80 -62 -52C-62 -18 -34 -4 0 -4S62 -18 62 -52C60 -82 46 -92 50 -110C60 -146 42 -164 20 -136L16 -120H-16Z',
            c.b,
          ],
          ['M-26 -104H20Q34 -60 20 -34Q-10 -22 -34 -40Q-22 -70 -26 -104Z', WHITE, 4],
          [rr(-18, -92, 36, 12, 3), STEEL, 4],
          [rr(-18, -66, 36, 12, 3), STEEL, 4],
          [ci(38, -44, 7), GOLD, 3],
          ['M-3 -252V-42M4 -252V-42', 0, 2.5, WHITE],
        ],
      ],
      piano: [
        250,
        150,
        (c) => [
          [rr(-118, -146, 236, 142, 8), c.b],
          [rr(-104, -112, 208, 100, 3), WHITE],
          ['M-74 -112V-12M-45 -112V-12M-15 -112V-12M15 -112V-12M45 -112V-12M74 -112V-12', 0, 4],
          ...[-74, -45, 15, 45, 74].map((x) => [rr(x - 9, -112, 18, 58, 2), '#1c1a1d', 2]),
          ['M-96 -129H96', 0, 5, GOLD],
        ],
      ],
      sax: [
        180,
        260,
        () => [
          ['M-62 -240L-34 -250Q-14 -252 -12 -226L-2 -70Q2 -30 30 -34Q46 -38 40 -72L34 -112', 0, 36],
          [
            'M-62 -240L-34 -250Q-14 -252 -12 -226L-2 -70Q2 -30 30 -34Q46 -38 40 -72L34 -112',
            0,
            26,
            '#f0b32c',
          ],
          ['M8 -108Q36 -124 74 -122Q66 -92 60 -66L22 -70Z', '#f0b32c'],
          [ci(41, -116, 34, 9), '#b9791c', 4],
          [rr(-86, -248, 32, 17, 5), '#1c1a1d'],
          [ci(-11, -196, 7), CREAM, 3],
          [ci(-9, -166, 7), CREAM, 3],
          [ci(-7, -136, 7), CREAM, 3],
          [ci(-5, -106, 7), CREAM, 3],
        ],
      ],
      headphones: [
        190,
        190,
        (c) => [
          ['M-74 -72V-104A74 74 0 0 1 74 -104V-72', 0, 27],
          ['M-74 -72V-104A74 74 0 0 1 74 -104V-72', 0, 16, c.b],
          [rr(-92, -92, 38, 84, 16), c.d],
          [rr(54, -92, 38, 84, 16), c.d],
          [rr(-62, -82, 20, 64, 9), '#2b2a2e'],
          [rr(42, -82, 20, 64, 9), '#2b2a2e'],
        ],
      ],
      masks: [
        230,
        200,
        () => [
          ['M4 -190Q56 -176 108 -190Q116 -84 56 -66Q-4 -84 4 -190Z', '#5b8fd0'],
          ['M24 -146q14 -14 28 -2M66 -148q14 -12 26 2', 0, 8],
          ['M34 -100Q56 -124 80 -100', 0, 9],
          ['M-108 -140Q-54 -122 0 -140Q8 -28 -54 -8Q-116 -28 -108 -140Z', GOLD],
          ['M-88 -96q12 -16 26 0M-44 -96q12 -16 26 0', 0, 8],
          ['M-84 -66Q-54 -72 -24 -66Q-30 -32 -54 -30Q-78 -32 -84 -66Z', '#8f1f3b'],
        ],
      ],
      reel: [
        230,
        200,
        (c) => [
          ['M0 -14H112V-34', 0, 26],
          ['M0 -14H112V-34', 0, 15, c.b],
          [ci(-8, -98, 92), STEEL],
          ...[0, 1, 2, 3, 4].map((i) => {
            const a = (i * 2 * Math.PI) / 5 - Math.PI / 2;
            return [ci(-8 + 54 * Math.cos(a), -98 + 54 * Math.sin(a), 23), '#2b2a2e', 4];
          }),
          [ci(-8, -98, 13), WHITE, 4],
        ],
      ],
      popcorn: [
        170,
        220,
        () => [
          [
            'M-68 -138q-20 -26 10 -38q2 -26 30 -20q16 -26 38 -6q28 -10 34 16q32 4 20 34q10 16 -8 26H-58Z',
            '#ffe9a8',
          ],
          [
            'M-38 -164q10 -10 18 0M2 -176q10 -10 18 0M20 -148q10 -10 18 0M-12 -144q10 -8 16 0',
            0,
            5,
            '#d99a35',
          ],
          ['M-72 -136H72L52 -4H-52Z', WHITE],
          ['M-72 -136H-43L-31 -4H-52ZM-14 -136H15L11 -4H-10ZM44 -136H72L52 -4H32Z', RED, 3],
          ['M-72 -136H72L52 -4H-52Z', 0, 5],
        ],
      ],
      /* sales and meetings */
      armchair: [
        220,
        190,
        (c) => [
          ['M-64 -28L-70 -4M64 -28L70 -4', 0, 12, DARK],
          ['M-70 -100V-150q0 -34 34 -34H36q34 0 34 34V-100Z', c.b],
          [rr(-68, -94, 136, 46, 12), c.c],
          [
            'M-104 -88q0 -24 22 -24t22 24V-56H60V-88q0 -24 22 -24t22 24V-44q0 20 -20 20H-84q-20 0 -20 -20Z',
            c.b,
          ],
          [ci(-24, -146, 4), CREAM, 3],
          [ci(24, -146, 4), CREAM, 3],
        ],
      ],
      toaster: [
        220,
        190,
        () => [
          ['M-62 -110V-166q-10 -20 14 -20H4q24 0 14 20V-110Z', '#e2994a'],
          ['M-50 -112V-160q-6 -14 8 -14H-4q14 0 10 14V-112Z', '#ffe2a8', 0.1],
          ['M-96 -18V-92q0 -30 30 -30H66q30 0 30 30V-18Z', '#7cc4c0'],
          [rr(-76, -20, 28, 16, 4), '#2b2a2e'],
          [rr(48, -20, 28, 16, 4), '#2b2a2e'],
          ['M72 -92V-48', 0, 6],
          [rr(60, -88, 26, 13, 5), WHITE],
          ['M-74 -92q4 -12 16 -12', 0, 8, WHITE],
          ['M-70 -52H34', 0, 5],
        ],
      ],
      rack: [
        250,
        240,
        (c) => [
          ['M-104 -8V-212H104V-8M-122 -6H-86M86 -6H122', 0, 10],
          ['M-52 -212v10M8 -212v10M62 -212v10', 0, 5],
          ['M-52 -204L-94 -178L-82 -152L-72 -158V-70H-32V-158L-22 -152L-10 -178Z', c.b],
          ['M8 -204L-6 -190L-4 -150L-22 -52H38L20 -150L22 -190Z', GOLD],
          ['M62 -204L28 -178L38 -152L46 -158V-86H80V-158L88 -152L98 -178Z', c.d],
          ['M46 -132H80M46 -112H80', 0, 7, WHITE],
        ],
      ],
      tag: [
        170,
        200,
        (c) => [
          ['M24 -168C40 -204 76 -196 66 -168', 0, 6],
          ['M-24 -178L52 -172L58 -98L-22 -10L-84 -70Z', c.c],
          [ci(30, -148, 11), WHITE, 4],
          ['M-46 -76L-20 -50M-24 -100L2 -74', 0, 9],
        ],
      ],
      box: [
        220,
        190,
        () => [
          ['M-84 -110L-48 -150H48L84 -110Z', '#8a5a30'],
          ['M-30 -112V-164q0 -12 12 -12H8V-112Z', '#5b8fd0'],
          ['M12 -112L22 -172L58 -164L50 -112Z', '#f0608a'],
          [rr(-84, -112, 168, 106, 3), '#d3a064'],
          ['M-84 -112L-108 -78H-24L-12 -112ZM84 -112L108 -78H24L12 -112Z', '#e4b67c'],
          ['M-54 -36H-8', 0, 7],
        ],
      ],
      table: [
        270,
        170,
        (c) => [
          ['M-120 -150V-6M-120 -62H-72V-6M120 -150V-6M120 -62H72V-6', 0, 20],
          ['M-120 -150V-6M-120 -62H-72V-6M120 -150V-6M120 -62H72V-6', 0, 10, c.b],
          ['M0 -92V-10M-34 -8H34', 0, 13],
          [rr(-84, -108, 168, 20, 6), WOOD],
          ['M-22 -110v-20h26v20Z', WHITE, 4],
          ['M4 -124q12 0 8 10l-8 2', 0, 4],
        ],
      ],
      hand: [
        150,
        240,
        (c) => [
          [
            'M-46 -78V-178a13 13 0 0 1 26 0V-206a13 13 0 0 1 26 0V-198a13 13 0 0 1 26 0V-172a12 12 0 0 1 24 0V-112C62 -118 74 -138 82 -142a13 13 0 0 1 20 16C92 -104 72 -76 46 -62H-34Q-46 -66 -46 -78Z',
            '#e0a070',
          ],
          ['M-20 -178V-136M6 -198V-136M32 -172V-136', 0, 5],
          ['M-42 -62H48L56 -4H-50Z', c.b],
          [rr(-50, -74, 106, 22, 6), WHITE],
        ],
      ],
      ballot: [
        200,
        210,
        (c) => [
          ['M-44 -118V-204H44V-118Z', WHITE],
          ['M-20 -164L-6 -148L24 -184', 0, 11, LEAF],
          ['M-92 -124H92V-4H-92Z', c.d],
          [rr(-100, -138, 200, 26, 5), c.b],
          ['M-52 -125H52', 0, 8],
          [star(0, -58, 34), WHITE, 4],
        ],
      ],
      /* games */
      dice: [
        200,
        150,
        () => [
          ['M-92 -78L-44 -126L4 -78L-44 -30Z', RED],
          [ci(-68, -78, 7), WHITE, 0.1],
          [ci(-44, -78, 7), WHITE, 0.1],
          [ci(-20, -78, 7), WHITE, 0.1],
          [rr(-6, -100, 94, 94, 16), WHITE],
          ...[
            [18, -76],
            [64, -76],
            [41, -53],
            [18, -30],
            [64, -30],
          ].map(([x, y]) => [ci(x, y, 7.5), '#1c1a1d', 0.1]),
        ],
      ],
      cards: [
        190,
        190,
        () => [
          ['M-92 -150L-12 -172L22 -46L-58 -24Z', RED],
          ['M-76 -140L-22 -155L6 -56L-48 -40Z', 0, 5, WHITE],
          ['M-10 -178L84 -158L58 -22L-36 -42Z', WHITE],
          [
            'M24 -56C-4 -78 -8 -96 4 -108C16 -118 30 -108 34 -98C40 -108 56 -112 64 -98C70 -82 56 -68 24 -56Z',
            RED,
            3,
          ],
          ['M6 -160l12 3M56 -44l-12 -3', 0, 9, RED],
        ],
      ],
      chess: [
        150,
        220,
        () => [
          [
            'M-46 -48C-50 -96 -14 -108 -10 -130C-26 -122 -44 -112 -56 -118C-72 -126 -66 -142 -54 -154C-42 -186 -20 -196 4 -198L14 -216L26 -194C66 -168 66 -100 46 -48Z',
            WHITE,
          ],
          [ci(-12, -164, 5), '#1c1a1d', 2],
          ['M28 -178C50 -148 46 -110 38 -84', 0, 7],
          [rr(-54, -52, 108, 20, 6), WHITE],
          [rr(-66, -30, 132, 26, 6), WHITE],
        ],
      ],
      bingo: [
        180,
        210,
        (c) => [
          [rr(-82, -206, 164, 202, 8), c.b],
          [rr(-68, -160, 136, 142, 2), WHITE],
          ['M-23 -160V-18M23 -160V-18M-68 -113H68M-68 -66H68', 0, 4],
          ['M-50 -183H50', 0, 13, WHITE],
          [ci(-45, -136, 15), GOLD, 3],
          [ci(0, -90, 15), GOLD, 3],
          [ci(45, -42, 15), GOLD, 3],
          [ci(45, -136, 15), GOLD, 3],
        ],
      ],
      dartboard: [
        190,
        190,
        () => {
          const w = (r, k) =>
            Array.from({ length: 6 }, (_, i) => {
              const a = ((i * 2 + k) * Math.PI) / 6,
                b = a + Math.PI / 6;
              return `M0 -94L${n(r * Math.cos(a))} ${n(-94 + r * Math.sin(a))}A${r} ${r} 0 0 1 ${n(r * Math.cos(b))} ${n(-94 + r * Math.sin(b))}Z`;
            }).join('');
          return [
            [ci(0, -94, 90), '#2b2a2e'],
            [ci(0, -94, 74), CREAM, 0.1],
            [w(74, 0), '#2b2a2e', 0.1],
            [ci(0, -94, 46), 0, 9, RED],
            [ci(0, -94, 17), LEAF, 3],
            [ci(0, -94, 7), RED, 2],
            ['M4 -96L56 -138', 0, 8, STEEL],
            ['M54 -136L66 -168L78 -154L94 -144L70 -128Z', GOLD, 4],
          ];
        },
      ],
      pins: [
        220,
        210,
        (c) => [
          [
            'M30 -204C54 -204 58 -178 50 -156C42 -132 72 -112 66 -66Q62 -20 50 -6H10Q-2 -20 -6 -66C-12 -112 18 -132 10 -156C2 -178 6 -204 30 -204Z',
            WHITE,
          ],
          ['M11 -152H49M13 -136H47', 0, 8, RED],
          [ci(-46, -56, 52), c.d],
          [ci(-58, -78, 6), '#1c1a1d', 1],
          [ci(-38, -82, 6), '#1c1a1d', 1],
          [ci(-46, -60, 6), '#1c1a1d', 1],
        ],
      ],
      /* making things */
      scissors: [
        150,
        230,
        (c) => [
          ['M-22 -84L42 -226L46 -186L4 -78ZM22 -84L-42 -226L-46 -186L-4 -78Z', STEEL],
          [ci(-36, -44, 28, 34), 0, 27],
          [ci(36, -44, 28, 34), 0, 27],
          [ci(-36, -44, 28, 34), 0, 16, c.b],
          [ci(36, -44, 28, 34), 0, 16, c.b],
          [ci(0, -96, 7), WHITE, 4],
        ],
      ],
      yarn: [
        200,
        210,
        (c) => [
          ['M-30 -110L-72 -200M24 -112L64 -204', 0, 11, WOOD],
          [ci(-73, -202, 10), GOLD, 4],
          [ci(65, -206, 10), GOLD, 4],
          [ci(0, -76, 72), c.b],
          [
            'M-60 -112Q-10 -110 34 -18M-36 -134Q20 -120 58 -40M-70 -84Q-34 -78 6 -8M-6 -146Q40 -132 70 -80M-46 -24Q-20 -70 38 -72',
            0,
            5,
            WHITE,
          ],
          ['M40 -14Q74 6 96 -14', 0, 8],
        ],
      ],
      sewing: [
        250,
        190,
        (c) => [
          ['M-92 -182H78q30 0 30 30V-44H46V-116H-34V-92H-92Z', c.b],
          ['M-64 -92V-40', 0, 7, GREY],
          [rr(-78, -96, 28, 16, 3), STEEL],
          [rr(-114, -40, 228, 34, 8), WHITE],
          ['M-96 -44H-20', 0, 7, GOLD],
          [ci(110, -146, 15, 24), STEEL],
          [rr(8, -204, 26, 22, 3), GOLD],
          ['M-66 -156H22', 0, 6, WHITE],
        ],
      ],
      camera: [
        220,
        170,
        (c) => [
          ['M-42 -130L-28 -160H28L42 -130Z', '#2b2a2e'],
          [rr(-104, -134, 208, 128, 16), c.d],
          ['M-104 -102H104V-42H-104Z', '#2b2a2e'],
          [ci(0, -72, 52), STEEL],
          [ci(0, -72, 36), '#2b2a2e'],
          [ci(-10, -83, 10), SKY, 2],
          [rr(58, -124, 32, 14, 3), WHITE, 4],
          [ci(-78, -118, 8), RED, 4],
        ],
      ],
      pencil: [
        80,
        270,
        () => [
          ['M-26 -218H26V-66L0 -6L-26 -66Z', '#f7d5a2'],
          ['M-26 -218H26V-66Q17 -78 9 -66Q0 -78 -9 -66Q-17 -78 -26 -66Z', GOLD],
          ['M-9 -26H9L0 -6Z', '#1c1a1d', 3],
          ['M-9 -216V-70M9 -216V-70', 0, 4],
          [rr(-28, -236, 56, 22, 2), STEEL],
          ['M-26 -236V-248q0 -18 26 -18t26 18V-236Z', '#f08ba5'],
        ],
      ],
      globe: [
        190,
        230,
        () => [
          ['M54 -204A92 92 0 0 1 -44 -46', 0, 10, WOOD],
          ['M0 -46V-16', 0, 12],
          ['M-52 -4q0 -18 52 -18t52 18Z', WOOD],
          [ci(4, -128, 74), '#6db5e0'],
          [
            'M-44 -172Q-12 -204 18 -194Q28 -176 6 -166Q14 -146 -10 -138Q-22 -116 -40 -130Q-60 -146 -44 -172Z',
            LEAF,
            4,
          ],
          ['M26 -140Q54 -152 70 -132Q66 -96 42 -80Q24 -92 32 -108Q14 -122 26 -140Z', LEAF, 4],
        ],
      ],
      microscope: [
        190,
        240,
        (c) => [
          ['M30 -176C92 -160 84 -60 30 -44', 0, 33],
          ['M30 -176C92 -160 84 -60 30 -44', 0, 22, c.b],
          ['M-34 -218L6 -234L50 -124L10 -108Z', WHITE],
          ['M-24 -196L18 -212', 0, 8, c.b],
          ['M18 -112L42 -122L50 -100L26 -90Z', '#2b2a2e'],
          [rr(-34, -80, 100, 16, 4), STEEL],
          ['M-70 -4q0 -40 40 -40H50q40 0 40 40Z', c.b],
        ],
      ],
      /* outdoors */
      gloves: [
        200,
        190,
        () => [
          [
            'M-88 -52V-120q0 -14 11 -14t11 14V-150q0 -14 11 -14t11 14V-148q0 -14 11 -14t11 14V-112L-10 -122q12 -8 18 2L-18 -52Z',
            '#e9a23b',
          ],
          [
            'M88 -52V-120q0 -14 -11 -14t-11 14V-150q0 -14 -11 -14t-11 14V-148q0 -14 -11 -14t-11 14V-112L10 -122q-12 -8 -18 2L18 -52Z',
            '#f2b653',
          ],
          [rr(-94, -56, 82, 50, 7), LEAF],
          [rr(12, -56, 82, 50, 7), LEAF],
          ['M-82 -31H-24M24 -31H82', 0, 6, WHITE],
        ],
      ],
      rake: [
        170,
        270,
        (c) => [
          ['M0 -266V-90', 0, 21],
          ['M0 -266V-90', 0, 11, WOOD],
          ['M0 -96L-66 -14M0 -96L-40 -10M0 -96L-14 -8M0 -96L14 -8M0 -96L40 -10M0 -96L66 -14', 0, 15],
          ['M0 -96L-66 -14M0 -96L-40 -10M0 -96L-14 -8M0 -96L14 -8M0 -96L40 -10M0 -96L66 -14', 0, 6, c.c],
          ['M-44 -46Q0 -64 44 -46', 0, 8],
          [rr(-14, -112, 28, 28, 5), c.b],
        ],
      ],
      bag: [
        170,
        200,
        () => [
          ['M-10 -146C-46 -192 -66 -170 -30 -138M10 -146C46 -192 66 -170 30 -138', 0, 10],
          [
            'M-22 -146H22C74 -128 94 -56 72 -18Q64 -4 44 -4H-44Q-64 -4 -72 -18C-94 -56 -74 -128 -22 -146Z',
            '#3f4a52',
          ],
          ['M-20 -140H20', 0, 12, GOLD],
          ['M-46 -96Q-60 -72 -56 -44M40 -104Q54 -84 54 -60', 0, 7, GREY],
        ],
      ],
      tent: [
        260,
        180,
        (c) => [
          ['M0 -168L-10 -178M0 -168L10 -178', 0, 9],
          ['M0 -168L118 -6H-118Z', c.c],
          ['M0 -168L46 -6H-46Z', '#2b2a2e'],
          ['M0 -168L-46 -6H-74ZM0 -168L46 -6H74Z', c.b],
          ['M-126 -5H126', 0, 7],
        ],
      ],
      canoe: [
        290,
        140,
        () => [
          ['M40 -136L-30 -20', 0, 19],
          ['M40 -136L-30 -20', 0, 9, '#e6bd84'],
          ['M32 -110L54 -148Q70 -150 66 -128L50 -98Z', '#e6bd84'],
          ['M-138 -88Q-100 -62 0 -62T138 -88Q132 -12 84 -8H-84Q-132 -12 -138 -88Z', RED],
          ['M-120 -46Q-60 -32 0 -32T120 -46', 0, 7, CREAM],
        ],
      ],
      snowflake: [
        170,
        180,
        () => {
          let d = '';
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3 - Math.PI / 2,
              q = (r, t) => `${n(r * Math.cos(a + t))} ${n(-88 + r * Math.sin(a + t))}`;
            d += `M0 -88L${q(80, 0)}M${q(46, 0)}L${q(70, 0.36)}M${q(46, 0)}L${q(70, -0.36)}`;
          }
          return [
            [d, 0, 21],
            [d, 0, 11, '#8fd0f0'],
          ];
        },
      ],
      mitten: [
        150,
        190,
        (c) => [
          ['M-46 -56V-134Q-46 -182 2 -182T50 -134V-112Q60 -128 70 -120Q82 -108 66 -86L46 -56Z', c.b],
          ['M-44 -104q12 -16 24 0t24 0t24 0t20 0', 0, 8, WHITE],
          [star(2, -146, 17, 6, 0.4), WHITE, 0.1],
          [rr(-56, -60, 112, 54, 12), WHITE],
          ['M-28 -54V-12M0 -54V-12M28 -54V-12', 0, 5],
        ],
      ],
      maple: [
        180,
        200,
        () => [
          ['M0 -50V-6', 0, 10],
          [
            'M0 -196L20 -152L48 -168L42 -116L72 -138L84 -114L74 -86L42 -60L46 -44L0 -50L-46 -44L-42 -60L-74 -86L-84 -114L-72 -138L-42 -116L-48 -168L-20 -152Z',
            '#dd4a28',
          ],
          ['M0 -54V-144M0 -74L42 -104M0 -74L-42 -104', 0, 5, '#ffcf9a'],
        ],
      ],
      umbrella: [
        220,
        230,
        (c) => [
          ['M0 -206V-32q0 26 -24 26t-22 -24', 0, 11],
          [
            'M-104 -106C-100 -176 -56 -206 0 -206S100 -176 104 -106Q88 -126 70 -106Q52 -126 35 -106Q18 -126 0 -106Q-18 -126 -35 -106Q-52 -126 -70 -106Q-88 -126 -104 -106Z',
            c.b,
          ],
          ['M0 -206C-26 -180 -36 -146 -35 -106Q-18 -126 0 -106Q18 -126 35 -106C36 -146 26 -180 0 -206Z', c.c],
          ['M0 -206V-222', 0, 9],
        ],
      ],
      /* sport */
      football: [
        210,
        150,
        () => [
          ['M-102 -76C-70 -150 70 -150 102 -76C70 -2 -70 -2 -102 -76Z', '#9a5528'],
          ['M-68 -119Q-54 -76 -68 -33M68 -119Q54 -76 68 -33', 0, 9, WHITE],
          ['M-34 -76H34M-20 -88V-64M0 -88V-64M20 -88V-64', 0, 7, WHITE],
        ],
      ],
      hoop: [
        230,
        220,
        () => [
          [rr(-106, -214, 212, 134, 8), WHITE],
          [rr(-38, -164, 76, 56, 2), 0, 8, RED],
          [
            'M-50 -86L-32 -8M50 -86L32 -8M-18 -84L-12 -8M18 -84L12 -8M-44 -58L32 -8M44 -58L-32 -8M-50 -86L12 -8M50 -86L-12 -8',
            0,
            5,
          ],
          [ci(0, -86, 56, 12), 0, 15],
          [ci(0, -86, 56, 12), 0, 7, '#ef6a2a'],
        ],
      ],
      racket: [
        170,
        270,
        (c) => [
          ['M0 -106V-14', 0, 25],
          ['M0 -70V-14', 0, 14, '#2b2a2e'],
          ['M0 -106V-72', 0, 14, c.b],
          [ci(0, -184, 62, 78), WHITE],
          [
            'M-40 -238V-130M-20 -254V-114M0 -258V-110M20 -254V-114M40 -238V-130M-56 -212H56M-60 -192H60M-60 -172H60M-54 -150H54',
            0,
            3,
          ],
          [ci(0, -184, 62, 78), 0, 19],
          [ci(0, -184, 62, 78), 0, 9, c.b],
          [ci(58, -32, 26), '#d3e34a'],
          ['M38 -46Q56 -34 50 -9', 0, 4, WHITE],
        ],
      ],
      shoe: [
        250,
        150,
        (c) => [
          ['M-108 -34V-126Q-86 -112 -62 -134L6 -76Q30 -60 72 -56Q108 -52 108 -28V-24H-108Z', c.b],
          ['M-110 -30H110Q112 -6 90 -6H-92Q-112 -6 -110 -30Z', WHITE],
          ['M-46 -108L-22 -124M-26 -90L-4 -106M-6 -74L14 -92', 0, 8, WHITE],
          ['M-92 -46Q-40 -46 -28 -84', 0, 10, GOLD],
        ],
      ],
      mat: [
        250,
        120,
        (c) => [
          ['M-40 -34H122V-4H-40Z', c.b],
          [rr(-112, -106, 160, 102, 40), c.b],
          [ci(-66, -54, 46, 50), c.d],
          ['M-66 -54m-24 0a24 27 0 1 1 26 27M-66 -54m-8 2a10 11 0 1 1 11 10', 0, 6, WHITE],
          ['M10 -104V-6', 0, 10, WHITE],
        ],
      ],
      skateboard: [
        270,
        110,
        (c) => [
          [ci(-68, -26, 21), WHITE],
          [ci(68, -26, 21), WHITE],
          [ci(-68, -26, 6), '#1c1a1d', 2],
          [ci(68, -26, 6), '#1c1a1d', 2],
          ['M-88 -56H-48L-58 -38H-78ZM88 -56H48L58 -38H78Z', STEEL],
          ['M-128 -88Q-104 -66 -84 -66H84Q104 -66 128 -88', 0, 25],
          ['M-128 -88Q-104 -66 -84 -66H84Q104 -66 128 -88', 0, 14, c.b],
        ],
      ],
      goggles: [
        250,
        110,
        (c) => [
          ['M-74 -58C-124 -58 -124 -96 -96 -100M74 -58C124 -58 124 -96 96 -100', 0, 20],
          ['M-74 -58C-124 -58 -124 -96 -96 -100M74 -58C124 -58 124 -96 96 -100', 0, 10, c.b],
          ['M-20 -56Q0 -72 20 -56', 0, 14],
          ['M-92 -64Q-88 -92 -52 -92Q-10 -90 -12 -54Q-18 -10 -56 -10Q-94 -14 -92 -64Z', c.b],
          ['M92 -64Q88 -92 52 -92Q10 -90 12 -54Q18 -10 56 -10Q94 -14 92 -64Z', c.b],
          ['M-76 -62Q-72 -78 -50 -78Q-24 -76 -26 -54Q-32 -26 -56 -26Q-78 -28 -76 -62Z', SKY],
          ['M76 -62Q72 -78 50 -78Q24 -76 26 -54Q32 -26 56 -26Q78 -28 76 -62Z', SKY],
          ['M-62 -58q4 -8 14 -9M38 -58q4 -8 14 -9', 0, 6, WHITE],
        ],
      ],
      /* work, notices and reminders */
      toolbox: [
        230,
        170,
        () => [
          ['M-40 -118V-160H40V-118', 0, 25],
          ['M-40 -118V-160H40V-118', 0, 14, '#2b2a2e'],
          [rr(-106, -120, 212, 114, 8), RED],
          ['M-106 -76H106', 0, 7],
          [rr(-62, -92, 26, 32, 4), STEEL],
          [rr(36, -92, 26, 32, 4), STEEL],
          ['M-86 -100H-30', 0, 6, WHITE],
        ],
      ],
      roller: [
        220,
        230,
        (c) => [
          [rr(-92, -92, 100, 86, 6), WHITE],
          [
            'M-92 -86q10 -18 24 -18H-16q14 0 24 18V-66q-10 0 -10 14t-12 14t-12 -16t-12 -12t-14 18t-14 10t-12 -22t-20 -6Z',
            c.b,
          ],
          ['M44 -196H94V-150H54V-104', 0, 9],
          [rr(-66, -222, 114, 50, 12), c.b],
          ['M54 -108V-40', 0, 25],
          ['M54 -108V-40', 0, 14, WOOD],
        ],
      ],
      hat: [
        220,
        140,
        () => [
          ['M-82 -34C-82 -100 -46 -130 0 -130S82 -100 82 -34Z', GOLD],
          ['M-20 -128V-34M20 -128V-34M-54 -108V-34M54 -108V-34', 0, 5],
          [rr(-18, -136, 36, 104, 8), '#ffdd6b'],
          ['M-104 -36H104q0 28 -26 28H-78q-26 0 -26 -28Z', GOLD],
        ],
      ],
      apron: [
        170,
        230,
        (c) => [
          ['M-32 -176C-30 -234 30 -234 32 -176', 0, 10],
          ['M-74 -118L-94 -100M74 -118L94 -100', 0, 9],
          ['M-38 -180H38Q36 -138 76 -122V-24q0 20 -20 20H-56q-20 0 -20 -20V-122Q-36 -138 -38 -180Z', c.b],
          ['M-42 -94H42V-54q0 14 -14 14H-28q-14 0 -14 -14Z', WHITE],
          [ci(0, -146, 9), GOLD, 3],
        ],
      ],
      envelope: [
        220,
        150,
        () => [
          [rr(-104, -142, 208, 136, 6), CREAM],
          ['M-102 -8L-22 -78M102 -8L22 -78', 0, 5],
          ['M-102 -140L0 -52L102 -140Z', WHITE],
          [
            'M0 -34C-28 -54 -36 -66 -32 -80C-26 -92 -8 -90 0 -78C8 -90 26 -92 32 -80C36 -66 28 -54 0 -34Z',
            RED,
            4,
          ],
        ],
      ],
      calendar: [
        190,
        200,
        () => [
          [rr(-86, -176, 172, 170, 10), WHITE],
          ['M-86 -122V-166q0 -10 10 -10H76q10 0 10 10V-122Z', RED],
          ['M-46 -194V-156M46 -194V-156', 0, 13],
          ...each([0, 1, 2], (r) =>
            [0, 1, 2, 3].map((k) => [
              rr(-68 + k * 37, -108 + r * 33, 25, 21, 3),
              r === 1 && k === 2 ? RED : STEEL,
              0.1,
            ]),
          ),
        ],
      ],
      key: [
        120,
        230,
        () => [
          ['M0 -138V-12M0 -16H34M0 -48H26', 0, 28],
          ['M0 -138V-12M0 -16H34M0 -48H26', 0, 17, '#f0b32c'],
          [ci(0, -176, 38), 0, 31],
          [ci(0, -176, 38), 0, 20, '#f0b32c'],
        ],
      ],
    };
  };

  /* what a poster is about -> what may stand on it: tall things at the back, small ones in front */
  SZ.kits = {
    craft: [
      ['vase', 'wheel', 'brushes', 'paint', 'pencil'],
      ['mug', 'bowl', 'scissors', 'apron'],
    ],
    shop: [
      ['shop', 'fern', 'balloons', 'megaphone', 'tag'],
      ['bun', 'coffee', 'gift', 'tag', 'heart'],
    ],
    yard: [
      ['armchair', 'lamp', 'rack', 'toaster', 'bike', 'box'],
      ['tag', 'record', 'camera', 'vase', 'books', 'toaster'],
    ],
    tech: [
      ['laptop', 'bulb', 'rocket', 'microscope'],
      ['mug', 'bolt', 'bubble', 'headphones', 'pizza'],
    ],
    party: [
      ['balloons', 'grill', 'tree', 'house', 'cake'],
      ['watermelon', 'burger', 'cone', 'smile', 'gift', 'pie'],
    ],
    sport: [
      ['trophy', 'racket', 'hoop', 'shoe', 'megaphone'],
      ['ball', 'shoe', 'star', 'bolt', 'football'],
    ],
    jazz: [
      ['sax', 'piano', 'record', 'drum', 'mic'],
      ['cocktail', 'ticket', 'star', 'cassette'],
    ],
    music: [
      ['electric', 'amp', 'drum', 'mic', 'guitar', 'record'],
      ['cassette', 'ticket', 'bolt', 'headphones', 'star'],
    ],
    games: [
      ['quiz', 'trophy', 'pint', 'chess', 'bingo'],
      ['pint', 'dice', 'cards', 'bulb', 'star', 'pencil'],
    ],
    film: [
      ['popcorn', 'reel', 'ticket'],
      ['ticket', 'popcorn', 'star', 'camera'],
    ],
    stage: [
      ['masks', 'mic', 'ticket'],
      ['ticket', 'masks', 'star', 'smile'],
    ],
    cat: [
      ['cat', 'house', 'tree'],
      ['heart', 'bowl', 'star'],
    ],
    baking: [
      ['cake', 'pie', 'apron', 'jar'],
      ['doughnut', 'bun', 'croissant', 'strawberries', 'pie'],
    ],
    kitchen: [
      ['pan', 'apron', 'pot', 'pepper', 'tongs'],
      ['lemon', 'mushroom', 'burger', 'noodles', 'bowl'],
    ],
    drinks: [
      ['pint', 'wine', 'cocktail'],
      ['lemon', 'cocktail', 'pint', 'star'],
    ],
    food: [
      ['pot', 'pepper', 'can', 'pan', 'apron'],
      ['bowl', 'taco', 'pie', 'lemon', 'mushroom', 'noodles'],
    ],
    cleanup: [
      ['rake', 'bag', 'tree', 'fern'],
      ['gloves', 'can', 'flower', 'heart'],
    ],
    outdoors: [
      ['tent', 'tree', 'canoe', 'sun'],
      ['maple', 'mushroom', 'sun', 'star'],
    ],
    winter: [
      ['snowflake', 'mitten', 'house', 'tree'],
      ['mitten', 'mug', 'snowflake', 'heart'],
    ],
    fall: [
      ['pumpkin', 'maple', 'tree', 'rake'],
      ['maple', 'pie', 'mushroom', 'pumpkin'],
    ],
    garden: [
      ['fern', 'sun', 'spray', 'tree', 'rake'],
      ['flower', 'strawberries', 'gloves', 'mushroom', 'lemon'],
    ],
    meeting: [
      ['hand', 'table', 'megaphone', 'ballot'],
      ['mug', 'bubble', 'calendar', 'pencil', 'coffee'],
    ],
    learn: [
      ['pencil', 'globe', 'bulb', 'microscope', 'books'],
      ['mug', 'star', 'pencil', 'books'],
    ],
    library: [
      ['books', 'bubble', 'lamp', 'bulb', 'globe'],
      ['mug', 'pencil', 'heart', 'books'],
    ],
    jobs: [
      ['hand', 'megaphone', 'envelope', 'key'],
      ['pencil', 'coffee', 'star', 'calendar'],
    ],
    works: [
      ['roller', 'toolbox', 'hat', 'brushes'],
      ['hat', 'roller', 'toolbox', 'calendar'],
    ],
    any: [
      ['megaphone', 'balloons', 'sun', 'bulb', 'calendar'],
      ['star', 'heart', 'smile', 'bolt', 'flower'],
    ],
  };
  /* the wording picks the set before the wider subject does; the first match wins */
  SZ.kitOf = [
    [
      'works',
      /\bwet paint|out of order|under construction|renovat\w*|repairs?\b|repair caf[eé]|closed for\b/i,
    ],
    [
      'yard',
      /\b(?:yard|garage|rummage|jumble|moving|estate|boot|clothing) (?:sale|swap)|flea market|thrift|second[- ]?hand|vintage|toy drive|coat drive\b/i,
    ],
    [
      'baking',
      /\bbake(?:ry)?\b|\bbaking\b|bake[- ]?off|cakes?\b|cookies?\b|pastr\w+|doughnuts?|donuts?|croissants?/i,
    ],
    ['kitchen', /\b(?:line )?cooks?\b(?![- ]?off)|\bchefs?\b|kitchen|restaurant|supper club|cooking/i],
    ['drinks', /\b(?:wine|beer|brew\w*|cocktails?|happy hour|cider|whisk[e]?y)\b/i],
    [
      'games',
      /\b(?:trivia|quiz|bingo|games? night|board games?|chess|poker|cards|darts?|bowling|puzzles?)\b/i,
    ],
    ['film', /\b(?:movies?|films?|screening|cinema|documentary)\b/i],
    ['stage', /\b(?:theat(?:re|er)|musical|play|comedy|improv|drama|auditions?|stand-?up|burlesque|drag)\b/i],
    ['cleanup', /\bclean[- ]?up|litter|recycl\w*|leaf (?:drive|raking)|compost\b/i],
    ['winter', /\b(?:winter|snow\w*|skat(?:e|ing) party|holidays?|christmas|solstice)\b/i],
    ['fall', /\b(?:autumn|fall (?:fair|festival|market)|harvest|pumpkins?|hallowe'?en|thanksgiving)\b/i],
    ['outdoors', /\b(?:camp(?:ing|out|fire)?|hik(?:e|ing)|canoe\w*|paddl\w*|trail|scouts?|fishing)\b/i],
    [
      'meeting',
      /\b(?:meeting|town hall|council|public hearing|vote|voting|elections?|association|union|rally|petition)\b/i,
    ],
    ['jobs', /\b(?:hiring|now hiring|job fair|jobs?|careers?|help wanted|volunteers? (?:needed|wanted))\b/i],
    ['learn', /\b(?:school|tutor\w*|science|students?|lecture|seminar|course|lessons?)\b/i],
  ];
  /* a word that names a thing brings that thing along */
  SZ.namedThings = [
    ['pizza', /\bpizza\b/i],
    ['taco', /\btacos?\b/i],
    ['burger', /\bburgers?\b/i],
    ['noodles', /\b(?:noodles?|ramen|pho)\b/i],
    ['pepper', /\bchill?i\b/i],
    ['cone', /\bice[- ]?cream|gelato\b/i],
    ['bun', /\bcinnamon buns?|cinnamon rolls?\b/i],
    ['coffee', /\bcoffee\b/i],
    ['pie', /\bpies?\b/i],
    ['wine', /\bwine\b/i],
    ['pint', /\b(?:beers?|pub|brewery|taproom)\b/i],
    ['cocktail', /\bcocktails?\b/i],
    ['strawberries', /\b(?:strawberr\w+|berr(?:y|ies))\b/i],
    ['watermelon', /\bwatermelon\b/i],
    ['lemon', /\blemon\w*\b/i],
    ['pumpkin', /\b(?:pumpkins?|hallowe'?en)\b/i],
    ['mushroom', /\b(?:mushrooms?|foraging)\b/i],
    ['bike', /\b(?:bikes?|bicycles?|cycling)\b/i],
    ['piano', /\bpiano\b/i],
    ['guitar', /\b(?:guitar|acoustic|open mic|folk)\b/i],
    ['sax', /\b(?:sax\w*|jazz)\b/i],
    ['mic', /\b(?:karaoke|open mic|comedy|poetry|spoken word)\b/i],
    ['headphones', /\b(?:dj|podcast|listening party)\b/i],
    ['record', /\b(?:records?|vinyl)\b/i],
    ['chess', /\bchess\b/i],
    ['bingo', /\bbingo\b/i],
    ['cards', /\b(?:poker|card (?:games?|night)|euchre|cribbage|bridge club)\b/i],
    ['dartboard', /\bdarts?\b/i],
    ['pins', /\bbowling\b/i],
    ['dice', /\bboard games?|games? night|casino\b/i],
    ['quiz', /\b(?:trivia|quiz)\b/i],
    ['yarn', /\b(?:knit\w*|crochet\w*|yarn)\b/i],
    ['sewing', /\b(?:sew\w*|quilt\w*|mending)\b/i],
    ['wheel', /\b(?:potter\w*|ceramics?|clay)\b/i],
    ['camera', /\bphoto\w*\b/i],
    ['paint', /\b(?:painting|art (?:class|show|fair)|watercolou?rs?)\b/i],
    ['microscope', /\bscience\b/i],
    ['football', /\bfootball\b/i],
    ['hoop', /\bbasketball\b/i],
    ['racket', /\b(?:tennis|pickleball|badminton|squash)\b/i],
    ['shoe', /\b(?:5k|10k|fun run|marathon|running|walkathon)\b/i],
    ['mat', /\b(?:yoga|pilates|stretch\w*)\b/i],
    ['skateboard', /\bskate\w*\b/i],
    ['goggles', /\b(?:swim\w*|pool party)\b/i],
    ['ballot', /\b(?:vote|votes|voting|elections?|ballot)\b/i],
    ['envelope', /\b(?:letter writing|penpals?|pen pals?|mail)\b/i],
    ['toolbox', /\brepair\w*\b/i],
    ['umbrella', /\brain(?!\s+or)\w*\b/i],
    ['popcorn', /\bpopcorn\b/i],
    ['rack', /\bcloth(?:es|ing) swap\b/i],
  ];
})();
