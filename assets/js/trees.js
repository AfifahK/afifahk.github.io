// ==========================================================================
// Afifah Kashif, site behaviour (tree design, Dec 2026)
// Everything here works off data-* attributes in the HTML, so each page only
// uses the parts it has.
// ==========================================================================

// --- Footer year ------------------------------------------------------------
document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

// --- Phone menu ---------------------------------------------------------------
document.querySelectorAll('[data-menu]').forEach((btn) => {
  const nav = document.querySelector('.site-nav');
  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
});

// --- Show / hide toggles: <button data-toggle="id" data-on="Hide" data-off="Show">
document.querySelectorAll('[data-toggle]').forEach((btn) => {
  const target = document.getElementById(btn.dataset.toggle);
  if (!target) return;
  btn.setAttribute('aria-controls', target.id);
  btn.setAttribute('aria-expanded', 'false');
  btn.addEventListener('click', () => {
    target.hidden = !target.hidden;
    btn.setAttribute('aria-expanded', String(!target.hidden));
    if (btn.dataset.on) btn.textContent = target.hidden ? btn.dataset.off : btn.dataset.on;
  });
});

// --- Filter chips ---------------------------------------------------------------
// <button class="chip" data-filter="group" data-value="x"> inside a [data-scope].
// Items in the same scope carry data-f-group="all x y". An item shows when every
// group's chosen value is in its list. Experience cards also swap their
// description to the one written for the chosen lens (data-lens), if there is one.
document.querySelectorAll('[data-scope]').forEach((scope) => {
  const chips = scope.querySelectorAll('[data-filter]');
  if (!chips.length) return;
  const chosen = {};
  chips.forEach((c) => { if (c.getAttribute('aria-pressed') === 'true') chosen[c.dataset.filter] = c.dataset.value; });
  const apply = () => {
    let shown = 0;
    scope.querySelectorAll('[class]').forEach((item) => {
      const groups = Object.keys(chosen).filter((g) => item.hasAttribute('data-f-' + g));
      if (!groups.length) return;
      const ok = groups.every((g) => item.getAttribute('data-f-' + g).split(' ').includes(chosen[g]));
      item.hidden = !ok;
      if (ok) shown++;
      if (chosen.lens) {
        const texts = item.querySelectorAll('[data-lens]');
        if (texts.length) {
          const has = [...texts].some((t) => t.dataset.lens === chosen.lens);
          texts.forEach((t) => { t.hidden = t.dataset.lens !== (has ? chosen.lens : 'all'); });
        }
      }
    });
    const empty = scope.querySelector('.empty');
    if (empty) empty.hidden = shown > 0;
    const track = scope.querySelector('[data-track]');
    if (track) { track.scrollLeft = 0; track.dispatchEvent(new Event('scroll')); }
  };
  chips.forEach((c) => c.addEventListener('click', () => {
    chosen[c.dataset.filter] = c.dataset.value;
    chips.forEach((o) => { if (o.dataset.filter === c.dataset.filter) o.setAttribute('aria-pressed', String(o === c)); });
    apply();
  }));
  apply();
});

// --- Tabs (research: papers / projects / service) -------------------------------
document.querySelectorAll('[data-tabs]').forEach((box) => {
  const tabs = box.querySelectorAll('[data-tab]');
  const show = (name) => {
    tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === name)));
    box.querySelectorAll('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== name; });
  };
  tabs.forEach((t) => t.addEventListener('click', () => { show(t.dataset.tab); history.replaceState(null, '', '#' + t.dataset.tab); }));
  const fromHash = location.hash.replace('#', '');
  if ([...tabs].some((t) => t.dataset.tab === fromHash)) show(fromHash);
});

// --- Sideways scroller with arrows (talks) ------------------------------------------
document.querySelectorAll('.scroller').forEach((sc) => {
  const track = sc.querySelector('[data-track]');
  const prev = sc.querySelector('[data-scroll="-1"]');
  const next = sc.querySelector('[data-scroll="1"]');
  const update = () => {
    if (prev) prev.hidden = track.scrollLeft < 8;
    if (next) next.hidden = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
  };
  sc.querySelectorAll('[data-scroll]').forEach((b) => b.addEventListener('click', () => {
    track.scrollBy({ left: Number(b.dataset.scroll) * 358, behavior: 'smooth' });
  }));
  track.addEventListener('scroll', update);
  window.addEventListener('resize', update);
  update();
});

// --- Project details popup (research): <button data-proj="id"> shows that card in a dialog ---
(function () {
  const btns = document.querySelectorAll('[data-proj]');
  if (!btns.length) return;
  const d = document.createElement('dialog');
  d.className = 'dlg dlg-proj';
  d.innerHTML = '<button type="button" class="dlg-x" data-close aria-label="Close">×</button><div class="dlg-meta"></div><h3 class="dlg-title"></h3><p class="dlg-hook"></p><div class="dlg-video" hidden></div><div class="dlg-body"></div><div class="dlg-links"></div>';
  document.body.appendChild(d);
  btns.forEach((b) => b.addEventListener('click', () => {
    const card = b.closest('.proj');
    const full = document.getElementById(b.dataset.proj);
    if (!card || !full) return;
    const text = (sel) => (card.querySelector(sel) || {}).textContent || '';
    d.setAttribute('aria-label', text('.proj-title'));
    d.querySelector('.dlg-meta').textContent = text('.proj-tag');
    d.querySelector('.dlg-title').textContent = text('.proj-title');
    d.querySelector('.dlg-hook').textContent = text('.proj-hook');
    d.querySelector('.dlg-body').innerHTML = full.innerHTML;
    // A card with a video thumbnail gets the player inside the popup
    const vid = d.querySelector('.dlg-video');
    const media = card.querySelector('.proj-media.video');
    const yt = media && (media.href.match(/[?&]v=([\w-]+)/) || [])[1];
    vid.hidden = !yt;
    vid.innerHTML = yt ? '<iframe src="https://www.youtube-nocookie.com/embed/' + yt + '" title="' + text('.proj-title') + ' demo video" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>' : '';
    const links = d.querySelector('.dlg-links');
    links.innerHTML = '';
    card.querySelectorAll('.proj-links a').forEach((a) => links.appendChild(a.cloneNode(true)));
    d.showModal();
    d.scrollTop = 0;
  }));
  // Closing removes the player so the video stops
  d.addEventListener('close', () => { d.querySelector('.dlg-video').innerHTML = ''; });
})();

// --- Dialogs: <button data-dialog="id"> opens <dialog id="id"> ---------------------
document.querySelectorAll('[data-dialog]').forEach((b) => {
  const d = document.getElementById(b.dataset.dialog);
  if (!d) return;
  b.addEventListener('click', () => d.showModal());
  // Non-button triggers (e.g. the landing photo) also open with Enter or Space
  if (b.tagName !== 'BUTTON') b.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); d.showModal(); }
  });
});
document.querySelectorAll('dialog').forEach((d) => {
  d.querySelectorAll('[data-close]').forEach((x) => x.addEventListener('click', () => d.close()));
  // A click on the dimmed area outside the box closes it
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
});

// --- Dialog photo carousel: one centered photo, click it or the arrows to step through ---
document.querySelectorAll('.dlg-photos').forEach((box) => {
  const slides = [...box.children];
  if (slides.length < 2) { return; }
  box.classList.add('car');
  let i = 0;
  const count = document.createElement('span');
  count.className = 'car-count';
  const go = (n) => {
    i = (n + slides.length) % slides.length;
    slides.forEach((s, j) => s.classList.toggle('on', j === i));
    count.textContent = (i + 1) + ' / ' + slides.length;
  };
  const btn = (cls, label, text, step) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'car-btn ' + cls; b.textContent = text;
    b.setAttribute('aria-label', label);
    b.addEventListener('click', () => go(i + step));
    box.appendChild(b);
  };
  btn('car-prev', 'Previous photo', '‹', -1);
  btn('car-next', 'Next photo', '›', 1);
  box.appendChild(count);
  slides.forEach((s) => s.addEventListener('click', () => go(i + 1)));
  const d = box.closest('dialog');
  if (d) {
    d.addEventListener('keydown', (e) => {
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!step) { return; }
      // Past the first / last photo, the arrow keys carry on to the neighbouring talk
      const n = i + step;
      if (d.talkStep && (n < 0 || n >= slides.length)) { d.talkStep(step); } else { go(n); }
    });
    d.addEventListener('close', () => go(0));
  }
  go(0);
});

// --- Talk popups: Previous / Next buttons and arrow keys step between talks --------
// Order follows the cards in the scroller; talks hidden by the filter are skipped.
document.querySelectorAll('.scroller [data-track]').forEach((track) => {
  const dialogOf = (card) => {
    const b = card.querySelector('[data-dialog]');
    return b ? document.getElementById(b.dataset.dialog) : null;
  };
  [...track.children].forEach((card) => {
    const d = dialogOf(card);
    if (!d) { return; }
    d.talkStep = (step) => {
      const cards = [...track.children].filter((c) => !c.hidden && dialogOf(c));
      if (cards.length < 2) { return; }
      const next = cards[(cards.indexOf(card) + step + cards.length) % cards.length];
      d.close();
      next.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      dialogOf(next).showModal();
    };
    const nav = document.createElement('div');
    nav.className = 'dlg-nav';
    [[-1, '‹ Previous', 'Previous talk'], [1, 'Next ›', 'Next talk']].forEach(([step, text, label]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'pill quiet'; b.textContent = text;
      b.setAttribute('aria-label', label);
      b.addEventListener('click', () => d.talkStep(step));
      nav.appendChild(b);
    });
    d.appendChild(nav);
    // Talks without a photo carousel: arrow keys go straight to the neighbouring talk
    if (!d.querySelector('.dlg-photos.car')) {
      d.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { d.talkStep(1); } else if (e.key === 'ArrowLeft') { d.talkStep(-1); }
      });
    }
  });
});

// --- Gallery lightbox (personal) ------------------------------------------------------
(function () {
  const lb = document.getElementById('lightbox');
  if (!lb || !window.GALLERY) return;
  const img = lb.querySelector('[data-lb-img]');
  const cap = lb.querySelector('[data-lb-cap]');
  let i = 0;
  const show = (n) => {
    i = (n + GALLERY.length) % GALLERY.length;
    img.src = GALLERY[i].src;
    cap.textContent = GALLERY[i].cap;
  };
  document.querySelectorAll('[data-gal]').forEach((b) => b.addEventListener('click', () => { show(Number(b.dataset.gal)); lb.showModal(); }));
  lb.querySelectorAll('[data-lb]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); show(i + Number(b.dataset.lb)); }));
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'ArrowRight') show(i + 1);
  });
})();

// --- Education and news photos: click one to see it large --------------------------
// Arrows step through the whole page on education, and within one news item on news.
(function () {
  const news = [...document.querySelectorAll('.nthumbs')].map((t) => [...t.querySelectorAll('img')]);
  const groups = news.length ? news : [[...document.querySelectorAll('main img[src^="assets/education/"]')]];
  if (!groups[0].length) return;
  const lb = document.createElement('dialog');
  lb.className = 'lightbox';
  lb.setAttribute('aria-label', 'Photo');
  lb.innerHTML = '<img src="" alt=""><div class="lb-btns"><button type="button" data-step="-1" aria-label="Previous photo">‹</button><button type="button" data-shut aria-label="Close">×</button><button type="button" data-step="1" aria-label="Next photo">›</button></div>';
  document.body.appendChild(lb);
  const img = lb.querySelector('img');
  const steps = lb.querySelectorAll('[data-step]');
  let pics = groups[0];
  let i = 0;
  const show = (n) => {
    i = (n + pics.length) % pics.length;
    img.src = pics[i].currentSrc || pics[i].src;
    img.alt = pics[i].alt;
  };
  groups.forEach((group) => group.forEach((p, n) => {
    p.classList.add('zoomable');
    p.tabIndex = 0;
    p.setAttribute('role', 'button');
    const open = () => {
      pics = group;
      steps.forEach((b) => { b.hidden = group.length < 2; });
      show(n);
      lb.showModal();
    };
    p.addEventListener('click', open);
    p.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    });
  }));
  steps.forEach((b) => b.addEventListener('click', () => show(i + Number(b.dataset.step))));
  lb.querySelector('[data-shut]').addEventListener('click', () => lb.close());
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'ArrowRight') show(i + 1);
  });
})();

// --- Back-to-top button: appears once you have scrolled about one screen down ------
(function () {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'to-top';
  b.setAttribute('aria-label', 'Scroll to top');
  b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"></path><path d="M5 12l7-7 7 7"></path></svg>';
  document.body.appendChild(b);
  const update = () => {
    // Arriving at an anchor (e.g. education.html#uw) drops you mid-page, so show it sooner
    const el = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    const limit = el && !el.matches('dialog') ? 120 : window.innerHeight * 0.8;
    const show = window.scrollY > limit;
    b.classList.toggle('on', show);
    b.tabIndex = show ? 0 : -1;
  };
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  b.addEventListener('click', () => window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }));
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('hashchange', update);
  window.addEventListener('load', update);
  update();
})();
