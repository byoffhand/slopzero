/* Poster codes: reading them out of any text, links, and the saved and recent lists. No page code in here. */
(function () {
  const SZ = (window.SZ = window.SZ || {});
  const PARTS = ['say', 'title', 'kicker', 'support', 'when', 'where', 'fine', 'topics'], LISTS = ['support', 'when', 'where', 'fine', 'topics'];
  const FOUR = /^[A-HJ-NP-Z2-9]{4}$/i, ANY = /^[A-Z0-9]{1,12}$/i, KEY = 'slopzero-1', RECENT = 40, MOST = 500;
  const K = (SZ.codes = {});
  const styles = () => Object.keys(SZ.styles);

  K.write = (s, c) => `${s}-${c}`.toUpperCase();
  K.same = (a, b) => a.s === b.s && a.c === b.c;

  /* ---------- words: what a poster says, checked because links and backups come from anywhere ---------- */
  K.words = (w) => { if (!w || typeof w !== 'object') return null; const line = (v) => (typeof v === 'string' ? v.slice(0, 2000) : ''), out = {};
    for (const k of PARTS) out[k] = LISTS.includes(k) ? (Array.isArray(w[k]) ? w[k].slice(0, 30).map(line).filter(Boolean) : []) : line(w[k]);
    out.topics = out.topics.filter((t) => SZ.topics.includes(t)); return out; };
  K.pack = (w) => { const bytes = new TextEncoder().encode(JSON.stringify(PARTS.map((k) => w[k]))); let s = ''; bytes.forEach((b) => (s += String.fromCharCode(b))); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  K.unpack = (t) => { try { const s = atob(t.replace(/-/g, '+').replace(/_/g, '/')), l = JSON.parse(new TextDecoder().decode(Uint8Array.from(s, (c) => c.charCodeAt(0)))); return Array.isArray(l) ? K.words(Object.fromEntries(PARTS.map((k, i) => [k, l[i]]))) : null; } catch { return null; } };
  K.link = (base, s, c, w) => `${base.split('#')[0]}#${K.write(s, c)}${w ? '&w=' + K.pack(w) : ''}`;
  K.fromLink = (hash) => { const m = /#([a-z]+)-([a-z0-9]{1,12})(?:&w=([\w-]+))?/i.exec(hash); return m && styles().includes(m[1].toLowerCase()) ? { s: m[1].toLowerCase(), c: m[2].toUpperCase(), w: m[3] ? K.unpack(m[3]) : null } : null; };

  /* ---------- finding codes in a messy list ---------- */
  const apart = (a, b) => { let row = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = next; } return row[b.length]; };
  const nearest = (word) => styles().map((s) => [apart(word, s), s]).filter(([d, s]) => d > 0 && d <= (s.length > 5 ? 2 : 1)).sort((a, b) => a[0] - b[0]).map((x) => x[1])[0];
  /* gives { found: [{ s, c, w }], unsure: [{ word, s, c }] }; a code with no style in front belongs to the last style named, or to `now` */
  K.read = (text, now) => { const found = [], unsure = [], names = styles();
    const add = (it) => { if (!found.some((f) => K.same(f, it) && !f.w === !it.w)) found.push(it); };
    const whole = /^\s*([a-z]+)\s*[-\u2013 ]\s*([a-z0-9]{1,12})\s*$/i.exec(text);
    if (whole && names.includes(whole[1].toLowerCase())) return { found: [{ s: whole[1].toLowerCase(), c: whole[2].toUpperCase(), w: null }], unsure };
    text = text.replace(/\S*#[a-z]+-[a-z0-9]{1,12}(?:&w=[\w-]+)?/gi, (m) => { const it = K.fromLink(m); if (it) add(it); return it ? ' ' : m; });
    const words = [...text.matchAll(/[\p{L}\p{N}]+/gu)]; let style = null, guess = null;
    words.forEach((m, i) => { const word = m[0], low = word.toLowerCase(), next = words[i + 1], prev = words[i - 1];
      if (names.includes(low)) { style = low; guess = null; return; }
      const gap = prev ? text.slice(prev.index + prev[0].length, m.index) : '', led = prev && (names.includes(prev[0].toLowerCase()) || (guess && guess.at === i - 1)) && /^[\s:#-]+$/.test(gap);
      const after = text.slice(m.index + word.length), ends = !after.trim() || /^\s*[,;.\n)|/&+]/.test(after);
      if (FOUR.test(word) && (/\d/.test(word) || word === word.toUpperCase() || (led && (ends || /-/.test(gap))))) { if (guess) unsure.push({ word: guess.word, s: guess.s, c: word.toUpperCase() }); else add({ s: style || now, c: word.toUpperCase(), w: null }); return; }
      const near = next && FOUR.test(next[0]) && (/\d/.test(next[0]) || next[0] === next[0].toUpperCase()) && word.length > 2 && nearest(low);
      if (near) guess = { word, s: near, at: i }; });
    return { found: found.filter((f) => f.s), unsure }; };

  /* ---------- saved and recent, kept in this browser ---------- */
  const item = (it) => { if (!it || !styles().includes(it.s) || !ANY.test(it.c || '')) return null; const o = { s: it.s, c: it.c.toUpperCase() }, w = K.words(it.w); if (w) o.w = w; if (typeof it.n === 'string') o.n = it.n.slice(0, 80); return o; };
  const clean = (d) => ({ saved: (Array.isArray(d && d.saved) ? d.saved : []).map(item).filter(Boolean).slice(0, MOST), recent: (Array.isArray(d && d.recent) ? d.recent : []).map(item).filter(Boolean).slice(0, RECENT) });
  let held = null; K.kept = true;
  K.all = () => { if (K.kept) try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { if (!(e instanceof SyntaxError)) K.kept = false; } return held || (held = clean(null)); };
  const put = (d) => { held = d; try { localStorage.setItem(KEY, JSON.stringify(d)); K.kept = true; } catch { K.kept = false; } };
  const exact = (a, b) => K.same(a, b) && JSON.stringify(a.w || null) === JSON.stringify(b.w || null);
  K.isSaved = (it) => K.all().saved.some((q) => exact(q, item(it)));
  /* the same design under the same headline is one saved poster, so saving again updates its words */
  const place = (list, it) => { const i = list.findIndex((q) => K.same(q, it) && (q.w ? q.w.title : '') === (it.w ? it.w.title : '')); if (i >= 0) { list[i] = { ...it, n: list[i].n || it.n }; return false; } list.unshift(it); return true; };
  K.save = (its) => { const d = K.all(); let n = 0; for (const it of its.map(item).filter(Boolean).reverse()) if (place(d.saved, it)) n++; const full = d.saved.length > MOST; d.saved = d.saved.slice(0, MOST); put(d); return { added: n, full }; };
  K.remove = (its) => { const d = K.all(); d.saved = d.saved.filter((q) => !its.some((it) => exact(q, it))); put(d); };
  K.set = (saved) => put({ ...K.all(), saved });
  K.name = (it, n) => { const d = K.all(), q = d.saved.find((x) => exact(x, it)); if (q) { q.n = n.trim().slice(0, 80); put(d); } };
  K.saw = (s, c) => { const d = K.all(), it = { s, c }; d.recent = [it, ...d.recent.filter((q) => !K.same(q, it))].slice(0, RECENT); put(d); };
  K.backup = () => JSON.stringify({ slopzero: 1, saved: K.all().saved }, null, 1);
  K.restore = (text) => { let d; try { d = JSON.parse(text); } catch { return null; } if (!d || !d.slopzero || !Array.isArray(d.saved)) return null; const good = clean(d).saved; return { ...K.save(good), read: good.length }; };
})();
