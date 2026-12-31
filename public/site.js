/*
 * サイト内の移動を助ける小さな仕組み。計算機のないページでも読む。
 *   1. 検索（「/」か Ctrl+K、頭と下のメニューの「さがす」）。一覧は、開いたときに /search.json を読む
 *   2. 画面の切り替え。押した絵を、次のページの題名の絵へ動かす（対応するブラウザだけ）
 *   3. スマホの下のメニューを、下へ読み進めている間は隠す
 *   4. 目次で、いま読んでいる見出しに印を付ける
 * 探した言葉はどこにも送らない。最近見たページは、この端末の中だけに残す。
 */
(() => {
  const SVG = 'http://www.w3.org/2000/svg';
  const RECENT = 'zeikin:recent';
  const el = (tag, props = {}, ...kids) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null) continue;
      if (k === 'className') node.className = v;
      else node.setAttribute(k, v);
    }
    node.append(...kids.filter(Boolean));
    return node;
  };
  const glyph = (d, size = 20) => {
    const svg = document.createElementNS(SVG, 'svg');
    for (const [k, v] of Object.entries({ viewBox: '0 0 256 256', width: size, height: size, fill: 'currentColor', 'aria-hidden': 'true' })) svg.setAttribute(k, v);
    const [main, soft] = Array.isArray(d) ? d : [d, ''];
    for (const [path, isSoft] of [[soft, true], [main, false]]) {
      if (!path) continue;
      const p = document.createElementNS(SVG, 'path');
      p.setAttribute('d', path);
      if (isSoft) p.setAttribute('opacity', '0.22');
      svg.append(p);
    }
    return svg;
  };
  const read = () => {
    try {
      const list = JSON.parse(localStorage.getItem(RECENT) ?? '[]');
      return Array.isArray(list) ? list.filter((p) => typeof p === 'string') : [];
    } catch {
      return [];
    }
  };

  /* ───────── 最近見たページ ───────── */
  const here = location.pathname;
  if (document.querySelector('.masthead--ja') && here !== '/') {
    try {
      localStorage.setItem(RECENT, JSON.stringify([here, ...read().filter((p) => p !== here)].slice(0, 12)));
    } catch {
      /* 保存できない設定のブラウザでは残さない */
    }
  }

  /* ───────── 検索 ───────── */
  // ひらがなとカタカナ、全角と半角、大文字と小文字を区別しない
  const norm = (s) => s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
  const POPULAR = ['/keisan/', '/tedori/furusato/', '/shinkoku/kanpu/', '/tedori/nenshu-no-kabe/', '/tedori/iryouhi-koujo/', '/kyuyo/shitsugyo-hoken/', '/tedori/jutaku-yosan/', '/navi/'];
  let data = null;
  let loading = null;
  let dialog = null;
  let input;
  let list;
  let status;
  let active = -1;

  const load = () => {
    loading ??= fetch('/search.json')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((json) => {
        data = {
          icons: json.icons,
          calc: json.calc,
          pages: json.pages.map(([path, label, group, icon, calc, text, words, alias]) => ({ path, label, group, icon, calc: calc === 1, text, name: norm(label), sub: norm(`${text} ${group}`), words: norm(words), alias: norm(alias) })),
        };
      })
      .catch(() => {
        loading = null;
      });
    return loading;
  };

  /** 「年収520万」「月給28万」「650万」のような言葉は、その額を入れた計算機へのリンクにする */
  const amountOf = (q) => {
    const m = /^(年収|月収|月給|給料|時給)?\s*([\d,]+(?:\.\d+)?)\s*(万円?|円)?(?:の?手取り)?$/.exec(q.normalize('NFKC').trim());
    if (!m || m[1] === '時給' || (!m[1] && !m[3])) return null;
    const n = Number(m[2].replaceAll(',', ''));
    const man = m[3] === '円' || n >= 100000 ? Math.round(n / 10000) : Math.round(n);
    if (!(man >= 1 && man <= 10000)) return null;
    const monthly = m[1] ? m[1] !== '年収' : man < 150;
    return { path: `/keisan/#s=${man}&pref=${encodeURIComponent('東京都')}${monthly ? '' : '&im=a'}`, label: `${monthly ? '月給' : '年収'}${man.toLocaleString('ja-JP')}万円の手取りを計算`, group: '計算', icon: data.calc, calc: true, text: '東京都・40歳未満の例から始まる' };
  };

  const find = (q) => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    const scored = [];
    for (const p of data.pages) {
      let score = 0;
      for (const w of words) {
        const s = p.name === w ? 120 : p.name.startsWith(w) ? 80 : p.name.includes(w) ? 60 : p.alias.includes(w) ? 45 : p.sub.includes(w) ? 25 : p.words.includes(w) ? 15 : 0;
        if (s === 0) {
          score = 0;
          break;
        }
        score += s;
      }
      // 短い名前と、計算できるページを少しだけ上にする
      if (score > 0) scored.push([score + (p.calc ? 6 : 0) - p.label.length / 10, p]);
    }
    return scored.sort((a, b) => b[0] - a[0]).slice(0, 12).map(([, p]) => p);
  };

  const mark = (i) => {
    const rows = [...list.querySelectorAll('a')];
    active = rows.length === 0 ? -1 : (i + rows.length) % rows.length;
    rows.forEach((a, n) => a.classList.toggle('is-on', n === active));
    if (active >= 0) {
      rows[active].scrollIntoView({ block: 'nearest' });
      input.setAttribute('aria-activedescendant', rows[active].id);
    } else input.removeAttribute('aria-activedescendant');
  };

  const row = (p, i) => {
    const pic = el('span', { className: p.calc ? 'pic pic--calc' : 'pic' }, glyph(data.icons[p.icon], 32));
    const a = el('a', { href: p.path, id: `find-${i}`, role: 'option', tabindex: '-1' }, pic, el('span', { className: 'find__name' }, el('strong', {}, p.label), el('span', {}, p.text ? `${p.group}　${p.text}` : p.group)));
    return el('li', { role: 'presentation' }, a);
  };

  const render = () => {
    const q = input.value.trim();
    list.replaceChildren();
    if (!data) {
      status.textContent = loading ? '読み込み中' : '読み込めませんでした。通信を確かめて、もう一度開いてください。';
      return;
    }
    let n = 0;
    const group = (title, pages) => {
      if (pages.length === 0) return;
      if (title) list.append(el('li', { className: 'find__group', role: 'presentation' }, title));
      for (const p of pages) list.append(row(p, n++));
    };
    if (q === '') {
      const by = new Map(data.pages.map((p) => [p.path, p]));
      group('最近見たページ', read().filter((p) => p !== here).map((p) => by.get(p)).filter(Boolean).slice(0, 4));
      group('よく使われるページ', POPULAR.map((p) => by.get(p)).filter(Boolean));
      status.textContent = '';
      active = -1;
      input.removeAttribute('aria-activedescendant');
      return;
    }
    const amount = amountOf(q);
    group('', [...(amount ? [amount] : []), ...find(q)]);
    status.textContent = n === 0 ? '見つかりませんでした。「退職」「住宅」のように、短い言葉で探してください。' : '';
    mark(0);
  };

  const build = () => {
    input = el('input', { type: 'search', className: 'find__input', placeholder: '言葉か金額（医療費、年収520万）', 'aria-label': 'サイトの中をさがす', role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'find-list', autocomplete: 'off', enterkeyhint: 'go' });
    const close = el('button', { type: 'button', className: 'find__close', 'aria-label': '閉じる' }, glyph('M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z', 22));
    list = el('ul', { id: 'find-list', className: 'find__list', role: 'listbox', 'aria-label': '見つかったページ' });
    status = el('p', { className: 'find__status', role: 'status' });
    dialog = el('dialog', { className: 'find', 'aria-label': 'サイトの中をさがす' }, el('div', { className: 'find__bar' }, input, close), status, list);
    document.body.append(dialog);
    close.addEventListener('click', () => dialog.close());
    // 枠の外を押したら閉じる
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
    list.addEventListener('click', (e) => {
      // 同じページの中へ進むリンク（計算機で別の額を探したとき）は、読み込み直して条件を反映する
      const a = e.target.closest('a');
      if (!a) return;
      if (a.pathname === location.pathname && a.hash) setTimeout(() => location.reload());
      dialog.close();
    });
    input.addEventListener('input', render);
    input.addEventListener('keydown', (e) => {
      if (e.isComposing) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        mark(active + (e.key === 'ArrowDown' ? 1 : -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        list.querySelectorAll('a')[Math.max(active, 0)]?.click();
      }
    });
  };

  const open = () => {
    if (!dialog) build();
    if (dialog.open) return;
    document.querySelector('#site-menu:popover-open')?.hidePopover();
    input.value = '';
    dialog.showModal();
    input.focus();
    const wait = data ? null : load();
    render();
    wait?.then(render);
  };

  document.addEventListener('click', (e) => {
    const button = e.target instanceof Element ? e.target.closest('[data-search]') : null;
    if (!button || e.metaKey || e.ctrlKey || typeof HTMLDialogElement === 'undefined') return;
    e.preventDefault();
    open();
  });
  document.addEventListener('keydown', (e) => {
    if (!document.querySelector('[data-search]')) return;
    const typing = e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable="true"]');
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey)) {
      e.preventDefault();
      open();
    }
  });
  // 指が触れた時点で読み始め、開いたときに待たせない
  document.addEventListener('pointerover', (e) => {
    if (e.target instanceof Element && e.target.closest('[data-search]')) load();
  });

  /* ───────── 画面の切り替え ───────── */
  const NAME = 'page-pic';
  const own = () => document.querySelector('.intro > .pic');
  let pressed = null;
  document.addEventListener('click', (e) => {
    pressed = e.target instanceof Element ? e.target.closest('a[href]') : null;
  });
  const reset = () => {
    for (const node of document.querySelectorAll('.pic[style]')) node.style.viewTransitionName = '';
  };
  window.addEventListener('pageswap', (e) => {
    if (!e.viewTransition) return;
    const pic = pressed?.querySelector('.pic');
    const title = own();
    if (title) title.style.viewTransitionName = 'none';
    if (pic) pic.style.viewTransitionName = NAME;
    e.viewTransition.finished.finally(reset);
  });
  // 戻ったときは、題名の絵を、押した場所の絵へ返す
  window.addEventListener('pagereveal', (e) => {
    const from = window.navigation?.activation;
    if (!e.viewTransition || from?.navigationType !== 'traverse' || !from.from?.url) return;
    const path = new URL(from.from.url).pathname;
    const pic = [...document.querySelectorAll('main a[href] .pic, .doc a[href] .pic, .readnext-side a[href] .pic')].find((n) => new URL(n.closest('a').href).pathname === path);
    if (!pic) return;
    const title = own();
    if (title) title.style.viewTransitionName = 'none';
    pic.style.viewTransitionName = NAME;
    e.viewTransition.finished.finally(reset);
  });

  /* ───────── スマホの下のメニュー ───────── */
  let last = window.scrollY;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (Math.abs(y - last) < 12) return;
    const atEnd = window.innerHeight + y > document.documentElement.scrollHeight - 80;
    document.documentElement.classList.toggle('is-reading', y > last && y > 160 && !atEnd);
    last = y;
  }, { passive: true });

  /* ───────── 目次の現在地 ───────── */
  const toc = new Map([...document.querySelectorAll('.toc a[href^="#"]')].map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
  if (toc.size > 0) {
    const seen = new Set();
    const spy = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (en.isIntersecting) seen.add(en.target.id);
        else seen.delete(en.target.id);
      }
      const now = [...toc.keys()].find((id) => seen.has(id));
      if (now) for (const [id, a] of toc) a.toggleAttribute('data-now', id === now);
    }, { rootMargin: '-15% 0px -60% 0px' });
    for (const id of toc.keys()) {
      const node = document.getElementById(id);
      if (node) spy.observe(node);
    }
  }
})();
