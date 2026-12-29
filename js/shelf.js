/* Small page tools, and the saved posters panel, which also sends posters to other devices and takes them in.
   `page` is the maker: now() gives the poster on show, use() changes it, draw() makes one. */
(function () {
  const SZ = (window.SZ = window.SZ || {}),
    U = (SZ.ui = {});
  const drawn = {
    heart:
      '<path d="M12 20.5C5 15.5 2.500 12 2.500 8.400 2.500 5.500 4.700 3.500 7.300 3.500c2 0 3.700 1.100 4.700 3 1-1.900 2.700-3 4.700-3 2.600 0 4.800 2 4.800 4.900 0 3.600-2.500 7.100-9.500 12.100z"/>',
    shuffle:
      '<path d="M3 7h3.500c5 0 6 10 11 10H21M3 17h3.500c1.800 0 3-1.300 4-3M14 9.500C15 8 16 7 17.500 7H21M18 4l3 3-3 3M18 14l3 3-3 3"/>',
    undo: '<path d="M8 5 4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3"/>',
    back: '<path d="M14.500 5.500 8 12l6.500 6.500"/>',
    right: '<path d="M9.500 5.500 16 12l-6.500 6.500"/>',
    down: '<path d="M5.500 9.500 12 16l6.500-6.500"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    photo: '<path d="M4 5h16v14H4zM4 16l5-5 4 4 2.500-2.500L20 17"/><circle cx="15.500" cy="9" r="1.400"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    tick: '<path d="M5 12.500 10 17.500 19 7.500"/>',
  };
  const icon = (U.icon = (name, size = 20) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${name === 'tick' ? 3 : 2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawn[name]}</svg>`);
  const make = (U.make = (tag, props, ...kids) => {
    const e = Object.assign(document.createElement(tag), props);
    e.append(...kids);
    return e;
  });
  const button = (U.button = (text, onclick, className = '', pic) => {
    const b = make('button', { type: 'button', className, onclick }, text);
    if (pic) b.insertAdjacentHTML('afterbegin', icon(pic));
    return b;
  });

  /* ---------- a short message, with a way back ---------- */
  const toast = make('div', { id: 'toast' });
  toast.setAttribute('role', 'status');
  let gone;
  const top = () => document.querySelector('dialog[open]') || document.body;
  const hide = () => toast.classList.remove('on');
  const say = (U.say = (text, undo) => {
    clearTimeout(gone);
    toast.replaceChildren(text);
    if (undo)
      toast.append(
        button(
          'Undo',
          () => {
            undo();
            hide();
          },
          'link',
        ),
      );
    top().append(toast);
    toast.classList.add('on');
    gone = setTimeout(hide, undo ? 9000 : 4000);
  });
  const kept = (text, undo) =>
    say(
      SZ.codes.kept ? text : `${text} This browser won’t store it, so it lasts until you leave the page.`,
      undo,
    );

  U.fetchAway = (blob, name) => {
    const a = make('a', { href: URL.createObjectURL(blob), download: name });
    top().append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  };
  U.copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* the older way, for browsers that won't let the page near the clipboard */
      const box = make('textarea', { value: text, className: 'off' });
      let ok = false;
      top().append(box);
      box.select();
      try {
        ok = document.execCommand('copy');
      } catch {
        /* no copying here */
      }
      box.remove();
      if (!ok) return say('This browser blocked copying. Select the code and copy it yourself.');
    }
    say('Copied.');
  };

  /* ---------- small posters draw one at a time, and only once they scroll into view ---------- */
  const queue = [];
  let busy = false;
  const work = () => {
    const t = queue.shift();
    if (!t) {
      busy = false;
      return;
    }
    if (t.isConnected) t.paint();
    setTimeout(work, 0);
  };
  const eye = new IntersectionObserver(
    (l) =>
      l.forEach((x) => {
        if (!x.isIntersecting) return;
        eye.unobserve(x.target);
        queue.push(x.target);
        if (!busy) {
          busy = true;
          setTimeout(work, 0);
        }
      }),
    { rootMargin: '240px' },
  );
  U.thumb = (tag, draw, props = {}) => {
    const t = make(tag, { className: 'thumb', ...props });
    t.paint = () => {
      t.querySelector(':scope > svg')?.remove();
      t.insertAdjacentHTML('afterbegin', draw());
    };
    t.later = () => {
      eye.unobserve(t);
      eye.observe(t);
    };
    t.later();
    return t;
  };

  /* ---------- saved posters ---------- */
  U.shelf = function (page) {
    const K = SZ.codes,
      dialog = make('dialog', { id: 'shelf' }),
      body = make('div', { className: 'shelf' }),
      shut = button('', () => dialog.close(), 'plain', 'close'),
      back = button('', () => show(draw), 'plain', 'back'),
      title = make('h2', { id: 'shelf-name', tabIndex: -1 }),
      count = (n) => (n === 1 ? '1 poster' : `${n} posters`),
      framed = window.self !== window.top;
    let view = null;
    shut.setAttribute('aria-label', 'Close');
    back.setAttribute('aria-label', 'Back to Saved posters');
    dialog.setAttribute('aria-labelledby', 'shelf-name');
    dialog.append(make('div', { className: 'dialogtop' }, back, title, shut), body);
    dialog.onclick = (e) => {
      if (e.target === dialog) dialog.close();
    };
    dialog.onclose = () => document.body.append(toast);
    document.body.append(dialog);
    /* the panel shows one thing at a time: the saved posters, sending, adding, or what just arrived */
    const show = (next, ...more) => {
      const moved = dialog.open;
      view = next;
      hide();
      back.hidden = next !== send && next !== add;
      next(...more);
      body.scrollTop = 0;
      if (!dialog.open) dialog.showModal();
      if (moved) title.focus();
      else shut.focus();
    };

    const use = (it, words) => {
      const undo = page.use({ ...it, w: words });
      dialog.close();
      say(`Now showing ${K.write(it.s, it.c, it.p)}.`, undo);
    };
    const remove = (it) => {
      const before = K.all().saved;
      K.remove([it]);
      const back = () => {
        K.set(before);
        draw();
        page.refresh();
      };
      draw();
      page.refresh();
      return back;
    };
    const poster = (it, words, label) => {
      const t = U.thumb('button', () => page.draw(it, words), {
        type: 'button',
        onclick: () => use(it, words),
      });
      t.setAttribute('aria-label', label);
      return t;
    };

    /* ---------- sending ---------- */
    /* phones have a share menu worth using. Computers get a code to scan and a link to copy */
    const start = async () => {
      const { saved } = K.all(),
        { link } = SZ.pack.link(location.href, saved);
      if (navigator.share && matchMedia('(pointer: coarse)').matches)
        try {
          return await navigator.share({ title: `${count(saved.length)} from SlopZero`, url: link });
        } catch (e) {
          if (e.name === 'AbortError') return;
        }
      show(send);
    };
    const send = () => {
      const { saved } = K.all(),
        { link, code } = SZ.pack.link(location.href, saved),
        picture = qr(code),
        part = (name, ...kids) => make('div', {}, make('h3', { textContent: name }), ...kids),
        p = (textContent) => make('p', { textContent });
      title.textContent = saved.length === 1 ? 'Send your poster' : `Send your ${saved.length} posters`;
      body.replaceChildren(
        make(
          'div',
          { className: 'sending' },
          ...(picture ? [picture] : []),
          make(
            'div',
            {},
            part(
              'To your phone',
              p(
                picture
                  ? 'Point its camera at this code and tap the link.'
                  : 'There are too many posters here for a code to scan, so send yourself the link.',
              ),
            ),
            part(
              'To another computer, or a friend',
              p('Copy the link and send it however you like.'),
              button('Copy link', () => U.copy(link), 'main'),
            ),
            p(
              'This sends a copy. Later changes here won’t show up there. Anyone with the link can see the posters.',
            ),
          ),
        ),
      );
    };
    /* past 133 squares across, a phone has trouble telling them apart */
    const qr = ([start, rest]) => {
      let q;
      try {
        q = window.qrcode(0, 'L');
        q.addData(start, 'Byte');
        q.addData(rest, 'Alphanumeric');
        q.make();
      } catch {
        return null;
      }
      const n = q.getModuleCount(),
        wide = n + 8;
      if (n > 133) return null;
      let d = '';
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
      const box = make('div', { className: 'qr' });
      box.style.width = `${Math.max(240, Math.round(wide * 2.7))}px`;
      box.innerHTML = `<svg viewBox="0 0 ${wide} ${wide}" shape-rendering="crispEdges" role="img" aria-label="Code to scan with a phone"><path fill="#fff" d="M0 0h${wide}v${wide}H0z"/><path d="${d}"/></svg>`;
      return box;
    };

    /* ---------- adding ---------- */
    const WRONG = {
      cut: 'Part of that link is missing. Copy the whole link and try again.',
      newer: 'That comes from a newer version of this page. Reload the page, then try it again.',
    };
    /* one poster opens ready to edit. More than one can be picked through first */
    const receive = (got) => {
      if (got.wrong) return say(WRONG[got.wrong]);
      const { items } = got;
      if (!items.length) return say('There are no posters in that.');
      if (items.length > 1) return show(arrived, items);
      const undo = page.use({ ...items[0], w: items[0].w || page.words() });
      if (dialog.open) dialog.close();
      say('1 poster arrived. Press Save to keep it.', undo);
    };
    /* a link, a saved copy, or poster codes, which borrow the words on show */
    const take = (text) => {
      const got = K.arrived(text);
      if (got) return receive(got);
      const { found } = K.read(text.slice(0, 4000));
      if (found.length) return receive({ items: found.map((it) => ({ ...it, w: it.w || page.words() })) });
      say('That isn’t a SlopZero link. Copy the whole link and try again.');
    };
    const open = async (f) => {
      if (f.size > 2e7) return say('That file is too big to be a copy made here.');
      const got = K.arrived(await f.text());
      if (got) receive(got);
      else say('There are no posters in that file.');
    };
    const file = make('input', {
      type: 'file',
      accept: '.json,.txt,application/json,text/plain',
      hidden: true,
      onchange: () => {
        const f = file.files[0];
        file.value = '';
        if (f) open(f);
      },
    });
    const add = () => {
      title.textContent = 'Add posters';
      const box = make('input', {
          id: 'arrive',
          type: 'text',
          placeholder: 'Paste it here',
          autocomplete: 'off',
          spellcheck: false,
          onkeydown: (e) => {
            if (e.key === 'Enter' && box.value.trim()) take(box.value);
          },
        }),
        label = make('label', { htmlFor: 'arrive', textContent: 'Already have a link?' }),
        paste = button(
          'Paste link',
          async () => {
            let text = '';
            try {
              text = await navigator.clipboard.readText();
            } catch {
              /* not allowed to look, so they paste it themselves */
            }
            if (text.trim()) return take(text);
            box.hidden = false;
            box.focus();
            say('Paste the link into the box.');
          },
          'main',
        );
      /* on a touch screen one button does it, and the box waits until that isn't allowed */
      const quick =
        matchMedia('(pointer: coarse)').matches && !!(navigator.clipboard && navigator.clipboard.readText);
      paste.hidden = !quick;
      box.hidden = quick;
      body.replaceChildren(
        make(
          'div',
          { className: 'adding' },
          make(
            'div',
            {},
            make('h3', { textContent: 'On your other device' }),
            make('p', {
              textContent:
                'Open SlopZero, go to Saved posters, and press Send to another device. Scan the code or open the link it gives you.',
            }),
          ),
          make(
            'div',
            {},
            make('h3', {}, label),
            paste,
            box,
            make(
              'p',
              {},
              make('span', { className: 'mouse', textContent: 'Or drop a file anywhere. ' }),
              button('Choose a file', () => file.click(), 'link'),
              file,
            ),
          ),
        ),
      );
    };
    /* pasting and dropping work anywhere on the panel, except while naming a poster */
    dialog.addEventListener('paste', (e) => {
      if ((view !== add && view !== draw) || e.target.closest('.name')) return;
      const text = e.clipboardData.getData('text/plain'),
        f = e.clipboardData.files[0];
      if (!text.trim() && !f) return;
      e.preventDefault();
      if (text.trim()) take(text);
      else open(f);
    });
    dialog.addEventListener('dragover', (e) => {
      e.preventDefault();
      dialog.classList.add('over');
    });
    dialog.addEventListener('dragleave', (e) => {
      if (!dialog.contains(e.relatedTarget)) dialog.classList.remove('over');
    });
    dialog.addEventListener('drop', (e) => {
      e.preventDefault();
      dialog.classList.remove('over');
      const f = e.dataTransfer.files[0],
        text = e.dataTransfer.getData('text/plain');
      if (f) open(f);
      else if (text) take(text);
    });

    /* ---------- what arrived ---------- */
    const arrived = (items) => {
      title.textContent = `${count(items.length)} arrived`;
      const go = button(
          '',
          () => {
            const chosen = items.filter((_, i) => ticks[i].checked),
              before = K.all().saved,
              { full } = K.save(chosen);
            page.refresh();
            show(draw);
            kept(
              full
                ? `Added ${count(chosen.length)}. The list is full at 500, so the oldest were dropped.`
                : `Added ${count(chosen.length)}.`,
              () => {
                K.set(before);
                if (view === draw) draw();
                page.refresh();
              },
            );
          },
          'main',
        ),
        tally = () => {
          const n = ticks.filter((t) => t.checked).length;
          go.textContent = !n ? 'Add' : n === items.length ? `Add all ${n}` : `Add ${n}`;
          go.disabled = !n;
        };
      const ticks = items.map((it) => {
        const twin = K.twin(it);
        return make('input', { type: 'checkbox', checked: !twin, onchange: tally, twin });
      });
      body.replaceChildren(
        make('p', { textContent: 'Untick any you don’t want.' }),
        make(
          'div',
          { className: 'kept came' },
          ...items.map((it, i) => {
            const { twin } = ticks[i];
            return make(
              'label',
              {},
              U.thumb('span', () => page.draw(it, it.w)),
              ticks[i],
              make('span', { className: 'name', textContent: it.n || (it.w && it.w.title) || 'Untitled' }),
              ...(twin
                ? [
                    make('small', {
                      textContent: SZ.pack.alike(twin.w, it.w)
                        ? 'Already saved'
                        : 'Replaces the one saved here',
                    }),
                  ]
                : []),
            );
          }),
        ),
        make(
          'div',
          { className: 'choose' },
          go,
          button('Not now', () => dialog.close(), 'line'),
        ),
      );
      tally();
    };

    /* ---------- the saved posters themselves ---------- */
    const fold = (name, ...kids) => {
      const s = make('summary', { textContent: name });
      s.insertAdjacentHTML('beforeend', icon('down', 18));
      return make('details', {}, s, ...kids);
    };
    const draw = () => {
      const { saved, recent } = K.all(),
        out = [],
        away = button('Send to another device', start, 'main');
      title.textContent = 'Saved posters';
      away.disabled = framed;
      if (framed) away.title = 'Sending works once the page has its own address';
      out.push(
        make(
          'div',
          { className: 'about' },
          make('p', {
            textContent: K.kept
              ? 'Kept in this browser only.'
              : 'This browser won’t let the page store anything, so these last until you leave. Send yourself the link to keep them.',
          }),
          ...(saved.length ? [away] : []),
        ),
      );
      if (saved.length)
        out.push(
          make(
            'div',
            { className: 'kept' },
            ...saved.map((it) => {
              const name = make('input', {
                  value: it.n || (it.w && it.w.title) || 'Untitled',
                  maxLength: 80,
                  onchange: () => {
                    K.name(it, name.value);
                    it.n = name.value;
                  },
                }),
                x = button(
                  '',
                  () => {
                    const back = remove(it);
                    say('Removed.', back);
                  },
                  'plain',
                  'close',
                );
              name.setAttribute('aria-label', 'Name');
              x.setAttribute('aria-label', `Remove ${name.value}`);
              return make(
                'div',
                {},
                poster(it, it.w || null, `Open ${name.value}`),
                make('div', { className: 'name' }, name, x),
              );
            }),
            make(
              'div',
              {},
              button('Add posters', () => show(add), 'addtile', 'plus'),
            ),
          ),
        );
      else
        out.push(
          make('p', {
            className: 'empty',
            textContent: 'Nothing here yet. Press the heart beside a poster to keep it.',
          }),
          make(
            'div',
            { className: 'elsewhere' },
            make('h3', { textContent: 'Posters on another device?' }),
            button('Add posters', () => show(add), 'main'),
          ),
        );
      if (recent.length)
        out.push(
          fold(
            'Recent shuffles',
            make(
              'div',
              { className: 'kept small' },
              ...recent.map((it) => make('div', {}, poster(it, null, `Use ${SZ.styles[it.s].name} ${it.c}`))),
            ),
          ),
        );
      body.replaceChildren(...out);
    };

    return {
      open: () => show(draw),
      receive,
      toggle: (it) => {
        if (K.isSaved(it)) {
          const before = K.all().saved;
          K.remove([it]);
          page.refresh();
          say('Removed from Saved posters.', () => {
            K.set(before);
            page.refresh();
          });
          return;
        }
        const r = K.save([it]);
        page.refresh();
        kept(r.full ? 'Saved, but the list is full at 500, so the oldest was dropped.' : 'Saved.');
      },
    };
  };
})();
