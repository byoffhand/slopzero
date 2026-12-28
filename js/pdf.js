/* Files from a finished poster: an image at a set size, or a PDF that keeps type and artwork as vectors. Covers only the SVG the styles use. */
(function () {
  const SZ = (window.SZ = window.SZ || {});
  const dom = (svg) => new DOMParser().parseFromString(svg, 'text/html').querySelector('svg');

  /* ---------- image ---------- */
  const paint = async (root, w, h, type) => {
    root.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    root.setAttribute('width', w);
    root.setAttribute('height', h);
    root.setAttribute('preserveAspectRatio', 'none');
    const img = new Image();
    img.src =
      'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(root));
    await img.decode();
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
    c.getContext('2d').drawImage(img, 0, 0, w, h);
    return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('no image'))), type, 0.92));
  };
  /* grain makes a PNG huge and gains nothing from it, so those posters come out as JPEG */
  SZ.image = (svg, [w, h]) => {
    const root = dom(svg),
      grain = !!root.querySelector('[data-flat]');
    return paint(root, w, h, grain ? 'image/jpeg' : 'image/png');
  };

  /* ---------- geometry ---------- */
  const f = (v) => String(Math.round(v * 1000) / 1000),
    K = 0.5522847;
  const mul = (a, b) => [
    a[0] * b[0] + a[2] * b[1],
    a[1] * b[0] + a[3] * b[1],
    a[0] * b[2] + a[2] * b[3],
    a[1] * b[2] + a[3] * b[3],
    a[0] * b[4] + a[2] * b[5] + a[4],
    a[1] * b[4] + a[3] * b[5] + a[5],
  ];
  const turn = (r, x, y) => {
    const c = Math.cos(r),
      s = Math.sin(r);
    return [c, s, -s, c, x - c * x + s * y, y - s * x - c * y];
  };
  const matrix = (t) => {
    let m = [1, 0, 0, 1, 0, 0];
    for (const [, k, v] of (t || '').matchAll(/(\w+)\(([^)]*)\)/g)) {
      const a = v
          .trim()
          .split(/[\s,]+/)
          .map(Number),
        r = (a[0] * Math.PI) / 180;
      m = mul(
        m,
        k === 'translate'
          ? [1, 0, 0, 1, a[0], a[1] || 0]
          : k === 'scale'
            ? [a[0], 0, 0, a.length > 1 ? a[1] : a[0], 0, 0]
            : k === 'rotate'
              ? turn(r, a[1] || 0, a[2] || 0)
              : a,
      );
    }
    return m;
  };
  /* an elliptical arc as curves, each a quarter turn at most */
  const arc = (x0, y0, rx, ry, turn, big, sweep, x, y) => {
    if (!rx || !ry || (x0 === x && y0 === y)) return `${f(x)} ${f(y)} l\n`;
    const p = (turn * Math.PI) / 180,
      c = Math.cos(p),
      s = Math.sin(p),
      dx = (x0 - x) / 2,
      dy = (y0 - y) / 2,
      u = c * dx + s * dy,
      v = -s * dx + c * dy;
    rx = Math.abs(rx);
    ry = Math.abs(ry);
    const over = (u / rx) ** 2 + (v / ry) ** 2;
    if (over > 1) {
      rx *= Math.sqrt(over);
      ry *= Math.sqrt(over);
    }
    const q =
        (big === sweep ? -1 : 1) *
        Math.sqrt(
          Math.max(
            0,
            (rx * rx * ry * ry - rx * rx * v * v - ry * ry * u * u) / (rx * rx * v * v + ry * ry * u * u),
          ),
        ),
      a = (q * rx * v) / ry,
      b = (-q * ry * u) / rx,
      cx = c * a - s * b + (x0 + x) / 2,
      cy = s * a + c * b + (y0 + y) / 2,
      t1 = Math.atan2((v - b) / ry, (u - a) / rx);
    let d = Math.atan2((-v - b) / ry, (-u - a) / rx) - t1;
    if (sweep && d < 0) d += 2 * Math.PI;
    if (!sweep && d > 0) d -= 2 * Math.PI;
    const n = Math.ceil(Math.abs(d) / 1.571),
      st = d / n,
      k = (4 / 3) * Math.tan(st / 4),
      at = (X, Y) => `${f(cx + c * rx * X - s * ry * Y)} ${f(cy + s * rx * X + c * ry * Y)}`;
    let o = '';
    for (let i = 0; i < n; i++) {
      const g = t1 + i * st,
        h = g + st;
      o += `${at(Math.cos(g) - k * Math.sin(g), Math.sin(g) + k * Math.cos(g))} ${at(Math.cos(h) + k * Math.sin(h), Math.sin(h) - k * Math.cos(h))} ${at(Math.cos(h), Math.sin(h))} c\n`;
    }
    return o;
  };
  const path = (d) => {
    let o = '',
      x = 0,
      y = 0,
      sx = 0,
      sy = 0,
      cx = 0,
      cy = 0,
      was = '',
      m;
    const seg = /([MLHVCSQTAZ])([^MLHVCSQTAZ]*)/gi;
    while ((m = seg.exec(d))) {
      const up = m[1].toUpperCase(),
        rel = m[1] !== up,
        a = (m[2].match(/-?(?:\d*\.\d+|\d+)(?:e-?\d+)?/gi) || []).map(Number),
        size = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 }[up];
      if (up === 'Z') {
        o += 'h\n';
        x = sx;
        y = sy;
        was = up;
        continue;
      }
      for (let i = 0; i + size <= a.length; i += size) {
        const v = a.slice(i, i + size),
          X = (j) => v[j] + (rel ? x : 0),
          Y = (j) => v[j] + (rel ? y : 0);
        let nx, ny;
        if (up === 'M' || up === 'L') {
          nx = X(0);
          ny = Y(1);
          const start = up === 'M' && !i;
          o += `${f(nx)} ${f(ny)} ${start ? 'm' : 'l'}\n`;
          if (start) {
            sx = nx;
            sy = ny;
          }
        } else if (up === 'H') {
          nx = X(0);
          ny = y;
          o += `${f(nx)} ${f(ny)} l\n`;
        } else if (up === 'V') {
          nx = x;
          ny = Y(0);
          o += `${f(nx)} ${f(ny)} l\n`;
        } else if (up === 'C' || up === 'S') {
          const s = up === 'S',
            c1 = s ? (/[CS]/.test(was) ? [2 * x - cx, 2 * y - cy] : [x, y]) : [X(0), Y(1)],
            b = s ? 0 : 2;
          cx = X(b);
          cy = Y(b + 1);
          nx = X(b + 2);
          ny = Y(b + 3);
          o += `${f(c1[0])} ${f(c1[1])} ${f(cx)} ${f(cy)} ${f(nx)} ${f(ny)} c\n`;
        } else if (up === 'Q' || up === 'T') {
          const q = up === 'Q',
            qx = q ? X(0) : /[QT]/.test(was) ? 2 * x - cx : x,
            qy = q ? Y(1) : /[QT]/.test(was) ? 2 * y - cy : y;
          cx = qx;
          cy = qy;
          nx = X(q ? 2 : 0);
          ny = Y(q ? 3 : 1);
          o += `${f(x + (2 / 3) * (qx - x))} ${f(y + (2 / 3) * (qy - y))} ${f(nx + (2 / 3) * (qx - nx))} ${f(ny + (2 / 3) * (qy - ny))} ${f(nx)} ${f(ny)} c\n`;
        } else {
          nx = X(5);
          ny = Y(6);
          o += arc(x, y, v[0], v[1], v[2], v[3], v[4], nx, ny);
        }
        x = nx;
        y = ny;
        was = up;
      }
    }
    return o;
  };
  const oval = (x, y, a, b) =>
    `${f(x + a)} ${f(y)} m\n${[
      [a, b * K, a * K, b, 0, b],
      [-a * K, b, -a, b * K, -a, 0],
      [-a, -b * K, -a * K, -b, 0, -b],
      [a * K, -b, a, -b * K, a, 0],
    ]
      .map((q) => q.map((v, i) => f(v + (i % 2 ? y : x))).join(' ') + ' c\n')
      .join('')}h\n`;
  const shape = (e) => {
    const g = (k) => +e.getAttribute(k) || 0;
    if (e.tagName === 'path') return path(e.getAttribute('d'));
    if (e.tagName === 'circle') return oval(g('cx'), g('cy'), g('r'), g('r'));
    if (e.tagName === 'ellipse') return oval(g('cx'), g('cy'), g('rx'), g('ry'));
    const x = g('x'),
      y = g('y'),
      w = g('width'),
      h = g('height'),
      r = Math.min(g('rx'), w / 2, h / 2);
    return r
      ? path(
          `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`,
        )
      : `${f(x)} ${f(y)} ${f(w)} ${f(h)} re\n`;
  };
  const ink = (h) =>
    [1, 3, 5]
      .map((i) => f(parseInt((h.length === 4 ? h.replace(/\w/g, '$&$&') : h).slice(i, i + 2), 16) / 255))
      .join(' ');

  /* ---------- PDF ---------- */
  SZ.pdf = async (svg, size, title) => {
    const root = dom(svg),
      flat = root.querySelector('[data-flat]'),
      look = new Map([...root.querySelectorAll('[id]')].map((e) => [e.id, e])),
      ref = (v) => look.get(v.replace(/^url\(#|^#|\)$/g, '')),
      states = new Map(),
      forms = [];
    const W = size.inch[0] * 72,
      H = size.inch[1] * 72,
      CAP = { round: 1, square: 2 },
      JOIN = { round: 1, bevel: 2 },
      LINE = ['stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray'];
    let out = `${f(W / size.w)} 0 0 ${f(-H / size.h)} 0 ${f(H)} cm\n4 M\n`;
    const state = (k) => {
      if (!states.has(k)) states.set(k, 'G' + states.size);
      return `/${states.get(k)} gs\n`;
    };
    const one = (e, c) => {
      const at = (k) => e.getAttribute(k) || (LINE.includes(k) ? c[k] : null),
        d = shape(e),
        fill = at('fill') || c.fill,
        line = at('stroke') && at('stroke') !== 'none',
        w = +at('stroke-width') || 1;
      /* the outline pass draws the same shapes fatter, in paper white, for the cut edge */
      if (c.edge) {
        const pad = 16 / Math.sqrt(Math.abs(c.m[0] * c.m[3] - c.m[1] * c.m[2]));
        out += `${f(pad + (line ? w : 0))} w\n${d}${fill === 'none' ? 'S' : 'B'}\n`;
        return;
      }
      if (fill !== 'none') out += `${ink(fill)} rg\n`;
      if (line)
        out += `${ink(at('stroke'))} RG\n${f(w)} w\n${CAP[at('stroke-linecap')] || 0} J\n${JOIN[at('stroke-linejoin')] || 0} j\n[${at('stroke-dasharray') || ''}] 0 d\n`;
      out += d + (line ? (fill === 'none' ? 'S' : 'B') : fill === 'none' ? 'n' : 'f') + '\n';
    };
    const walk = (e, c) => {
      const tag = e.tagName;
      if (!/^(g|path|rect|circle|ellipse|use)$/.test(tag)) return;
      if (e === flat) {
        out += `q\n${size.w} 0 0 ${-size.h} 0 ${size.h} cm\n/Im Do\nQ\n`;
        return;
      }
      const t = matrix(e.getAttribute('transform')),
        style = e.getAttribute('style') || '',
        blend = /multiply/.test(style) ? 'Multiply' : '',
        op = e.getAttribute('opacity'),
        clip = e.getAttribute('clip-path'),
        next = { ...c, fill: e.getAttribute('fill') || c.fill, m: mul(c.m, t) };
      for (const k of LINE) if (e.hasAttribute(k)) next[k] = e.getAttribute(k);
      out += 'q\n';
      if (e.hasAttribute('transform')) out += t.map(f).join(' ') + ' cm\n';
      if ((blend || op) && !c.edge) out += state(`/ca ${op || 1} /CA ${op || 1} /BM /${blend || 'Normal'}`);
      if (clip && c.edge) {
        for (const q of ref(clip).children) one(q, { ...next, fill: '#000' });
        out += 'Q\n';
        return;
      }
      if (clip) {
        for (const q of ref(clip).children) out += shape(q);
        out += 'W n\n';
      }
      if (tag === 'use') {
        const p = ref(e.getAttribute('href'));
        out += `1 0 0 1 ${f(+e.getAttribute('x') || 0)} ${f(+e.getAttribute('y') || 0)} cm\n`;
        one(p, next);
      }
      /* a clipped group blends within itself, never with the paper behind it */
      else if (clip && e.querySelector('[style*=multiply]')) {
        const outer = out;
        out = '';
        for (const k of e.children) walk(k, next);
        forms.push(out);
        out = `${outer}/F${forms.length} Do\n`;
      } else if (tag === 'g') {
        if (e.hasAttribute('filter')) {
          const white = ink(
            ref(e.getAttribute('filter')).querySelector('feFlood').getAttribute('flood-color'),
          );
          out += `q\n${white} rg\n${white} RG\n1 J\n1 j\n`;
          for (const k of e.children) walk(k, { ...next, edge: true, m: [1, 0, 0, 1, 0, 0] });
          out += 'Q\n';
        }
        for (const k of e.children) walk(k, next);
      } else one(e, next);
      out += 'Q\n';
    };
    for (const e of root.children) walk(e, { fill: '#000000', m: [1, 0, 0, 1, 0, 0] });

    const enc = new TextEncoder(),
      parts = [],
      where = [];
    let at = 0;
    const push = (b) => {
        b = typeof b === 'string' ? enc.encode(b) : b;
        parts.push(b);
        at += b.length;
      },
      obj = (head, body) => {
        where.push(at);
        push(`${where.length} 0 obj\n${head}\n`);
        if (body) {
          push('stream\n');
          push(body);
          push('\nendstream\n');
        }
        push('endobj\n');
      };
    const squeeze = async (t) => {
        const b = enc.encode(t);
        return window.CompressionStream
          ? new Uint8Array(
              await new Response(
                new Blob([b]).stream().pipeThrough(new CompressionStream('deflate')),
              ).arrayBuffer(),
            )
          : b;
      },
      packed = window.CompressionStream ? ' /Filter /FlateDecode' : '',
      page = await squeeze(out),
      inner = await Promise.all(forms.map(squeeze));
    let pic = null;
    if (flat) {
      const lone = root.cloneNode(false);
      lone.append(flat.cloneNode(true));
      pic = new Uint8Array(await (await paint(lone, ...size.px, 'image/jpeg')).arrayBuffer());
    }
    const name = [...(title || 'Poster')]
      .join('')
      .replace(/[\s\S]/g, (c) => c.charCodeAt(0).toString(16).padStart(4, '0'));
    push('%PDF-1.7\n');
    push(new Uint8Array([37, 226, 227, 207, 211, 10]));
    obj('<< /Type /Catalog /Pages 2 0 R >>');
    obj('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    obj(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(W)} ${f(H)}] /Contents 4 0 R /Group << /S /Transparency /CS /DeviceRGB /I true >> /Resources 6 0 R >>`,
    );
    obj(`<< /Length ${page.length}${packed} >>`, page);
    obj(`<< /Title <feff${name}> >>`);
    const first = pic ? 8 : 7;
    obj(
      `<< /ExtGState << ${[...states].map(([k, v]) => `/${v} << ${k} >>`).join(' ')} >> /XObject << ${pic ? '/Im 7 0 R ' : ''}${inner.map((_, i) => `/F${i + 1} ${first + i} 0 R`).join(' ')} >> >>`,
    );
    if (pic)
      obj(
        `<< /Type /XObject /Subtype /Image /Width ${size.px[0]} /Height ${size.px[1]} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pic.length} >>`,
        pic,
      );
    for (const b of inner)
      obj(
        `<< /Type /XObject /Subtype /Form /BBox [-5000 -5000 5000 5000] /Group << /S /Transparency /CS /DeviceRGB /I true >> /Resources 6 0 R /Length ${b.length}${packed} >>`,
        b,
      );
    const table = at;
    push(
      `xref\n0 ${where.length + 1}\n0000000000 65535 f \n${where.map((v) => String(v).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${where.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${table}\n%%EOF\n`,
    );
    return new Blob(parts, { type: 'application/pdf' });
  };
})();
