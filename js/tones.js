/* Colours people choose: reading them from words, numbers or a photo, and working them into a colour set that was designed for the poster. */
(function () {
  const SZ = (window.SZ = window.SZ || {}),
    C = SZ.colour,
    V = (SZ.tones = {
      now: null,
      MOST: 8,
      /* chosen by hand in these colours, so they stay exactly as they were */
      kept: [
        'archway-729u',
        'folk-whzp',
        'overprint-34z7',
        'glow-65f6',
        'sunrise-c8rc',
        'glow-ejkc',
        'cutout-h5qd',
      ],
      held: false,
    });
  const polar = (h) => {
    const [L, a, b] = C.lab(h);
    return [L, Math.hypot(a, b), Math.atan2(b, a)];
  };
  /* a colour the screen can't show loses strength, never its hue */
  const show = (L, c, t) => {
    L = Math.min(1, Math.max(0, L));
    for (let i = 0; i < 40; i++) {
      const r = C.unlab([L, c * Math.cos(t), c * Math.sin(t)]);
      if (r.every((v) => v > -0.004 && v < 1.004)) return C.hex(r);
      c *= 0.93;
    }
    return C.hex([L, L, L]);
  };
  const apart = (x, y) => {
    const p = C.lab(x),
      q = C.lab(y);
    return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  };

  /* ---------- names ---------- */
  const names = {},
    add = (s) =>
      s
        .trim()
        .split(/\s*,\s*/)
        .forEach((q) => {
          const [k, h] = q.split(':');
          names[k] = '#' + h;
        });
  add(
    'red:d62828,orange:ee7b22,yellow:f4c922,green:3a8c42,blue:2459c4,purple:6d3bb0,violet:6b43c9,pink:f08cae,brown:6f4527,black:151413,white:ffffff,grey:8b8b88,teal:117a7a,turquoise:2fbfb4,cyan:18a9d6,magenta:cf2580,indigo:35308f,gold:d9a22c,silver:c0c3c5',
  );
  add(
    'moss:77814a,sage:9caf88,olive:6f6d2c,forest:234d2f,pine:1d4a3a,fern:4f7f45,emerald:0f8a5f,jade:2f9e79,mint:aee0c4,lime:a8d32a,pistachio:b9cf8b,avocado:6a7d33,seafoam:9fdcc2,eucalyptus:7da392,hunter:2b5134,kelly:2f9e3f,grass:5b9a35,leaf:4d8b3a,basil:3f6b38,matcha:a3b568,pea:93a83c,ivy:2f5a41,cactus:5c8060,juniper:3d6259,spruce:2c4f48,celery:c3d193,cucumber:6f9b5a,lichen:a9b592,fir:21463a,seaweed:35523f,khaki:b5a878,army:55592f',
  );
  add(
    'navy:1a2a52,cobalt:1f47b5,royal:2b4fc7,azure:2d8fe0,sky:8fc7ea,denim:3d5f8a,cerulean:2583b8,sapphire:1b3f96,ultramarine:2a34b3,midnight:171d3d,ocean:1d5f86,sea:2f7f8e,aqua:58cfd0,ice:d7ecf3,cornflower:6a8fe0,periwinkle:9a9fe6,powder:b8d4e3,steel:5b7a96,petrol:14505c,peacock:0f6a75,lagoon:15807f,arctic:cfe6ec,glacier:a9cfdc,storm:4a5866,ink:1c2233,prussian:14365a,marine:18476b,lapis:27509b,duck egg:bfd9d2,robin egg:86d0cd',
  );
  add(
    'burgundy:6d1a2d,maroon:6b1b22,wine:6a1f33,oxblood:5a1719,crimson:b81c34,scarlet:dc2a1d,cherry:b41730,ruby:a5173f,brick:a5402d,rust:a8482a,terracotta:c4694a,clay:b5694a,copper:b06a3b,tomato:e2432a,vermilion:e23f24,cranberry:962039,raspberry:c02a5c,strawberry:e0435a,poppy:e03c28,blood:7d1216,paprika:b9391f,chili:b32a1e,garnet:75202d,merlot:5d1b30,mahogany:5d2a20,cinnabar:d8452f,henna:8d3f28,sienna:9f5530,ochre:c98a2b,umber:5e432f',
  );
  add(
    'coral:f4775c,salmon:f49680,peach:fbc49a,apricot:f7ad6b,tangerine:f28a22,pumpkin:dd6b1f,amber:e59a1f,honey:e2a63a,mustard:d6a221,marigold:f0a51e,saffron:efad1b,lemon:f6e04d,butter:f9e7a1,canary:f7e03a,straw:e4cf8b,wheat:e6cf9f,sand:dcc7a0,caramel:c0803f,toffee:a5672f,cinnamon:a65a2e,ginger:c4702f,carrot:ec7d2b,papaya:f79a5a,mango:f7a92f,cantaloupe:f8b27a,sunset:ee6a43,sunflower:f5b91c,corn:f3d25b,brass:b3913f,bronze:94682f,fire:e2491f,flame:e8541f',
  );
  add(
    'rose:d9667f,blush:f3c4c0,fuchsia:d3328c,bubblegum:f79ac0,watermelon:ee5a68,flamingo:f58a92,lavender:c1b1e6,lilac:c6a9dd,plum:5c2751,mauve:ad8a9f,aubergine:3b1c36,eggplant:3f1f3b,amethyst:8a5cc0,orchid:c26bc0,grape:5a2f7e,mulberry:7f2856,heather:a48fae,thistle:cbb7d0,wisteria:a893d8,violets:6b43c9,berry:8a2450,beet:7a1f47,dusk:6c5a7c,twilight:3e3a63',
  );
  add(
    'cream:f7eed8,ivory:faf5e6,bone:eae3d3,beige:e2d5bc,tan:c9a77c,taupe:8e8073,oatmeal:ddd0b9,linen:f0e8da,parchment:efe3c8,paper:f6f1e4,eggshell:f1ead9,champagne:f0ddb8,vanilla:f6e9c0,buff:e3c793,camel:bb8f58,fawn:c8a880,chocolate:47291c,coffee:4b3426,espresso:33221b,mocha:7a5a47,walnut:5a4030,chestnut:713a26,hazelnut:9a7250,oak:a88254,cocoa:5c3b2c,mushroom:b0a293,stone:b4aea2,pebble:a8a49b,concrete:a3a29d,ash:b2b1ab,smoke:9ea3a5,charcoal:33363a,graphite:3f4246,slate:58666f,shale:5c656a,granite:6f7173,pewter:85898b,gunmetal:35414a,iron:4b4e52,lead:5f6468,fog:d3d8d8,mist:cfd8d8,cloud:e8eaea,pearl:efebe3,snow:fbfbf8,milk:fbf8ef,chalk:f3f1ea,salt:f5f5f1,onyx:17181a,jet:131314,ebony:201c1a,coal:1f2022,soot:2a2a2b,mud:5b4631,earth:6d4f37,dirt:6b513a,bark:59432f,wood:97714a,leather:875433,peat:3c3127',
  );
  add(
    'forest green:23562f,olive green:6b702e,lime green:7fce35,mint green:a5dfbf,sea green:2f8f6c,british racing green:12402c,racing green:12402c,bottle green:124534,navy blue:1a2a52,royal blue:2b4fc7,baby blue:a9d3f0,sky blue:8fc7ea,electric blue:1f5cff,powder blue:b8d4e3,duck egg blue:bfd9d2,robin egg blue:86d0cd,blue green:128080,green blue:12758a,yellow green:a6c334,red orange:e5502b,orange red:e5502b,blue purple:4c3fc0,hot pink:f23d8f,shocking pink:f5228a,baby pink:f8c9d5,dusty rose:c98d8f,rose gold:d9a08f,burnt orange:bf5522,burnt sienna:c2613c,burnt umber:6b3a28,blood orange:dc3f1c,brick red:a5342a,fire engine red:cc1f1f,cherry red:c41a30,off white:f5f0e4,off black:1f1e1d,jet black:0f0f10,sea foam:9fdcc2,egg shell:f1ead9,bubble gum:f79ac0,raw sienna:c78a4b,raw umber:6c5138,milk chocolate:7b4b32,dark chocolate:37211a',
  );
  names.gray = names.grey;
  names['off-white'] = names['off white'];
  names.ocher = names.ochre;
  names['terra cotta'] = names.terracotta;
  const BASIC = new Set(
    'red orange yellow green blue purple violet pink brown black white grey gray teal turquoise gold'.split(
      ' ',
    ),
  );

  /* what a describing word does to lightness, strength and hue */
  const to = (v, w, k) => v + (w - v) * k,
    warm = (p, t, k) => {
      const [L, c, h] = p,
        x = c * Math.cos(h) + k * Math.cos(t),
        y = c * Math.sin(h) + k * Math.sin(t);
      return [L, Math.hypot(x, y), Math.atan2(y, x)];
    };
  const say = {},
    word = (list, f) => list.split(' ').forEach((w) => (say[w] = f));
  word('pale pastel whitish', ([L, c, t]) => [to(L, 0.91, 0.66), c * 0.62, t]);
  word('light lighter', ([L, c, t]) => [to(L, 0.93, 0.42), c * 0.85, t]);
  word('icy milky', ([L, c, t]) => [to(L, 0.94, 0.7), c * 0.45, t]);
  word('dark darker', ([L, c, t]) => [L * 0.68, c * 0.88, t]);
  word('deep rich', ([L, c, t]) => [L * 0.82, c * 1.02, t]);
  word('inky blackish', ([L, c, t]) => [to(L, 0.2, 0.7), c * 0.6, t]);
  word('muted soft softer faded washed dull', ([L, c, t]) => [to(L, 0.75, 0.12), c * 0.62, t]);
  word('dusty smoky smokey greyish grayish hazy misty', ([L, c, t]) => [to(L, 0.68, 0.18), c * 0.52, t]);
  word('earthy', (p) => warm([to(p[0], 0.5, 0.25), p[1] * 0.75, p[2]], 1.1, 0.02));
  word('bright vibrant vivid bold strong saturated intense punchy', ([L, c, t]) => [
    to(L, 0.68, 0.25),
    c * 1.35,
    t,
  ]);
  word('neon electric hot fluorescent acid', ([L, c, t]) => [
    to(L, t > 1.3 || t < -2.6 ? 0.87 : 0.69, 0.75),
    Math.max(c * 1.6, 0.26),
    t,
  ]);
  word('warm warmer', (p) => warm(p, 1.05, 0.022));
  word('cool cooler cold', (p) => warm(p, -1.75, 0.022));
  word('burnt toasted', (p) => warm([p[0] * 0.86, p[1] * 0.92, p[2]], 0.9, 0.025));
  word('medium mid classic pure true plain natural', (p) => p);
  word('very super really extra', null);
  const FILL = new Set(
    'a an the some of like in on for to my our kind sort colour colours color colors shade shades tone tones tint tints hint hints touch lots bit background text accent accents please maybe mostly mainly plus then it its is'.split(
      ' ',
    ),
  );
  const edits = (a, b) => {
    let row = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++)
        next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      row = next;
    }
    return row[b.length];
  };
  /* a noun, or the noun inside "mossy", "reddish" or "blues" */
  const noun = (w) => {
    if (names[w]) return { h: names[w], basic: BASIC.has(w) };
    for (const [end, ...swaps] of [
      ['ish', '', 'e'],
      ['y', '', 'e'],
      ['ey', ''],
      ['s', ''],
    ])
      if (w.endsWith(end)) {
        const stem = w.slice(0, -end.length);
        for (const s of [stem, ...(/(.)\1$/.test(stem) ? [stem.slice(0, -1)] : [])])
          for (const add of swaps)
            if (names[s + add])
              return { h: names[s + add], basic: end === 's' && BASIC.has(s + add), leans: end !== 's' };
      }
    return null;
  };
  const near = (w) => {
    if (w.length < 5) return null;
    const k = [...Object.keys(names), ...Object.keys(say)].filter(
      (q) => !q.includes(' ') && q.length > 3 && q[0] === w[0] && edits(q, w) === 1,
    )[0];
    return k || null;
  };
  /* "slate blue" sits between the two; "navy blue" is mostly navy */
  const blend = (x, y) => C.mix(x, y, C.chroma(y) < 0.03 ? 0.6 : C.chroma(x) < 0.045 ? 0.42 : 0.3);
  function phrase(text) {
    const words = text
        .toLowerCase()
        .replace(/[’']s?\b/g, '')
        .split(/[^a-z-]+/)
        .flatMap((w) => (names[w] ? [w] : w.split('-')))
        .filter(Boolean),
      out = [],
      odd = [];
    let mods = [],
      held = null,
      from = 0;
    const close = (i) => {
      if (!held) return;
      let p = polar(held.h);
      for (const m of held.mods.slice().reverse()) p = m(p);
      out.push({
        hex: held.mods.length ? show(...p) : held.h,
        name: words
          .slice(from, i)
          .filter((w) => !FILL.has(w) && !odd.includes(w))
          .join(' '),
      });
      held = null;
      from = i;
    };
    for (let i = 0; i < words.length; i++) {
      let w = words[i],
        f = null,
        len = 1;
      for (const k of [4, 3, 2]) {
        const q = words.slice(i, i + k).join(' ');
        if (words.length >= i + k && names[q]) {
          f = { h: names[q] };
          len = k;
          break;
        }
      }
      if (!f && !(w in say) && !FILL.has(w) && !noun(w)) w = near(w) || w;
      if (!f && w in say) {
        if (held) close(i);
        if (say[w]) {
          mods.push(say[w]);
          if (words[i - 1] && words[i - 1] in say && !say[words[i - 1]]) mods.push(say[w]);
        }
        continue;
      }
      if (!f && FILL.has(w)) continue;
      f = f || noun(w);
      if (!f) {
        odd.push(w);
        continue;
      }
      if (held && ((f.basic && !held.basic) || held.leans)) {
        held.h = blend(held.h, f.h);
        held.leans = f.leans;
        held.basic = f.basic;
      } else {
        close(i);
        held = { ...f, mods };
        mods = [];
      }
      i += len - 1;
    }
    close(words.length);
    return { out, odd };
  }

  /* ---------- numbers ---------- */
  const hsl = (h, s, l) => {
    h = (((h % 360) + 360) % 360) / 30;
    const a = s * Math.min(l, 1 - l),
      f = (k) => {
        const q = (k + h) % 12;
        return l - a * Math.max(-1, Math.min(q - 3, 9 - q, 1));
      };
    return C.hex([f(0), f(8), f(4)]);
  };
  const cie = (L, a, b) => {
    const y = (L + 16) / 116,
      x = y + a / 500,
      z = y - b / 200,
      f = (t) => (t > 6 / 29 ? t ** 3 : 3 * (6 / 29) ** 2 * (t - 4 / 29)),
      X = 0.96422 * f(x),
      Y = f(y),
      Z = 0.82521 * f(z),
      g = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
    return C.hex(
      [
        3.1338561 * X - 1.6168667 * Y - 0.4906146 * Z,
        -0.9787684 * X + 1.9161415 * Y + 0.033454 * Z,
        0.0719453 * X - 0.2289914 * Y + 1.4052427 * Z,
      ].map(g),
    );
  };
  const share = (v) => (v > 1 ? v / 100 : v),
    within = (v, lo, hi) => v.every((q) => q >= lo && q <= hi);
  const kinds = {
    rgb: (v, pc) =>
      v.length === 3 && within(v, 0, pc ? 100 : 255) ? C.hex(v.map((q) => q / (pc ? 100 : 255))) : null,
    cmyk: (v) => {
      if (v.length !== 4 || !within(v, 0, 100)) return null;
      const part = v.every((q) => q <= 1) && v.some((q) => q % 1),
        [c, m, y, k] = v.map((q) => (part ? q : q / 100));
      return C.hex([c, m, y].map((q) => (1 - q) * (1 - k)));
    },
    hsl: (v) => (v.length === 3 && within(v.slice(1), 0, 100) ? hsl(v[0], share(v[1]), share(v[2])) : null),
    hsb: (v) => {
      if (v.length !== 3 || !within(v.slice(1), 0, 100)) return null;
      const s = share(v[1]),
        b = share(v[2]),
        l = b * (1 - s / 2);
      return hsl(v[0], l === 0 || l === 1 ? 0 : (b - l) / Math.min(l, 1 - l), l);
    },
    lab: (v) =>
      v.length === 3 && v[0] >= 0 && v[0] <= 100 && within(v.slice(1), -128, 128) ? cie(...v) : null,
  };
  kinds.hsv = kinds.hsb;
  const N = '[-+]?\\d*\\.?\\d+(?:\\s*(?:%|°|deg))?',
    G = '(?:\\s*[,/]\\s*|\\s+)',
    nums = (s) => (s.match(/[-+]?\d*\.?\d+/g) || []).map(Number);
  const LETTERS = [
    ['cmyk', 'c', 'm', 'y', 'k'],
    ['rgb', 'r', 'g', 'b'],
    ['hsl', 'h', 's', 'l'],
    ['hsb', 'h', 's', 'b'],
    ['hsb', 'h', 's', 'v'],
    ['lab', 'l', 'a', 'b'],
  ];

  /* text in, up to eight colours out, with the words that meant nothing */
  V.read = function (text) {
    const got = [],
      odd = [];
    let rest = String(text)
      .slice(0, 600)
      .replace(/[\u2212\u2013]/g, '-');
    const take = (re, f) => {
      rest = rest.replace(re, (m, ...g) => {
        const hex = f(m, g);
        if (hex === undefined) return m;
        if (hex) got.push({ hex, name: m.trim() });
        else odd.push(m.trim());
        return `,\u0001${hex ? got.length - 1 : 'x'}\u0001,`;
      });
    };
    take(
      new RegExp(`\\b(rgb|cmyk|hsl|hsb|hsv|lab)a?\\s*[:(]?\\s*(${N}(?:${G}${N}){2,3})\\s*\\)?`, 'gi'),
      (m, [k, v]) => kinds[k.toLowerCase()](nums(v), /%/.test(v)),
    );
    for (const [k, ...ls] of LETTERS)
      take(
        new RegExp('\\b' + ls.map((l) => `${l}\\s*[:=]?\\s*(${N})`).join('[\\s,/]*') + '(?![\\w.])', 'gi'),
        (m, g) =>
          kinds[k](
            g.slice(0, ls.length).map((q) => nums(q)[0]),
            /%/.test(m),
          ),
      );
    take(
      /#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})\b/gi,
      (m, [h]) => '#' + (h.length === 3 ? [...h].map((q) => q + q).join('') : h.slice(0, 6)).toLowerCase(),
    );
    take(/\b(?=[a-f]*\d)(?=\d*[a-f]|\d{6}\b)[0-9a-f]{6}\b/gi, (m) => '#' + m.toLowerCase());
    take(new RegExp(`(?<![\\w.])${N}(?:${G}${N}){2,3}(?![\\w.])`, 'g'), (m) => {
      const v = nums(m);
      return v.length === 4 ? kinds.cmyk(v) : kinds.rgb(v);
    });
    const out = [];
    for (const bit of rest.split(/[,;\n/+&.()]|\band\b|\bwith\b|\bor\b/i)) {
      const t = bit.trim(),
        q = /^\u0001(\d+|x)\u0001$/.exec(t);
      if (q) {
        if (q[1] !== 'x') out.push(got[+q[1]]);
        continue;
      }
      if (!t) continue;
      const r = phrase(t);
      out.push(...r.out);
      odd.push(...r.odd, ...(t.match(/\S*\d\S*/g) || []));
    }
    const list = out.filter((c, i) => out.findIndex((o) => o.hex === c.hex) === i);
    return { list: list.slice(0, V.MOST), over: list.slice(V.MOST), odd: [...new Set(odd)] };
  };

  /* the plainest name for a colour, for people who can't see it or want to say it */
  const PLAIN =
    'red orange yellow green blue purple pink brown black white grey teal navy cream mint coral mustard burgundy sky lilac peach olive charcoal sand rust plum forest blush'.split(
      ' ',
    );
  V.call = (h) => PLAIN.map((k) => [apart(h, names[k]), k]).sort((a, b) => a[0] - b[0])[0][1];

  /* ---------- a photo, as pixels: the most widespread colour first, then the ones that stand out ---------- */
  V.sample = function (px) {
    const bins = new Map();
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] < 128) continue;
      const k = (px[i] >> 4) * 256 + (px[i + 1] >> 4) * 16 + (px[i + 2] >> 4),
        b = bins.get(k) || [0, 0, 0, 0];
      b[0] += px[i];
      b[1] += px[i + 1];
      b[2] += px[i + 2];
      b[3]++;
      bins.set(k, b);
    }
    const pts = [...bins.values()].map((b) => ({
      v: C.lab(C.hex([0, 1, 2].map((i) => b[i] / b[3] / 255))),
      w: b[3],
    }));
    if (!pts.length) return [];
    const gap = (p, q) => (p[0] - q[0]) ** 2 * 0.7 + (p[1] - q[1]) ** 2 * 2.2 + (p[2] - q[2]) ** 2 * 2.2,
      total = pts.reduce((s, p) => s + p.w, 0);
    let mid = [pts.slice().sort((a, b) => b.w - a.w)[0].v];
    while (mid.length < Math.min(14, pts.length)) {
      let best = null,
        far = -1;
      for (const p of pts) {
        const s = Math.min(...mid.map((m) => gap(p.v, m))) * Math.sqrt(p.w);
        if (s > far) {
          far = s;
          best = p;
        }
      }
      mid.push(best.v);
    }
    let heaps;
    for (let r = 0; r < 10; r++) {
      heaps = mid.map(() => [0, 0, 0, 0]);
      for (const p of pts) {
        let j = 0,
          d = 1e9;
        mid.forEach((m, i) => {
          const g = gap(p.v, m);
          if (g < d) {
            d = g;
            j = i;
          }
        });
        const h = heaps[j];
        for (let i = 0; i < 3; i++) h[i] += p.v[i] * p.w;
        h[3] += p.w;
      }
      mid = mid.map((m, i) => (heaps[i][3] ? heaps[i].slice(0, 3).map((v) => v / heaps[i][3]) : m));
    }
    const all = mid
        .map((v, i) => ({ v, hex: C.hex(C.unlab(v)), w: heaps[i][3] / total }))
        .filter((q) => q.w > 0.004)
        .sort((a, b) => b.w - a.w),
      out = [all[0]];
    const rank = (q) => Math.pow(q.w, 0.4) * (0.05 + Math.hypot(q.v[1], q.v[2]));
    for (const q of all.slice(1).sort((a, b) => rank(b) - rank(a)))
      if (out.length < V.MOST && out.every((o) => apart(o.hex, q.hex) > 0.11)) out.push(q);
    return out.map((q) => q.hex);
  };
  V.photo = async function (file) {
    const b = await createImageBitmap(file),
      k = Math.min(1, 120 / Math.max(b.width, b.height)),
      c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(b.width * k));
    c.height = Math.max(1, Math.round(b.height * k));
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(b, 0, 0, c.width, c.height);
    return V.sample(g.getImageData(0, 0, c.width, c.height).data);
  };

  /* ---------- working them into a designed set ---------- */
  const leaves = (set) => {
    const out = [],
      go = (v) => {
        if (typeof v === 'string') {
          if (!out.includes(v)) out.push(v);
        } else if (Array.isArray(v)) v.forEach(go);
        else Object.values(v).forEach(go);
      };
    if (!Array.isArray(set)) go(set.bg);
    go(set);
    return out;
  };
  const swap = (set, map) => {
    const go = (v) =>
      typeof v === 'string'
        ? map[v]
        : Array.isArray(v)
          ? v.map(go)
          : Object.fromEntries(Object.entries(v).map(([k, q]) => [k, go(q)]));
    return go(set);
  };
  const REACH = 0.13;
  /* Each chosen colour takes the place whose lightness suits it, so the set keeps the light and dark it was designed with. What is left over
     follows the chosen hues, except that a single colour keeps the designer's accents for company. Then every pair that could be read against each other still can. */
  /* `ground` names the places that cover most of the sheet: usually the first, none at all when the style fades its background almost to white */
  V.dress = function (set, mine, ground = [0]) {
    const old = leaves(set),
      wide = ground.map((i) => old[i] && (Array.isArray(set) ? set[i] : old[i])),
      /* in the longer sets the last two places only colour small parts of drawings */
      flat = Array.isArray(set) && set.length > 5,
      minor = Array.isArray(set) ? set.slice(5).filter((h) => !set.slice(0, 5).includes(h)) : [],
      ink = Array.isArray(set) ? set[1] : set.ink,
      P = Object.fromEntries(old.map((h) => [h, polar(h)])),
      map = {},
      exact = new Set();
    let cost = 0;
    mine.forEach((u, i) => {
      const p = polar(u);
      let best = null;
      for (const h of old) {
        if (map[h] || (h === '#ffffff' && p[0] < 0.97)) continue;
        const q = P[h],
          bg = wide.includes(h);
        let s =
          Math.abs(p[0] - q[0]) * (bg ? 1.15 : 1) +
          (p[1] > 0.05 && q[1] < 0.035 && !bg ? 0.1 : 0) +
          (h === ink && p[1] > 0.05 ? 0.08 : 0) +
          (h === old[0] && !wide.length ? 0.4 : bg ? (i === 0 ? -0.2 : 0.05) : 0) +
          (minor.includes(h) ? (i === 0 ? 0.4 : 0.15) : 0) +
          (mine.length === 1 ? Math.min(0.3, apart(u, h)) * 0.5 : 0);
        if (!best || s < best.s) best = { h, s };
      }
      if (!best) return;
      const q = P[best.h],
        far = wide.includes(best.h) && i === 0 ? REACH * (flat ? 2.6 : 1.5) : REACH,
        L = Math.min(q[0] + far, Math.max(q[0] - far, p[0]));
      map[best.h] = Math.abs(L - p[0]) < 1e-6 ? u : show(L, p[1], p[2]);
      if (map[best.h] === u) exact.add(best.h);
      cost += (best.s + Math.abs(L - p[0]) * 3) / (1 + i * 0.6);
    });
    const U = mine.map(polar),
      lead = U.slice().sort((a, b) => b[1] - a[1])[0],
      used = U.map(() => 0);
    for (const h of old) {
      if (map[h]) continue;
      const [L, c, t] = P[h];
      if (h === '#ffffff' || (mine.length === 1 && c > 0.05 && L > 0.3 && L < 0.93 && h !== old[0])) {
        map[h] = h;
        continue;
      }
      if (c < 0.05 || L < 0.3 || L > 0.93) {
        const plain = U.find((u) => u[1] < 0.03 && Math.abs(u[0] - L) < 0.25);
        /* a white, black or grey that was asked for stays clean */
        if (plain) {
          map[h] = show(L, plain[1], plain[2]);
          continue;
        }
        map[h] = show(L, Math.min(c, lead[1] * 0.5, 0.045), lead[1] > 0.02 ? lead[2] : t);
        continue;
      }
      const order = U.map((u, i) => [Math.abs(u[0] - L) + used[i] * 0.22 + (u[1] < 0.03 ? 0.15 : 0), i]).sort(
        (a, b) => a[0] - b[0],
      );
      let pick = null;
      for (const [, i] of order)
        for (const d of [0, 0.08, -0.08]) {
          const v = show(L + d, Math.min(c, U[i][1] * 1.05), U[i][2]);
          if (!pick && old.every((o) => !map[o] || apart(o, h) < 0.12 || apart(map[o], v) > 0.07)) {
            pick = v;
            used[i]++;
          }
        }
      map[h] = pick || show(L, Math.min(c, U[order[0][1]][1]), U[order[0][1]][2]);
    }
    for (let r = 0; r < 4; r++)
      for (let i = 0; i < old.length; i++)
        for (let j = i + 1; j < old.length; j++) {
          const a = old[i],
            b = old[j],
            was = C.contrast(a, b);
          if (was < 2.9 || (flat && a !== ink && b !== ink)) continue;
          /* those longer sets outline everything, so only the ink has to stand clear */
          const need = Math.min(was, i === 0 ? (b === ink ? 6 : 4.2) : 3.05);
          if (C.contrast(map[a], map[b]) >= need) continue;
          const m = i === 0 || (exact.has(a) && !exact.has(b)) ? b : exact.has(b) ? a : b,
            o = m === a ? b : a;
          /* one moves away first, and the other only if that isn't enough */
          for (const [x, y] of [
            [m, o],
            [o, m],
          ]) {
            const dir = P[x][0] > P[y][0] ? 1 : -1,
              q = polar(map[x]),
              held = map[x];
            for (let k = 0; k < 40 && C.contrast(map[a], map[b]) < need && q[0] > 0 && q[0] < 1; k++) {
              q[0] += dir * 0.02;
              map[x] = show(...q);
            }
            if (exact.has(x) && map[x] !== held) cost += 0.2;
          }
        }
    /* a set only suits if the leading colour got to lead, and light lettering looks better than dark on a mid-tone */
    if (!V.held && wide.length && mine.length > 1 && !wide.some((h) => exact.has(h) && map[h] === mine[0]))
      cost += 0.4;
    if (!V.held && !flat && wide.length && C.L(map[old[0]]) < 0.62 && C.L(map[ink]) < C.L(map[old[0]]))
      cost += 0.25;
    return { set: swap(set, map), cost };
  };
  /* with colours chosen, a code picks from the sets that suit them; without, it picks exactly as it always has */
  V.pick = function (list, R, ground) {
    const first = R.pick(list),
      mine = V.now;
    if (!mine || !mine.length) return first;
    const fits = list.map((s) => V.dress(s, mine, ground)).sort((a, b) => a.cost - b.cost),
      best = fits.filter((f, i) => i < 5 && f.cost < fits[0].cost + (i < 2 ? 0.25 : 0.12));
    return R.pick(best).set;
  };
})();
