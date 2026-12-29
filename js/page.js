/* The page: say it, pick a look, make it yours. */
{
  const SZ = window.SZ,
    K = SZ.codes,
    { icon, make, button, thumb, say, copy, fetchAway } = SZ.ui,
    $ = (id) => document.getElementById(id),
    all = (q, f) => document.querySelectorAll(q).forEach(f);
  const styles = SZ.current(),
    any = (l) => l[Math.floor(Math.random() * l.length)],
    KEEP = 'slopzero-now',
    phone = matchMedia('(max-width: 860px)');
  const FIELDS = [
      ['title', 'Headline'],
      ['kicker', 'Line above'],
      ['when', 'When'],
      ['where', 'Where'],
      ['support', 'Other'],
      ['fine', 'Small print'],
    ],
    LISTS = ['support', 'when', 'where', 'fine'];

  /* say: what was typed. words: the text in each field. touched: fields changed by hand, which retyping leaves alone.
     on: the poster on show (style, code, colours in words). picks: the designs on offer. */
  const state = {
    view: 'start',
    say: '',
    words: {},
    touched: [],
    topics: [],
    picks: [],
    chosen: 0,
    on: null,
    size: 'poster',
    file: 'pdf',
  };
  let read = null,
    look = null,
    past = [],
    open = null,
    extra = false,
    settled = false,
    shelf,
    ready = false;

  /* ---------- words ---------- */
  const lines = (v) =>
    v
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
  const typed = () =>
    K.words({
      say: state.say,
      topics: state.topics,
      ...Object.fromEntries(
        FIELDS.map(([k]) => [
          k,
          LISTS.includes(k) ? lines(state.words[k] || '') : lines(state.words[k] || '').join(' '),
        ]),
      ),
    });
  /* with no headline, the next most useful line steps up */
  const settle = (d) => {
    if (d.title.trim()) return d;
    d = { ...d };
    for (const k of ['kicker', 'support', 'when', 'where', 'fine']) {
      const l = [].concat(d[k]).filter((v) => v.trim());
      if (l.length) {
        d.title = l[0];
        d[k] = Array.isArray(d[k]) ? l.slice(1) : '';
        return d;
      }
    }
    d.title = 'Your words here';
    return d;
  };
  const data = (w) => settle(w || typed());
  const sort = () => {
    read = SZ.parse(state.say);
    state.topics = read.topics;
    for (const [k] of FIELDS) if (!state.touched.includes(k)) state.words[k] = [].concat(read[k]).join('\n');
  };
  /* takes on a saved or linked poster's words: whatever differs from a fresh reading counts as changed by hand */
  const adopt = (w) => {
    state.say = w.say;
    state.touched = [];
    sort();
    for (const [k] of FIELDS) {
      const v = [].concat(w[k]).join('\n');
      if (v !== state.words[k]) state.touched.push(k);
      state.words[k] = v;
    }
    state.topics = w.topics;
    settled = true;
  };

  /* ---------- posters ---------- */
  const tones = (text) => (text ? SZ.tones.read(text).list.map((q) => q.hex) : []);
  const item = (it) => ({
    s: it.s,
    c: it.c.toUpperCase(),
    ...(tones(it.t).length ? { p: tones(it.t) } : {}),
  });
  const svg = (it, w, size) => SZ.make(it.s, data(w), it.c.toLowerCase(), size, it.p || tones(it.t)).svg;
  const now = () => ({ ...item(state.on), w: typed(), n: data().title });
  const saw = () => {
    const it = item(state.on);
    K.saw(it.s, it.c, it.p);
  };

  /* ---------- memory: what was here survives a reload, and every change can be undone ---------- */
  const store = () => {
    try {
      localStorage.setItem(KEEP, JSON.stringify({ ...state, settled }));
    } catch {
      /* private browsing: fine without */
    }
  };
  const snap = () => JSON.stringify([state.on, state.words, state.touched, state.topics, state.size]);
  const remember = () => {
    const s = snap();
    if (past[past.length - 1] !== s) past.push(s);
    past = past.slice(-80);
  };
  const restore = (s) => {
    [state.on, state.words, state.touched, state.topics, state.size] = JSON.parse(s);
    open = null;
    show();
  };
  const undo = () => {
    const here = snap();
    let s;
    while (past.length && (s = past.pop()) === here);
    if (s && s !== here) restore(s);
    refresh();
  };

  /* ---------- the poster on show ---------- */
  const plain = (s) =>
    s
      .normalize('NFD')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]/gu, '');
  let spots = [];
  /* where each field's words landed, so that clicking them opens the right field */
  const locate = () => {
    const box = $('art').getBoundingClientRect(),
      of = Object.fromEntries(FIELDS.map(([k]) => [k, plain(state.words[k] || '')])),
      found = {},
      spelled = new Map(look.spelled);
    if (!box.width) return;
    const add = (e, str) => {
      const p = plain(str),
        k = p && ['title', 'when', 'where', 'support', 'kicker', 'fine'].find((f) => of[f].includes(p)),
        r = k && e.getBoundingClientRect();
      if (!r || !r.width) return;
      const f = (found[k] = found[k] || { x1: 1e9, y1: 1e9, x2: 0, y2: 0 });
      f.x1 = Math.min(f.x1, r.left - box.left);
      f.y1 = Math.min(f.y1, r.top - box.top);
      f.x2 = Math.max(f.x2, r.right - box.left);
      f.y2 = Math.max(f.y2, r.bottom - box.top);
    };
    all('#art path[d]', (e) => {
      const d = e.getAttribute('d');
      if (spelled.has(d)) return add(e, spelled.get(d));
      /* a headline drawn as one shape */
      if (d.length > 300)
        for (const [part, str] of spelled) if (part.length > 60 && d.startsWith(part)) return add(e, str);
    });
    spots = Object.entries(found).map(([k, f]) => ({ k, ...f, w: box.width, h: box.height }));
  };
  const mark = () => {
    const k = document.activeElement && document.activeElement.dataset.field,
      f = k && spots.find((s) => s.k === k),
      m = $('mark');
    m.hidden = !f || state.view !== 'edit';
    if (f)
      Object.assign(m.style, {
        left: `${((f.x1 - 7) / f.w) * 100}%`,
        top: `${((f.y1 - 7) / f.h) * 100}%`,
        width: `${((f.x2 - f.x1 + 14) / f.w) * 100}%`,
        height: `${((f.y2 - f.y1 + 14) / f.h) * 100}%`,
      });
  };
  const paint = (quick) => {
    look = SZ.look(state.on.s, data(), state.on.c, state.size, tones(state.on.t));
    const z = SZ.sizes[state.size],
      art = $('art');
    $('poster').style.setProperty('--ar', z.w / z.h);
    art.classList.toggle('still', !!quick);
    art.innerHTML = look.svg;
    art.setAttribute('aria-label', `${SZ.styles[state.on.s].name} poster: ${data().title}`);
    locate();
    mark();
    if (!quick) store();
  };
  /* one change to the design, which goes on the undo list and into the recent shuffles */
  const change = (on) => {
    remember();
    state.on = { ...state.on, ...on };
    saw();
    paint();
    drawDesign();
    drawOutput();
    refresh();
  };

  /* ---------- views ---------- */
  const go = (view, quiet) => {
    const was = state.view;
    state.view = view;
    document.body.dataset.view = view;
    delete document.body.dataset.sheet;
    if (view === 'pick') {
      open = null;
      drawGrid();
    }
    if (view === 'edit') {
      open = null;
      show();
    }
    if (view === 'start') $('say').value = state.say;
    drawDetails();
    refresh();
    window.scrollTo(0, 0);
    store();
    if (!quiet && was !== view)
      try {
        history.pushState({ view }, '', location.pathname + location.search);
      } catch {
        /* not allowed in every frame */
      }
  };
  const show = () => {
    drawDetails();
    paint();
    drawDesign();
    drawOutput();
    refresh();
  };
  const refresh = () => {
    if (!state.on) return;
    const saved = K.isSaved(now());
    all('.save', (b) => b.setAttribute('aria-pressed', saved));
    all('.undo', (b) => (b.disabled = !past.length));
    const d = data();
    gist('details', [d.title, ...d.when].join(', '));
    gist('design', look ? [SZ.styles[state.on.s].name, SZ.faceName(look.lead || look.face)].join(', ') : '');
    gist('output', `${named(state.size)}, ${measure(state.size)}, ${fileType() === 'pdf' ? 'PDF' : 'image'}`);
  };
  const gist = (k, text) => {
    document.querySelector(`#fold-${k} .gist`).textContent = text;
  };

  /* ---------- 1. say it ---------- */
  const begin = (text) => {
    if (text !== state.say || !state.picks.length) {
      Object.assign(state, { say: text, touched: [], picks: [], chosen: 0, size: 'poster' });
      settled = false;
      extra = false;
      past = [];
      sort();
      offer();
    }
    go('pick');
  };
  const drawStart = () => {
    const w = SZ.wall;
    w.posters.yard[2] = { ...SZ.parse(SZ.says[1]), say: SZ.says[1] };
    $('wall').replaceChildren(
      ...w.columns.map((col) =>
        make(
          'div',
          {},
          ...col.map((k) => {
            const [s, c, words, p] = w.posters[k],
              t = thumb('button', () => SZ.make(s, words, c.toLowerCase(), 'poster', p).svg, {
                type: 'button',
                onclick: () => {
                  past = [];
                  page.use({ s, c, p, w: K.words(words) });
                },
              });
            t.setAttribute('aria-label', `Start from this poster: ${words.title}`);
            if (w.phone.includes(k)) t.classList.add('phone');
            return t;
          }),
        ),
      ),
    );
  };
  const drawTries = () => {
    for (const k in SZ.tries) {
      let n = 0;
      $('tries').append(button(k, () => begin(SZ.tries[k][n++ % SZ.tries[k].length]), 'soft'));
    }
  };
  /* the empty box suggests things, one at a time */
  const hints = () => {
    let i = 0;
    const h = $('hint');
    h.textContent = SZ.says[0];
    setInterval(() => {
      if (state.view !== 'start' || $('say').value || document.hidden) return;
      h.classList.add('out');
      setTimeout(() => {
        h.textContent = SZ.says[++i % SZ.says.length];
        h.classList.remove('out');
      }, 350);
    }, 4500);
  };

  /* ---------- 2. pick a look ---------- */
  /* one of every style, then more of each. A style already on show waits its turn */
  const offer = (n = styles.length) =>
    state.picks.push(...SZ.offer(state.picks, n).map((q) => ({ ...q, t: '' })));
  const card = (it, i) => {
    const t = thumb('span', () => svg(it)),
      b = make(
        'button',
        { type: 'button', className: 'card', onclick: () => choose(i), ondblclick: () => take() },
        t,
        SZ.styles[it.s].name,
      );
    t.insertAdjacentHTML('beforeend', `<i>${icon('tick', 16)}</i>`);
    b.setAttribute('aria-pressed', i === state.chosen);
    return b;
  };
  const drawGrid = () => $('grid').replaceChildren(...state.picks.map(card));
  const choose = (i) => {
    state.chosen = i;
    [...$('grid').children].forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    store();
  };
  const more = () => {
    const from = state.picks.length;
    offer();
    $('grid').append(...state.picks.slice(from).map((it, i) => card(it, from + i)));
    $('grid').children[from].scrollIntoView({ behavior: 'smooth', block: 'start' });
    store();
  };
  const take = () => {
    const it = state.picks[state.chosen];
    if (!state.on || JSON.stringify(state.on) !== JSON.stringify(it)) past = [];
    state.on = { ...it };
    saw();
    go('edit');
  };

  /* ---------- details ---------- */
  const grow = (t) => {
    t.style.height = 'auto';
    t.style.height = `${t.scrollHeight + 2}px`;
  };
  const visible = () =>
    FIELDS.filter(([k]) => extra || ['title', 'when', 'where', 'support'].includes(k) || state.words[k]);
  let wait;
  const redraw = () => {
    if (state.view === 'edit') {
      paint(true);
      clearTimeout(wait);
      wait = setTimeout(() => {
        store();
        refreshChoices();
      }, 400);
      return refresh();
    }
    clearTimeout(wait);
    wait = setTimeout(() => {
      all('#grid .thumb', (t) => t.later());
      store();
    }, 160);
  };
  const drawDetails = () => {
    $('fields').replaceChildren(
      ...visible().map(([k, name]) => {
        const t = make('textarea', { id: `f-${k}`, rows: 1, maxLength: 2000, value: state.words[k] || '' });
        t.dataset.field = k;
        t.oninput = () => {
          if (!state.touched.includes(k)) state.touched.push(k);
          state.words[k] = t.value;
          grow(t);
          if (k === 'title') settled = true;
          drawWhich();
          drawNotes();
          redraw();
        };
        t.onfocus = () => {
          remember();
          all('.row', (r) => r.classList.toggle('on', r.contains(t)));
          mark();
        };
        t.onblur = mark;
        return make('div', { className: 'row' }, make('label', { htmlFor: t.id, textContent: name }), t);
      }),
    );
    all('#fields textarea', grow);
    $('more-fields').hidden = visible().length === FIELDS.length;
    drawWhich();
    drawNotes();
  };
  /* two lines could both lead, so ask instead of guessing */
  const drawWhich = () => {
    const box = $('which'),
      w = typed(),
      rivals = [
        ...new Set([w.kicker, ...(w.title.length > 40 ? w.support : [])].filter((v) => v && v.length < 60)),
      ].slice(0, 2);
    box.hidden = settled || !read || !(read.swap || w.title.length > 40) || !rivals.length;
    if (box.hidden) return;
    const pick = (v) => () => {
      if (v !== w.title)
        for (const k of ['kicker', 'support']) {
          const l = lines(state.words[k] || ''),
            i = l.indexOf(v);
          if (i >= 0) {
            l[i] = w.title;
            state.words[k] = l.join('\n');
            state.words.title = v;
            state.touched = [...new Set([...state.touched, k, 'title'])];
            break;
          }
        }
      settled = true;
      drawDetails();
      redraw();
    };
    box.replaceChildren(
      make('strong', { textContent: 'Which should be the headline?' }),
      make(
        'div',
        {},
        ...[w.title, ...rivals].map((v) => {
          const b = button(v, pick(v));
          b.setAttribute('aria-pressed', v === w.title);
          return b;
        }),
      ),
    );
  };
  const drawNotes = () => {
    const out = [],
      note = (text, name, act) => {
        const li = make('li', {}, make('span', { textContent: text }));
        if (act) li.append(button(name, act, 'link'));
        out.push(li);
      };
    if (read && read.say !== null) {
      read.notes.forEach((q) => note(q));
      read.unused.forEach((q) =>
        note(`Left out “${q}”.`, 'Add it', () => {
          read.unused = read.unused.filter((v) => v !== q);
          state.words.support = [...lines(state.words.support || ''), q[0].toUpperCase() + q.slice(1)].join(
            '\n',
          );
          if (!state.touched.includes('support')) state.touched.push('support');
          drawDetails();
          redraw();
        }),
      );
    }
    const odd = ready
      ? [
          ...new Set(
            [...FIELDS.map(([k]) => state.words[k] || '').join('')].filter(
              (c) => /\S/.test(c) && !SZ.fit('schibsted', c),
            ),
          ),
        ]
      : [];
    if (odd.length)
      note(
        `These typefaces don’t have ${odd.slice(0, 8).join(' ')}, so the poster skips ${odd.length > 1 ? 'them' : 'it'}.`,
      );
    $('notes').replaceChildren(...out);
  };

  /* ---------- design ---------- */
  const NAMES = { style: 'Style', type: 'Typeface', colour: 'Colours', art: 'Graphics', layout: 'Layout' };
  const dots = (l) => {
    const d = make('span', { className: 'dots' });
    l.slice(0, 4).forEach((h) => {
      const i = make('i');
      i.style.background = h;
      d.append(i);
    });
    return d;
  };
  const called = (l) => {
    const s = [...new Set(l.slice(0, 2).map(SZ.tones.call))].join(', ');
    return s[0].toUpperCase() + s.slice(1);
  };
  const loaded = new Set();
  /* shows a typeface's name in the typeface itself */
  const inFace = (id) => {
    if (!loaded.has(id)) {
      loaded.add(id);
      const f = new FontFace(`sz-${id}`, `url(${SZ.faces[id]})`);
      f.load()
        .then(() => document.fonts.add(f))
        .catch(() => {});
    }
    return `400 19px/1.3 "sz-${id}", var(--font)`;
  };
  const others = (part, most, chance) =>
    SZ.others(
      part,
      state.on.s,
      data(),
      state.on.c,
      state.size === 'poster' ? null : state.size,
      tones(state.on.t),
      most,
      chance,
    );
  const shuffle = (part) => {
    if (part === 'style') {
      const s = any(styles.filter((k) => k !== state.on.s));
      return change({ s, c: any(SZ.good[s]) });
    }
    const v = others(part, 1, true)[0];
    if (!v)
      return say(
        `There’s only one ${{ type: 'typeface', colour: 'set of colours', art: 'drawing', layout: 'layout' }[part]} for this design.`,
      );
    change({ c: v.code });
  };
  const everything = () => {
    /* only combinations that have been looked at; shuffling one part goes further afield */
    const s = any(styles),
      c = any(SZ.good[s].filter((q) => s !== state.on.s || q !== state.on.c));
    if (open) open = null;
    change({ s, c });
  };
  const values = {
    style: () => [make('span', { textContent: SZ.styles[state.on.s].name })],
    type: () => {
      const s = make('span', { textContent: SZ.faceName(look.lead || look.face) });
      s.style.font = inFace(look.lead || look.face);
      return [s, ...(look.lead ? [make('span', { textContent: `and ${SZ.faceName(look.face)}` })] : [])];
    },
    colour: () => [dots(look.colours), make('span', { textContent: called(look.colours) })],
    art: () => [make('span', { textContent: look.art.name })],
    layout: () => [make('span', { textContent: look.layout.name })],
  };
  /* a style's one extra, such as Thread's message box: on or off, whatever else changes */
  const flip = () => {
    const { name, on } = look.toggle,
      b = button(
        '',
        () => {
          change({ c: SZ.option(state.on.c, !on) });
          $('parts').querySelector('.flip').focus();
        },
        'flip',
      );
    b.setAttribute('role', 'switch');
    b.setAttribute('aria-checked', on);
    b.append(make('b', { textContent: name }), make('i'));
    return b;
  };
  const drawDesign = () => {
    $('parts').hidden = !!open;
    $('part').hidden = !open;
    sheetName();
    if (open) return drawPart();
    $('parts').replaceChildren(
      ...Object.keys(NAMES).map((k) => {
        const b = button('', () => {
            open = { part: k, list: null };
            drawDesign();
            $('part').querySelector('.back').focus({ preventScroll: true });
            $('fold-design').scrollIntoView({ block: 'start', behavior: 'smooth' });
          }),
          mix = button('', () => shuffle(k), 'mix', 'shuffle');
        b.append(make('b', { textContent: NAMES[k] }), make('em', {}, ...values[k]()));
        b.insertAdjacentHTML('beforeend', icon('right', 16));
        mix.setAttribute('aria-label', `Shuffle ${NAMES[k].toLowerCase()}`);
        mix.onclick = () => {
          shuffle(k);
          $('parts').querySelectorAll('.mix')[Object.keys(NAMES).indexOf(k)].focus();
        };
        return make('div', { className: 'part' }, b, mix);
      }),
      ...(look.toggle ? [flip()] : []),
    );
  };
  /* the choices for one part. They stay put while one is being tried, and only a new shuffle adds to them */
  const drawPart = () => {
    const k = open.part,
      back = button(
        NAMES[k],
        () => {
          open = null;
          drawDesign();
          $('parts').querySelectorAll('.part > button:first-child')[Object.keys(NAMES).indexOf(k)].focus();
        },
        'back',
        'back',
      );
    if (!open.list)
      open.list =
        k === 'style'
          ? styles.map((s) => (s === state.on.s ? { s, c: state.on.c } : { s, c: SZ.good[s][0] }))
          : [look, ...others(k, k === 'type' ? 9 : k === 'colour' ? 7 : 5)].map((v) => ({
              s: state.on.s,
              c: v.code,
              v,
            }));
    const at = open.list.findIndex((q) => q.s === state.on.s && (q.c === state.on.c || k === 'style'));
    if (at < 0)
      open.list = [{ s: state.on.s, c: look.code, v: look }, ...open.list].slice(
        0,
        k === 'colour' ? 8 : k === 'type' ? 10 : 6,
      );
    else if (k === 'style') open.list[at].c = state.on.c;
    const on = Math.max(0, at),
      press = (b, i) => {
        b.setAttribute('aria-pressed', i === on);
        return b;
      },
      use = (q) => () => change({ s: q.s, c: q.c });
    const z = SZ.sizes[state.size];
    const poster = (q, name) =>
      make(
        'button',
        { type: 'button', className: 'card', onclick: use(q) },
        /* drawn at the size in use, so it is exactly what its name says and what choosing it gives */
        thumb('span', () => svg({ ...q, t: state.on.t }, null, state.size), {
          style: `aspect-ratio: ${z.w} / ${z.h}`,
        }),
        name,
      );
    let body;
    if (k === 'type')
      body = make(
        'div',
        { className: 'faces' },
        ...open.list.map((q, i) => {
          const sub = !!q.v.lead,
            words = (sub ? data().when[0] || data().title : data().title)
              .split(' ')
              .reduce((s, w) => (s && (s + ' ' + w).length > 17 ? s : s ? s + ' ' + w : w), ''),
            t = SZ.text(words, { font: q.v.face, size: 40, x: 0, y: 0, top: true }),
            b = button('', use(q), 'face');
          b.innerHTML = `<svg viewBox="0 0 ${SZ.n(t.w)} ${SZ.n(Math.max(t.h, 28))}" aria-hidden="true"><path d="${t.d}"/></svg>`;
          b.append(make('span', { textContent: SZ.faceName(q.v.face) }));
          return press(b, i);
        }),
      );
    else if (k === 'colour')
      body = make(
        'div',
        { className: 'palettes' },
        ...open.list.map((q, i) => {
          const b = button('', use(q), 'palette');
          q.v.colours.slice(0, 4).forEach((h) => {
            const c = make('i');
            c.style.background = h;
            b.append(c);
          });
          b.setAttribute('aria-label', called(q.v.colours));
          return press(b, i);
        }),
      );
    else
      body = make(
        'div',
        { className: 'choices' },
        ...open.list.map((q, i) => press(poster(q, k === 'style' ? SZ.styles[q.s].name : q.v[k].name), i)),
      );
    const row = make(
      'div',
      { className: 'parttop' },
      back,
      button(
        k === 'style' ? 'Shuffle' : `Shuffle ${NAMES[k].toLowerCase()}`,
        () => {
          shuffle(k);
          $('part').querySelector('.soft').focus();
        },
        'soft',
        'shuffle',
      ),
    );
    if (k === 'colour' && open.own) {
      const [r, l] = $('part').children;
      r.replaceWith(row);
      l.replaceWith(body);
    } else {
      $('part').replaceChildren(row, body, ...(k === 'colour' ? [own()] : []));
      if (k === 'colour') open.own = true;
    }
  };
  const refreshChoices = () => {
    if (state.view !== 'edit') return;
    if (open && open.part === 'colour') return;
    if (open) open.list = null;
    drawDesign();
  };

  /* colours of your own, by name, by code or from a photo */
  const own = () => {
    const input = make('input', {
        type: 'text',
        id: 'own',
        placeholder: 'Navy, cream and coral',
        maxLength: 600,
        value: state.on.t || '',
        autocomplete: 'off',
        spellcheck: false,
      }),
      note = make('p', { textContent: 'Name them, paste codes, or take them from a photo.' }),
      file = make('input', { type: 'file', accept: 'image/*', hidden: true });
    note.setAttribute('aria-live', 'polite');
    let timer;
    const dye = (from) => {
      const r = SZ.tones.read(input.value),
        quote = (l) => l.map((q) => `“${q}”`).join(', ');
      note.textContent =
        from ||
        [
          r.odd.length ? `Didn’t recognize ${quote(r.odd.slice(0, 4))}.` : '',
          r.over.length
            ? `A poster takes up to eight colours, so ${quote(r.over.slice(0, 4).map((q) => q.name))} ${r.over.length > 1 ? 'are' : 'is'} left out.`
            : '',
        ]
          .filter(Boolean)
          .join(' ') ||
        (r.list.length
          ? 'Shuffle to try them in another order.'
          : 'Name them, paste codes, or take them from a photo.');
      if (String(tones(state.on.t)) === String(r.list.map((q) => q.hex))) {
        state.on.t = input.value;
        return;
      }
      open.list = null;
      change({ t: input.value });
    };
    const photo = async (f) => {
      if (!f) return;
      try {
        const l = await SZ.tones.photo(f);
        if (!l.length) throw new Error('empty');
        input.value = l.join(', ');
        dye('Taken from your photo, which stays on your device.');
      } catch {
        note.textContent = 'That file couldn’t be read as a photo. Try a JPEG or PNG.';
      }
      file.value = '';
    };
    input.oninput = () => {
      clearTimeout(timer);
      timer = setTimeout(dye, 300);
    };
    file.onchange = () => photo(file.files[0]);
    const cam = button('', () => file.click(), 'soft', 'photo');
    cam.setAttribute('aria-label', 'Take colours from a photo');
    const box = make(
      'div',
      { className: 'own' },
      make('label', { htmlFor: 'own', textContent: 'Use your own' }),
      make('div', {}, input, cam, file),
      note,
    );
    box.ondragover = (e) => {
      if ([...e.dataTransfer.types].includes('Files')) e.preventDefault();
    };
    box.ondrop = (e) => {
      if (e.dataTransfer.files[0]) {
        e.preventDefault();
        photo(e.dataTransfer.files[0]);
      }
    };
    return box;
  };

  /* ---------- output ---------- */
  const SIZES = {
      wall: [
        ['letter', 'Letter', '8.5 × 11 in'],
        ['tabloid', 'Tabloid', '11 × 17 in'],
        ['poster', 'Poster', '18 × 24 in'],
      ],
      screen: [
        ['square', 'Square', '1:1'],
        ['post', 'Post', '4:5'],
        ['story', 'Story', '9:16'],
      ],
    },
    EVERY = [...SIZES.wall, ...SIZES.screen];
  const named = (id) => EVERY.find((q) => q[0] === id)[1],
    measure = (id) => EVERY.find((q) => q[0] === id)[2],
    paper = () => !!SZ.sizes[state.size].inch,
    fileType = () => (paper() ? state.file : 'image');
  let entering = false;
  const drawOutput = () => {
    const pressed = (b, on) => {
        b.setAttribute('aria-pressed', on);
        return b;
      },
      framed = window.self !== window.top,
      it = item(state.on),
      code = K.write(it.s, it.c, it.p);
    const sizes = (l, label) => {
      const g = make(
        'div',
        { className: 'sizes' },
        ...l.map(([id, name, inch]) => {
          const z = SZ.sizes[id],
            r = z.w / z.h,
            b = button('', () => {
              if (id === state.size) return;
              remember();
              state.size = id;
              paint();
              if (open) {
                open.list = null;
                drawDesign();
              }
              refresh();
              drawOutput();
              $(`size-${id}`).focus();
            }),
            i = make('i');
          b.id = `size-${id}`;
          i.style.width = `${Math.round(34 * r)}px`;
          if (id === state.size) i.style.background = look.colours[0];
          b.append(i, name, make('span', { textContent: inch }));
          return pressed(b, id === state.size);
        }),
      );
      g.setAttribute('role', 'group');
      g.setAttribute('aria-label', label);
      return g;
    };
    const row = (name, ...kids) =>
      make('div', { className: 'out' }, make('span', { textContent: name }), make('div', {}, ...kids));
    const kind = make(
      'div',
      { className: 'seg' },
      ...[
        ['pdf', 'PDF'],
        ['image', 'Image'],
      ].map(([k, name]) => {
        const b = pressed(
          button(name, () => {
            state.file = k;
            drawOutput();
            refresh();
            store();
            $('in-output').querySelector('.seg [aria-pressed=true]').focus();
          }),
          fileType() === k,
        );
        if (k === 'pdf' && !paper()) {
          b.disabled = true;
          b.title = 'PDFs are for printing';
        }
        return b;
      }),
    );
    kind.setAttribute('role', 'group');
    kind.setAttribute('aria-label', 'File type');
    const link = button('Copy link', () => copy(K.link(location.href, it.s, it.c, typed(), it.p)), 'link');
    link.disabled = framed;
    if (framed) link.title = 'Links work once the page has its own address';
    const out = [
      make('h3', { textContent: 'On a wall' }),
      sizes(SIZES.wall, 'On a wall'),
      make('h3', { textContent: 'On a screen' }),
      sizes(SIZES.screen, 'On a screen'),
      row('File', kind),
      row('Link to this poster', link),
      row(
        'Poster code',
        make('span', { className: 'code', textContent: code }),
        button('Copy', () => copy(code), 'link'),
        button(
          'Enter',
          () => {
            entering = !entering;
            drawOutput();
            if (entering) $('code').focus();
          },
          'link',
        ),
      ),
    ];
    if (entering) {
      const box = make('textarea', {
        id: 'code',
        rows: 1,
        maxLength: 4000,
        placeholder: 'FOLK-UKNF',
        spellcheck: false,
        autocomplete: 'off',
        oninput: () => grow(box),
        onkeydown: (e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            enter(box.value);
          }
        },
      });
      box.setAttribute('aria-label', 'Poster code');
      out.push(
        make(
          'div',
          { id: 'enter' },
          box,
          button('Use', () => enter(box.value), 'line'),
        ),
      );
    }
    $('in-output').replaceChildren(...out);
  };
  const NEWER = 'That code comes from a newer version of this page. Reload the page, then try it again.';
  /* one code changes the poster. A whole list goes to Saved posters, to look through there */
  const enter = (text) => {
    const got = SZ.pack.find(text);
    if (got) return shelf.receive(got);
    const { found, unsure } = K.read(text, state.on.s);
    if (!found.length && unsure.length === 1) found.push({ ...unsure[0], w: null });
    if (!found.length && /^\s*[a-z0-9]{1,12}\s*$/i.test(text))
      found.push({ s: state.on.s, c: text.trim().toUpperCase(), w: null });
    if (!found.length && K.isNewer(text)) return say(NEWER);
    if (!found.length) return say('That isn’t a poster code. They look like FOLK-UKNF.');
    entering = false;
    if (found.length === 1) {
      page.use(found[0]);
      return say(`Now showing ${K.write(found[0].s, found[0].c, found[0].p)}.`, undo);
    }
    const w = typed(),
      r = K.save(found.map((it) => ({ ...it, w: it.w || w, n: `${SZ.styles[it.s].name} ${it.c}` })));
    drawOutput();
    shelf.open();
    say(`Added ${r.added} of ${found.length} posters to your saved ones.`);
  };
  const download = async () => {
    const b = [...document.querySelectorAll('.download')].filter((x) => x.offsetParent),
      z = SZ.sizes[state.size],
      it = item(state.on),
      title = data().title,
      stem = `${plain(title).slice(0, 40) || 'poster'}-${K.write(it.s, it.c).toLowerCase()}-${z.inch ? z.inch.join('x') + 'in' : z.px.join('x')}`;
    b.forEach((x) => (x.disabled = true));
    try {
      const art = svg(state.on, null, state.size),
        pdf = fileType() === 'pdf',
        blob = pdf ? await SZ.pdf(art, z, title) : await SZ.image(art, z.px),
        name = `${stem}.${pdf ? 'pdf' : blob.type === 'image/jpeg' ? 'jpg' : 'png'}`,
        sent = new File([blob], name, { type: blob.type });
      /* on a phone the share menu is the way to a photo library or a printer */
      if (phone.matches && navigator.canShare && navigator.canShare({ files: [sent] }))
        try {
          await navigator.share({ files: [sent] });
          return;
        } catch (e) {
          if (e.name === 'AbortError') return;
        }
      fetchAway(blob, name);
      say(`Downloading the ${pdf ? 'PDF' : 'image'}: ${named(state.size)}, ${measure(state.size)}.`);
    } catch (e) {
      console.error(e);
      say('That file couldn’t be made. Try the other file type.');
    } finally {
      b.forEach((x) => (x.disabled = false));
    }
  };

  /* ---------- the sidebar, which phones get as a sheet ---------- */
  const sheetName = () => {
    const k = document.body.dataset.sheet;
    $('sheet-name').textContent = k ? k[0].toUpperCase() + k.slice(1) : '';
  };
  const sheet = (k) => {
    if (k) document.body.dataset.sheet = k;
    else {
      delete document.body.dataset.sheet;
      document.body.classList.remove('typing');
    }
    open = null;
    if (state.view === 'edit') {
      drawDesign();
      requestAnimationFrame(() => {
        locate();
        mark();
      });
    }
    sheetName();
    all('#fields textarea', grow);
  };
  const unfold = (k, on) => {
    const b = document.querySelector(`#fold-${k} > h2 > button`);
    b.setAttribute('aria-expanded', on);
    $(`in-${k}`).hidden = !on;
    if (on) all(`#in-${k} textarea`, grow);
  };
  const focusField = (k) => {
    if (phone.matches) {
      if (document.body.dataset.sheet !== 'details') sheet('details');
    } else unfold('details', true);
    if (!$(`f-${k}`)) {
      extra = true;
      drawDetails();
    }
    const t = $(`f-${k}`);
    all('.row', (r) => r.classList.toggle('on', r.contains(t)));
    t.focus();
  };
  const hit = (e) => {
    const b = $('art').getBoundingClientRect(),
      x = e.clientX - b.left,
      y = e.clientY - b.top;
    return spots
      .filter((s) => x > s.x1 - 10 && x < s.x2 + 10 && y > s.y1 - 8 && y < s.y2 + 8)
      .sort((p, q) => (p.x2 - p.x1) * (p.y2 - p.y1) - (q.x2 - q.x1) * (q.y2 - q.y1))[0];
  };

  const page = {
    draw: (it, w) => svg(it, w),
    words: () => (state.on || state.say ? typed() : K.words({ ...SZ.parse(SZ.says[0]), say: SZ.says[0] })),
    refresh,
    use: (it) => {
      const back = !!state.on;
      if (back) remember();
      const was = state.say,
        words = [state.picks, state.chosen];
      if (it.w) adopt(it.w);
      else if (!read) sort();
      state.on = { s: it.s, c: it.c, t: (it.p || []).join(', ') };
      if (it.w && it.w.say !== was) {
        state.picks = [{ ...state.on }];
        state.chosen = 0;
        offer(styles.length - 1);
      }
      saw();
      go('edit');
      if (!back) return null;
      return () => {
        state.say = was;
        [state.picks, state.chosen] = words;
        undo();
      };
    },
  };

  /* ---------- wiring ---------- */
  all('[data-icon]', (b) => b.insertAdjacentHTML('afterbegin', icon(b.dataset.icon)));
  all('.back[data-to]', (b) => {
    b.insertAdjacentHTML('afterbegin', icon('back', 18));
    b.onclick = () => {
      if (b.dataset.to === 'pick') {
        state.picks[state.chosen] = { ...state.on };
      }
      go(b.dataset.to);
    };
  });
  all('.fold > h2 > button', (b) => {
    b.insertAdjacentHTML('beforeend', icon('down', 18));
    b.onclick = () => {
      if (state.view === 'edit')
        unfold(b.getAttribute('aria-controls').slice(3), b.getAttribute('aria-expanded') !== 'true');
    };
  });
  all('.undo', (b) => (b.onclick = undo));
  all('.everything', (b) => (b.onclick = everything));
  all('.save', (b) => (b.onclick = () => shelf.toggle(now())));
  all('.download', (b) => (b.onclick = download));
  all('[data-open]', (b) => (b.onclick = () => sheet(b.dataset.open)));
  $('pick-details').onclick = () => sheet('details');
  $('shut').onclick = () => sheet();
  $('use').onclick = $('use-phone').onclick = take;
  $('more').onclick = $('more-phone').onclick = more;
  $('home').onclick = (e) => {
    e.preventDefault();
    go('start');
  };
  $('retype').onclick = () => {
    go('start');
    $('say').focus();
  };
  $('more-fields').onclick = () => {
    extra = true;
    drawDetails();
    $('f-kicker').focus();
  };
  $('next').onclick = () => {
    const l = visible().map((q) => q[0]),
      k = document.querySelector('.row.on textarea')?.dataset.field;
    focusField(l[(l.indexOf(k) + 1) % l.length]);
  };
  $('next').onpointerdown = (e) => e.preventDefault();
  /* a link to posters pasted where the words go shows them instead */
  let came = null;
  const spot = () => {
    const l = $('say').value;
    came = /#/.test(l) ? K.arrived(l) : null;
    const n = came && came.items ? came.items.length : 0;
    $('came').textContent = !came
      ? ''
      : came.wrong === 'newer'
        ? 'That link comes from a newer version of this page. Reload the page, then try it again.'
        : came.wrong
          ? 'Part of that link is missing. Copy the whole link and try again.'
          : `That’s a link to ${n === 1 ? 'a poster' : `${n} posters`}.`;
    $('go').textContent = !n ? 'Make my poster' : n === 1 ? 'Show the poster' : 'Show the posters';
  };
  $('say').addEventListener('input', spot);
  $('ask').onsubmit = (e) => {
    e.preventDefault();
    if (!ready) return;
    const t = $('say').value.trim().slice(0, 4000);
    if (came) {
      const got = came;
      if (got.items) {
        $('say').value = state.say;
        spot();
      }
      return shelf.receive(got);
    }
    begin(t || $('hint').textContent);
  };
  $('say').onkeydown = (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) $('ask').requestSubmit();
  };
  $('say').placeholder = ' ';
  $('poster').onclick = (e) => {
    const s = hit(e);
    if (s) focusField(s.k);
  };
  $('poster').onpointermove = (e) => $('poster').classList.toggle('over', !!hit(e));
  $('saved').onclick = () => shelf.open();
  addEventListener('keydown', (e) => {
    if (state.view !== 'edit' || document.querySelector('dialog[open]')) return;
    if (
      (e.metaKey || e.ctrlKey) &&
      e.key.toLowerCase() === 'z' &&
      !/^(TEXTAREA|INPUT)$/.test(e.target.tagName)
    ) {
      e.preventDefault();
      undo();
    }
    if (e.key === 'Escape' && document.body.dataset.sheet) sheet();
  });
  addEventListener('popstate', (e) => {
    const v = (e.state && e.state.view) || 'start';
    if (!ready || linked()) return;
    if (v === 'edit' && !state.on) return;
    if (v === 'pick' && !state.picks.length) return go('start', true);
    go(v, true);
  });
  new ResizeObserver(() => {
    if (look && state.view === 'edit') {
      locate();
      mark();
    }
  }).observe($('poster'));
  phone.addEventListener('change', () => sheet());
  /* a phone's keyboard covers the page instead of shrinking it, so the editor is sized to what is left */
  if (window.visualViewport) {
    const v = window.visualViewport,
      fit = () => {
        document.documentElement.style.setProperty('--tall', `${v.height}px`);
        document.body.classList.toggle(
          'typing',
          phone.matches &&
            state.view === 'edit' &&
            document.body.dataset.sheet === 'details' &&
            v.height < innerHeight * 0.78 &&
            document.activeElement.tagName === 'TEXTAREA',
        );
      };
    v.addEventListener('resize', fit);
    addEventListener('focusin', () => setTimeout(fit, 50));
    addEventListener('focusout', () => setTimeout(fit, 50));
    fit();
  }

  const linked = () => {
    const got = SZ.pack.find(location.hash);
    if (got) {
      /* taken in once, so a reload doesn't offer them again */
      history.replaceState(history.state, '', location.pathname + location.search);
      if (!state.on) resume();
      shelf.receive(got);
      return true;
    }
    const it = K.fromLink(location.hash);
    if (!it && K.isNewer(location.hash)) say(NEWER);
    if (!it) return false;
    if (!it.w && !state.say) {
      state.say = SZ.tries.Concert[0];
      sort();
    }
    page.use(it);
    return true;
  };
  /* picks up where the last visit left off */
  const resume = () => {
    let s;
    try {
      s = JSON.parse(localStorage.getItem(KEEP));
    } catch {
      return;
    }
    const good = (it) =>
      it && SZ.styles[it.s] && /^[A-Z0-9-]{1,40}$/i.test(it.c) && typeof (it.t || '') === 'string';
    if (
      !s ||
      typeof s.say !== 'string' ||
      !Array.isArray(s.picks) ||
      !s.picks.every(good) ||
      (s.on && !good(s.on)) ||
      !SZ.sizes[s.size]
    )
      return;
    Object.assign(state, {
      say: s.say.slice(0, 4000),
      picks: s.picks.slice(0, 200),
      chosen: Math.min(+s.chosen || 0, s.picks.length - 1),
      on: s.on,
      size: s.size,
      file: s.file === 'image' ? 'image' : 'pdf',
      touched: (Array.isArray(s.touched) ? s.touched : []).filter((k) => FIELDS.some((f) => f[0] === k)),
    });
    settled = !!s.settled;
    sort();
    for (const k of state.touched) if (s.words && typeof s.words[k] === 'string') state.words[k] = s.words[k];
    if (s.view === 'edit' && state.on) go('edit');
    else if (s.view === 'pick' && state.picks.length) go('pick');
    else $('say').value = state.say;
  };
  drawTries();
  hints();
  shelf = SZ.ui.shelf(page);
  SZ.load(SZ.faces)
    .then(() => {
      SZ.ready = ready = true;
      drawStart();
      if (!linked()) resume();
    })
    .catch((e) => {
      say('The typefaces didn’t load. Refresh the page to try again.');
      console.error(e);
    });
}
