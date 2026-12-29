/* Stickers: flat drawings with a white cut edge and a hard shadow, and what the two sticker styles share. */
(function () {
  const SZ = window.SZ,
    C = SZ.colour,
    A = SZ.art,
    n = SZ.n,
    { G } = A,
    T = SZ.text,
    WHITE = '#ffffff';
  const rr = (x, y, w, h, r = 0) => {
    r = Math.min(r, w / 2, h / 2);
    return r
      ? `M${n(x + r)} ${n(y)}h${n(w - 2 * r)}a${n(r)} ${n(r)} 0 0 1 ${n(r)} ${n(r)}v${n(h - 2 * r)}a${n(r)} ${n(r)} 0 0 1 ${n(-r)} ${n(r)}h${n(2 * r - w)}a${n(r)} ${n(r)} 0 0 1 ${n(-r)} ${n(-r)}v${n(2 * r - h)}a${n(r)} ${n(r)} 0 0 1 ${n(r)} ${n(-r)}Z`
      : `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`;
  };
  const ci = (x, y, r, ry = r) =>
    `M${n(x - r)} ${n(y)}a${n(r)} ${n(ry)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(ry)} 0 1 0 ${n(-2 * r)} 0Z`;
  const star = (x, y, r, k = 5, q = 0.45, a = 0) => {
    let d = '';
    for (let i = 0; i < k * 2; i++) {
      const t = (i * Math.PI) / k - Math.PI / 2 + a,
        s = i % 2 ? r * q : r;
      d += `${i ? 'L' : 'M'}${n(x + s * Math.cos(t))} ${n(y + s * Math.sin(t))}`;
    }
    return d + 'Z';
  };
  const P = (d, f, x) => `<path d="${d}" fill="${f}"${x ? ' ' + x : ''}/>`;

  /* each drawing stands on y = 0: [width, height, parts]. A part is [path, fill, line width, line colour, dashes]; a fill of 0 is a drawn line */
  const things = {
    amp: [
      150,
      250,
      (c) => [
        ['M-52 -236q0 -26 26 -26h52q26 0 26 26', 0, 9],
        [rr(-70, -10, 24, 12), c.ink],
        [rr(46, -10, 24, 12), c.ink],
        [rr(-98, -238, 196, 230, 16), c.b],
        [rr(-82, -176, 164, 152, 8), c.ink],
        [ci(0, -100, 62), c.d],
        [ci(0, -100, 44), '#fff', 4],
        [ci(0, -100, 17), c.ink],
        ...[-68, -42, -16].map((x) => [ci(x, -206, 9), '#fff', 4]),
        [rr(34, -216, 46, 20, 4), c.c, 4],
      ],
    ],
    record: [
      250,
      220,
      (c) => [
        [ci(62, -108, 96), c.ink],
        [ci(62, -108, 76), 0, 2, '#5a5a5a'],
        [ci(62, -108, 60), 0, 2, '#5a5a5a'],
        [ci(62, -108, 28), c.c, 4],
        [rr(-118, -214, 176, 210, 4), c.d],
        ['M-118 -66a88 88 0 0 1 176 0Z', c.b],
        ['M-90 -66a60 60 0 0 1 120 0Z', c.c],
        ['M-62 -66a32 32 0 0 1 64 0Z', '#fff'],
        ['M-100 -44H40M-100 -24H-20', 0, 7],
      ],
    ],
    cassette: [
      230,
      150,
      (c) => [
        [rr(-115, -150, 230, 148, 14), c.c],
        [rr(-96, -134, 192, 88, 8), '#fff'],
        ['M-96 -104H96', 0, 5],
        [rr(-58, -94, 116, 40, 20), c.b],
        [ci(-36, -74, 13), '#fff', 4],
        [ci(36, -74, 13), '#fff', 4],
        ['M-72 -4l12 -32H60l12 32Z', c.d],
        [ci(-30, -17, 4), c.ink],
        [ci(30, -17, 4), c.ink],
      ],
    ],
    drum: [
      246,
      200,
      (c) => [
        ['M-40 -150L-108 -206M36 -150L104 -210', 0, 11],
        [ci(-108, -206, 9), c.c, 4],
        [ci(104, -210, 9), c.c, 4],
        ['M-100 -128V-30a100 28 0 0 0 200 0V-128Z', c.b],
        ['M-100 -104L-62 -14L-22 -84L22 -3L62 -86L98 -26', 0, 5, '#fff'],
        ['M-100 -32a100 28 0 0 0 200 0v16a100 28 0 0 1 -200 0Z', c.c],
        [ci(0, -128, 100, 30), c.c],
        [ci(0, -132, 88, 22), '#fff', 4],
      ],
    ],
    ticket: [
      230,
      116,
      (c) => [
        ['M-112 -112H112V-78a20 20 0 0 0 0 40V-4H-112V-38a20 20 0 0 0 0 -40Z', c.c],
        ['M52 -108V-6', 0, 5, c.ink, '2 13'],
        [star(-26, -56, 34), c.b, 4],
        ['M74 -84V-32', 0, 6],
        ['M90 -84V-32', 0, 3],
      ],
    ],
    pot: [
      270,
      230,
      (c) => [
        [
          'M-54 -190q-20 -22 0 -42t0 -40M0 -196q-20 -22 0 -42t0 -40M54 -190q-20 -22 0 -42t0 -40',
          0,
          11,
          '#fff',
        ],
        ['M-112 -108h-20q-14 0 -14 14v8q0 14 14 14h20M112 -108h20q14 0 14 14v8q0 14 -14 14h-20', 0, 11],
        ['M-116 -138V-44q0 40 44 40H72q44 0 44 -40V-138Z', c.d],
        ['M-116 -84H116V-60H-116Z', c.c],
        [ci(0, -138, 116, 30), c.d],
        [ci(0, -138, 98, 21), c.b, 4],
        [ci(-46, -138, 11, 7), c.c, 3],
        [ci(6, -146, 11, 7), c.ink],
        [ci(44, -134, 11, 7), c.c, 3],
        [ci(-10, -130, 9, 6), '#fff', 3],
      ],
    ],
    pepper: [
      90,
      220,
      (c) => [
        ['M-8 -190C-14 -214 -2 -226 14 -232', 0, 12],
        ['M-38 -172C-46 -196 40 -200 40 -168C46 -96 34 -30 -44 -2C-14 -52 -26 -110 -38 -172Z', c.b],
        ['M-40 -166q2 -34 42 -34t40 36q-12 -12 -22 2q-10 -14 -20 2q-10 -16 -20 0q-8 -14 -20 -6Z', c.g],
        ['M22 -142C26 -106 18 -78 4 -52', 0, 7, '#fff'],
      ],
    ],
    can: [
      140,
      200,
      (c) => [
        ['M-68 -176V-22a68 20 0 0 0 136 0V-176Z', '#fff'],
        ['M-68 -152a68 20 0 0 0 136 0V-46a68 20 0 0 1 -136 0Z', c.b],
        [ci(0, -176, 68, 20), '#fff'],
        [ci(0, -177, 50, 12), c.t, 3],
        [star(0, -84, 38, 8, 0.7), c.c, 4],
      ],
    ],
    bowl: [
      230,
      130,
      (c) => [
        ['M52 -104L122 -190', 0, 15],
        [ci(0, -112, 108, 26), '#fff'],
        [ci(0, -112, 90, 17), c.b, 4],
        ['M-108 -112C-104 -48 -66 -14 -40 -14H40C66 -14 104 -48 108 -112A108 26 0 0 1 -108 -112Z', c.c],
        ['M-88 -60L-60 -84L-32 -52L0 -80L32 -52L60 -84L88 -60', 0, 6],
        [rr(-42, -14, 84, 12, 3), c.d],
      ],
    ],
    vase: [
      160,
      250,
      (c) => [
        [
          'M-30 -244H30C26 -200 78 -178 78 -108C78 -48 46 -4 40 -4H-40C-46 -4 -78 -48 -78 -108C-78 -178 -26 -200 -30 -244Z',
          c.b,
        ],
        ['M-73 -138Q0 -114 73 -138Q82 -108 76 -84Q0 -60 -76 -84Q-82 -108 -73 -138Z', '#fff'],
        ['M-66 -98q11 -22 22 0t22 0t22 0t22 0t22 0t22 0', 0, 6, c.d],
        ['M-36 -246H36', 0, 12],
      ],
    ],
    wheel: [
      250,
      230,
      (c) => [
        [rr(-22, -84, 44, 60), '#fff'],
        [rr(-88, -28, 176, 26, 6), c.ink],
        [ci(0, -92, 122, 24), c.d],
        [ci(0, -98, 122, 24), c.c],
        ['M-52 -108C-88 -150 -70 -190 -46 -212H46C70 -190 88 -150 52 -108Q0 -96 -52 -108Z', c.b],
        [ci(0, -212, 47, 13), c.ink],
        ['M-72 -158Q0 -138 72 -158M-66 -134Q0 -114 66 -134', 0, 4, '#fff'],
      ],
    ],
    mug: [
      180,
      150,
      (c) => [
        ['M62 -118h20q30 0 30 34t-30 34h-22', 0, 17],
        ['M-74 -140V-34q0 28 28 28H36q28 0 28 -28V-140Z', c.d],
        ['M-74 -82H64V-54H-74Z', c.c],
        [ci(-5, -140, 69, 17), '#fff'],
        [ci(-5, -139, 55, 10), c.ink],
      ],
    ],
    brushes: [
      150,
      260,
      (c) => [
        ['M-26 -120L-46 -214M4 -120V-232M30 -120L52 -206', 0, 11],
        ['M-40 -206l-16 4q-10 -30 -4 -54q18 16 20 50Z', c.c],
        ['M-6 -226h20q6 -28 -10 -52q-16 24 -10 52Z', c.b],
        ['M44 -204l16 4q14 -24 10 -52q-20 16 -26 48Z', '#fff'],
        ['M-54 -132H54L44 -4H-44Z', c.d],
        ['M-51 -96H51L49 -68H-49Z', '#fff'],
      ],
    ],
    shop: [
      300,
      270,
      (c) => [
        [rr(-124, -252, 248, 248), '#fff'],
        [rr(-104, -236, 208, 46, 6), c.d],
        ['M-82 -213H82', 0, 9, '#fff'],
        [rr(-106, -122, 116, 82), c.t],
        ['M-90 -52L-50 -110M-58 -52L-24 -104', 0, 5, '#fff'],
        [rr(34, -122, 70, 118), c.b],
        [ci(48, -62, 5), c.ink],
        ...[0, 1, 2, 3, 4, 5].map((i) => [
          `M${-124 + i * 41.3} -182h41.3l${n((i - 2) * 4.6)} 48a22 20 0 0 1 -48 0Z`.replace(
            /-48 0Z/,
            `${n(-(41.3 + 4.6))} 0Z`,
          ),
          i % 2 ? '#fff' : c.c,
        ]),
        [rr(-140, -14, 280, 12), c.ink],
      ],
    ],
    fern: [
      220,
      280,
      (c) => [
        ...[
          [-92, -190, -40],
          [-58, -244, -20],
          [0, -272, 0],
          [58, -244, 20],
          [92, -190, 40],
          [-104, -138, -60],
          [104, -138, 60],
        ].map(([x, y]) => {
          const X = x * 0.34,
            w = 17;
          return [
            `M0 -96C${n(X - w)} ${n(y * 0.72)} ${n(x - w)} ${n(y + 34)} ${x} ${y}C${n(x + w)} ${n(y + 42)} ${n(X + w + x * 0.2)} ${n(y * 0.66)} 0 -96Z`,
            c.g,
          ];
        }),
        ['M-62 -100H62L46 -4H-46Z', c.b],
        [rr(-70, -116, 140, 30, 4), c.c],
      ],
    ],
    coffee: [
      130,
      220,
      (c) => [
        ['M-56 -184H56L42 -4H-42Z', '#fff'],
        ['M-51 -134H51L45 -56H-45Z', c.b],
        [ci(0, -95, 19), '#fff', 4],
        [rr(-66, -198, 132, 22, 6), c.d],
        ['M-50 -198L-42 -222H42L50 -198Z', c.d],
      ],
    ],
    bun: [
      180,
      130,
      (c) => [
        [ci(0, -68, 90, 62), c.c],
        ['M-90 -68V-46a90 50 0 0 0 180 0V-68Z', c.b],
        [ci(0, -68, 90, 50), c.c],
        [
          'M4 -68C-6 -80 26 -84 30 -68C32 -46 -30 -44 -36 -66C-40 -96 54 -102 62 -68C66 -34 -56 -28 -68 -62',
          0,
          19,
        ],
        [
          'M4 -68C-6 -80 26 -84 30 -68C32 -46 -30 -44 -36 -66C-40 -96 54 -102 62 -68C66 -34 -56 -28 -68 -62',
          0,
          10,
          '#fff',
        ],
      ],
    ],
    laptop: [
      280,
      190,
      (c) => [
        [rr(-108, -188, 216, 158, 12), c.ink],
        [rr(-94, -174, 188, 130, 4), c.d],
        ['M-74 -148H-20M-56 -122H34M-56 -96H8M-74 -70H-34', 0, 10, '#fff'],
        ['M44 -122H70M20 -96H56', 0, 10, c.c],
        ['M-140 -30H140L124 -4H-124Z', '#fff'],
        [rr(-30, -30, 60, 9, 0), c.ink],
      ],
    ],
    bulb: [
      150,
      230,
      (c) => [
        ['M-36 -70C-36 -100 -74 -112 -74 -160A74 74 0 0 1 74 -160C74 -112 36 -100 36 -70Z', c.c],
        ['M-14 -72V-126L-32 -152M14 -72V-126L32 -152M-14 -126H14', 0, 6],
        ['M-50 -176q8 -26 32 -34', 0, 8, '#fff'],
        [rr(-38, -72, 76, 22, 6), '#fff'],
        [rr(-34, -50, 68, 20, 6), '#fff'],
        ['M-22 -30H22L12 -8H-12Z', c.ink],
      ],
    ],
    rocket: [
      170,
      270,
      (c) => [
        ['M-26 -48Q-34 -14 0 6Q34 -14 26 -48Z', c.c],
        ['M-46 -140L-84 -84V-38L-40 -62ZM46 -140L84 -84V-38L40 -62Z', c.b],
        ['M0 -270C56 -218 62 -128 38 -46H-38C-62 -128 -56 -218 0 -270Z', '#fff'],
        ['M0 -270C24 -248 38 -222 45 -196H-45C-38 -222 -24 -248 0 -270Z', c.b],
        [ci(0, -144, 24), c.d],
        [ci(0, -144, 13), '#fff', 4],
        ['M0 -98V-46', 0, 7],
      ],
    ],
    megaphone: [
      330,
      200,
      (c) => [
        ['M-58 -76L-40 -8H-2L-22 -78Z', c.d],
        ['M-104 -132H-46V-64H-104Q-120 -98 -104 -132Z', '#fff'],
        ['M-46 -134L74 -194V-4L-46 -64Z', c.b],
        [ci(76, -99, 25, 95), c.ink],
        [ci(79, -99, 12, 60), c.c, 3],
        ['M124 -142L150 -160M130 -99H162M124 -56L150 -38', 0, 10],
      ],
    ],
    smile: [
      150,
      150,
      (c) => [
        [ci(0, -76, 70), c.c],
        [ci(-24, -92, 7, 12), c.ink, 3],
        [ci(24, -92, 7, 12), c.ink, 3],
        ['M-38 -64Q0 -14 38 -64', 0, 9],
      ],
    ],
    heart: [
      160,
      150,
      (c) => [
        [
          'M0 -6C-52 -44 -78 -72 -76 -106C-72 -146 -20 -154 0 -118C20 -154 72 -146 76 -106C78 -72 52 -44 0 -6Z',
          c.b,
        ],
        ['M-52 -104q4 -20 22 -22', 0, 9, '#fff'],
      ],
    ],
    bolt: [120, 180, (c) => [['M18 -178L-54 -82H-10L-26 -4L54 -108H8L40 -178Z', c.c]]],
    flower: [
      160,
      160,
      (c) => [
        [
          'M0 -156a32 32 0 0 1 32 32a32 32 0 0 1 44 40a32 32 0 0 1 -26 50a32 32 0 0 1 -50 18a32 32 0 0 1 -50 -18a32 32 0 0 1 -26 -50a32 32 0 0 1 44 -40a32 32 0 0 1 32 -32Z',
          c.d === c.a ? '#fff' : c.d,
        ],
        [ci(0, -82, 25), c.c],
      ],
    ],
    jar: [
      140,
      200,
      (c) => [
        ['M-62 -150Q-62 -166 -46 -166H46Q62 -166 62 -150V-26Q62 -4 40 -4H-40Q-62 -4 -62 -26Z', '#fff'],
        ['M-59 -74H59V-26Q59 -7 40 -7H-40Q-59 -7 -59 -26Z', c.c, 3],
        [
          'M-40 -58a14 14 0 1 0 28 0a14 14 0 1 0 -28 0M6 -44a14 14 0 1 0 28 0a14 14 0 1 0 -28 0M-26 -26a12 12 0 1 0 24 0a12 12 0 1 0 -24 0',
          0,
          4,
        ],
        ['M0 -88C-34 -112 -22 -138 -2 -126L0 -124L2 -126C22 -138 34 -112 0 -88Z', c.b, 4],
        [rr(-54, -194, 108, 28, 7), c.d],
        [rr(-22, -188, 44, 9, 4), c.ink],
      ],
    ],
    house: [
      220,
      220,
      (c) => [
        [rr(46, -206, 30, 64), c.b],
        ['M-86 -4V-116L0 -192L86 -116V-4Z', '#fff'],
        ['M-110 -116L0 -216L110 -116L96 -102L0 -186L-96 -102Z', c.d],
        [rr(-20, -74, 40, 70, 0), c.b],
        [ci(10, -38, 4), c.ink],
        [rr(-68, -92, 32, 34), c.c],
        [rr(36, -92, 32, 34), c.c],
        [ci(0, -124, 15), c.t, 4],
      ],
    ],
    tree: [
      150,
      260,
      (c) => [
        [rr(-13, -84, 26, 80), c.wood || c.ink],
        [
          'M-40 -74C-90 -72 -92 -132 -62 -146C-86 -190 -46 -232 -8 -220C22 -254 82 -218 66 -176C104 -156 88 -78 40 -76Z',
          c.g,
        ],
        ['M-34 -112q14 10 28 0M10 -156q14 10 28 0M-34 -176q12 8 24 0', 0, 6, '#fff'],
      ],
    ],
    grill: [
      200,
      210,
      (c) => [
        ['M-42 -90L-74 -6M42 -90L74 -6M0 -84V-14', 0, 10],
        [ci(-74, -12, 11), '#fff'],
        ['M-94 -128C-90 -76 -50 -66 0 -66S90 -76 94 -128Z', c.d],
        ['M-94 -138C-88 -192 -46 -204 0 -204S88 -192 94 -138Z', c.b],
        [rr(-104, -140, 208, 14, 7), c.ink],
        ['M-22 -202q0 -22 22 -22t22 22', 0, 9],
        ['M-58 -162q10 -18 32 -22', 0, 8, '#fff'],
      ],
    ],
    balloons: [
      226,
      290,
      (c) => [
        ['M-52 -176L0 -4M0 -206V-4M52 -176L0 -4', 0, 4],
        [ci(-54, -214, 44, 52), c.b],
        [ci(54, -214, 44, 52), c.c],
        [ci(0, -250, 46, 54), c.d],
        ['M-20 -262q4 -20 20 -24M-78 -222q2 -16 14 -22M66 -238q14 6 16 20', 0, 7, '#fff'],
      ],
    ],
    pie: [
      220,
      130,
      (c) => [
        [
          'M-40 -120q-12 -14 0 -26t0 -26M0 -124q-12 -14 0 -26t0 -26M40 -120q-12 -14 0 -26t0 -26',
          0,
          9,
          '#fff',
        ],
        ['M-96 -62L-70 -6H70L96 -62Z', c.d],
        ['M-106 -60Q-100 -122 0 -122T106 -60Z', c.c],
        ['M-34 -100L-26 -80M0 -106V-84M34 -100L26 -80', 0, 7],
        ['M-108 -62q11 -18 22 0t22 0t22 0t22 0t21 0t22 0t22 0t21 0t21 0t21 0', 0, 10],
      ],
    ],
    star: [160, 160, (c) => [[star(0, -78, 80, 5, 0.52), c.c]]],
    sun: [
      210,
      210,
      (c) => [
        [star(0, -104, 104, 12, 0.72), c.c],
        [ci(0, -104, 56), c.b],
        ['M-24 -132q8 -14 24 -17', 0, 8, '#fff'],
      ],
    ],
    gift: [
      180,
      200,
      (c) => [
        [
          'M0 -150C-20 -204 -74 -196 -62 -162C-56 -146 -24 -146 0 -150C24 -146 56 -146 62 -162C74 -196 20 -204 0 -150Z',
          c.c,
        ],
        [rr(-76, -112, 152, 108, 4), c.b],
        [rr(-88, -148, 176, 42, 5), c.d],
        [rr(-15, -148, 30, 144), '#fff'],
      ],
    ],
    cake: [
      200,
      220,
      (c) => [
        ['M0 -152V-192', 0, 13, c.d],
        ['M0 -196q-14 -14 0 -34q14 20 0 34Z', c.c, 4],
        [rr(-90, -84, 180, 80, 8), c.b],
        ['M-70 -152H70V-84H-70Z', '#fff'],
        ['M-70 -152H70V-124q-11 22 -23 0t-23 0t-24 0t-24 0t-23 0t-23 0Z', c.c],
        ['M-90 -44q15 20 30 0t30 0t30 0t30 0t30 0t30 0', 0, 7, '#fff'],
        [rr(-104, -14, 208, 12, 5), c.ink],
      ],
    ],
    bubble: [
      230,
      190,
      (c) => [
        ['M-88 -186H88q24 0 24 24V-72q0 24 -24 24H-10L-58 -6V-48H-88q-24 0 -24 -24V-162q0 -24 24 -24Z', c.b],
        ['M-72 -142H72M-72 -114H40M-72 -86H58', 0, 12, '#fff'],
      ],
    ],
    books: [
      230,
      200,
      (c) => [
        [rr(-104, -54, 208, 50, 7), c.b],
        [rr(-86, -104, 184, 50, 7), c.c],
        [rr(-100, -154, 170, 50, 7), c.d],
        ['M-72 -54V-4M66 -54V-4M-56 -104V-54M-66 -154V-104M40 -154V-104', 0, 5],
        ['M-46 -29H34M-28 -79H64M-40 -129H16', 0, 8, '#fff'],
        [
          'M-60 -158C-30 -178 -8 -178 14 -162C36 -178 62 -178 88 -160L82 -186C60 -200 36 -200 14 -184C-8 -200 -34 -200 -56 -184Z',
          '#fff',
        ],
      ],
    ],
    spray: [
      250,
      210,
      (c) => [
        ['M62 -64L112 -146', 0, 26],
        ['M60 -66L108 -146', 0, 14, c.d],
        ['M88 -154L138 -124L146 -150L116 -168Z', c.c],
        ['M-62 -128C-124 -130 -124 -40 -62 -44', 0, 17],
        ['M-66 -134H66L74 -4H-74Z', c.d],
        ['M-40 -138q40 -70 80 0', 0, 13],
        ['M-71 -74H71L73 -40H-73Z', c.c],
      ],
    ],
    cat: [
      200,
      230,
      (c) => [
        ['M62 -30C124 -20 118 -96 88 -104', 0, 25],
        ['M-58 -4C-74 -60 -62 -96 -40 -120H40C62 -96 74 -60 58 -4Z', c.b],
        ['M-66 -152L-70 -226L-32 -196Q0 -206 32 -196L70 -226L66 -152Q58 -104 0 -104T-66 -152Z', c.b],
        ['M-24 -4C-30 -44 -22 -70 0 -70S30 -44 24 -4Z', '#fff'],
        [ci(-27, -154, 7, 11), c.ink, 2],
        [ci(27, -154, 7, 11), c.ink, 2],
        ['M-9 -136H9L0 -126Z', c.ink, 3],
        ['M-46 -132L-88 -138M-46 -122L-86 -118M46 -132L88 -138M46 -122L86 -118', 0, 4],
      ],
    ],
    trophy: [
      210,
      230,
      (c) => [
        ['M-58 -196C-124 -200 -112 -116 -44 -112M58 -196C124 -200 112 -116 44 -112', 0, 17],
        [rr(-14, -98, 28, 50), c.c],
        ['M-66 -222H66C66 -140 50 -90 0 -90S-66 -140 -66 -222Z', c.c],
        [star(0, -168, 30), '#fff', 4],
        ['M-46 -52H46V-30H-46Z', c.c],
        [rr(-66, -34, 132, 30, 5), c.b],
      ],
    ],
    ball: [
      170,
      170,
      (c) => [
        [ci(0, -84, 80), c.b],
        ['M-62 -134Q-20 -84 -62 -34M62 -134Q20 -84 62 -34M0 -164V-4M-80 -84H80', 0, 7],
      ],
    ],
  };

  /* things that have a colour of their own keep it on every colour set */
  const natural = {
    sun: { c: '#ffab1f', b: '#ffd84a' },
    flower: { d: '#f0608a', a: '', c: '#ffc928' },
    pepper: { b: '#d92b2b', g: '#2f8f4e' },
    fern: { g: '#2f8f4e', b: '#c9643d', c: '#e58f62' },
    tree: { g: '#3a9a55', wood: '#7a4a2c' },
    bun: { c: '#eeb46a', b: '#b9692f' },
    pie: { d: '#cfd6de', c: '#e9ad55' },
    coffee: { b: '#cf9c66', d: '#54382a' },
    heart: { b: '#e23b4e' },
    star: { c: '#ffc928' },
    bolt: { c: '#ffc928' },
    trophy: { c: '#f5bd2e', b: '#6b4430' },
    bulb: { c: '#ffd64a' },
    pot: { b: '#a8321e', c: '#ffc928' },
    smile: { c: '#ffd23f' },
    cake: { b: '#7a4a30', c: '#f7a8c0' },
    vase: { b: '#cf6a3f', d: '#2f5fa8' },
    wheel: { b: '#cf6a3f', c: '#c3c9cf', d: '#8f979f' },
    cat: { b: '#eda14a' },
    ball: { b: '#e8772e' },
    bowl: { b: '#a8321e' },
  };
  Object.assign(things, {
    pizza: [
      180,
      230,
      () => [
        ['M-84 -196L0 -6L84 -196Z', '#ffcf4d'],
        [
          'M-84 -176L-74 -174q6 26 16 0q10 34 22 2q12 24 22 0q12 36 24 0q10 26 22 0q10 22 22 0l28 -2l2 -20H-84Z',
          '#ffe08a',
          0.1,
        ],
        ['M-96 -204q0 -20 20 -20H76q20 0 20 20t-20 20H-76q-20 0 -20 -20Z', '#d58a3e'],
        [ci(-34, -142, 19), '#d63a2c'],
        [ci(28, -128, 19), '#d63a2c'],
        [ci(-2, -78, 16), '#d63a2c'],
        ['M-4 -160q14 -12 24 2q-14 12 -24 -2Z', '#3a9a55', 4],
      ],
    ],
    taco: [
      230,
      150,
      () => [
        ['M-104 -34C-98 -112 -50 -148 8 -148S112 -108 116 -34Z', '#e9a93a'],
        [
          'M-104 -70q-6 -30 18 -34q0 -30 28 -30q10 -26 36 -18q20 -20 42 -4q26 -10 38 14q28 2 28 30q22 12 12 40Z',
          '#4fae5c',
        ],
        [ci(-52, -104, 15), '#d63a2c'],
        [ci(6, -124, 15), '#d63a2c'],
        [ci(58, -106, 15), '#d63a2c'],
        ['M-112 -6C-112 -72 -62 -112 0 -112S112 -72 112 -6Z', '#ffc95a'],
        ['M-66 -40l8 10M-22 -74l10 6M30 -48l-6 10M66 -34l8 8M-6 -30l10 4', 0, 7],
      ],
    ],
    cone: [
      140,
      260,
      () => [
        ['M-48 -132L0 -4L48 -132Z', '#e0a052'],
        ['M-34 -96L16 -48M-14 -128L28 -84M34 -96L-16 -48M14 -128L-28 -84', 0, 4],
        [
          'M-60 -132a60 60 0 0 1 120 0q-8 18 -22 4q-10 20 -26 2q-12 20 -26 0q-14 18 -26 -2q-12 12 -20 -4Z',
          '#f79ab5',
        ],
        ['M-44 -178a46 46 0 0 1 88 0q-6 14 -20 4q-10 14 -24 2q-14 12 -24 -2q-14 10 -20 -4Z', '#fff4dc'],
        [ci(0, -232, 14), '#d92b3a'],
      ],
    ],
    lemon: [
      190,
      150,
      () => [
        [
          'M-92 -76q6 -14 20 -18C-54 -132 -28 -146 4 -146S62 -128 78 -94q16 4 20 18q-4 16 -20 20C62 -22 36 -6 4 -6S-54 -20 -72 -56q-16 -6 -20 -20Z',
          '#ffd83a',
        ],
        ['M-48 -100q14 -22 38 -26', 0, 8, '#fff'],
        ['M56 -128C62 -164 96 -172 118 -164C114 -136 90 -120 56 -128Z', '#3a9a55'],
      ],
    ],
    pint: [
      130,
      220,
      () => [
        ['M-50 -188H50L38 -4H-38Z', '#f2ab2c'],
        ['M-22 -140L-18 -40', 0, 9, '#ffd97a'],
        [
          'M-56 -176q-12 -34 22 -36q14 -20 38 -8q30 -14 40 12q24 6 12 34q-10 20 -24 2q-8 24 -24 2q-14 22 -28 0q-22 20 -36 -6Z',
          '#fffaf0',
        ],
      ],
    ],
    mushroom: [
      180,
      190,
      () => [
        ['M-28 -92C-22 -56 -40 -26 -34 -4H34C40 -26 22 -56 28 -92Z', '#fff4dc'],
        ['M-90 -88C-90 -150 -50 -186 0 -186S90 -150 90 -88Q0 -66 -90 -88Z', '#d93a2b'],
        [ci(-40, -130, 15), '#fff', 3],
        [ci(10, -156, 13), '#fff', 3],
        [ci(44, -116, 17), '#fff', 3],
        [ci(-4, -106, 10), '#fff', 3],
      ],
    ],
    pumpkin: [
      220,
      190,
      () => [
        ['M-6 -146q-4 -30 20 -40l12 10q-14 12 -10 30Z', '#4d8a45'],
        [ci(-62, -74, 48, 66), '#e8772e'],
        [ci(62, -74, 48, 66), '#e8772e'],
        [ci(-30, -76, 46, 70), '#f28b35'],
        [ci(30, -76, 46, 70), '#f28b35'],
        [ci(0, -76, 32, 72), '#f79c48'],
      ],
    ],
    guitar: [
      120,
      300,
      (c) => [
        [rr(-9, -272, 18, 140), '#6b4430'],
        [rr(-17, -300, 34, 42, 6), c.ink],
        [
          'M0 -160C40 -160 46 -130 36 -108C64 -92 66 -4 0 -4S-64 -92 -36 -108C-46 -130 -40 -160 0 -160Z',
          '#d8893a',
        ],
        [ci(0, -92, 18), c.ink],
        [rr(-26, -44, 52, 13, 3), c.ink],
        ['M-5 -262V-42M5 -262V-42', 0, 2.5, '#fff'],
        ['M-24 -286h-8M-24 -270h-8M24 -286h8M24 -270h8', 0, 6],
      ],
    ],
    mic: [
      130,
      250,
      (c) => [
        ['M-22 -128L-13 -6H13L22 -128Z', c.ink],
        [rr(-32, -146, 64, 24, 6), c.b],
        [ci(0, -190, 52), '#c3c9cf'],
        ['M-46 -212H46M-51 -190H51M-46 -168H46M-22 -236V-144M0 -241V-140M22 -236V-144', 0, 4],
      ],
    ],
    bike: [
      300,
      200,
      (c) => [
        [ci(-90, -62, 58), 0, 11],
        [ci(90, -62, 58), 0, 11],
        [ci(-90, -62, 46), 0, 2.5],
        [ci(90, -62, 46), 0, 2.5],
        ['M-90 -62L-46 -138H58L4 -62ZM-46 -138L4 -62M58 -138L90 -62M58 -138L50 -172', 0, 19],
        ['M-90 -62L-46 -138H58L4 -62ZM-46 -138L4 -62M58 -138L90 -62M58 -138L50 -172', 0, 9, c.b],
        ['M-46 -138L-54 -164', 0, 9],
        [rr(-80, -178, 50, 15, 7), c.ink],
        ['M50 -174q30 -16 40 4', 0, 11],
        [ci(4, -62, 13), '#fff', 4],
      ],
    ],
    paint: [
      230,
      180,
      (c) => [
        [
          'M4 -172C-70 -172 -112 -128 -112 -82S-66 -4 0 -4C34 -4 34 -30 22 -44C10 -62 26 -76 50 -74C92 -70 112 -84 110 -108C104 -148 64 -172 4 -172Z',
          '#e6bd84',
        ],
        [ci(-64, -106, 18), '#d92b3a', 4],
        [ci(-26, -138, 18), '#ffc928', 4],
        [ci(26, -140, 18), '#3a9a55', 4],
        [ci(70, -112, 18), '#2f6fd0', 4],
        [ci(-60, -56, 18), '#fff', 4],
      ],
    ],
    lamp: [
      170,
      270,
      (c) => [
        [rr(-7, -150, 14, 130), c.ink],
        ['M-46 -4q0 -24 46 -24t46 24Z', c.d],
        [ci(0, -92, 26, 32), c.b],
        ['M-44 -264H44L82 -146H-82Z', '#ffe08a'],
        ['M-68 -170H68', 0, 6],
        ['M50 -146V-112', 0, 4],
        [ci(50, -106, 6), c.ink],
      ],
    ],
    quiz: [
      170,
      220,
      (c) => [
        [rr(-78, -216, 156, 212, 16), '#fff'],
        [rr(-62, -200, 124, 180, 8), c.d],
        ['M-28 -138C-28 -176 32 -178 32 -138C32 -112 0 -116 0 -86', 0, 26],
        ['M-28 -138C-28 -176 32 -178 32 -138C32 -112 0 -116 0 -86', 0, 15, '#ffc928'],
        [ci(0, -50, 12), '#ffc928', 5],
      ],
    ],
    pan: [
      330,
      120,
      (c) => [
        ['M70 -76H176', 0, 27],
        ['M74 -76H174', 0, 15, '#6b4430'],
        ['M-128 -92H92L74 -24q-6 18 -24 18H-86q-18 0 -24 -18Z', '#4a525b'],
        [ci(-18, -92, 110, 24), '#4a525b'],
        [ci(-18, -96, 82, 15), '#fff', 4],
        [ci(-10, -98, 26, 9), '#ffc021', 4],
      ],
    ],
  });
  Object.assign(things, SZ.drawings({ rr, ci, star }));
  const kits = SZ.kits;
  /* what each drawing is called when its own key isn't the plain word for it */
  const CALLED = {
    ...{
      amp: 'amplifier',
      can: 'tin can',
      bulb: 'light bulb',
      vase: 'pot',
      wheel: 'potter’s wheel',
      shop: 'shopfront',
    },
    ...{
      electric: 'electric guitar',
      sax: 'saxophone',
      mic: 'microphone',
      cone: 'ice cream',
      wine: 'glass of wine',
    },
    ...{
      reel: 'film reel',
      rack: 'clothes',
      tag: 'price tag',
      ballot: 'ballot box',
      lamp: 'lamp',
    },
    ...{
      pins: 'bowling',
      gloves: 'work gloves',
      bag: 'rubbish bag',
      maple: 'maple leaf',
      hoop: 'basketball hoop',
    },
    ...{
      shoe: 'running shoe',
      mat: 'yoga mat',
      roller: 'paint roller',
      hat: 'hard hat',
      quiz: 'question card',
    },
    ...{
      sewing: 'sewing machine',
      pan: 'frying pan',
      paint: 'paint palette',
      spray: 'watering can',
      chess: 'chess piece',
    },
    ...{
      cards: 'playing cards',
      bingo: 'bingo card',
      box: 'cardboard box',
      smile: 'smiley',
      bubble: 'speech bubble',
    },
  };
  const NAMED = (l) => {
    const s = l.map((k) => CALLED[k] || k);
    s[0] = s[0][0].toUpperCase() + s[0].slice(1);
    return s.join(', ');
  };
  const pack = (d, R) => {
    const said = [d.kicker, d.title, ...d.support, ...d.fine].join(' '),
      kit = (SZ.kitOf.find(([k, re]) => re.test(d.title) || (k !== 'stage' && re.test(said))) || [])[0],
      own = kit || d.topics.find((t) => kits[t]) || 'any',
      /* things the words name come first, then the rest of the set */
      hits = SZ.namedThings.filter(([, re]) => re.test(said)).map(([k]) => k),
      big = (k) => things[k][1] >= 170 || things[k][0] >= 220,
      tallest = hits.filter(big),
      named = SZ.namedThings.filter(([k, re]) => big(k) && re.test(d.title)).map(([k]) => k),
      [b, f] = kits[own],
      lead = named[0] || b[0],
      back = [lead, ...new Set([...tallest, ...R.shuffle(b)].filter((k) => k !== lead))].slice(0, 3);
    while (back.length < 3) back.push(kits.any[0].find((k) => !back.includes(k)));
    const low = [
        ...new Set([
          ...hits.filter((k) => !back.includes(k)),
          ...(d.topics.includes('cause') ? ['jar'] : []),
        ]),
      ],
      front = [...new Set([...low, ...R.shuffle(f), 'star', 'heart', 'smile'])].filter(
        (k) => !back.includes(k),
      );
    const marks = R.shuffle(['star', 'heart', 'smile', 'bolt', 'flower']),
      /* no grins or lightning on a solemn message */
      fit = (k) => !SZ.solemn || (k !== 'smile' && k !== 'bolt');
    /* the drawing that says it best takes the middle */
    [back[0], back[1]] = [back[1], back[0]];
    SZ.note('art', NAMED(back), [...back].sort());
    return {
      back,
      front: front.filter(fit),
      marks: marks.filter((k) => fit(k) && k !== front[0] && !back.includes(k)),
    };
  };

  /* hard shadow, white paper edge, then the drawing */
  const EDGE = 9,
    ROUND = 'stroke-linejoin="round" stroke-linecap="round"';
  const sticker = (k, c, x, y, s, rot) => {
    const items = things[k][2]({ ...c, ...(natural[k] || {}) }),
      put = (dx, dy, inner) =>
        G(
          `translate(${n(x + dx)} ${n(y + dy)}) rotate(${n(rot)}) scale(${Math.round(s * 1000) / 1000})`,
          inner,
        );
    const pad = (col, e) =>
      items
        .map(([d, f, w = 5]) =>
          P(d, f ? col : 'none', `stroke="${col}" stroke-width="${n(w + (2 * e) / s)}" ${ROUND}`),
        )
        .join('');
    return (
      put(8, 9, pad(c.ink, EDGE + 1.5)) +
      put(
        0,
        0,
        pad(WHITE, EDGE) +
          items
            .map(([d, f, w = 5, col, dash]) =>
              P(
                d,
                f || 'none',
                `stroke="${col || c.ink}" stroke-width="${w}" ${ROUND}${dash ? ` stroke-dasharray="${dash}"` : ''}`,
              ),
            )
            .join(''),
      )
    );
  };
  /* the size a drawing gets, so tall and wide ones carry the same weight */
  /* the true edges of a drawing, read from its outlines: left, top, right, bottom */
  const edges = {};
  const box = (k) => {
    if (edges[k]) return edges[k];
    const e = [1e9, 1e9, -1e9, -1e9],
      see = (x, y) => {
        e[0] = Math.min(e[0], x);
        e[1] = Math.min(e[1], y);
        e[2] = Math.max(e[2], x);
        e[3] = Math.max(e[3], y);
      };
    for (const [d] of things[k][2]({
      a: WHITE,
      b: WHITE,
      c: WHITE,
      d: WHITE,
      g: WHITE,
      t: WHITE,
      ink: WHITE,
    })) {
      let x = 0,
        y = 0,
        sx = 0,
        sy = 0,
        /* the last curve's handle, for the short forms of curves */
        hx = 0,
        hy = 0;
      for (const [, cmd, rest] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
        const q = (rest.match(/-?(?:\d*\.\d+|\d+)/g) || []).map(Number),
          up = cmd.toUpperCase(),
          size = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 }[up];
        if (up === 'Z') [x, y] = [sx, sy];
        for (let i = 0; size && i + size <= q.length; i += size) {
          const v = q.slice(i, i + size),
            ox = cmd === up ? 0 : x,
            oy = cmd === up ? 0 : y,
            [px, py] = [x, y];
          if (up === 'H') x = v[0] + ox;
          else if (up === 'V') y = v[0] + oy;
          else [x, y] = [v[size - 2] + ox, v[size - 1] + oy];
          if (up === 'M' && !i) [sx, sy] = [x, y];
          if (up === 'A') {
            /* find the middle, then walk round it. An oval is a circle with its height stretched */
            const oval = v[1] / v[0] || 1,
              w = x - px,
              h = (y - py) / oval,
              l = Math.hypot(w, h) || 1,
              r = Math.max(v[0], l / 2),
              off = Math.sqrt(r * r - (l * l) / 4) * (!!v[3] === !!v[4] ? 1 : -1),
              mx = w / 2 + (off * h) / l,
              my = h / 2 - (off * w) / l,
              from = Math.atan2(-my, -mx);
            let turn = Math.atan2(h - my, w - mx) - from;
            if (v[4] && turn < 0) turn += 2 * Math.PI;
            if (!v[4] && turn > 0) turn -= 2 * Math.PI;
            for (let t = 0; t <= 1; t += 0.1)
              see(px + mx + r * Math.cos(from + turn * t), py + (my + r * Math.sin(from + turn * t)) * oval);
          } else if ('CSQT'.includes(up)) {
            const a = up === 'C' || up === 'Q' ? [v[0] + ox, v[1] + oy] : [2 * px - hx, 2 * py - hy],
              b = up === 'C' ? [v[2] + ox, v[3] + oy] : up === 'S' ? [v[0] + ox, v[1] + oy] : a;
            for (let t = 0; t <= 1; t += 0.1) {
              const u = 1 - t,
                at = (p, m, w, z) =>
                  'CS'.includes(up)
                    ? u * u * u * p + 3 * u * u * t * m + 3 * u * t * t * w + t * t * t * z
                    : u * u * p + 2 * u * t * m + t * t * z;
              see(at(px, a[0], b[0], x), at(py, a[1], b[1], y));
            }
            [hx, hy] = b;
          } else see(x, y);
          if (!'CSQT'.includes(up)) [hx, hy] = [x, y];
        }
      }
    }
    return (edges[k] = e);
  };
  /* the scale that gives every drawing about the same presence, whether it is long and thin or short and wide */
  const even = (k, tall, wide) => {
    const [a, b, c, e] = box(k),
      w = c - a,
      h = e - b;
    return Math.min(1.3, tall / h, wide / w, Math.sqrt((tall * wide * 0.6) / (w * h)));
  };
  /* drawings in a line across the sheet: the same air between each and its neighbour, and as much again at both ends.
     Each is [drawing, scale, turn]; the answer is where each one stands, and all shrink together if the line is too long */
  const spread = (list, x1, x2, air, ends = 0.7) => {
    const wide = ([k, s, turn]) => {
        const [a, b, c, e] = box(k),
          r = (Math.abs(turn) * Math.PI) / 180;
        return ((c - a) * Math.cos(r) + (e - b) * Math.sin(r)) * s;
      },
      all = list.reduce((v, q) => v + wide(q), 0),
      parts = list.length - 1 + 2 * ends,
      fit = Math.min(1, (x2 - x1 - air * parts) / all),
      gap = (x2 - x1 - all * fit) / parts;
    let x = x1 + gap * ends;
    return list.map(([k, s, turn]) => {
      const w = wide([k, s, turn]) * fit,
        [a, b, c, e] = box(k),
        z = s * fit,
        r = (turn * Math.PI) / 180,
        mx = ((a + c) / 2) * z,
        my = ((b + e) / 2) * z,
        /* a drawing turns about its foot, so its middle swings to one side */
        at = {
          k,
          s: z,
          turn,
          x: x + w / 2 - (mx * Math.cos(r) - my * Math.sin(r)),
          mid: x + w / 2,
          h: (e - b) * z,
        };
      x += w + gap;
      return at;
    });
  };

  /* solid marks on a round badge */
  const marks = {
    day: (k, f) => P(rr(-8, -9, 16, 18, 2), k) + P(rr(-5.5, -3.5, 11, 10), f) + P(ci(0, 1.6, 2.7), k),
    time: (k) => P('M0 -8V0.6L5.6 4.4', 'none', `stroke="${k}" stroke-width="3.6" ${ROUND}`),
    place: (k, f) =>
      P('M0 10.5C-6 3.5 -8 0.5 -8 -2.6A8 8 0 0 1 8 -2.6C8 0.5 6 3.5 0 10.5Z', k) + P(ci(0, -2.6, 3), f),
  };
  const badge = (k, x, y, s, f, ink) =>
    P(ci(x + s / 2, y + s / 2, s / 2), f) +
    G(`translate(${n(x + s / 2)} ${n(y + s / 2)}) scale(${n(s / 3.2) / 10})`, marks[k](ink, f));
  const isTime = (s) =>
    /\d\s*(?:am|pm)\b|^\d{1,2}(?::\d\d)? to \d|\b(?:noon|midnight)\b/i.test(s) &&
    !/day\b|january|february|march|april|\bmay\b|june|july|august|september|october|november|december/i.test(
      s,
    );

  /* ---------- shared set-up ---------- */
  const HEAVY = ['gabarito', 'bowlby', 'schibsted'],
    F = 'gabarito',
    BODY = 'gabaritom';
  const wide = (font, s, z) => (SZ.outline(font, s, 0).w * z) / 100;
  /* breaks a line that would otherwise have to shrink */
  const greedy = (font, s, z, w) =>
    s.split(' ').reduce((l, v) => {
      const last = l[l.length - 1];
      if (last !== undefined && wide(font, last + ' ' + v, z) <= w) l[l.length - 1] = last + ' ' + v;
      else l.push(v);
      return l;
    }, []);
  const evenly = (font, s, z, w, was) => {
    let best = was;
    for (let q = 0.95; q > 0.5; q -= 0.05) {
      const l = greedy(font, s, z, w * q);
      if (l.length > was.length) break;
      best = l;
    }
    return best;
  };
  const wrap = (font, s, z, w) => {
    const out = [];
    let l = '';
    for (const v of s.split(' ')) {
      if (l && wide(font, l + ' ' + v, z) > w) {
        out.push(l);
        l = v;
      } else l = l ? l + ' ' + v : v;
    }
    out.push(l);
    /* the same number of lines, but no single word left over on the last */
    return out.length > 1 && w > 120 && wide(font, l, z) < w * 0.45 ? evenly(font, s, z, w, out) : out;
  };
  const rows = (parts, font, z, w) => {
    const out = [];
    let l = '';
    for (const s of parts) {
      const next = l ? `${l}  ·  ${s}` : s;
      if (l && wide(font, next, z) > w) {
        out.push(l);
        l = s;
      } else l = next;
    }
    if (l) out.push(l);
    return out.flatMap((q) => wrap(font, q, z, w));
  };
  function setup(d, R, p) {
    const W = SZ.W,
      H = SZ.H,
      M = 58,
      tall = H / 1200,
      c = { ink: p.ink, t: p.bg, a: p.a, b: p.b, c: p.c, d: p.d, g: p.g },
      ink = c.ink,
      on = (f) => (C.contrast(f, ink) >= 4.5 ? ink : WHITE);
    const facts = [
      ...d.when.map((s) => [isTime(s) ? 'time' : 'day', s]),
      ...d.where.map((s) => ['place', s]),
    ];
    const head = (font, x, w, maxH, anchor, fill, track, lead) =>
      SZ.rag(d.title, {
        font,
        x,
        y: 0,
        width: w,
        maxH,
        maxLines: 3,
        maxSize: 190 * Math.max(1, tall),
        lead: lead || (font === 'caprasimo' ? 0.98 : 0.96),
        anchor,
        fill,
        track: track || (font === 'bowlby' ? 0 : -0.01),
      });
    const line = (s, font, z, x, y, anchor, fill, w) =>
      T(s, { font, size: z, x, y, anchor, fill, maxW: w }).svg;
    const para = (list, z, x, y, w, anchor, fill) => {
      let g = '';
      for (const s of list.flatMap((q) => wrap(BODY, q, z, w))) {
        g += line(s, BODY, z, x, y + z, anchor, fill, w);
        y += z * 1.3;
      }
      return { svg: g, y2: y };
    };
    /* date, time and place, each a dark pill with a bright badge */
    const pills = (y, z, w, centred) => {
      if (!facts.length) return { svg: '', y2: y };
      const h = Math.round(z * 1.9),
        ic = Math.round(z * 1.36),
        pad = (h - ic) / 2,
        room = w - ic - pad * 2 - 40,
        sets = [[]];
      let used = 0,
        g = '';
      for (const [k, s] of facts) {
        const ls = wrap(F, s, z, room),
          sz = Math.min(z, ...ls.map((l) => (z * room) / wide(F, l, z))),
          pw = Math.max(...ls.map((l) => wide(F, l, sz))) + ic + pad * 2 + 26;
        if (used && used + 18 + pw > w) {
          sets.push([]);
          used = 0;
        }
        sets[sets.length - 1].push([k, ls, pw, sz]);
        used += pw + (used ? 18 : 0);
      }
      for (const r of sets) {
        const tw = r.reduce((t, q) => t + q[2], 0) + 18 * (r.length - 1),
          rh = h + (Math.max(...r.map((q) => q[1].length)) - 1) * z * 1.12;
        let x = centred ? (W - tw) / 2 : M;
        for (const [k, ls, pw, sz] of r) {
          const ph = h + (ls.length - 1) * z * 1.12;
          g +=
            P(rr(x, y, pw, ph, h / 2), ink) +
            badge(k, x + pad, y + (ph - ic) / 2, ic, c.c, ink) +
            ls
              .map((l, i) =>
                line(l, F, sz, x + pad + ic + 13, y + h / 2 + i * z * 1.12 + SZ.capH(F, sz) / 2, 'l', WHITE),
              )
              .join('');
          x += pw + 18;
        }
        y += rh + 15;
      }
      return { svg: g, y2: y - 15 };
    };
    /* a paper label, stuck on at a slight angle */
    const label = (s, x, y, z, f, r, font, anchor) => {
      const most = W - 2 * M - 60,
        w0 = wide(font, s, z),
        q = Math.min(1, most / w0),
        w = w0 * q + z * 1.3,
        h = Math.round(z * 1.74),
        X = anchor === 'l' ? x : x - w / 2;
      return {
        svg: G(
          `rotate(${r} ${n(X + w / 2)} ${n(y + h / 2)})`,
          P(rr(X + 6, y + 7, w, h, 6), ink) +
            P(rr(X, y, w, h, 6), f) +
            line(s, font, z * q, X + w / 2, y + h / 2 + SZ.capH(font, z * q) / 2, 'm', on(f)),
        ),
        y2: y + h + 8,
      };
    };
    const keep = (k, x, s) => {
      const w = (things[k][0] / 2 + 6) * s + 26;
      return W < 2 * w ? W / 2 : Math.max(w, Math.min(W - w - 6, x));
    };
    const sheet = (bg, g) =>
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><rect width="${W}" height="${H}" fill="${bg}"/>${g}</svg>`;
    return {
      W,
      H,
      M,
      tall,
      c,
      ink,
      on,
      facts,
      head,
      line,
      para,
      pills,
      label,
      keep,
      sheet,
      set: pack(d, R.art),
    };
  }
  /* text shrinks in steps until the drawings have room; with none to spare they stay off */
  const fitted = (build) => {
    let best = null;
    for (const f of [1, 0.9, 0.81, 0.73, 0.66, 0.58]) {
      const r = build(f);
      if (!best || r.k > best.k) best = r;
      if (r.k > 0.68) break;
    }
    return best.draw(Math.max(0, best.k));
  };
  const LEAST = 0.3,
    sets = ['stickSky', 'stickTomato', 'stickGrass', 'stickGrape', 'stickSun', 'stickGum'],
    more = ['butter', 'ruby', 'violet', 'azure', 'blush', 'aqua', 'limeade', 'navy', 'teal'];

  SZ.stickers = {
    things,
    badge,
    ROUND,
    P,
    rr,
    ci,
    WHITE,
    HEAVY,
    F,
    BODY,
    LEAST,
    sets,
    more,
    wide,
    wrap,
    rows,
    even,
    box,
    spread,
    sticker,
    setup,
    fitted,
  };
})();
