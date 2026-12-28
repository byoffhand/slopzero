/* Stickers: flat drawings with a white cut edge and a hard shadow, and the two styles built from them. */
(function () {
  const SZ = window.SZ, C = SZ.colour, A = SZ.art, n = SZ.n, { G } = A, T = SZ.text, WHITE = '#ffffff';
  const rr = (x, y, w, h, r = 0) => { r = Math.min(r, w / 2, h / 2); return r ? `M${n(x + r)} ${n(y)}h${n(w - 2 * r)}a${n(r)} ${n(r)} 0 0 1 ${n(r)} ${n(r)}v${n(h - 2 * r)}a${n(r)} ${n(r)} 0 0 1 ${n(-r)} ${n(r)}h${n(2 * r - w)}a${n(r)} ${n(r)} 0 0 1 ${n(-r)} ${n(-r)}v${n(2 * r - h)}a${n(r)} ${n(r)} 0 0 1 ${n(r)} ${n(-r)}Z` : `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`; };
  const ci = (x, y, r, ry = r) => `M${n(x - r)} ${n(y)}a${n(r)} ${n(ry)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(ry)} 0 1 0 ${n(-2 * r)} 0Z`;
  const star = (x, y, r, k = 5, q = 0.45, a = 0) => { let d = ''; for (let i = 0; i < k * 2; i++) { const t = (i * Math.PI) / k - Math.PI / 2 + a, s = i % 2 ? r * q : r; d += `${i ? 'L' : 'M'}${n(x + s * Math.cos(t))} ${n(y + s * Math.sin(t))}`; } return d + 'Z'; };
  const P = (d, f, x) => `<path d="${d}" fill="${f}"${x ? ' ' + x : ''}/>`;

  /* each drawing stands on y = 0: [width, height, parts]. A part is [path, fill, line width, line colour, dashes]; a fill of 0 is a drawn line */
  const things = {
    amp: [150, 250, (c) => [['M-52 -236q0 -26 26 -26h52q26 0 26 26', 0, 9], [rr(-70, -10, 24, 12), c.ink], [rr(46, -10, 24, 12), c.ink], [rr(-98, -238, 196, 230, 16), c.b], [rr(-82, -176, 164, 152, 8), c.ink], [ci(0, -100, 62), c.d], [ci(0, -100, 44), '#fff', 4], [ci(0, -100, 17), c.ink], ...[-68, -42, -16].map((x) => [ci(x, -206, 9), '#fff', 4]), [rr(34, -216, 46, 20, 4), c.c, 4]]],
    record: [250, 220, (c) => [[ci(62, -108, 96), c.ink], [ci(62, -108, 76), 0, 2, '#5a5a5a'], [ci(62, -108, 60), 0, 2, '#5a5a5a'], [ci(62, -108, 28), c.c, 4], [rr(-118, -214, 176, 210, 4), c.d], ['M-118 -66a88 88 0 0 1 176 0Z', c.b], ['M-90 -66a60 60 0 0 1 120 0Z', c.c], ['M-62 -66a32 32 0 0 1 64 0Z', '#fff'], ['M-100 -44H40M-100 -24H-20', 0, 7]]],
    cassette: [230, 150, (c) => [[rr(-115, -150, 230, 148, 14), c.c], [rr(-96, -134, 192, 88, 8), '#fff'], ['M-96 -104H96', 0, 5], [rr(-58, -94, 116, 40, 20), c.b], [ci(-36, -74, 13), '#fff', 4], [ci(36, -74, 13), '#fff', 4], ['M-72 -4l12 -32H60l12 32Z', c.d], [ci(-30, -17, 4), c.ink], [ci(30, -17, 4), c.ink]]],
    drum: [246, 200, (c) => [['M-40 -150L-108 -206M36 -150L104 -210', 0, 11], [ci(-108, -206, 9), c.c, 4], [ci(104, -210, 9), c.c, 4], ['M-100 -128V-30a100 28 0 0 0 200 0V-128Z', c.b], ['M-100 -104L-62 -14L-22 -84L22 -3L62 -86L98 -26', 0, 5, '#fff'], ['M-100 -32a100 28 0 0 0 200 0v16a100 28 0 0 1 -200 0Z', c.c], [ci(0, -128, 100, 30), c.c], [ci(0, -132, 88, 22), '#fff', 4]]],
    ticket: [230, 116, (c) => [['M-112 -112H112V-78a20 20 0 0 0 0 40V-4H-112V-38a20 20 0 0 0 0 -40Z', c.c], ['M52 -108V-6', 0, 5, c.ink, '2 13'], [star(-26, -56, 34), c.b, 4], ['M74 -84V-32', 0, 6], ['M90 -84V-32', 0, 3]]],
    pot: [270, 230, (c) => [['M-54 -190q-20 -22 0 -42t0 -40M0 -196q-20 -22 0 -42t0 -40M54 -190q-20 -22 0 -42t0 -40', 0, 11, '#fff'], ['M-112 -108h-20q-14 0 -14 14v8q0 14 14 14h20M112 -108h20q14 0 14 14v8q0 14 -14 14h-20', 0, 11], ['M-116 -138V-44q0 40 44 40H72q44 0 44 -40V-138Z', c.d], ['M-116 -84H116V-60H-116Z', c.c], [ci(0, -138, 116, 30), c.d], [ci(0, -138, 98, 21), c.b, 4], [ci(-46, -138, 11, 7), c.c, 3], [ci(6, -146, 11, 7), c.ink], [ci(44, -134, 11, 7), c.c, 3], [ci(-10, -130, 9, 6), '#fff', 3]]],
    pepper: [90, 220, (c) => [['M-8 -190C-14 -214 -2 -226 14 -232', 0, 12], ['M-38 -172C-46 -196 40 -200 40 -168C46 -96 34 -30 -44 -2C-14 -52 -26 -110 -38 -172Z', c.b], ['M-40 -166q2 -34 42 -34t40 36q-12 -12 -22 2q-10 -14 -20 2q-10 -16 -20 0q-8 -14 -20 -6Z', c.g], ['M22 -142C26 -106 18 -78 4 -52', 0, 7, '#fff']]],
    can: [140, 200, (c) => [['M-68 -176V-22a68 20 0 0 0 136 0V-176Z', '#fff'], ['M-68 -152a68 20 0 0 0 136 0V-46a68 20 0 0 1 -136 0Z', c.b], [ci(0, -176, 68, 20), '#fff'], [ci(0, -177, 50, 12), c.t, 3], [star(0, -84, 38, 8, 0.7), c.c, 4]]],
    bowl: [230, 130, (c) => [['M52 -104L122 -190', 0, 15], [ci(0, -112, 108, 26), '#fff'], [ci(0, -112, 90, 17), c.b, 4], ['M-108 -112C-104 -48 -66 -14 -40 -14H40C66 -14 104 -48 108 -112A108 26 0 0 1 -108 -112Z', c.c], ['M-88 -60L-60 -84L-32 -52L0 -80L32 -52L60 -84L88 -60', 0, 6], [rr(-42, -14, 84, 12, 3), c.d]]],
    vase: [160, 250, (c) => [['M-30 -244H30C26 -200 78 -178 78 -108C78 -48 46 -4 40 -4H-40C-46 -4 -78 -48 -78 -108C-78 -178 -26 -200 -30 -244Z', c.b], ['M-73 -138Q0 -114 73 -138Q82 -108 76 -84Q0 -60 -76 -84Q-82 -108 -73 -138Z', '#fff'], ['M-66 -98q11 -22 22 0t22 0t22 0t22 0t22 0t22 0', 0, 6, c.d], ['M-36 -246H36', 0, 12]]],
    wheel: [250, 230, (c) => [[rr(-22, -84, 44, 60), '#fff'], [rr(-88, -28, 176, 26, 6), c.ink], [ci(0, -92, 122, 24), c.d], [ci(0, -98, 122, 24), c.c], ['M-52 -108C-88 -150 -70 -190 -46 -212H46C70 -190 88 -150 52 -108Q0 -96 -52 -108Z', c.b], [ci(0, -212, 47, 13), c.ink], ['M-72 -158Q0 -138 72 -158M-66 -134Q0 -114 66 -134', 0, 4, '#fff']]],
    mug: [180, 150, (c) => [['M62 -118h20q30 0 30 34t-30 34h-22', 0, 17], ['M-74 -140V-34q0 28 28 28H36q28 0 28 -28V-140Z', c.d], ['M-74 -82H64V-54H-74Z', c.c], [ci(-5, -140, 69, 17), '#fff'], [ci(-5, -139, 55, 10), c.ink]]],
    brushes: [150, 260, (c) => [['M-26 -120L-46 -214M4 -120V-232M30 -120L52 -206', 0, 11], ['M-40 -206l-16 4q-10 -30 -4 -54q18 16 20 50Z', c.c], ['M-6 -226h20q6 -28 -10 -52q-16 24 -10 52Z', c.b], ['M44 -204l16 4q14 -24 10 -52q-20 16 -26 48Z', '#fff'], ['M-54 -132H54L44 -4H-44Z', c.d], ['M-51 -96H51L49 -68H-49Z', '#fff']]],
    shop: [300, 270, (c) => [[rr(-124, -252, 248, 248), '#fff'], [rr(-104, -236, 208, 46, 6), c.d], ['M-82 -213H82', 0, 9, '#fff'], [rr(-106, -122, 116, 82), c.t], ['M-90 -52L-50 -110M-58 -52L-24 -104', 0, 5, '#fff'], [rr(34, -122, 70, 118), c.b], [ci(48, -62, 5), c.ink], ...[0, 1, 2, 3, 4, 5].map((i) => [`M${-124 + i * 41.3} -182h41.3l${n((i - 2) * 4.6)} 48a22 20 0 0 1 -48 0Z`.replace(/-48 0Z/, `${n(-(41.3 + 4.6))} 0Z`), i % 2 ? '#fff' : c.c]), [rr(-140, -14, 280, 12), c.ink]]],
    fern: [220, 280, (c) => [...[[-92, -190, -40], [-58, -244, -20], [0, -272, 0], [58, -244, 20], [92, -190, 40], [-104, -138, -60], [104, -138, 60]].map(([x, y]) => { const X = x * 0.34, w = 17; return [`M0 -96C${n(X - w)} ${n(y * 0.72)} ${n(x - w)} ${n(y + 34)} ${x} ${y}C${n(x + w)} ${n(y + 42)} ${n(X + w + x * 0.2)} ${n(y * 0.66)} 0 -96Z`, c.g]; }), ['M-62 -100H62L46 -4H-46Z', c.b], [rr(-70, -116, 140, 30, 4), c.c]]],
    coffee: [130, 220, (c) => [['M-56 -184H56L42 -4H-42Z', '#fff'], ['M-51 -134H51L45 -56H-45Z', c.b], [ci(0, -95, 19), '#fff', 4], [rr(-66, -198, 132, 22, 6), c.d], ['M-50 -198L-42 -222H42L50 -198Z', c.d]]],
    bun: [180, 130, (c) => [[ci(0, -68, 90, 62), c.c], ['M-90 -68V-46a90 50 0 0 0 180 0V-68Z', c.b], [ci(0, -68, 90, 50), c.c], ['M4 -68C-6 -80 26 -84 30 -68C32 -46 -30 -44 -36 -66C-40 -96 54 -102 62 -68C66 -34 -56 -28 -68 -62', 0, 19], ['M4 -68C-6 -80 26 -84 30 -68C32 -46 -30 -44 -36 -66C-40 -96 54 -102 62 -68C66 -34 -56 -28 -68 -62', 0, 10, '#fff']]],
    laptop: [280, 190, (c) => [[rr(-108, -188, 216, 158, 12), c.ink], [rr(-94, -174, 188, 130, 4), c.d], ['M-74 -148H-20M-56 -122H34M-56 -96H8M-74 -70H-34', 0, 10, '#fff'], ['M44 -122H70M20 -96H56', 0, 10, c.c], ['M-140 -30H140L124 -4H-124Z', '#fff'], [rr(-30, -30, 60, 9, 0), c.ink]]],
    bulb: [150, 230, (c) => [['M-36 -70C-36 -100 -74 -112 -74 -160A74 74 0 0 1 74 -160C74 -112 36 -100 36 -70Z', c.c], ['M-14 -72V-126L-32 -152M14 -72V-126L32 -152M-14 -126H14', 0, 6], ['M-50 -176q8 -26 32 -34', 0, 8, '#fff'], [rr(-38, -72, 76, 22, 6), '#fff'], [rr(-34, -50, 68, 20, 6), '#fff'], ['M-22 -30H22L12 -8H-12Z', c.ink]]],
    rocket: [170, 270, (c) => [['M-26 -48Q-34 -14 0 6Q34 -14 26 -48Z', c.c], ['M-46 -140L-84 -84V-38L-40 -62ZM46 -140L84 -84V-38L40 -62Z', c.b], ['M0 -270C56 -218 62 -128 38 -46H-38C-62 -128 -56 -218 0 -270Z', '#fff'], ['M0 -270C24 -248 38 -222 45 -196H-45C-38 -222 -24 -248 0 -270Z', c.b], [ci(0, -144, 24), c.d], [ci(0, -144, 13), '#fff', 4], ['M0 -98V-46', 0, 7]]],
    megaphone: [330, 200, (c) => [['M-58 -76L-40 -8H-2L-22 -78Z', c.d], ['M-104 -132H-46V-64H-104Q-120 -98 -104 -132Z', '#fff'], ['M-46 -134L74 -194V-4L-46 -64Z', c.b], [ci(76, -99, 25, 95), c.ink], [ci(79, -99, 12, 60), c.c, 3], ['M124 -142L150 -160M130 -99H162M124 -56L150 -38', 0, 10]]],
    smile: [150, 150, (c) => [[ci(0, -76, 70), c.c], [ci(-24, -92, 7, 12), c.ink, 3], [ci(24, -92, 7, 12), c.ink, 3], ['M-38 -64Q0 -14 38 -64', 0, 9]]],
    heart: [160, 150, (c) => [['M0 -6C-52 -44 -78 -72 -76 -106C-72 -146 -20 -154 0 -118C20 -154 72 -146 76 -106C78 -72 52 -44 0 -6Z', c.b], ['M-52 -104q4 -20 22 -22', 0, 9, '#fff']]],
    bolt: [120, 180, (c) => [['M18 -178L-54 -82H-10L-26 -4L54 -108H8L40 -178Z', c.c]]],
    flower: [160, 160, (c) => [['M0 -156a32 32 0 0 1 32 32a32 32 0 0 1 44 40a32 32 0 0 1 -26 50a32 32 0 0 1 -50 18a32 32 0 0 1 -50 -18a32 32 0 0 1 -26 -50a32 32 0 0 1 44 -40a32 32 0 0 1 32 -32Z', c.d === c.a ? '#fff' : c.d], [ci(0, -82, 25), c.c]]],
    jar: [140, 200, (c) => [['M-62 -150Q-62 -166 -46 -166H46Q62 -166 62 -150V-26Q62 -4 40 -4H-40Q-62 -4 -62 -26Z', '#fff'], ['M-59 -74H59V-26Q59 -7 40 -7H-40Q-59 -7 -59 -26Z', c.c, 3], ['M-40 -58a14 14 0 1 0 28 0a14 14 0 1 0 -28 0M6 -44a14 14 0 1 0 28 0a14 14 0 1 0 -28 0M-26 -26a12 12 0 1 0 24 0a12 12 0 1 0 -24 0', 0, 4], ['M0 -88C-34 -112 -22 -138 -2 -126L0 -124L2 -126C22 -138 34 -112 0 -88Z', c.b, 4], [rr(-54, -194, 108, 28, 7), c.d], [rr(-22, -188, 44, 9, 4), c.ink]]],
    house: [220, 220, (c) => [[rr(46, -206, 30, 64), c.b], ['M-86 -4V-116L0 -192L86 -116V-4Z', '#fff'], ['M-110 -116L0 -216L110 -116L96 -102L0 -186L-96 -102Z', c.d], [rr(-20, -74, 40, 70, 0), c.b], [ci(10, -38, 4), c.ink], [rr(-68, -92, 32, 34), c.c], [rr(36, -92, 32, 34), c.c], [ci(0, -124, 15), c.t, 4]]],
    tree: [150, 260, (c) => [[rr(-13, -84, 26, 80), c.ink], ['M-40 -74C-90 -72 -92 -132 -62 -146C-86 -190 -46 -232 -8 -220C22 -254 82 -218 66 -176C104 -156 88 -78 40 -76Z', c.g], ['M-34 -112q14 10 28 0M10 -156q14 10 28 0M-34 -176q12 8 24 0', 0, 6, '#fff']]],
    grill: [200, 210, (c) => [['M-42 -90L-74 -6M42 -90L74 -6M0 -84V-14', 0, 10], [ci(-74, -12, 11), '#fff'], ['M-94 -128C-90 -76 -50 -66 0 -66S90 -76 94 -128Z', c.d], ['M-94 -138C-88 -192 -46 -204 0 -204S88 -192 94 -138Z', c.b], [rr(-104, -140, 208, 14, 7), c.ink], ['M-22 -202q0 -22 22 -22t22 22', 0, 9], ['M-58 -162q10 -18 32 -22', 0, 8, '#fff']]],
    balloons: [226, 290, (c) => [['M-52 -176L0 -4M0 -206V-4M52 -176L0 -4', 0, 4], [ci(-54, -214, 44, 52), c.b], [ci(54, -214, 44, 52), c.c], [ci(0, -250, 46, 54), c.d], ['M-20 -262q4 -20 20 -24M-78 -222q2 -16 14 -22M66 -238q14 6 16 20', 0, 7, '#fff']]],
    pie: [220, 130, (c) => [['M-40 -120q-12 -14 0 -26t0 -26M0 -124q-12 -14 0 -26t0 -26M40 -120q-12 -14 0 -26t0 -26', 0, 9, '#fff'], ['M-96 -62L-70 -6H70L96 -62Z', c.d], ['M-106 -60Q-100 -122 0 -122T106 -60Z', c.c], ['M-34 -100L-26 -80M0 -106V-84M34 -100L26 -80', 0, 7], ['M-108 -62q11 -18 22 0t22 0t22 0t22 0t21 0t22 0t22 0t21 0t21 0t21 0', 0, 10]]],
    star: [160, 160, (c) => [[star(0, -78, 80, 5, 0.52), c.c]]],
    sun: [210, 210, (c) => [[star(0, -104, 104, 12, 0.72), c.c], [ci(0, -104, 56), c.b], ['M-24 -132q8 -14 24 -17', 0, 8, '#fff']]],
    gift: [180, 200, (c) => [['M0 -150C-20 -204 -74 -196 -62 -162C-56 -146 -24 -146 0 -150C24 -146 56 -146 62 -162C74 -196 20 -204 0 -150Z', c.c], [rr(-76, -112, 152, 108, 4), c.b], [rr(-88, -148, 176, 42, 5), c.d], [rr(-15, -148, 30, 144), '#fff']]],
    cake: [200, 220, (c) => [['M0 -152V-192', 0, 13, c.d], ['M0 -196q-14 -14 0 -34q14 20 0 34Z', c.c, 4], [rr(-90, -84, 180, 80, 8), c.b], ['M-70 -152H70V-84H-70Z', '#fff'], ['M-70 -152H70V-124q-11 22 -23 0t-23 0t-24 0t-24 0t-23 0t-23 0Z', c.c], ['M-90 -44q15 20 30 0t30 0t30 0t30 0t30 0t30 0', 0, 7, '#fff'], [rr(-104, -14, 208, 12, 5), c.ink]]],
    bubble: [230, 190, (c) => [['M-88 -186H88q24 0 24 24V-72q0 24 -24 24H-10L-58 -6V-48H-88q-24 0 -24 -24V-162q0 -24 24 -24Z', c.b], ['M-72 -142H72M-72 -114H40M-72 -86H58', 0, 12, '#fff']]],
    books: [230, 200, (c) => [[rr(-104, -54, 208, 50, 7), c.b], [rr(-86, -104, 184, 50, 7), c.c], [rr(-100, -154, 170, 50, 7), c.d], ['M-72 -54V-4M66 -54V-4M-56 -104V-54M-66 -154V-104M40 -154V-104', 0, 5], ['M-46 -29H34M-28 -79H64M-40 -129H16', 0, 8, '#fff'], ['M-60 -158C-30 -178 -8 -178 14 -162C36 -178 62 -178 88 -160L82 -186C60 -200 36 -200 14 -184C-8 -200 -34 -200 -56 -184Z', '#fff']]],
    spray: [250, 210, (c) => [['M62 -64L112 -146', 0, 26], ['M60 -66L108 -146', 0, 14, c.d], ['M88 -154L138 -124L146 -150L116 -168Z', c.c], ['M-62 -128C-124 -130 -124 -40 -62 -44', 0, 17], ['M-66 -134H66L74 -4H-74Z', c.d], ['M-40 -138q40 -70 80 0', 0, 13], ['M-71 -74H71L73 -40H-73Z', c.c]]],
    cat: [200, 230, (c) => [['M62 -30C124 -20 118 -96 88 -104', 0, 25], ['M-58 -4C-74 -60 -62 -96 -40 -120H40C62 -96 74 -60 58 -4Z', c.b], ['M-66 -152L-70 -226L-32 -196Q0 -206 32 -196L70 -226L66 -152Q58 -104 0 -104T-66 -152Z', c.b], ['M-24 -4C-30 -44 -22 -70 0 -70S30 -44 24 -4Z', '#fff'], [ci(-27, -154, 7, 11), c.ink, 2], [ci(27, -154, 7, 11), c.ink, 2], ['M-9 -136H9L0 -126Z', c.ink, 3], ['M-46 -132L-88 -138M-46 -122L-86 -118M46 -132L88 -138M46 -122L86 -118', 0, 4]]],
    trophy: [210, 230, (c) => [['M-58 -196C-124 -200 -112 -116 -44 -112M58 -196C124 -200 112 -116 44 -112', 0, 17], [rr(-14, -98, 28, 50), c.c], ['M-66 -222H66C66 -140 50 -90 0 -90S-66 -140 -66 -222Z', c.c], [star(0, -168, 30), '#fff', 4], ['M-46 -52H46V-30H-46Z', c.c], [rr(-66, -34, 132, 30, 5), c.b]]],
    ball: [170, 170, (c) => [[ci(0, -84, 80), c.b], ['M-62 -134Q-20 -84 -62 -34M62 -134Q20 -84 62 -34M0 -164V-4M-80 -84H80', 0, 7]]],
  };

  /* what a poster is about -> what may stand on it. The first list stands tall at the back, the second sits in front. */
  const kits = {
    craft: [['vase', 'wheel', 'brushes'], ['mug', 'bowl', 'flower']], shop: [['fern', 'shop', 'megaphone', 'balloons'], ['bun', 'coffee', 'gift', 'heart']], tech: [['bulb', 'laptop', 'rocket'], ['mug', 'bolt', 'bubble']],
    party: [['tree', 'house', 'balloons', 'grill'], ['pie', 'cake', 'smile', 'gift']], sport: [['trophy', 'sun', 'megaphone'], ['ball', 'star', 'bolt']], jazz: [['record', 'drum', 'amp'], ['cassette', 'ticket', 'star']], music: [['amp', 'record', 'drum'], ['cassette', 'ticket', 'bolt']],
    cat: [['cat', 'house', 'tree'], ['heart', 'bowl', 'star']], food: [['pot', 'can', 'pepper'], ['bowl', 'pie', 'heart']], garden: [['fern', 'spray', 'sun', 'tree'], ['flower', 'heart', 'smile']], library: [['books', 'bubble', 'megaphone', 'bulb'], ['mug', 'star', 'heart']],
    any: [['megaphone', 'balloons', 'sun', 'bulb'], ['star', 'heart', 'smile', 'bolt', 'flower']],
  };
  const NAMED = (l) => { const s = l.map((k) => ({ amp: 'amplifier', pie: 'pie', can: 'tin can' })[k] || k); s[0] = s[0][0].toUpperCase() + s[0].slice(1); return `${s[0]}, ${s[1]}, ${s[2]}`; };
  const pack = (topics, R) => { const own = topics.find((t) => kits[t]) || 'any', [b, f] = kits[own], wide = (l, more) => (R.free ? [...new Set([...l, ...more])] : l), back = R.shuffle(wide(b, kits.any[0])).slice(0, 3), front = R.shuffle(wide(f, kits.any[1])), mark = R.pick(['star', 'heart', 'smile', 'bolt', 'flower']);
    /* the object that says it best takes the middle */
    const lead = { shop: 'shop', tech: 'laptop', craft: 'wheel', party: 'house', cat: 'cat', library: 'books', sport: 'trophy' }[own], i = back.indexOf(lead); if (lead && i < 0) back[1] = lead; else if (i >= 0) [back[1], back[i]] = [back[i], back[1]];
    if (topics.includes('cause')) front.unshift('jar'); SZ.note('art', NAMED(back), [...back].sort()); return { back, front, mark: front.slice(0, 2).includes(mark) ? 'star' : mark }; };

  /* hard shadow, white paper edge, then the drawing */
  const EDGE = 9, ROUND = 'stroke-linejoin="round" stroke-linecap="round"';
  const sticker = (k, c, x, y, s, rot) => { const items = things[k][2](c), put = (dx, dy, inner) => G(`translate(${n(x + dx)} ${n(y + dy)}) rotate(${n(rot)}) scale(${Math.round(s * 1000) / 1000})`, inner);
    const pad = (col, e) => items.map(([d, f, w = 5]) => P(d, f ? col : 'none', `stroke="${col}" stroke-width="${n(w + (2 * e) / s)}" ${ROUND}`)).join('');
    return put(8, 9, pad(c.ink, EDGE + 1.5)) + put(0, 0, pad(WHITE, EDGE) + items.map(([d, f, w = 5, col, dash]) => P(d, f || 'none', `stroke="${col || c.ink}" stroke-width="${w}" ${ROUND}${dash ? ` stroke-dasharray="${dash}"` : ''}`)).join('')); };
  /* the size a drawing gets, so tall and wide ones carry the same weight */
  const even = (k, tall, wide) => Math.min(1, tall / things[k][1], wide / things[k][0]);

  /* solid marks on a round badge */
  const marks = {
    day: (k, f) => P(rr(-8, -9, 16, 18, 2), k) + P(rr(-5.5, -3.5, 11, 10), f) + P(ci(0, 1.6, 2.7), k),
    time: (k) => P('M0 -8V0.6L5.6 4.4', 'none', `stroke="${k}" stroke-width="3.6" ${ROUND}`),
    place: (k, f) => P('M0 10.5C-6 3.5 -8 0.5 -8 -2.6A8 8 0 0 1 8 -2.6C8 0.5 6 3.5 0 10.5Z', k) + P(ci(0, -2.6, 3), f),
  };
  const badge = (k, x, y, s, f, ink) => P(ci(x + s / 2, y + s / 2, s / 2), f) + G(`translate(${n(x + s / 2)} ${n(y + s / 2)}) scale(${n(s / 3.2) / 10})`, marks[k](ink, f));
  const isTime = (s) => /\d\s*(?:am|pm)\b|\b(?:noon|midnight)\b/i.test(s) && !/day\b|january|february|march|april|\bmay\b|june|july|august|september|october|november|december/i.test(s);

  /* ---------- shared set-up ---------- */
  const HEAVY = ['gabarito', 'bowlby', 'schibsted'], F = 'gabarito', BODY = 'gabaritom';
  const wide = (font, s, z) => (SZ.outline(font, s, 0).w * z) / 100;
  /* breaks a line that would otherwise have to shrink */
  const wrap = (font, s, z, w) => { const out = []; let l = ''; for (const v of s.split(' ')) { if (l && wide(font, l + ' ' + v, z) > w) { out.push(l); l = v; } else l = l ? l + ' ' + v : v; } return [...out, l]; };
  const rows = (parts, font, z, w) => { const out = []; let l = ''; for (const s of parts) { const next = l ? `${l}  ·  ${s}` : s; if (l && wide(font, next, z) > w) { out.push(l); l = s; } else l = next; } if (l) out.push(l); return out.flatMap((q) => wrap(font, q, z, w)); };
  function setup(d, R, p) {
    const W = SZ.W, H = SZ.H, M = 58, tall = H / 1200, c = { ink: p.ink, t: p.bg, a: p.a, b: p.b, c: p.c, d: p.d, g: p.g }, ink = c.ink, on = (f) => (C.contrast(f, ink) >= 4.5 ? ink : WHITE);
    const facts = [...d.when.map((s) => [isTime(s) ? 'time' : 'day', s]), ...d.where.map((s) => ['place', s])];
    const head = (font, x, w, maxH, anchor, fill, track, lead) => SZ.rag(d.title, { font, x, y: 0, width: w, maxH, maxLines: 3, maxSize: 190 * Math.max(1, tall), lead: lead || (font === 'caprasimo' ? 0.98 : 0.96), anchor, fill, track: track || (font === 'bowlby' ? 0 : -0.01) });
    const line = (s, font, z, x, y, anchor, fill, w) => T(s, { font, size: z, x, y, anchor, fill, maxW: w }).svg;
    const para = (list, z, x, y, w, anchor, fill) => { let g = ''; for (const s of list.flatMap((q) => wrap(BODY, q, z, w))) { g += line(s, BODY, z, x, y + z, anchor, fill, w); y += z * 1.3; } return { svg: g, y2: y }; };
    /* date, time and place, each a dark pill with a bright badge */
    const pills = (y, z, w, centred) => { if (!facts.length) return { svg: '', y2: y }; const h = Math.round(z * 1.9), ic = Math.round(z * 1.36), pad = (h - ic) / 2, room = w - ic - pad * 2 - 40, sets = [[]]; let used = 0, g = '';
      for (const [k, s] of facts) { const ls = wrap(F, s, z, room), sz = Math.min(z, ...ls.map((l) => (z * room) / wide(F, l, z))), pw = Math.max(...ls.map((l) => wide(F, l, sz))) + ic + pad * 2 + 26; if (used && used + 18 + pw > w) { sets.push([]); used = 0; } sets[sets.length - 1].push([k, ls, pw, sz]); used += pw + (used ? 18 : 0); }
      for (const r of sets) { const tw = r.reduce((t, q) => t + q[2], 0) + 18 * (r.length - 1), rh = h + (Math.max(...r.map((q) => q[1].length)) - 1) * z * 1.12; let x = centred ? (W - tw) / 2 : M;
        for (const [k, ls, pw, sz] of r) { const ph = h + (ls.length - 1) * z * 1.12; g += P(rr(x, y, pw, ph, h / 2), ink) + badge(k, x + pad, y + (ph - ic) / 2, ic, c.c, ink) + ls.map((l, i) => line(l, F, sz, x + pad + ic + 13, y + h / 2 + i * z * 1.12 + SZ.capH(F, sz) / 2, 'l', WHITE)).join(''); x += pw + 18; } y += rh + 15; }
      return { svg: g, y2: y - 15 }; };
    /* a paper label, stuck on at a slight angle */
    const label = (s, x, y, z, f, r, font, anchor) => { const most = W - 2 * M - 60, w0 = wide(font, s, z), q = Math.min(1, most / w0), w = w0 * q + z * 1.3, h = Math.round(z * 1.74), X = anchor === 'l' ? x : x - w / 2;
      return { svg: G(`rotate(${r} ${n(X + w / 2)} ${n(y + h / 2)})`, P(rr(X + 6, y + 7, w, h, 6), ink) + P(rr(X, y, w, h, 6), f) + line(s, font, z * q, X + w / 2, y + h / 2 + SZ.capH(font, z * q) / 2, 'm', on(f))), y2: y + h + 8 }; };
    const keep = (k, x, s) => { const w = (things[k][0] / 2 + 6) * s + 26; return W < 2 * w ? W / 2 : Math.max(w, Math.min(W - w - 6, x)); };
    const sheet = (bg, g) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><rect width="${W}" height="${H}" fill="${bg}"/>${g}</svg>`;
    return { W, H, M, tall, c, ink, on, facts, head, line, para, pills, label, keep, sheet, set: pack(d.topics, R.art) };
  }
  /* text shrinks in steps until the drawings have room; with none to spare they stay off */
  const fitted = (build) => { let best = null; for (const f of [1, 0.9, 0.81, 0.73, 0.66, 0.58]) { const r = build(f); if (!best || r.k > best.k) best = r; if (r.k > 0.68) break; } return best.draw(Math.max(0, best.k)); };
  const LEAST = 0.3, sets = ['butter', 'ruby', 'violet', 'azure', 'blush', 'aqua', 'limeade', 'navy', 'teal'];

  /* 10. Sticker: cut-outs standing on a hill, or climbing out from behind a ticket */
  SZ.styles.sticker = { name: 'Sticker', bright: true, ground: [0, 2], palettes: sets, make(d, R, p) {
    const q = setup(d, R, p), { W, H, M, tall, c, ink, on, facts, head, line, para, pills, label, keep, sheet, set: { back, front } } = q, layout = R.layout.pick(['horizon', 'card', 'horizon', 'card', 'hero']), ground = R.layout.pick(['hill', 'wave', 'hills']), tf = R.type.pick(layout === 'card' ? [...HEAVY, 'caprasimo'] : HEAVY), lean = R.layout.chance(0.5) ? 1 : -1; SZ.note('layout', { horizon: 'Drawings on a hill', card: 'Words on a ticket', hero: 'One big drawing' }[layout], layout === 'horizon' ? layout + ground : layout);
    const at = (x, y, dr) => { const t = lean > 0 ? x / W : 1 - x / W; return y + (ground === 'wave' ? dr * 0.62 * Math.sin(t * 7.85 + 0.5) : ground === 'hills' ? dr * (1.25 - 2.3 * Math.max(Math.exp(-(((t - 0.2) / 0.3) ** 2)), 0.8 * Math.exp(-(((t - 0.88) / 0.3) ** 2)))) : dr * (1 - 4 * t * (1 - t))); };
    const land = (y, dr) => { let e = ''; for (let x = -20; x <= W + 20; x += 20) e += `${e ? 'L' : 'M'}${x} ${n(at(x, y, dr))}`; return P(`${e}V${H + 20}H-20Z`, c.a) + P(e, 'none', `stroke="${WHITE}" stroke-width="11" stroke-linejoin="round"`); };
    const fine = rows(d.fine, F, 28, W - 2 * M), small = (x, anchor) => fine.map((s, i) => line(s, F, 28, x, H - 52 - (fine.length - 1 - i) * 38, anchor, on(c.a), W - 2 * M)).join('');
    const trio = (k, top, xs, sizes, turns) => back.map((o, i) => { const z = k * sizes[i] * even(o, 250, 215), x = keep(o, xs[i] * W, z); return sticker(o, c, x, top(x), z, turns[i]); }).join('');

    if (layout === 'horizon') return sheet(c.t, fitted((f) => { let g = '', y = 62 * Math.min(1.5, tall); if (d.kicker) { const t = label(d.kicker, W / 2, y, 31 * Math.max(0.8, f), c.a, -2.5, F); g += t.svg; y = t.y2 + 28; }
      const t = head(tf, W / 2, W - 2 * M, (d.kicker ? 220 : 260) * Math.max(1, tall) * f, 'm', ink); g += G(`translate(0 ${n(y - t.y1)})`, t.svg); y += t.y2 - t.y1 + 28 * f; if (d.support.length) { const s = para(d.support, 34 * f, W / 2, y, W - 2 * M, 'm', ink); g += s.svg; y = s.y2 + 16; } const s = pills(y + 8, 31 * f, W - 2 * M, true); g += s.svg; y = s.y2;
      const hill = 250 * tall + Math.max(0, fine.length - 1) * 38, span = W / (tall > 1.2 ? 590 : 660), slack = Math.max(0, H - hill - y - 292 * span), hy = H - hill - slack * 0.5, k = Math.min(span, ...back.map((o, i) => (at([0.2, 0.52, 0.82][i] * W, hy, 46) - y - 6) / ([0.92, 1.18, 0.96][i] * even(o, 250, 215) * things[o][1] + 14)));
      return { k, draw: (k) => { const show = k > LEAST; let o = g; if (show) o += trio(k, (x) => at(x, hy, 46) + 26, [0.2, 0.52, 0.82], [0.92, 1.18, 0.96], [-6, 3, 7]); o += land(hy, 46);
        if (show) [[0.37, 84, 6], [0.71, 104, -7]].forEach(([x, dy, r], i) => { const z = k * 0.88 * even(front[i], 200, 230); o += sticker(front[i], c, keep(front[i], x * W, z), at(x * W, hy, 46) + dy * Math.max(1, k * 0.8), z, r); }); return o + small(W / 2, 'm'); } }; }));

    if (layout === 'hero') return sheet(c.t, fitted((f) => { let g = '', y = 66 * Math.min(1.5, tall); if (d.kicker) { const t = label(d.kicker, M, y, 31 * Math.max(0.8, f), c.b, -2.5, F, 'l'); g += t.svg; y = t.y2 + 28; }
      const t = head(tf, M, W - 2 * M, 255 * Math.max(0.9, tall) * f, 'l', ink); g += G(`translate(0 ${n(y - t.y1)})`, t.svg); y += t.y2 - t.y1 + 22 * f; if (d.support.length) { const s = para(d.support, 34 * f, M, y, W - 2 * M, 'l', ink); g += s.svg; y = s.y2; }
      const pl = pills(0, 33 * f, W - 2 * M, false), foot = fine.length ? 112 + (fine.length - 1) * 38 : 66, hy = H - pl.y2 - foot - 96, k = Math.min((hy - y - 24) / 268, W / 420), big = back[1];
      return { k: k * 0.8, draw: (room) => { const show = room > LEAST; let o = g; if (show) { const z = k * 0.6 * even(back[2], 262, 262), x = keep(back[2], W * 0.17, z); o += sticker(back[2], c, x, at(x, hy, 40) + 30, z, -7); } o += land(hy, 40);
        if (show) { const z = k * 0.55 * even(front[0], 220, 230), x = keep(front[0], W * 0.86, z), zb = Math.min(k * 1.15 * even(big, 228, 330), (W * 0.62) / things[big][0]); o += sticker(big, c, W * 0.55, hy + 52, zb, 5) + sticker(front[0], c, x, at(x, hy, 40) + 62, z, -6); }
        return o + G(`translate(0 ${n(H - pl.y2 - foot)})`, pl.svg) + small(M, 'l'); } }; }));

    return sheet(c.a, fitted((f) => { const x = 62, w = W - 130, pad = 48, iw = w - 2 * pad, L = x + pad; let y = 0, g = '';
      if (d.kicker) { const t = label(d.kicker, L, 0, 31 * Math.max(0.8, f), c.t, -2.5, F, 'l'); g += t.svg; y = t.y2 + 26; } const t = head(tf, L, iw, 270 * tall * f, 'l', ink); g += G(`translate(0 ${n(y - t.y1)})`, t.svg); y += t.y2 - t.y1 + 18; if (d.support.length) { const s = para(d.support, 34 * f, L, y, iw, 'l', ink); g += s.svg; y = s.y2; }
      const more = facts.length + d.fine.length; let tear = 0; if (more) { y += 26; tear = y; g += P(`M${x + 34} ${n(y)}H${x + w - 30}`, 'none', `stroke="${ink}" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 15"`); y += 30; }
      const z = 41 * f, ic = 50 * f; for (const [k, s] of facts) { const ls = wrap(F, s, z, iw - ic - 18); g += badge(k, L, y, ic, c.c, ink) + ls.map((l, i) => line(l, F, z, L + ic + 18, y + ic / 2 + i * z * 1.1 + SZ.capH(F, z) / 2, 'l', ink, iw - ic - 18)).join(''); y += ic + 13 * f + (ls.length - 1) * z * 1.1; }
      if (d.fine.length) { y += 8; let X = L; const s0 = 25, most = iw - 175; for (const v of d.fine) { const ls = wrap(BODY, v, s0, most - 30), fw = Math.min(most, Math.max(...ls.map((l) => wide(BODY, l, s0))) + 30), fh = 42 + (ls.length - 1) * 28; if (X > L && X + fw > L + most) { X = L; y += 54; } g += P(rr(X, y, fw, fh, 21), c.t) + ls.map((l, i) => line(l, BODY, s0, X + 15, y + 21 + i * 28 + SZ.capH(BODY, s0) / 2, 'l', on(c.t), fw - 30)).join(''); X += fw + 12; if (ls.length > 1) { y += fh + 12; X = L; } } if (X > L) y += 42; else y -= 12; }
      const ch = y + 92, span = W / 640, slack = Math.max(0, H - 66 - ch - 300 * span), cy = H - 66 - ch - slack * 0.4, k = Math.min((cy - 40) / 262, span);
      /* the card is a ticket, notched at a dashed tear line */
      const ty = cy + 46 + tear, notch = (dir) => (tear ? `a20 20 0 0 0 0 ${dir * 40}` : ''), ticket = (o, col) => P(`M${x + 20 + o} ${n(cy + o)}h${w - 40}a20 20 0 0 1 20 20${tear ? `V${n(ty - 20 + o)}${notch(1)}` : ''}V${n(cy + ch - 20 + o)}a20 20 0 0 1 -20 20h${40 - w}a20 20 0 0 1 -20 -20${tear ? `V${n(ty + 20 + o)}${notch(-1)}` : ''}V${n(cy + 20 + o)}a20 20 0 0 1 20 -20Z`, col);
      return { k, draw: (k) => { let o = ''; if (k > LEAST) o += P(ci(W / 2, cy + 20, Math.min(W * 0.4, (cy + 60) * 0.72)), c.t, `stroke="${WHITE}" stroke-width="11"`) + trio(k, () => cy + 34, [0.21, 0.52, 0.81], [1, 1.12, 1], [-8, 3, 8]);
        o += ticket(11, ink) + ticket(0, WHITE) + G(`translate(0 ${n(cy + 46)})`, g); return more ? o + sticker(front[0], c, W - 150, cy + ch - 8, 0.82 * even(front[0], 165, 190), -7) : o; } }; }));
  } };

  /* 11. Slap: the words are stickers too, stuck on among the drawings */
  SZ.styles.slap = { name: 'Slap', bright: true, ground: [2], palettes: sets, make(d, R, p) {
    const { W, H, M, tall, c, ink, head, pills, label, keep, sheet, set: { back, front, mark } } = setup(d, R, p), tf = R.type.pick(['bowlby', 'gabarito', 'caprasimo', 'schibsted']), tilt = R.layout.r(2, 3.8) * (R.layout.chance(0.72) ? -1 : 1), high = R.layout.free ? R.layout.pick([0.56, 0.36, 0.72]) : 0.56, bg = c.a; SZ.note('layout', high < 0.5 ? 'Words near the top' : high > 0.6 ? 'Words near the bottom' : 'Words in the middle');
    const col = R.colour.shuffle([c.b, ink, c.d]).find((q) => q !== bg && C.contrast(q, WHITE) >= 3.6 && C.contrast(q, bg) > 1.15) || ink;
    const edged = (svg, e) => { const ds = [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]).join(''), parts = (ds.match(/M[^M]+/g) || []).map((s) => { let x = 1e9, X = -1e9, y = 1e9, Y = -1e9; const q = []; s.replace(/(-?[\d.]+) (-?[\d.]+)/g, (m, a, b) => { q.push([+a, +b]); x = Math.min(x, +a); X = Math.max(X, +a); y = Math.min(y, +b); Y = Math.max(Y, +b); }); return { s, x, X, y, Y, turn: Math.sign(q.reduce((t, [a, b], i) => { const [c, e] = q[(i + 1) % q.length]; return t + a * e - c * b; }, 0)) }; });
      /* the edge covers the holes in letters, which would otherwise show as specks. A hole runs the other way round; a bar of an F drawn as its own piece doesn't, and needs its edge */
      const solid = parts.filter((u) => !parts.some((v) => v !== u && v.turn !== u.turn && v.x < u.x && v.X > u.X && v.y < u.y && v.Y > u.Y)).map((u) => u.s).join(''), pad = (f, w) => P(solid, f, `stroke="${f}" stroke-width="${w}" ${ROUND}`); return G('translate(9 11)', pad(ink, e * 2 + 3)) + pad(WHITE, e * 2) + P(ds, col); };
    const papers = [c.c, c.t].filter((q) => C.contrast(q, bg) > 1.3); if (!papers.length) papers.push(WHITE);
    return sheet(bg, fitted((f) => { const t = head(tf, W / 2, W - 2 * M - 50, 330 * Math.max(0.85, Math.min(1.3, tall)) * f, 'm', col, 0.022, 1.06), edge = Math.max(7, Math.min(13, t.size * 0.105)), th = t.y2 - t.y1, z = 33 * f, sup = d.support.flatMap((s) => wrap(F, s, z, (W - 2 * M - 70) * 1.14)), fine = rows(d.fine, BODY, 27, (W - 2 * M - 70) * 1.1), pl = pills(0, 32 * f, W - 2 * M, true), step = z * 1.74 + 11;
      const kh = d.kicker ? 70 : 0, block = kh + th + 34 + (sup.length ? sup.length * step + 12 : 0) + pl.y2 + 12 + fine.length * 58, free = H - block, up = Math.min(free * high, (262 * W) / 620 + 70), k = Math.min((up - 4) / 285, W / 640), low = Math.min((free - up + 34) / 215, W / (tall > 1.2 ? 560 : 640));
      return { k: Math.min(k, low), draw: (kk) => { let g = '', y = up; if (kk > LEAST) { back.forEach((o, i) => { const s = k * [0.98, 1.06, 1][i] * even(o, 250, 225); g += sticker(o, c, keep(o, [0.18, 0.51, 0.83][i] * W, s), up + (i === 1 ? -6 : 14), s, [-10, 4, 8][i]); });
          [front[0], mark, front[1]].forEach((o, i) => { const s = low * [1, 0.86, 1][i] * even(o, 200, 215); g += sticker(o, c, keep(o, [0.2, 0.52, 0.82][i] * W, s), H + [4, 40, 0][i], s, [8, -6, -9][i]); }); }
        else y = Math.max(40, free / 2);
        if (d.kicker) { g += label(d.kicker, W / 2, y - 6, 32, C.contrast(c.t, bg) > 1.3 ? c.t : WHITE, tilt, F).svg; y += kh; }
        g += G(`rotate(${n(tilt)} ${W / 2} ${n(y + th / 2)}) translate(0 ${n(y - t.y1)})`, edged(t.svg, edge)); y += th + 34;
        sup.forEach((s, i) => { g += label(s, W / 2, y, z, papers[i % papers.length], i % 2 ? -1 : 1.5, F).svg; y += step; }); if (sup.length) y += 12;
        g += G(`translate(0 ${n(y)})`, pl.svg); y += pl.y2 + 12; for (const s of fine) { g += label(s, W / 2, y, 27, WHITE, 0, BODY).svg; y += 58; } return g; } }; }));
  } };
})();
