/* The saved, paste, share and compare panels. `page` is the maker: now() gives the poster on show, use() changes it, draw() makes one. */
(function () {
  const SZ = (window.SZ = window.SZ || {});
  const HEART = '<svg class="heart" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5 15.5 2.500 12 2.500 8.400 2.500 5.500 4.700 3.500 7.300 3.500c2 0 3.700 1.100 4.700 3 1-1.900 2.700-3 4.700-3 2.600 0 4.800 2 4.800 4.900 0 3.600-2.500 7.100-9.500 12.100z"/></svg>';
  const ARROW = '<svg class="heart" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" stroke-linecap="round"><path d="M12 15V3M7.5 7 12 2.500 16.500 7M8 10.500H5.500V21.500h13V10.500H16"/></svg>';
  const $ = (id) => document.getElementById(id);
  const make = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const button = (text, onclick, cls) => make('button', { type: 'button', textContent: text, onclick, className: cls || '' });

  SZ.shelf = function (page) {
    const K = SZ.codes, title = (s) => SZ.styles[s].name, code = (it) => K.write(it.s, it.c);
    const stack = [], top = () => stack[stack.length - 1] || document.body;
    const panel = (id, name) => { const d = make('dialog', { id, className: 'panel' }), h = make('h2', { textContent: name, id: id + '-h' }), tools = make('div', { className: 'tools' }), body = make('div', { className: 'body' });
      d.setAttribute('aria-labelledby', h.id); d.append(make('header', {}, h, tools, button('Close', () => d.close(), 'shut')), body); d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); d.addEventListener('close', () => { stack.splice(stack.indexOf(d), 1); top().append(toast); }); document.body.append(d); return { d, body, tools, h, open: () => { stack.push(d); d.showModal(); } }; };

    const fetchAway = (blob, name) => { const a = make('a', { href: URL.createObjectURL(blob), download: name }); top().append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); };

    /* ---------- a short message, with a way back ---------- */
    let gone; const toast = make('div', { id: 'toast', role: 'status' });
    const say = (text, undo) => { clearTimeout(gone); toast.replaceChildren(make('span', { textContent: text })); if (undo) toast.append(button('Undo', () => { undo(); hide(); })); top().append(toast); toast.classList.add('on'); gone = setTimeout(hide, undo ? 9000 : 4000); };
    const hide = () => toast.classList.remove('on');
    const kept = (text, undo) => say(K.kept ? text : `${text} This browser won’t store it, so it lasts until you leave the page.`, undo);

    /* ---------- small posters draw one at a time, and only once they scroll into view ---------- */
    const queue = []; let busy = false;
    const work = () => { const t = queue.shift(); if (!t) { busy = false; return; } if (t.isConnected && t.closest('dialog[open]')) { t.innerHTML = page.draw(t.it.s, t.it.c, t.words); } setTimeout(work, 0); };
    const eye = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { eye.unobserve(x.target); queue.push(x.target); if (!busy) { busy = true; setTimeout(work, 0); } } }), { rootMargin: '200px' });
    const thumb = (it, words, onclick, label) => { const b = make('button', { type: 'button', className: 'thumb', onclick }); b.it = it; b.words = words; b.setAttribute('aria-label', label || `Use ${title(it.s)} ${it.c}`); eye.observe(b); return b; };

    const use = (it, words) => { const back = page.use(it.s, it.c, words); document.querySelectorAll('dialog[open]').forEach((d) => d.close()); say(`Now showing ${code(it)}.`, back); };
    const refresh = () => { const n = K.all().saved.length; $('saved').textContent = n ? `Saved (${n})` : 'Saved'; const on = K.isSaved(page.now()); $('save').innerHTML = HEART + 'Save'; $('save').setAttribute('aria-pressed', on); };
    const keep = (its) => { const r = K.save(its); picked.clear(); refresh(); return r; };
    const drop = (its) => { const before = K.all().saved; K.remove(its); refresh(); return () => { K.set(before); refresh(); if (shelf.d.open) draw(); }; };

    /* ---------- copy ---------- */
    const put = async (text, box) => { try { await navigator.clipboard.writeText(text); say('Copied.'); return; } catch { /* falls through to the older way */ } if (box) { box.focus(); box.select(); } else { box = make('textarea', { value: text, className: 'off' }); top().append(box); box.select(); }
      let ok = false; try { ok = document.execCommand('copy'); } catch { /* no copying here */ } if (box.className === 'off') box.remove(); say(ok ? 'Copied.' : 'This browser blocked copying. Select the text and copy it yourself.'); };

    /* ---------- share: the poster in any size, as a file or a link ---------- */
    const share = panel('share', 'Share this poster'); let turn = 0, size = 'poster';
    const openShare = () => { const it = page.now(), framed = window.self !== window.top, stage = make('div', { className: 'stage' }), chips = make('div', { className: 'chips' }), about = make('p', {}), send = button('Share image', null, 'main'), down = button('Download image'), print = button('Download PDF'), ways = make('div', { className: 'ways' }, make('section', {}, make('h3', { textContent: 'Size' }), chips, about, make('div', { className: 'line' }, send, down, print)));
      chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Size');
      [['A link to the poster', 'Includes everything you typed, so anyone with the link can read it.', K.link(location.href, it.s, it.c, it.w)], ['A link to the design', 'Opens this design with sample text, ready for someone else’s.', K.link(location.href, it.s, it.c)]].forEach(([h, p, v]) => { const box = make('input', { value: v, readOnly: true, disabled: framed }), b = button('Copy link', () => put(v, box)); box.setAttribute('aria-label', h); b.setAttribute('aria-label', `Copy ${h.toLowerCase()}`); b.disabled = framed; box.onfocus = () => box.select();
        ways.append(make('section', {}, make('h3', { textContent: h }), make('p', { textContent: framed ? 'Links work once this page is open at its own address, not inside another page.' : p }), make('div', { className: 'line' }, box, b))); });
      const pick = async (id) => { size = id; const me = ++turn, z = SZ.sizes[id], svg = page.draw(it.s, it.c, null, id), stem = `${it.w.title.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'poster'}-${code(it).toLowerCase()}-${z.inch ? z.inch.join('x') + 'in' : z.px.join('x')}`;
        chips.replaceChildren(...Object.entries(SZ.sizes).map(([k, q]) => { const b = button(q.name, () => { pick(k); chips.children[Object.keys(SZ.sizes).indexOf(k)].focus(); }); b.setAttribute('aria-pressed', k === id); return b; }));
        stage.innerHTML = svg; stage.firstChild.style.aspectRatio = `${z.w} / ${z.h}`; about.textContent = z.inch ? `Print, ${z.inch.join(' × ')} in. PDF is the sharpest.` : `${z.note ? z.note + ', ' : ''}${z.px.join(' × ')} px`; send.disabled = down.disabled = true; send.hidden = !navigator.canShare; print.hidden = !z.inch; const lead = () => { print.className = send.hidden && z.inch ? 'main' : ''; down.className = send.hidden && !z.inch ? 'main' : ''; }; lead();
        print.onclick = async () => { print.disabled = true; try { fetchAway(await SZ.pdf(svg, z, it.w.title), stem + '.pdf'); say('Downloading the PDF.'); } catch { say('The PDF couldn’t be made. Download the image instead.'); } print.disabled = false; };
        /* the image is ready before the press, because a browser only opens its share menu straight after one */
        let blob; try { blob = await SZ.image(svg, z.px); } catch { if (me === turn) say('The image couldn’t be made. Close this and try again.'); return; } if (me !== turn) return;
        const name = stem + (blob.type === 'image/jpeg' ? '.jpg' : '.png'), file = new File([blob], name, { type: blob.type }); down.disabled = false; down.onclick = () => { fetchAway(blob, name); say('Downloading the image.'); };
        if (navigator.canShare && navigator.canShare({ files: [file] })) { send.disabled = false; send.onclick = async () => { try { await navigator.share({ files: [file], title: it.w.title }); } catch (e) { if (e.name !== 'AbortError') say('The share menu didn’t open here. Download the image instead.'); } }; } else { send.hidden = true; lead(); } };
      share.body.replaceChildren(make('div', { className: 'two' }, stage, ways)); share.open(); pick(size); };
    share.d.addEventListener('close', () => turn++);

    /* ---------- compare ---------- */
    const side = panel('compare', 'Compare');
    const openCompare = (its, words) => { side.h.textContent = `Compare ${its.length} posters`; const grid = make('div', { className: 'compare' }); grid.style.setProperty('--n', Math.min(its.length, 4));
      its.forEach((it) => { const w = words(it), here = { s: it.s, c: it.c, w: w || page.now().w }, h = button('', null, 'save'), show = () => { const on = K.isSaved(here); h.innerHTML = HEART + 'Save'; h.setAttribute('aria-pressed', on); }; h.onclick = () => { if (K.isSaved(here)) drop([here]); else keep([{ ...here, n: here.w.title }]); show(); if (shelf.d.open) draw(); }; show();
        grid.append(make('div', {}, thumb(it, w, () => use(it, w)), make('p', { className: 'code', textContent: code(it) }), make('div', { className: 'line' }, button('Use this', () => use(it, w), 'main'), h))); });
      side.body.replaceChildren(grid); side.open(); };

    /* ---------- paste ---------- */
    const paste = panel('paste', 'Paste codes'), area = make('textarea', { id: 'pasted', rows: 5, spellcheck: false, placeholder: 'Folk UKNF\nGlow UTE4, Overprint 42DD' }), result = make('div', {}); let extra = [], refused = [], timer;
    paste.body.append(make('label', { htmlFor: 'pasted', textContent: 'One code or a whole list' }), area, result);
    const read = () => { const r = K.read(area.value, page.now().s), its = r.found.concat(extra.filter((x) => !r.found.some((f) => K.same(f, x)))), ask = r.unsure.filter((u) => !its.some((x) => K.same(x, u)) && !refused.includes(u.word + u.c)); result.replaceChildren();
      ask.forEach((u) => result.append(make('p', { className: 'ask' }, make('span', { textContent: `There’s no style called “${u.word}”. Did you mean ${title(u.s)} ${u.c}?` }), button('Yes, add it', () => { extra.push({ s: u.s, c: u.c, w: null }); read(); }), button('No', () => { refused.push(u.word + u.c); read(); }))));
      if (!its.length) { if (area.value.trim() && !ask.length) result.append(make('p', { textContent: 'No codes found. They look like FOLK-UKNF, or a style name and four letters or numbers.' })); return; }
      const word = its.length === 1 ? '1 poster' : `${its.length} posters`; result.append(make('h3', { textContent: `Found ${word}` })); const grid = make('div', { className: 'cards small' });
      its.forEach((it) => grid.append(make('div', {}, thumb(it, it.w, () => use(it, it.w)), make('p', { className: 'code', textContent: code(it) })))); const line = make('div', { className: 'line' });
      if (its.length > 1 && its.length <= 12) line.append(button(`Compare ${its.length === 2 ? 'both' : 'all ' + its.length}`, () => openCompare(its, (it) => it.w), 'main')); if (its.length === 1) line.append(button('Use this', () => use(its[0], its[0].w), 'main'));
      const all = button('', () => { const now = page.now().w, r2 = keep(its.map((it) => { const w = it.w || now; return { ...it, w, n: w.title }; })); if (shelf.d.open) draw(); kept(r2.full ? 'Saved, but the list is full at 500, so the oldest were dropped.' : its.length === 1 ? 'Saved.' : `Saved ${its.length} posters.`); }, 'save'); all.innerHTML = HEART + (its.length === 1 ? 'Save' : 'Save all'); line.append(all); result.append(grid, line); };
    area.oninput = () => { clearTimeout(timer); timer = setTimeout(read, 200); };
    const openPaste = (text) => { area.value = text || ''; extra = []; refused = []; read(); paste.open(); area.focus(); };

    /* ---------- saved ---------- */
    const shelf = panel('shelf', 'Saved posters'); let only = '', mine = false, picked = new Set();
    const file = make('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => { const f = file.files[0]; file.value = ''; if (!f) return; const before = K.all().saved, r = f.size < 2e7 ? K.restore(await f.text()) : null; if (!r) { say('That isn’t a Slop Zero backup, so nothing changed.'); return; } refresh(); draw(); kept(r.added ? `Added ${r.added} from the backup.` : 'Everything in that backup was already here.', () => { K.set(before); refresh(); draw(); }); } });
    const backup = () => fetchAway(new Blob([K.backup()], { type: 'application/json' }), 'slopzero-saved.json');
    const saveOut = button('Back up', backup); shelf.tools.prepend(button('Paste codes', () => openPaste()), saveOut, button('Restore', () => file.click()), file);
    const bar = make('div', { className: 'bar' }); shelf.d.append(bar);
    const words = (it) => (mine ? it.w || null : null);
    const chosen = () => K.all().saved.filter((_, i) => picked.has(i));
    const drawBar = () => { const n = picked.size; bar.hidden = !n; if (!n) return; const c = button('Compare', () => openCompare(chosen(), words), 'main'); c.disabled = n < 2 || n > 12;
      bar.replaceChildren(make('span', { textContent: `${n} selected` }), c, button('Copy codes', () => put(chosen().map(code).join('\n'))), button('Remove', () => { const its = chosen(), back = drop(its); picked.clear(); draw(); say(its.length === 1 ? 'Removed.' : `Removed ${its.length} posters.`, back); }), button('Clear', () => { picked.clear(); draw(); })); };
    const draw = () => { const { saved, recent } = K.all(), count = {}; saved.forEach((it) => (count[it.s] = (count[it.s] || 0) + 1)); if (only && !count[only]) only = ''; saveOut.disabled = !saved.length; const out = [];
      if (!K.kept) out.push(make('p', { className: 'ask', textContent: 'This browser won’t let the page store anything, so saved posters last until you leave. Back them up to keep them.' }));
      if (saved.length) { const chip = (s, t) => { const b = button(t, () => { only = s; draw(); }); b.setAttribute('aria-pressed', only === s); return b; }, chips = make('div', { className: 'chips' }, chip('', 'All styles'), ...Object.keys(SZ.styles).filter((s) => count[s]).map((s) => chip(s, `${title(s)} (${count[s]})`))); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Style');
        const flip = (v, t) => { const b = button(t, () => { mine = v; draw(); }); b.setAttribute('aria-pressed', mine === v); return b; }, sw = make('div', { className: 'chips' }, make('span', { textContent: 'Preview with' }), flip(false, 'Current text'), flip(true, 'Saved text'));
        const grid = make('div', { className: 'cards' }); saved.forEach((it, i) => { if (only && it.s !== only) return; const tick = make('input', { type: 'checkbox', checked: picked.has(i), onchange: () => { if (tick.checked) picked.add(i); else picked.delete(i); drawBar(); } }); tick.setAttribute('aria-label', `Select ${code(it)}`);
          const name = make('input', { className: 'name', value: it.n || '', placeholder: 'Add a name', maxLength: 80, onchange: () => { K.name(it, name.value); it.n = name.value; }, onkeydown: (e) => { if (e.key === 'Enter') name.blur(); } }); name.setAttribute('aria-label', `Name for ${code(it)}`);
          grid.append(make('div', { className: 'card' }, thumb(it, words(it), () => use(it, words(it)), `Use ${title(it.s)} ${it.c}${it.n ? ', ' + it.n : ''}`), make('label', { className: 'tick' }, tick), make('p', { className: 'code', textContent: code(it) }), name)); }); out.push(chips, sw, grid); }
      else out.push(make('p', { textContent: 'Nothing saved yet. Press the heart under a poster to keep it here, or paste codes you already have.' }));
      if (recent.length) { const row = make('div', { className: 'recent' }); recent.forEach((it) => row.append(make('div', {}, thumb(it, null, () => use(it, null)), make('p', { className: 'code', textContent: code(it) })))); out.push(make('h3', { textContent: 'Recent shuffles, kept automatically' }), row); }
      shelf.body.replaceChildren(...out); drawBar(); };

    $('saved').onclick = () => { only = ''; picked.clear(); draw(); shelf.open(); }; $('copy-it').onclick = () => put(code(page.now())); $('share-it').innerHTML = ARROW + 'Share'; $('share-it').onclick = openShare; $('paste-it').onclick = () => openPaste();
    $('save').onclick = () => { const it = page.now(); if (K.isSaved(it)) say('Removed from Saved.', drop([it])); else { const r = keep([{ ...it, n: it.w.title }]); kept(r.full ? 'Saved, but the list is full at 500, so the oldest was dropped.' : 'Saved.'); } };
    window.addEventListener('storage', () => { picked.clear(); refresh(); if (shelf.d.open) draw(); });
    return { refresh, openPaste };
  };
})();
