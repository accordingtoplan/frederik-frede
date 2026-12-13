(function() {
  /* ─── NAV INJECTION ──────────────────────────────────── */
  /* Synchronous — runs immediately when script parses at bottom of body.
     nav-mount div already exists in DOM at that point. */
  const NAV_HTML = `<a class="skip-link" href="#main">Skip to content</a>
<nav class="nav" aria-label="Main">
  <div class="nav-left">
    <a class="nav-logo" href="/">Frederik</a>
    <a class="nav-studio" href="/">&nbsp;Frede</a>
  </div>
  <div class="nav-center">
    <div class="swatches" role="group" aria-label="Colour theme">
      <button type="button" class="swatch" style="background:#fff" aria-label="White theme" onclick="setTheme('white',this)"></button>
      <button type="button" class="swatch" style="background:#111" aria-label="Black theme" onclick="setTheme('black',this)"></button>
      <button type="button" class="swatch" style="background:#e63222" aria-label="Red theme" onclick="setTheme('signal',this)"></button>
    </div>
  </div>
  <div class="nav-right" id="navLinks">
    <button type="button" class="nav-close" aria-label="Close menu">×</button>
    <ul>
      <li><a href="/">Home</a></li>
      <li><a href="/work.html">Work</a></li>
      <li><a href="/about.html">About</a></li>
      <li><a href="/about.html#contact">Contact</a></li>
    </ul>
  </div>
  <button type="button" class="hamburger" aria-label="Menu" aria-expanded="false" aria-controls="navLinks"><span></span><span></span></button>
</nav>`;
  const navMount = document.getElementById('nav-mount');
  if (navMount) {
    navMount.innerHTML = NAV_HTML;
    const navLinks = navMount.querySelector('#navLinks');
    const burger = navMount.querySelector('.hamburger');
    const setMenu = function(open) {
      navLinks.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    burger.addEventListener('click', function() { setMenu(!navLinks.classList.contains('open')); });
    navMount.querySelector('.nav-close').addEventListener('click', function() { setMenu(false); });
    navLinks.querySelectorAll('a').forEach(function(a) { a.addEventListener('click', function() { setMenu(false); }); });
    const path = window.location.pathname;
    navMount.querySelectorAll('#navLinks a').forEach(function(a) {
      const href = a.getAttribute('href');
      if (href === '/' && (path === '/' || path === '/index.html' || path.endsWith('/index.html'))) {
        a.classList.add('active');
      } else if (href === '/work.html' && path.indexOf('/work') !== -1) {
        a.classList.add('active');
      } else if (href === '/about.html' && path.indexOf('/about') !== -1) {
        a.classList.add('active');
      }
    });
  }


  /* ─── THEME ───────────────────────────────────────────
     Pages may define their own setTheme(); this is the shared fallback.
     The choice is stored and re-applied on every page. The matching CSS
     variables live in style.css under html[data-theme], and a one-line
     script in each page head sets data-theme before first paint. */
  const THEMES = {
    white:  { bg:'#fff',    card:'#f5f3f1', fg:'#4a4540', mid:'#706b66',                light:'#7a7470',                border:'#c8c3be' },
    black:  { bg:'#111',    card:'#1a1a1a', fg:'#fff',    mid:'rgba(255,255,255,0.62)', light:'rgba(255,255,255,0.52)', border:'rgba(255,255,255,0.12)' },
    signal: { bg:'#e63222', card:'#cc2b1d', fg:'#000',    mid:'rgba(0,0,0,0.55)',       light:'rgba(0,0,0,0.48)',       border:'transparent' }
  };
  const swatchFor = function(name) { return document.querySelector('.swatch[onclick*="\'' + name + '\'"]'); };
  function applyTheme(name, el) {
    const t = THEMES[name]; if (!t) return;
    const r = document.documentElement.style;
    r.setProperty('--bg', t.bg);          r.setProperty('--bg-card', t.card);
    r.setProperty('--fg', t.fg);          r.setProperty('--fg-mid', t.mid);
    r.setProperty('--fg-light', t.light); r.setProperty('--border', t.border);
    r.setProperty('--grey-dark', t.fg);   r.setProperty('--grey-mid', t.mid);
    r.setProperty('--grey-light', t.light);
    document.documentElement.setAttribute('data-theme', name);
    document.querySelectorAll('.swatch').forEach(function(s) { s.classList.remove('active'); });
    if (el) el.classList.add('active');
  }
  if (typeof window.setTheme !== 'function') window.setTheme = applyTheme;
  document.addEventListener('DOMContentLoaded', function() {
    const base = window.setTheme;
    window.setTheme = function(name, el) {
      const apply = function() {
        base(name, el || swatchFor(name));
        try { localStorage.setItem('ff-theme', name); } catch (e) {}
      };
      // Cross-fade to the new colours where the browser can (same timing as
      // the page transitions in style.css); otherwise switch at once.
      const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (document.startViewTransition && !still) document.startViewTransition(apply);
      else apply();
    };
    let saved = null;
    try { saved = localStorage.getItem('ff-theme'); } catch (e) {}
    const current = document.documentElement.getAttribute('data-theme') || 'white';
    const name = THEMES[saved] ? saved : current;
    base(name, swatchFor(name));
  });

  /* ─── NAV SCROLL BEHAVIOUR ────────────────────────────
     Hide nav on scroll-down, reveal on scroll-up or stop */
  (function() {
    var nav = document.querySelector('.nav');
    if (!nav) return;
    var lastY = window.scrollY;
    var ticking = false;
    var hideTimer;
    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(function() {
          var y = window.scrollY;
          // Always show nav within 60px of top
          if (y < 60) {
            nav.classList.remove('nav--hidden');
          } else if (y > lastY + 8) {
            // Scrolling down — hide
            nav.classList.add('nav--hidden');
          } else if (y < lastY - 4) {
            // Scrolling up — show
            nav.classList.remove('nav--hidden');
          }
          lastY = y;
          ticking = false;
          // Also show after scroll stops (300ms)
          clearTimeout(hideTimer);
          hideTimer = setTimeout(function() {
            nav.classList.remove('nav--hidden');
          }, 300);
        });
        ticking = true;
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
  })();

  const FOOTER_HTML = `<div class="footer-bar">
      <div class="footer-inner">
      <div class="footer-top-row">
        <div class="footer-logo-row">
          <img src="/frede-logo.webp" width="52" height="80" alt="FREDE" class="footer-logo">
          <svg class="footer-marker" viewBox="0 0 210 65" xmlns="http://www.w3.org/2000/svg" aria-label="vibecoded. with a lot of prompts.">
            <defs>
              <filter id="ink-footer">
                <feTurbulence type="fractalNoise" baseFrequency="0.055" numOctaves="3" result="n"/>
                <feDisplacementMap in="SourceGraphic" in2="n" scale="1.4" xChannelSelector="R" yChannelSelector="G"/>
              </filter>
            </defs>
            <g filter="url(#ink-footer)" transform="rotate(-3.5, 0, 0)">
              <text font-family="'Permanent Marker', cursive" font-size="18" fill="#c01719" letter-spacing="0.2">
                <tspan x="0" y="22">vibecoded.</tspan>
                <tspan x="0" dy="24">with a lot of prompts.</tspan>
              </text>
            </g>
          </svg>
        </div>
      </div>
      <div class="footer-bottom-row">
        <span class="footer-copy">© 2026 <span class="footer-frak"><span>F</span><span>r</span><span>e</span><span>d</span><span>e</span></span> · <a href="/imprint.html" class="footer-copy-link">Imprint</a> · <button class="footer-copy-link footer-cookie-btn" onclick="resetConsent()">Cookie settings</button></span>
        <div class="footer-links">
          <a href="https://instagram.com/frederikfrede" target="_blank" rel="noopener">Instagram</a>
          <a href="https://linkedin.com/in/frede" target="_blank" rel="noopener">LinkedIn</a>
          <a href="https://substack.com/@frederikfrede" target="_blank" rel="noopener">Substack</a>
        </div>
        <form class="footer-subscribe" action="https://accordingtoplan.substack.com/subscribe" method="get" target="_blank">
          <input type="email" name="email" aria-label="Email address" placeholder="your@email.com" class="subscribe-input" required>
          <button type="submit" class="subscribe-btn">Subscribe</button>
        </form>
      </div>
      </div>
    </div>
    <div class="cookie-consent" id="cookieConsent">
      <span class="cookie-text">Uses analytics.</span>
      <div class="cookie-actions">
        <button id="cookieDecline">Decline</button>
        <button id="cookieAccept">Accept</button>
      </div>
    </div>`;

  const mount = document.getElementById('footer-mount');
  if (mount) mount.innerHTML = FOOTER_HTML;

  /* ─── FOOTER CURTAIN ────────────────────────────────────
     The footer sits pinned under the page (CSS, position: sticky) and is
     uncovered as <main> scrolls away. This adds the drift (--curtain runs
     0 → 1 with how much of the footer is uncovered; style.css turns that
     into a small translate) and the classes that play the Fraktur letters.
     Without it the footer is static and the letters are simply there. */
  (function() {
    const bar = mount && mount.querySelector('.footer-bar');
    const page = document.querySelector('main');
    if (!bar || !page || !window.matchMedia) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let queued = false;
    function update() {
      queued = false;
      if (still.matches || getComputedStyle(bar).position !== 'sticky') {
        bar.style.removeProperty('--curtain');
        bar.classList.remove('curtain-on', 'is-open');
        return;
      }
      const h = bar.offsetHeight || 1;
      const open = (window.innerHeight - page.getBoundingClientRect().bottom) / h;
      bar.style.setProperty('--curtain', Math.max(0, Math.min(1, open)).toFixed(3));
      // The Fraktur letters play on their own clock: in once the footer is
      // mostly uncovered, reset once it is covered again.
      bar.classList.add('curtain-on');
      if (open > 0.6) bar.classList.add('is-open');
      else if (open < 0.1) bar.classList.remove('is-open');
    }
    function queue() {
      if (!queued) { queued = true; window.requestAnimationFrame(update); }
    }
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    window.addEventListener('load', queue);
    queue();
  })();

  /* ─── SCROLL REVEAL ─────────────────────────────────────
     Type, supporting text and media come in once as they enter the viewport.
     The look (easing, durations, distances, stagger) lives in style.css under
     "Scroll reveal". This only decides what animates and when.
     Rules: only elements that start below the first screen are hidden, so the
     hero headline and image paint immediately; reduced motion and no-JS show
     everything as is; each element animates once and is then left untouched. */
  const FX = {
    // containers that fade; the image/video inside does the scale settle
    media: '.case, .card, .cs-nav-media, .cs-media-full, .cs-grid > *, .cs-grid-3 > *, .cs-figrid > *, .cs-figrid-3 > *, .cs-slide, .lp-media > *',
    // boxes that are already an exact frame: scale the box itself
    frame: '.case-media, .card-media',
    // headlines and key text: split into words, revealed line by line
    type: 'h1, h2, .cs-tagline, .cs-pullquote blockquote, .intro-text',
    // supporting text: one block each
    block: '.cs-tags, .cs-desc, .cs-intro p, .cs-section-label, .cs-strategy-intro p, .cs-description, .cs-credits-cols, .cs-story-head, .cs-nav-dir, .cs-nav-name, .work-header, .intro-body p, .service-item, .statement, .contact-grid > *, .experience-item, .feature-item, .outside-block, .lp-h, .lp-item, .legal-block, h3',
    skip: '#nav-mount, footer, .cookie-consent, .ds-reveal, [data-fx-off]',
    maxGroup: 4,   // neighbours entering together stagger up to this many steps
    maxLines: 5,   // lines of one headline stagger up to this many steps
    settle: 2600   // ms after which the helper classes are removed again
  };

  function playVideos(el) {
    // Autoplay alone can leave a video paused on its first frame (looks like a
    // stuck poster). Explicitly play any video as it comes into view.
    el.querySelectorAll('video').forEach(v => {
      const p = v.play();
      if (p && p.catch) p.catch(() => {});
    });
  }

  // Wrap each word of a headline in a span without changing how it wraps.
  function splitWords(el) {
    const height = el.offsetHeight;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const texts = [];
    while (walker.nextNode()) texts.push(walker.currentNode);
    const words = [], joiners = [];
    let glued = false; // previous character was not a space: no line break allowed here
    texts.forEach(t => {
      const s = t.nodeValue;
      if (!/\S/.test(s)) { glued = false; return; }
      const frag = document.createDocumentFragment();
      s.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); glued = false; return; }
        // keep the break opportunity after a hyphen inside a word
        const pieces = [];
        let cur = '';
        for (let i = 0; i < part.length; i++) {
          cur += part[i];
          if (part[i] === '-' && cur.length > 1 && i < part.length - 1 && part[i + 1] !== '-') { pieces.push(cur); cur = ''; }
        }
        if (cur) pieces.push(cur);
        pieces.forEach((piece, j) => {
          if (j === 0 && glued) {
            // e.g. the comma after a link: a word joiner keeps it on the same line
            const wj = document.createTextNode('⁠');
            joiners.push(wj);
            frag.appendChild(wj);
          }
          const w = document.createElement('span');
          w.className = 'fx-w';
          w.textContent = piece;
          words.push(w);
          frag.appendChild(w);
        });
        glued = true;
      });
      t.parentNode.replaceChild(frag, t);
    });
    const undo = () => {
      words.forEach(w => { if (w.parentNode) w.parentNode.replaceChild(document.createTextNode(w.textContent), w); });
      joiners.forEach(j => { if (j.parentNode) j.parentNode.removeChild(j); });
      el.normalize();
    };
    // If wrapping changed the layout at all, give up on the split.
    if (!words.length || el.offsetHeight !== height) { undo(); return null; }
    // Same top edge means same line.
    let line = 0, last = null;
    const lines = words.map(w => {
      const top = w.getBoundingClientRect().top;
      if (last !== null && Math.abs(top - last) > 4) line++;
      last = top;
      return line;
    });
    words.forEach((w, i) => {
      w.style.setProperty('--fx-l', Math.min(lines[i], FX.maxLines));
      w.style.setProperty('--fx-k', (words.length > 1 ? i / (words.length - 1) : 0).toFixed(3));
    });
    return undo;
  }

  function initReveal() {
    const hasIO = 'IntersectionObserver' in window;
    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scope = document.querySelector('main') || document.body;
    const mediaEls = Array.from(scope.querySelectorAll(FX.media)).filter(el => !el.closest(FX.skip));
    if (!hasIO) return;

    const armed = new Map(); // element -> kind
    const disarm = (el) => {
      const kind = armed.get(el);
      if (!kind) return;
      armed.delete(el);
      el.classList.remove('fx-' + kind, 'fx-in', 'fx-split', 'fx-zoom');
      el.querySelectorAll('.fx-zoom').forEach(z => z.classList.remove('fx-zoom'));
      el.style.removeProperty('--fx-i');
    };

    // Pullquotes read in with scroll (style.css, "Pullquote read-in") where the
    // browser supports it; they then skip the normal entrance.
    if (!still && window.CSS && CSS.supports && CSS.supports('animation-timeline: view()')) {
      scope.querySelectorAll('.cs-pullquote blockquote').forEach(el => {
        if (el.closest(FX.skip)) return;
        try {
          if (splitWords(el)) { el.classList.add('fx-read'); el.setAttribute('data-fx-off', ''); }
        } catch (e) {}
      });
    }

    try {
      if (!still) {
        const vh = window.innerHeight;
        const arm = (selector, kind) => {
          scope.querySelectorAll(selector).forEach(el => {
            if (armed.has(el) || el.closest(FX.skip)) return;
            if (el.parentElement && el.parentElement.closest('.fx-media, .fx-type, .fx-block')) return;
            const r = el.getBoundingClientRect();
            // Anything on (or above) the first screen stays visible: no delay
            // for the headline or the largest image.
            if (r.top < vh || (r.width === 0 && r.height === 0)) return;
            if (kind === 'type' && el.querySelector('img, picture, video, svg, iframe')) kind = 'block';
            el.classList.add('fx-' + kind);
            armed.set(el, kind);
            if (kind === 'media') {
              const frame = el.matches(FX.frame) ? el : el.querySelector(FX.frame);
              if (el.matches('.cs-slide')) el.classList.add('fx-zoom');
              else if (frame) frame.classList.add('fx-zoom');
              else el.querySelectorAll('img, video, iframe, .yt-facade').forEach(m => {
                if (!m.closest('.yt-facade') || m.matches('.yt-facade')) m.classList.add('fx-zoom');
              });
            }
          });
        };
        arm(FX.media, 'media');
        arm(FX.type, 'type');
        arm(FX.block, 'block');
      }
    } catch (e) {
      Array.from(armed.keys()).forEach(disarm);
    }

    const reveal = (el, step) => {
      const kind = armed.get(el);
      if (!kind) return;
      let undo = null;
      try {
        el.style.setProperty('--fx-i', Math.min(step, FX.maxGroup));
        if (kind === 'type') {
          undo = splitWords(el);
          if (undo) {
            el.classList.add('fx-split');
          } else {
            // could not split cleanly: bring it in as one block instead
            el.classList.remove('fx-type');
            el.classList.add('fx-block');
            armed.set(el, 'block');
          }
        }
        void el.offsetWidth; // commit the start state before switching it on
        el.classList.add('fx-in');
      } catch (e) {
        if (undo) undo();
        disarm(el);
        return;
      }
      setTimeout(() => { if (undo) undo(); disarm(el); }, FX.settle);
    };

    const observer = new IntersectionObserver((entries) => {
      let step = 0;
      entries.forEach(entry => {
        const el = entry.target;
        if (!entry.isIntersecting) return;
        observer.unobserve(el);
        if (el.matches(FX.media)) playVideos(el);
        if (!armed.has(el)) return;
        // already scrolled past (anchor link, restored scroll, fast jump): just show it
        if (entry.boundingClientRect.bottom <= 0) disarm(el);
        else reveal(el, step++);
      });
      // The root reaches far above the viewport, so an element counts as soon
      // as its top is over the trigger line, 8% up from the bottom edge, even
      // if a jump carried it straight past the screen.
    }, { threshold: 0, rootMargin: '1000000px 0px -8% 0px' });

    const watched = new Set(mediaEls);
    armed.forEach((kind, el) => watched.add(el));
    watched.forEach(el => observer.observe(el));

    // At the very end of the page nothing can cross the trigger line any more:
    // bring in whatever is still waiting.
    const atEnd = () => {
      if (!armed.size) { window.removeEventListener('scroll', atEnd); return; }
      if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 4) return;
      let step = 0;
      Array.from(armed.keys()).forEach(el => {
        if (el.classList.contains('fx-in')) return;
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) { observer.unobserve(el); reveal(el, step++); }
      });
    };
    window.addEventListener('scroll', atEnd, { passive: true });
  }
  // Runs once the page's own scripts have built their grids, before first
  // paint where the browser allows, so below-the-fold content never flashes.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initReveal);
  else initReveal();

  /* ─── ARCHIVE PREVIEW ───────────────────────────────────
     On Work, hovering a project in the archive list shows its image beside
     the cursor. Mouse devices only. The images come from previews.json,
     written by build-next.js, and are fetched on the first hover. */
  (function() {
    const list = document.querySelector('.archive-section');
    const fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!list || !fine) return;
    let map = null, loading = false, box = null, img = null, current = '';
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, over = null, last = null;
    const load = () => {
      if (map || loading) return;
      loading = true;
      fetch('/previews.json').then(r => r.ok ? r.json() : {}).catch(() => ({}))
        .then(j => { map = j; if (over && last) show(over, last); }); // still hovering: show now
    };
    const place = () => {
      // ease toward the cursor so the image trails slightly
      x += (tx - x) * 0.18; y += (ty - y) * 0.18;
      box.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      raf = (Math.abs(tx - x) + Math.abs(ty - y) > 0.5 || box.classList.contains('is-on')) ? requestAnimationFrame(place) : 0;
    };
    const aim = (e) => {
      const w = box.offsetWidth, h = box.offsetHeight;
      // beside the cursor, but never on top of the name being hovered
      const clear = over ? over.getBoundingClientRect().right + 20 : 0;
      tx = Math.min(Math.max(e.clientX + 24, clear), window.innerWidth - w - 16);
      ty = Math.max(16, Math.min(e.clientY - h / 2, window.innerHeight - h - 16));
    };
    function show(a, e) {
      const src = map && map[a.getAttribute('href')];
      if (!src) return;
      if (!box) {
        box = document.createElement('div');
        box.className = 'fx-peek';
        box.setAttribute('aria-hidden', 'true');
        img = document.createElement('img');
        img.alt = '';
        box.appendChild(img);
        document.body.appendChild(box);
      }
      if (current !== src) { current = src; img.src = src; }
      aim(e);
      if (!box.classList.contains('is-on')) { x = tx; y = ty; }
      box.classList.add('is-on');
      if (!raf) raf = requestAnimationFrame(place);
    }
    list.addEventListener('mouseover', (e) => {
      const a = e.target.closest && e.target.closest('.ar-client a[href^="/"]');
      if (!a) return;
      over = a; last = e;
      load();
      show(a, e);
    });
    list.addEventListener('mousemove', (e) => {
      last = e;
      if (box && box.classList.contains('is-on')) aim(e);
    });
    list.addEventListener('mouseout', (e) => {
      const a = e.target.closest && e.target.closest('.ar-client a');
      if (!a || a.contains(e.relatedTarget)) return;
      over = null;
      if (box) box.classList.remove('is-on');
    });
    list.addEventListener('pointerenter', load, { once: true });
  })();

  /* ─── PAGE TRANSITION: CARD TO HERO ─────────────────────
     The cross-fade between pages is CSS only (style.css, "Page transitions").
     This tags the image of the project card being clicked, so the browser
     can grow it into the hero of the case page it opens. */
  document.addEventListener('click', (e) => {
    const any = e.target.closest && e.target.closest('a[href]');
    if (!any) return;
    // A name may exist only once per page. This page's own hero gives its
    // name up when another image takes it, or when it is off screen (it
    // would otherwise fly in from far outside the viewport).
    const hero = document.querySelector('main > .cs-header + .cs-media-full > :first-child');
    const link = any.closest('a.case, a.card, a.cs-nav-item');
    const media = link && link.querySelector('.case-media, .card-media, .cs-nav-media');
    document.querySelectorAll('[data-fx-hero]').forEach(el => {
      el.style.removeProperty('view-transition-name');
      el.removeAttribute('data-fx-hero');
    });
    if (hero) {
      const r = hero.getBoundingClientRect();
      const off = r.bottom <= 0 || r.top >= window.innerHeight;
      if (media || off) hero.style.setProperty('view-transition-name', 'none');
      else hero.style.removeProperty('view-transition-name');
    }
    if (!media) return;
    media.style.setProperty('view-transition-name', 'fx-hero');
    media.setAttribute('data-fx-hero', '');
  }, true);

  /* ─── VIDEO LAZY-LOAD ─────────────────────────────────── */
  /* Loads <video data-lazy> sources only when near the viewport.
     Source URLs live in data-src; swapped to src on intersection.
     Videos using a plain src= keep working untouched. */
  function initVideoLazy() {
    const vids = document.querySelectorAll('video[data-lazy]');
    if (!vids.length) return;
    const load = (video) => {
      if (video.dataset.loaded) return;
      video.dataset.loaded = '1';
      video.querySelectorAll('source[data-src]').forEach(s => {
        s.src = s.dataset.src;
      });
      // iOS Safari only autoplays when muted is set as a property, not just the attribute
      if (video.hasAttribute('muted')) { video.muted = true; video.defaultMuted = true; }
      video.playsInline = true;
      video.load();
      // autoplay videos resume once buffered; ignore promise rejection
      const p = video.play();
      if (p && p.catch) p.catch(() => {});
    };
    if (!('IntersectionObserver' in window)) { vids.forEach(load); return; }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          load(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '600px 0px' });
    vids.forEach(v => observer.observe(v));
  }
  window.addEventListener('load', () => setTimeout(initVideoLazy, 50));

  /* ─── COOKIE CONSENT + GA ───────────────────────────────── */
  const GA_ID = 'G-QGPYRWBXZ9';
  function loadGA() {
    if (window.gaLoaded) return;
    window.gaLoaded = true;
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    function gtag(){ dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('js', new Date());
    gtag('config', GA_ID);
  }
  function resetConsent() {
    localStorage.removeItem('cookie-consent');
    const banner = document.getElementById('cookieConsent');
    if (banner) {
      banner.classList.add('visible');
      document.getElementById('cookieAccept').onclick = () => {
        localStorage.setItem('cookie-consent', 'accepted');
        banner.classList.remove('visible');
        loadGA();
      };
      document.getElementById('cookieDecline').onclick = () => {
        localStorage.setItem('cookie-consent', 'declined');
        banner.classList.remove('visible');
      };
    }
  }
  window.resetConsent = resetConsent;

  const consent = localStorage.getItem('cookie-consent');
  if (consent === 'accepted') {
    loadGA();
  } else if (consent !== 'declined') {
    const banner = document.getElementById('cookieConsent');
    if (banner) {
      requestAnimationFrame(() => banner.classList.add('visible'));
      document.getElementById('cookieAccept').addEventListener('click', () => {
        localStorage.setItem('cookie-consent', 'accepted');
        banner.classList.remove('visible');
        loadGA();
      });
      document.getElementById('cookieDecline').addEventListener('click', () => {
        localStorage.setItem('cookie-consent', 'declined');
        banner.classList.remove('visible');
      });
    }
  }
})();
