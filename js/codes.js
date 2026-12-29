/* Poster codes: reading them out of any text, links, and the saved and recent lists. No page code in here. */
(function () {
  const SZ = (window.SZ = window.SZ || {});
  const PARTS = ['say', 'title', 'kicker', 'support', 'when', 'where', 'fine', 'topics'],
    LISTS = ['support', 'when', 'where', 'fine', 'topics'];
  const FOUR = /^[A-HJ-NP-Z2-9]{4}$/i,
    /* one letter and three more for each part changed on its own: T typeface, C colours, G graphics, L layout */
    OWN =
      '(?:-t\\d\\d)?' +
      [...'cgl'].map((k) => `(?:-${k}[a-hj-np-z2-9]{3}(?![a-z0-9]))?`).join('') +
      '(?:-x[01](?![a-z0-9]))?',
    SEED = `[a-z0-9]{1,12}${OWN}`,
    ANY = new RegExp(`^${SEED}$`, 'i'),
    KEY = 'slopzero-1',
    RECENT = 40,
    MOST = 500;
  const K = (SZ.codes = {});
  const styles = () => Object.keys(SZ.styles),
    STYLE = '[a-z]+\\d{0,2}'; /* the number is the style's edition (js/make.js). No number means the first */
  /* FOLK1 is FOLK. A higher number than this page knows comes from a newer page, so that code is taken out instead of guessed at */
  const editions = (text) => {
    let newer = false;
    text = text.replace(
      new RegExp(
        `\\b([a-z]+)(\\d{1,2})(?=\\s*[-\\u2013 ]\\s*[a-z0-9])(\\s*[-\\u2013 ]\\s*${SEED}(?:-[0-9a-f]{6}){0,8}(?:&w=[\\w-]+)?)`,
        'gi',
      ),
      (m, s, n, rest) => {
        const known = styles();
        if (!known.includes(s.toLowerCase()) || known.includes((s + n).toLowerCase())) return m;
        if (+n === 1) return s + rest;
        newer = true;
        return ' ';
      },
    );
    return { text, newer };
  };

  /* chosen colours follow the code: FOLK-UKNF-77814A-F7EED8 */
  const TINTS = '((?:-[0-9a-f]{6}){1,8}(?![a-z0-9]))?',
    tints = (t) =>
      t
        ? t
            .toLowerCase()
            .split('-')
            .filter(Boolean)
            .map((h) => '#' + h)
        : null,
    paint = (p) =>
      Array.isArray(p) && p.length
        ? p
            .filter((h) => /^#[0-9a-f]{6}$/i.test(h))
            .slice(0, 8)
            .map((h) => h.toLowerCase())
        : [];
  const it4 = (s, c, w, p) => ({ s: s.toLowerCase(), c: c.toUpperCase(), w, ...(p ? { p } : {}) });
  K.write = (s, c, p) => [s, c, ...paint(p).map((h) => h.slice(1))].join('-').toUpperCase();
  K.same = (a, b) => a.s === b.s && a.c === b.c && String(a.p || '') === String(b.p || '');

  /* ---------- words: what a poster says, checked because links and files come from anywhere ---------- */
  K.words = (w) => {
    if (!w || typeof w !== 'object') return null;
    const line = (v) => (typeof v === 'string' ? v.slice(0, 2000) : ''),
      out = {};
    for (const k of PARTS)
      out[k] = LISTS.includes(k)
        ? Array.isArray(w[k])
          ? w[k].slice(0, 30).map(line).filter(Boolean)
          : []
        : line(w[k]);
    out.topics = out.topics.filter((t) => SZ.topics.includes(t));
    return out;
  };
  K.pack = (w) => {
    const bytes = new TextEncoder().encode(JSON.stringify(PARTS.map((k) => w[k])));
    let s = '';
    bytes.forEach((b) => (s += String.fromCharCode(b)));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  K.unpack = (t) => {
    try {
      const s = atob(t.replace(/-/g, '+').replace(/_/g, '/')),
        l = JSON.parse(new TextDecoder().decode(Uint8Array.from(s, (c) => c.charCodeAt(0))));
      return Array.isArray(l) ? K.words(Object.fromEntries(PARTS.map((k, i) => [k, l[i]]))) : null;
    } catch {
      return null;
    }
  };
  K.link = (base, s, c, w, p) => `${base.split('#')[0]}#${K.write(s, c, p)}${w ? '&w=' + K.pack(w) : ''}`;
  K.fromLink = (hash) => {
    const m = new RegExp(`#(${STYLE})-(${SEED})` + TINTS + '(?:&w=([\\w-]+))?', 'i').exec(
      editions(hash).text,
    );
    return m && styles().includes(m[1].toLowerCase())
      ? it4(m[1], m[2], m[4] ? K.unpack(m[4]) : null, tints(m[3]))
      : null;
  };

  K.isNewer = (text) => editions(text).newer;

  /* ---------- finding codes in a messy list ---------- */
  const apart = (a, b) => {
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++)
        next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      row = next;
    }
    return row[b.length];
  };
  const nearest = (word) =>
    SZ.current()
      .map((s) => [apart(word, SZ.family(s)), s])
      .filter(([d, s]) => d > 0 && d <= (SZ.family(s).length > 5 ? 2 : 1))
      .sort((a, b) => a[0] - b[0])
      .map((x) => x[1])[0];
  /* gives { found: [{ s, c, w }], unsure: [{ word, s, c }] }; a code with no style in front belongs to the last style named, or to `now` */
  K.read = (text, now) => {
    const found = [],
      unsure = [],
      names = styles();
    const add = (it) => {
      if (!found.some((f) => K.same(f, it) && !f.w === !it.w)) found.push(it);
    };
    text = editions(text).text;
    const whole = new RegExp(
      '^\\s*(' + STYLE + ')\\s*[-\\u2013 ]\\s*(' + SEED + ')' + TINTS + '\\s*$',
      'i',
    ).exec(text);
    if (whole && names.includes(whole[1].toLowerCase()))
      return { found: [it4(whole[1], whole[2], null, tints(whole[3]))], unsure };
    text = text.replace(
      new RegExp(`\\S*#${STYLE}-${SEED}(?:-[0-9a-f]{6}){0,8}(?:&w=[\\w-]+)?`, 'gi'),
      (m) => {
        const it = K.fromLink(m);
        if (it) add(it);
        return it ? ' ' : m;
      },
    );
    text = text.replace(
      new RegExp(`\\b(${STYLE})-(${SEED})((?:-[0-9a-f]{6}){0,8})(?![a-z0-9])`, 'gi'),
      (m, s, c, p) => {
        if (!names.includes(s.toLowerCase()) || (!p && !c.includes('-'))) return m;
        add(it4(s, c, null, tints(p)));
        return ` ${s} `;
      },
    );
    const words = [...text.matchAll(/[\p{L}\p{N}]+/gu)];
    let style = null,
      guess = null;
    words.forEach((m, i) => {
      const word = m[0],
        low = word.toLowerCase(),
        next = words[i + 1],
        prev = words[i - 1];
      if (names.includes(low)) {
        style = low;
        guess = null;
        return;
      }
      const gap = prev ? text.slice(prev.index + prev[0].length, m.index) : '',
        led =
          prev &&
          (names.includes(prev[0].toLowerCase()) || (guess && guess.at === i - 1)) &&
          /^[\s:#-]+$/.test(gap);
      const after = text.slice(m.index + word.length),
        ends = !after.trim() || /^\s*[,;.\n)|/&+]/.test(after);
      if (
        FOUR.test(word) &&
        (/\d/.test(word) || word === word.toUpperCase() || (led && (ends || /-/.test(gap))))
      ) {
        if (guess) unsure.push({ word: guess.word, s: guess.s, c: word.toUpperCase() });
        else add({ s: style || now, c: word.toUpperCase(), w: null });
        return;
      }
      const near =
        next &&
        FOUR.test(next[0]) &&
        (/\d/.test(next[0]) || next[0] === next[0].toUpperCase()) &&
        word.length > 2 &&
        nearest(low);
      if (near) guess = { word, s: near, at: i };
    });
    return { found: found.filter((f) => f.s), unsure };
  };

  /* ---------- saved and recent, kept in this browser ---------- */
  const item = (it) => {
    if (!it || !styles().includes(it.s) || !ANY.test(it.c || '')) return null;
    const o = { s: it.s, c: it.c.toUpperCase() },
      w = K.words(it.w),
      p = paint(it.p);
    if (p.length) o.p = p;
    if (w) o.w = w;
    if (typeof it.n === 'string') o.n = it.n.slice(0, 80);
    return o;
  };
  const clean = (d) => ({
    saved: (Array.isArray(d && d.saved) ? d.saved : []).map(item).filter(Boolean).slice(0, MOST),
    recent: (Array.isArray(d && d.recent) ? d.recent : []).map(item).filter(Boolean).slice(0, RECENT),
  });
  let held = null;
  K.kept = true;
  K.all = () => {
    if (K.kept)
      try {
        return clean(JSON.parse(localStorage.getItem(KEY)));
      } catch (e) {
        if (!(e instanceof SyntaxError)) K.kept = false;
      }
    return held || (held = clean(null));
  };
  const put = (d) => {
    held = d;
    try {
      localStorage.setItem(KEY, JSON.stringify(d));
      K.kept = true;
    } catch {
      K.kept = false;
    }
  };
  const exact = (a, b) => K.same(a, b) && JSON.stringify(a.w || null) === JSON.stringify(b.w || null);
  K.isSaved = (it) => K.all().saved.some((q) => exact(q, item(it)));
  /* the same design under the same headline is one saved poster, so saving again updates its words */
  const place = (list, it) => {
    const i = list.findIndex((q) => K.same(q, it) && (q.w ? q.w.title : '') === (it.w ? it.w.title : ''));
    if (i >= 0) {
      list[i] = { ...it, n: list[i].n || it.n };
      return false;
    }
    list.unshift(it);
    return true;
  };
  K.save = (its) => {
    const d = K.all();
    let n = 0;
    for (const it of its.map(item).filter(Boolean).reverse()) if (place(d.saved, it)) n++;
    const full = d.saved.length > MOST;
    d.saved = d.saved.slice(0, MOST);
    put(d);
    return { added: n, full };
  };
  K.remove = (its) => {
    const d = K.all();
    d.saved = d.saved.filter((q) => !its.some((it) => exact(q, it)));
    put(d);
  };
  K.set = (saved) => put({ ...K.all(), saved });
  K.name = (it, n) => {
    const d = K.all(),
      q = d.saved.find((x) => exact(x, it));
    if (q) {
      q.n = n.trim().slice(0, 80);
      put(d);
    }
  };
  K.saw = (s, c, p) => {
    const d = K.all(),
      it = { s, c, ...(p && p.length ? { p } : {}) };
    d.recent = [it, ...d.recent.filter((q) => !K.same(q, it))].slice(0, RECENT);
    put(d);
  };
  /* the saved poster that `it` would land on, if there is one: the same design under the same headline */
  K.twin = (it) => {
    const title = (q) => (q.w ? q.w.title : '');
    return K.all().saved.find((q) => K.same(q, it) && title(q) === title(it));
  };
  /* Posters sent from another device: a link, or a copy saved as a file before there were links.
     Gives { items }, or { wrong } when a link is cut short or too new, or null when it's something else */
  K.arrived = (text) => {
    const got = SZ.pack.find(text);
    if (got) return got.items ? { items: got.items.map(item).filter(Boolean) } : got;
    const one = K.fromLink(text);
    if (one) return { items: [one] };
    if (/#/.test(text) && K.isNewer(text)) return { wrong: 'newer' };
    try {
      const d = JSON.parse(text);
      return d && d.slopzero && Array.isArray(d.saved) ? { items: clean(d).saved } : null;
    } catch {
      return null;
    }
  };
})();
