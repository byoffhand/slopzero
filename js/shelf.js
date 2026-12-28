/* Small page tools, and the saved posters panel. `page` is the maker: now() gives the poster on show, use() changes it, draw() makes one. */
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
      title = make('h2', { id: 'shelf-name', textContent: 'Saved posters' });
    shut.setAttribute('aria-label', 'Close');
    dialog.setAttribute('aria-labelledby', 'shelf-name');
    dialog.append(make('div', { className: 'dialogtop' }, title, shut), body);
    dialog.onclick = (e) => {
      if (e.target === dialog) dialog.close();
    };
    dialog.onclose = () => document.body.append(toast);
    document.body.append(dialog);

    const use = (it, words) => {
      const back = page.use({ ...it, w: words });
      dialog.close();
      say(`Now showing ${K.write(it.s, it.c, it.p)}.`, back);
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

    const file = make('input', {
      type: 'file',
      accept: '.json,application/json',
      hidden: true,
      onchange: async () => {
        const f = file.files[0],
          before = K.all().saved;
        file.value = '';
        if (!f) return;
        const r = f.size < 2e7 ? K.restore(await f.text()) : null;
        if (!r) return say('That isn’t a copy made here, so nothing changed.');
        draw();
        page.refresh();
        kept(
          r.added ? `Added ${r.added} from the copy.` : 'Everything in that copy was already here.',
          () => {
            K.set(before);
            draw();
            page.refresh();
          },
        );
      },
    });

    const fold = (name, ...kids) => {
      const s = make('summary', { textContent: name });
      s.insertAdjacentHTML('beforeend', icon('down', 18));
      return make('details', {}, s, ...kids);
    };
    const draw = () => {
      const { saved, recent } = K.all(),
        out = [];
      out.push(
        make('p', {
          textContent: K.kept
            ? 'Kept in this browser only.'
            : 'This browser won’t let the page store anything, so these last until you leave. Save a copy to keep them.',
        }),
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
          ),
        );
      else
        out.push(
          make('p', {
            className: 'empty',
            textContent: 'Nothing here yet. Press the heart beside a poster to keep it.',
          }),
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
      const save = button(
        'Save a copy',
        () => U.fetchAway(new Blob([K.backup()], { type: 'application/json' }), 'slopzero-saved.json'),
        'line',
      );
      save.disabled = !saved.length;
      out.push(
        fold(
          'Moving devices',
          make(
            'div',
            { className: 'moving' },
            make('p', {
              textContent: 'Save a copy of your posters here, then open it on your other device.',
            }),
            save,
            button('Open a copy', () => file.click(), 'line'),
            file,
          ),
        ),
      );
      body.replaceChildren(...out);
    };

    return {
      open: () => {
        draw();
        dialog.showModal();
        shut.focus();
      },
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
