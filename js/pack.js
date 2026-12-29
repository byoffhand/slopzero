/* Saved posters packed into a link, short enough to scan. Opening the link is how they reach another device.
   Links live on in messages and mail, so nothing in here may change what an old link says. A better packing needs
   a new letter in place of the `a` in #a=, with this one kept for the links already out there. */
(function () {
  const SZ = (window.SZ = window.SZ || {}),
    P = (SZ.pack = {});
  /* links store a place in these two lists, so only ever add to the end */
  const STYLES =
      'sunrise incline headliner cutout archway folk overprint glow sticker slap block plain thread mono'.split(
        ' ',
      ),
    TOPICS = 'jazz music cat food library garden craft tech sport party shop cause quiet'.split(' ');
  const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789',
    ANY = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    /* the marks a QR code packs tightest, less the two that can't go in a link */
    TIGHT = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ$*+-./:',
    FIELDS = ['title', 'kicker', 'support', 'when', 'where', 'fine'],
    LISTS = ['support', 'when', 'where', 'fine'],
    MOST = 200000;
  P.styles = STYLES;
  P.topics = TOPICS;

  /* ---------- text ---------- */
  /* What posters tend to say. The coder reads this first, so words like these take almost no room. Never edit it */
  const PRIME = `Saturday, January 2
Sunday, February 14
Friday, March 5
Thursday, April 8
Wednesday, May 12
Monday, June 21
Tuesday, July 6
Friday, August 20
Saturday, September 11
Sunday, October 31
Thursday, November 25
Friday, December 17
Every Monday
Every Sunday
7 pm
8:30 pm
10 am to 4 pm
6 to 9 pm
Doors at 6, show at 7:30. Doors 6:30 pm
Noon to 5 pm
Tickets are $20 at the door
Tickets $15 in advance, $12 for students
Free admission. All ages welcome. Rain or shine. Free entry
Everyone welcome. Bring a friend. Bring your own chair. Kids welcome
Refreshments provided. Light refreshments will be served. Coffee and snacks
Register at www.example.com Sign up at example.org Email info@example.com Call 555-0100
RSVP by Friday. Space is limited. Donations accepted. Proceeds go to the shelter
The Community Centre, 25 Main Street. The Community Center. The Public Library. First Baptist Church
The High School gym. City Hall. The Park. Memorial Hall. The Legion. The Old Theatre. 40 Queen Street West. 12 Oak Avenue. 300 Park Road
Join us for a concert at the Royal, this Friday at 9pm, with special guests opening
We're having a bake sale this Sunday from 9 to 1 in the church basement
Live music with the band headlining and friends opening. featuring DJ
Come to our open house on Saturday March 6 from 11am to 3pm
Art show and craft market. Garage sale. Book club. Movie night. Comedy night. Karaoke. Open mic night. Quiz night
Yoga class. Workshop. Fundraiser. Food drive. Potluck dinner. Pancake breakfast. Birthday party. Summer festival. Holiday market
Lost dog. Lost cat. Now hiring. Volunteers needed. Vote. Closed for the holidays. Please keep the door closed. Out of order
Community meeting about the new development. Annual general meeting. Protest. Rally. March for
to raise money for the local hospital. All proceeds go to the local food bank. in support of
starts at ends at from until every week starting tonight tomorrow next with and the for our your you
`;

  /* Guesses each bit from the letters before it. Good guesses are nearly free to store. Whole numbers only, because
     every browser has to guess exactly alike */
  const CURVE = [
      1, 2, 3, 6, 10, 16, 27, 45, 73, 120, 194, 310, 488, 747, 1101, 1546, 2047, 2549, 2994, 3348, 3607, 3785,
      3901, 3975, 4024, 4050, 4068, 4079, 4085, 4089, 4092, 4093, 4094,
    ],
    squash = (d) => {
      if (d > 2047) return 4095;
      if (d < -2047) return 0;
      const w = d & 127,
        i = (d >> 7) + 16;
      return (CURVE[i] * (128 - w) + CURVE[i + 1] * w + 64) >> 7;
    },
    STRETCH = new Int16Array(4096).fill(2047);
  for (let x = -2047, i = 0; x <= 2047; x++) for (const v = squash(x); i <= v; i++) STRETCH[i] = x;
  const BITS = 18,
    VIEWS = 7,
    ALL = VIEWS + 1,
    RATE = Array.from({ length: 7 }, (_, n) => Math.floor(655360 / (10 * n + 16))),
    mix = (a, b) => {
      const x = Math.imul(a ^ Math.imul(b, 0x9e3779b1), 0x85ebca6b);
      return x ^ (x >>> 15);
    };
  const guesser = () => {
    const odds = Array.from({ length: VIEWS }, () => new Uint16Array(1 << BITS).fill(32768)),
      seen = Array.from({ length: VIEWS }, () => new Uint8Array(1 << BITS)),
      weight = new Int32Array(ALL * 4).fill(16384),
      say = new Int32Array(ALL),
      at = new Int32Array(VIEWS),
      view = new Int32Array(VIEWS),
      past = [],
      last = new Map() /* where each run of four letters was last seen, to spot repeats */,
      trust = new Uint16Array(32).fill(40000);
    let sofar = 1,
      word = 0,
      before = 0,
      match = 0,
      run = 0,
      guess = -1,
      expect = 0,
      set = 0,
      raw = 2048;
    const G = { p: 2048 };
    const look = () => {
      const b = (k) => past[past.length - k] | 0,
        two = b(1) | (b(2) << 8),
        three = two | (b(3) << 16);
      view.set([
        0,
        mix(b(1), 1),
        mix(two, 2),
        mix(three, 3),
        mix(three | (b(4) << 24), 4),
        mix(word, 5),
        mix(mix(word, 6), before),
      ]);
    };
    const predict = () => {
      let sum = 0;
      set = (run ? Math.min(3, 1 + (run >> 2)) : 0) * ALL;
      for (let i = 0; i < VIEWS; i++) {
        const k = (at[i] = mix(view[i] + i, sofar) >>> (32 - BITS)),
          n = seen[i][k];
        say[i] = n ? (STRETCH[odds[i][k] >> 4] * Math.min(n, 4)) >> 2 : 0;
        sum += Math.trunc((say[i] * weight[set + i]) / 65536);
      }
      guess = -1;
      say[VIEWS] = 0;
      if (run && match < past.length) {
        const next = past[match] | 256,
          done = 31 - Math.clz32(sofar);
        if (next >> (8 - done) === sofar) {
          expect = (next >> (7 - done)) & 1;
          guess = Math.min(run, 31);
          const q = STRETCH[trust[guess] >> 4];
          say[VIEWS] = expect ? q : -q;
          sum += Math.trunc((say[VIEWS] * weight[set + VIEWS]) / 65536);
        } else run = 0;
      }
      raw = squash(sum);
      G.p = Math.max(1, Math.min(4094, raw));
    };
    const letter = (c) => {
      past.push(c);
      const low = c | 32;
      if ((low > 96 && low < 123) || c > 127 || (c > 47 && c < 58)) word = mix(word, low);
      else if (word) [before, word] = [word, 0];
      if (run) {
        match++;
        run = Math.min(run + 1, 60);
      }
      const n = past.length;
      if (n > 3) {
        const k = past[n - 1] | (past[n - 2] << 8) | (past[n - 3] << 16) | (past[n - 4] << 24);
        if (!run && last.has(k)) {
          match = last.get(k);
          run = 1;
          while (run < 30 && past[match - 1 - run] === past[n - 1 - run]) run++;
        }
        last.set(k, n);
      }
      look();
    };
    G.learn = (bit) => {
      const off = ((bit << 12) - raw) * 10;
      for (let i = 0; i < ALL; i++) weight[set + i] += (say[i] * off + 8192) >> 14;
      for (let i = 0; i < VIEWS; i++) {
        const k = at[i],
          n = seen[i][k];
        odds[i][k] += (((bit ? 65535 : 0) - odds[i][k]) * RATE[n]) >> 16;
        if (n < 6) seen[i][k]++;
      }
      if (guess >= 0) {
        trust[guess] += ((bit === expect ? 65535 : 0) - trust[guess]) >> 5;
        if (bit !== expect) run = 0;
      }
      sofar = (sofar << 1) | bit;
      if (sofar > 255) {
        const c = sofar & 255;
        sofar = 1;
        letter(c);
      }
      predict();
    };
    look();
    predict();
    for (const c of new TextEncoder().encode(PRIME)) for (let i = 7; i >= 0; i--) G.learn((c >> i) & 1);
    return G;
  };
  /* arithmetic coding: the text becomes one long number inside a range that narrows with every bit. A 0 ends it */
  const cut = (lo, hi, p) => lo + Math.floor((hi - lo) / 4096) * p;
  const squeeze = (text) => {
    const G = guesser(),
      out = [];
    let lo = 0,
      hi = 0xffffffff;
    for (const c of [...new TextEncoder().encode(text), 0])
      for (let i = 7; i >= 0; i--) {
        const bit = (c >> i) & 1,
          mid = cut(lo, hi, G.p);
        if (bit) hi = mid;
        else lo = mid + 1;
        G.learn(bit);
        while ((lo ^ hi) >>> 24 === 0) {
          out.push(hi >>> 24);
          lo = (lo << 8) >>> 0;
          hi = ((hi << 8) | 255) >>> 0;
        }
      }
    /* the fewest bytes that still land inside the range. Missing ones read as 0 */
    for (let n = 1; lo > 0 && n <= 4; n++) {
      const step = 2 ** (32 - 8 * n),
        v = Math.ceil(lo / step) * step;
      if (v > hi) continue;
      for (let i = 0; i < n; i++) out.push(Math.floor(v / 2 ** (24 - 8 * i)) & 255);
      break;
    }
    while (out.length && !out[out.length - 1]) out.pop();
    return out;
  };
  const stretch = (bytes) => {
    const G = guesser(),
      out = [];
    let lo = 0,
      hi = 0xffffffff,
      x = 0,
      i = 0;
    const next = () => (x = ((x << 8) | (bytes[i++] | 0)) >>> 0);
    for (let k = 0; k < 4; k++) next();
    for (;;) {
      let c = 0;
      for (let k = 0; k < 8; k++) {
        const mid = cut(lo, hi, G.p),
          bit = x <= mid ? 1 : 0;
        if (bit) hi = mid;
        else lo = mid + 1;
        G.learn(bit);
        c = (c << 1) | bit;
        while ((lo ^ hi) >>> 24 === 0) {
          lo = (lo << 8) >>> 0;
          hi = ((hi << 8) | 255) >>> 0;
          next();
        }
      }
      if (!c) return new TextDecoder().decode(Uint8Array.from(out));
      out.push(c);
      if (out.length > MOST) throw new Error('too long');
    }
  };

  /* ---------- designs: each code as bits, about four bytes a poster ---------- */
  const writer = () => {
    const bits = [];
    return {
      put: (v, n) => {
        while (n--) bits.push((v >> n) & 1);
      },
      bytes: () => {
        const out = [];
        for (let i = 0; i < bits.length; i += 8)
          out.push(Array.from({ length: 8 }, (_, k) => bits[i + k] | 0).reduce((a, b) => a * 2 + b, 0));
        return out;
      },
    };
  };
  const reader = (bytes) => {
    let i = 0;
    return {
      get: (n) => {
        let v = 0;
        while (n--) {
          if (i >= bytes.length * 8) throw new Error('cut short');
          v = v * 2 + ((bytes[i >> 3] >> (7 - (i++ & 7))) & 1);
        }
        return v;
      },
      rest: () => bytes.slice(Math.ceil(i / 8)),
    };
  };
  const spell = (B, text) => [...text].forEach((c) => B.put(LETTERS.indexOf(c), 5)),
    unspell = (B, n) => Array.from({ length: n }, () => LETTERS[B.get(5)]).join('');
  const putCode = (B, code) => {
    const [base, ...own] = code.toUpperCase().split('-'),
      plain = base.length === 4 && [...base].every((c) => LETTERS.includes(c));
    B.put(plain ? 1 : 0, 1);
    if (plain) spell(B, base);
    else {
      B.put(base.length, 4);
      [...base].forEach((c) => B.put(ANY.indexOf(c), 6));
    }
    B.put(own.length ? 1 : 0, 1);
    if (!own.length) return;
    for (const k of 'TCGLX') {
      const part = own.find((q) => q[0] === k);
      B.put(part ? 1 : 0, 1);
      if (!part) continue;
      if (k === 'T') B.put(+part.slice(1), 7);
      else if (k === 'X') B.put(+part[1], 1);
      else spell(B, part.slice(1));
    }
  };
  const getCode = (B) => {
    let code = B.get(1) ? unspell(B, 4) : Array.from({ length: B.get(4) }, () => ANY[B.get(6)]).join('');
    if (!B.get(1)) return code;
    for (const k of 'TCGLX')
      if (B.get(1))
        code +=
          '-' + k + (k === 'T' ? String(B.get(7)).padStart(2, '0') : k === 'X' ? B.get(1) : unspell(B, 3));
    return code;
  };

  /* ---------- words: only what the poster says. The sentence first typed stays behind, to keep links short ---------- */
  const tidy = (v) =>
      String(v || '')
        .replace(/[\0-\x1f\s]+/g, ' ')
        .trim(),
    lines = (w, k) => (LISTS.includes(k) ? w[k] || [] : [w[k]]).map(tidy).filter(Boolean),
    flat = (w) =>
      [
        ...FIELDS.map((k) => lines(w, k).join('\x02')),
        (w.topics || [])
          .filter((t) => TOPICS.includes(t))
          .map((t) => String.fromCharCode(40 + TOPICS.indexOf(t)))
          .join(''),
      ]
        .join('\n')
        .replace(/\n+$/, '');
  const unflat = (text) => {
    const l = text.split('\n'),
      w = {};
    FIELDS.forEach((k, i) => {
      const v = (l[i] || '').split('\x02').filter(Boolean);
      w[k] = LISTS.includes(k) ? v : v.join(' ');
    });
    w.topics = [...(l[FIELDS.length] || '')].map((c) => TOPICS[c.charCodeAt(0) - 40]).filter(Boolean);
    w.say = FIELDS.flatMap((k) => w[k])
      .filter(Boolean)
      .join('\n');
    return w;
  };
  /* two posters that say the same thing, however it was first typed */
  P.alike = (a, b) => (a ? flat(a) : null) === (b ? flat(b) : null);

  /* ---------- the link ---------- */
  /* where a poster's words come from */
  const SAME = 0,
    NEW = 1,
    EARLIER = 2,
    NONE = 3;
  P.write = (items) => {
    const B = writer(),
      texts = [],
      names = [];
    let last = -1;
    B.put(items.length, 10);
    for (const it of items) {
      const text = it.w ? flat(it.w) : null,
        found = text === null ? -1 : texts.indexOf(text),
        name = tidy(it.n);
      B.put(STYLES.indexOf(it.s), 8);
      putCode(B, it.c);
      const p = (it.p || []).slice(0, 8);
      B.put(p.length, 4);
      p.forEach((h) => B.put(parseInt(h.slice(1), 16), 24));
      if (text === null) B.put(NONE, 2);
      else if (found < 0) {
        B.put(NEW, 2);
        last = texts.push(text) - 1;
      } else if (found === last) B.put(SAME, 2);
      else {
        B.put(EARLIER, 2);
        B.put(found, 10);
        last = found;
      }
      const named = name && name !== tidy(it.w && it.w.title);
      B.put(named ? 1 : 0, 1);
      if (named) names.push(name);
    }
    return [...B.bytes(), ...squeeze([...texts, ...names].join('\x01'))];
  };
  P.read = (bytes) => {
    const B = reader(bytes),
      n = B.get(10),
      out = [];
    let texts = 0,
      last = -1;
    for (let i = 0; i < n; i++) {
      const s = STYLES[B.get(8)],
        c = getCode(B),
        p = Array.from({ length: B.get(4) }, () => '#' + B.get(24).toString(16).padStart(6, '0')),
        from = B.get(2);
      if (from === NEW) last = texts++;
      if (from === EARLIER) last = B.get(10);
      out.push({ s, c, ...(p.length ? { p } : {}), from: from === NONE ? -1 : last, named: B.get(1) });
    }
    const text = stretch(B.rest()).split('\x01');
    let name = texts;
    return out.map(({ from, named, ...it }) => {
      const w = from < 0 ? null : unflat(text[from]);
      return { ...it, w, n: named ? text[name++] : w ? w.title : '' };
    });
  };

  /* two letters on the end show whether all of a link arrived */
  const check = (bytes) => {
    let a = 1,
      b = 0;
    for (const v of bytes) {
      a = (a + v) % 1021;
      b = (b + a) % 1021;
    }
    const v = (a + b * 7) % 1021;
    return LETTERS[v >> 5] + LETTERS[v & 31];
  };
  const base64 = (bytes) => {
      let s = '';
      bytes.forEach((v) => (s += String.fromCharCode(v)));
      return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    },
    unbase64 = (t) => Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  /* two bytes to three marks */
  const tight = (bytes) => {
      let s = '';
      for (let i = 0; i < bytes.length; i += 2) {
        const pair = i + 1 < bytes.length;
        let v = pair ? bytes[i] * 256 + bytes[i + 1] : bytes[i];
        for (let k = pair ? 3 : 2; k--; v = Math.floor(v / 43)) s += TIGHT[v % 43];
      }
      return s;
    },
    untight = (t) => {
      const out = [];
      for (let i = 0; i < t.length; i += 3) {
        const v = [...t.slice(i, i + 3)].reduceRight((a, c) => a * 43 + TIGHT.indexOf(c), 0);
        out.push(...(t.length - i > 2 ? [v >> 8, v & 255] : [v & 255]));
      }
      return out;
    };
  /* `link` is for sending. `code` holds the same posters for a QR code: what to store as it is, then what packs tighter */
  P.link = (base, items) => {
    const bytes = P.write(items),
      end = check(bytes),
      page = base.split('#')[0];
    return { link: `${page}#a=${base64(bytes)}${end}`, code: [`${page}#A=`, tight(bytes) + end] };
  };
  /* Finds a link in any text. Gives { items }, or { wrong: 'cut' } when part is missing, or { wrong: 'newer' } */
  P.find = (text) => {
    const m = /#(?:a=([\w-]*)|A=([0-9A-Z$*+\-./:]*)|[b-z]=)/.exec(text);
    if (!m) return null;
    const body = m[1] ?? m[2];
    if (body === undefined) return { wrong: 'newer' };
    try {
      const bytes = (m[2] === undefined ? unbase64 : untight)(body.slice(0, -2));
      if (!bytes.length || check(bytes) !== body.slice(-2)) return { wrong: 'cut' };
      const items = P.read(bytes);
      return items.every((it) => it.s && SZ.styles[it.s]) ? { items } : { wrong: 'newer' };
    } catch {
      return { wrong: 'cut' };
    }
  };
})();
