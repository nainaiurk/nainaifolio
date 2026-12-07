// Renders the portfolio from portfolioData and wires up interactions.
(function () {
  const d = portfolioData;
  const $ = id => document.getElementById(id);
  const ext = 'target="_blank" rel="noopener"';

  // Icons declared in markup
  function hydrateIcons(root = document) {
    root.querySelectorAll('[data-icon]').forEach(el => {
      const name = el.dataset.icon === 'theme' ? themeIcon() : el.dataset.icon;
      el.innerHTML = icon(name, el.classList.contains('chev') ? 14 : 18);
    });
  }

  // Theme
  const root = document.documentElement;
  function themeIcon() { return root.dataset.theme === 'light' ? 'moon' : 'sun'; }
  $('themeToggle').addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('theme', root.dataset.theme);
    $('themeToggle').innerHTML = icon(themeIcon(), 18);
    document.querySelector('meta[name="theme-color"]').content = root.dataset.theme === 'light' ? '#f6f7f5' : '#07110d';
    window.dispatchEvent(new Event('themechange'));
  });

  // Hero
  const h = d.hero;
  $('heroRole').textContent = h.role;
  $('heroHeadline').textContent = h.headline;
  $('heroName').textContent = h.name;
  $('heroHandle').textContent = 'nainaiurk@bench';
  $('heroLab').textContent = h.tagline;
  $('heroImage').src = h.image;
  $('cvAcademic').href = h.academicCvUrl;
  $('cvTabular').href = h.tabularCvUrl;
  $('heroSocials').innerHTML = h.socials.map(s =>
    `<a class="social" href="${s.url}" ${ext}>${icon(s.icon, 16)}<span>${s.platform}</span>${icon('arrow-up-right', 14)}</a>`).join('');

  // Terminal: types a short session, then decodes a live SPI bus
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const con = $('console');
  const PS = '<span class="c-prompt">$</span> ';
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // Logic analyzer: SPI transactions (CS, SCK, MOSI) generated tick by tick and decoded
  const spi = (() => {
    const cmds = [0x9F, 0x03, 0x0B, 0x06, 0x05, 0x02, 0x20, 0xAB];
    let queue = [], frames = 0;
    const hex = v => '0x' + v.toString(16).toUpperCase().padStart(2, '0');
    function transaction() {
      const bytes = [cmds[Math.floor(Math.random() * cmds.length)]];
      const extra = Math.floor(Math.random() * 3);
      for (let i = 0; i < extra; i++) bytes.push(Math.floor(Math.random() * 256));
      const idle = 6 + Math.floor(Math.random() * 10);
      for (let i = 0; i < idle; i++) queue.push({ cs: 1, sck: 0, mosi: 0 });
      queue.push({ cs: 0, sck: 0, mosi: 0 }, { cs: 0, sck: 0, mosi: 0 });
      bytes.forEach((v, bi) => {
        for (let bit = 7; bit >= 0; bit--) {
          const d = (v >> bit) & 1;
          const first = bit === 7 ? { label: hex(v) } : {};
          queue.push({ cs: 0, sck: 0, mosi: d, ...first }, { cs: 0, sck: 1, mosi: d });
        }
        if (bi < bytes.length - 1) queue.push({ cs: 0, sck: 0, mosi: 0 }, { cs: 0, sck: 0, mosi: 0 });
      });
      queue.push({ cs: 0, sck: 0, mosi: 0 }, { cs: 1, sck: 0, mosi: 0, frameEnd: true });
    }
    return {
      get frames() { return frames; },
      next() {
        if (!queue.length) transaction();
        const t = queue.shift();
        if (t.frameEnd) frames++;
        return t;
      }
    };
  })();

  function startStream(host) {
    const TICK = 1 / 28;          // seconds per half clock
    const PX = 7;                 // pixels per tick
    const H = 112;
    host.innerHTML = `<span class="c-label">spi0 · mode 0 · logic analyzer</span><canvas class="c-strip" height="${H}"></canvas><span class="c-read"></span>`;
    const cv = host.querySelector('canvas'), readEl = host.querySelector('.c-read');
    const c2 = cv.getContext('2d');
    const css = getComputedStyle(document.documentElement);
    let W = 0, dpr = 1, N = 0, buf = [], frac = 0;
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      N = Math.ceil(W / PX) + 2;
      while (buf.length < N) buf.push(spi.next());
    };
    const lanes = [
      { key: 'cs', label: 'CS', y: 40 },
      { key: 'sck', label: 'SCK', y: 70 },
      { key: 'mosi', label: 'MOSI', y: 100 }
    ];
    const LABEL_W = 40, AMP = 14;
    let gutter = '', shown = -1;
    window.addEventListener('themechange', () => { gutter = ''; });
    const draw = () => {
      const sig = css.getPropertyValue('--signal').trim();
      const acc = css.getPropertyValue('--accent').trim();
      const muted = css.getPropertyValue('--muted').trim();
      const line = css.getPropertyValue('--line').trim();
      const text = css.getPropertyValue('--text').trim();
      c2.setTransform(dpr, 0, 0, dpr, 0, 0);
      c2.clearRect(0, 0, W, H);
      c2.font = '500 10px "Geist Mono", ui-monospace, monospace';
      c2.textBaseline = 'middle';
      const data = buf.slice(-N);
      const x0 = LABEL_W - frac * PX;
      // tick grid
      c2.fillStyle = line;
      for (let i = 0; i < data.length; i += 4) c2.fillRect(Math.round(x0 + i * PX) + 0.5, 28, 1, H - 28);
      // decoded bytes on top
      data.forEach((t, i) => {
        if (!t.label) return;
        const bx = x0 + i * PX, bw = 16 * PX - 2;
        if (bx + bw < LABEL_W) return;
        c2.strokeStyle = acc; c2.lineWidth = 1;
        c2.beginPath(); c2.roundRect ? c2.roundRect(bx + 0.5, 6.5, bw, 16, 4) : c2.rect(bx + 0.5, 6.5, bw, 16); c2.stroke();
        c2.fillStyle = text; c2.fillText(t.label, bx + bw / 2 - 14, 15);
      });
      for (const l of lanes) {
        c2.strokeStyle = l.key === 'sck' ? muted : sig;
        c2.lineWidth = 1.5;
        c2.beginPath();
        data.forEach((t, i) => {
          const x = x0 + i * PX, y = l.y - t[l.key] * AMP;
          if (i === 0) c2.moveTo(x, y);
          else { const prev = l.y - data[i - 1][l.key] * AMP; if (prev !== y) c2.lineTo(x, prev); c2.lineTo(x, y); }
          c2.lineTo(x + PX, y);
        });
        c2.stroke();
      }
      // channel labels over a solid gutter
      c2.fillStyle = gutter || (gutter = getComputedStyle(con).backgroundColor);
      c2.fillRect(0, 0, LABEL_W - 4, H);
      c2.fillStyle = muted;
      for (const l of lanes) c2.fillText(l.label, 0, l.y - AMP / 2);
      if (spi.frames !== shown) { // touch the DOM only when the count changes
        shown = spi.frames;
        readEl.innerHTML = `<span class="c-key">frames</span> ${shown}  <span class="c-key">clk</span> 8 MHz  <span class="c-dim">decoded live</span>`;
      }
    };
    size();
    if (reduce) { draw(); return; }
    let visible = true, raf = 0, last = 0;
    const loop = now => {
      frac += Math.min(now - (last || now), 100) / 1000 / TICK; last = now;
      while (frac >= 1) { buf.push(spi.next()); frac -= 1; }
      if (buf.length > N * 3) buf = buf.slice(-N);
      draw();
      raf = requestAnimationFrame(loop);
    };
    const run = () => { cancelAnimationFrame(raf); last = 0; if (visible && !document.hidden) raf = requestAnimationFrame(loop); };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(host);
    document.addEventListener('visibilitychange', run);
    window.addEventListener('resize', () => { size(); draw(); });
    window.addEventListener('themechange', draw);
    run();
  }

  async function playTerminal() {
    const session = document.createElement('span');
    const live = document.createElement('span');
    live.className = 'c-live';
    con.append(session, live);
    let html = '';
    const cursor = '<span class="cursor"></span>';
    for (const step of h.terminal) {
      if (reduce) {
        html += PS + step.cmd + '\n' + (step.out ? `<span class="c-out">${step.out}</span>\n` : '');
        continue;
      }
      for (let i = 1; i <= step.cmd.length; i++) {
        session.innerHTML = html + PS + step.cmd.slice(0, i) + cursor;
        await sleep(14 + Math.random() * 20);
      }
      html += PS + step.cmd + '\n';
      session.innerHTML = html + cursor;
      await sleep(160);
      if (step.out) { html += `<span class="c-out">${step.out}</span>\n`; session.innerHTML = html + cursor; await sleep(260); }
    }
    session.innerHTML = html;
    startStream(live);
  }
  playTerminal();

  // About
  $('aboutText').innerHTML = d.introduction.paragraphs.map(p => `<p>${p}</p>`).join('');
  $('focusList').innerHTML = d.expertiseAreas.map((a, i) => `
    <article class="focus-item" data-reveal style="--i:${i}">
      ${ART[a.icon] ? `<div class="focus-art">${ART[a.icon]}</div>` : ''}
      <span class="focus-icon">${icon(a.icon, 18)}</span>
      <h3>${a.label}</h3>
      <p>${a.description}</p>
    </article>`).join('');
  // the drawings only animate while the cards are on screen
  const focusEl = $('focusList');
  new IntersectionObserver(([e]) => focusEl.classList.toggle('art-on', e.isIntersecting)).observe(focusEl);
  // the watch reads a heart rate that drifts a little
  const bpm = document.querySelector('.art-bpm');
  if (bpm && !reduce) {
    let v = 72;
    setInterval(() => {
      if (document.hidden || !focusEl.classList.contains('art-on')) return;
      v = Math.max(66, Math.min(78, v + Math.round(Math.random() * 4 - 2)));
      bpm.textContent = v;
    }, 1400);
  }

  // Timelines
  const link = (text, url) => url ? `<a href="${url}" ${ext}>${text}</a>` : text;
  function timelineItem({ title, org, orgUrl, period, place, logo, extra = '', highlights = [] }) {
    return `
      <li class="tl-item" data-reveal>
        <div class="tl-when mono">${period}</div>
        <div class="tl-body">
          <div class="tl-head">
            ${logo ? `<img class="tl-logo" src="${logo}" alt="" loading="lazy">` : '<span class="tl-logo tl-logo-empty" aria-hidden="true"></span>'}
            <div>
              <h3>${title}</h3>
              <p class="tl-org">${link(org, orgUrl)}${place ? ` <span class="dot-sep">·</span> ${place}` : ''}</p>
              ${extra}
            </div>
          </div>
          ${highlights.length ? `<ul class="ticks">${highlights.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
        </div>
      </li>`;
  }

  $('experienceList').innerHTML = d.experience.map(e => timelineItem({
    title: e.role, org: e.organization, orgUrl: e.organizationLink, period: e.period.replace(' - ', ' – '),
    place: e.location, logo: e.logo, highlights: e.highlights,
    extra: e.supervisor ? `<p class="tl-meta">Supervisor ${link(e.supervisor, e.professorLink)}</p>` : ''
  })).join('');

  $('educationList').innerHTML = d.education.map(e => timelineItem({
    title: e.degree, org: e.institution, orgUrl: e.institutionUrl, period: e.duration,
    place: e.location, logo: e.logo, extra: `<p class="tl-meta">${e.description}</p>`
  })).join('');

  $('leadershipList').innerHTML = d.leadership.map(e => timelineItem({
    title: link(e.title, e.titleUrl), org: e.organization, period: e.period.replace(' - ', ' – '),
    place: e.location, logo: e.logo, highlights: e.highlights
  })).join('');

  // Open source
  $('ossList').innerHTML = d.openSource.map(o => `
    <article class="oss-item" data-reveal>
      <div class="oss-top">
        <span class="mono oss-role">${o.role}</span>
        <h3>${o.name}</h3>
      </div>
      <p>${o.description}</p>
      <div class="link-row">
        <a class="text-link" href="${o.url}" ${ext}>${icon('github', 16)}${o.linkLabel}</a>
        ${o.extraUrl ? `<a class="text-link" href="${o.extraUrl}" ${ext}>${icon('arrow-up-right', 16)}${o.extraLabel}</a>` : ''}
      </div>
    </article>`).join('');

  // Projects
  function statusOf(remark) {
    const r = (remark || '').toLowerCase();
    if (r.includes('market') || r.includes('published')) return 'live';
    if (r.includes('ongoing') || r.includes('progress')) return 'wip';
    return 'done';
  }
  $('projectList').innerHTML = d.projects.map((p, i) => `
    <button class="project" type="button" data-project="${i}" data-reveal style="--i:${i % 3}">
      <span class="project-img"><img src="${p.imageUrl}" alt="" loading="lazy"></span>
      <span class="project-text">
        <span class="status mono" data-status="${statusOf(p.remark)}"><span class="status-dot"></span>${p.remark}</span>
        <span class="project-title">${p.title}</span>
        <span class="project-sub">${p.subtitle}</span>
      </span>
    </button>`).join('');

  document.querySelectorAll('.project-img img').forEach(img => {
    const done = () => img.classList.add('loaded');
    if (img.complete && img.naturalWidth) done(); else { img.addEventListener('load', done); img.addEventListener('error', done); }
  });

  const pm = $('projectModal');
  const slugOf = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const projectHash = i => '#project/' + slugOf(d.projects[i].title);
  let closingFromHistory = false;
  function openProject(i, push = true) {
    const p = d.projects[i];
    if (push && location.hash !== projectHash(i)) history.pushState(null, '', projectHash(i));
    const imgs = [...new Set([p.imageUrl, ...(p.images || [])])];
    $('pmStatus').innerHTML = `<span class="status" data-status="${statusOf(p.remark)}"><span class="status-dot"></span>${p.remark}</span>`;
    $('pmTitle').textContent = p.title;
    $('pmSubtitle').textContent = p.subtitle;
    $('pmDescription').textContent = p.description;
    $('pmAchievements').innerHTML = (p.achievements || []).map(a => `<li>${a}</li>`).join('');
    const setMain = (src, btn) => {
      $('pmImage').src = src;
      $('pmThumbs').querySelectorAll('button').forEach(b => b.setAttribute('aria-current', b === btn));
    };
    $('pmThumbs').innerHTML = imgs.length > 1 ? imgs.map((src, k) =>
      `<button type="button" aria-label="${p.title}, photo ${k + 1} of ${imgs.length}"><img src="${src}" alt="" loading="lazy"></button>`).join('') : '';
    $('pmThumbs').querySelectorAll('button').forEach((b, k) => b.addEventListener('click', () => setMain(imgs[k], b)));
    setMain(imgs[0], $('pmThumbs').querySelector('button'));
    $('pmImage').alt = p.title;
    const links = [];
    if (p.documentationUrl) links.push(`<a class="btn btn-secondary btn-sm" href="${p.documentationUrl}" ${ext}>${icon(p.documentationUrl.includes('github') ? 'github' : 'file', 16)}${p.documentationUrl.includes('github') ? 'Source' : 'Documentation'}</a>`);
    if (p.videoUrl) links.push(`<a class="btn btn-secondary btn-sm" href="${p.videoUrl}" ${ext}>${icon('play', 16)}Video</a>`);
    (p.otherLinks || []).forEach(u => {
      const label = u.includes('platformio') ? 'PlatformIO' : u.includes('github') ? u.split('/').slice(-1)[0].replace('.git', '') : 'Link';
      links.push(`<a class="btn btn-secondary btn-sm" href="${u}" ${ext}>${icon('arrow-up-right', 16)}${label}</a>`);
    });
    $('pmLinks').innerHTML = links.join('');
    if (!pm.open) pm.showModal();
  }
  $('projectList').addEventListener('click', e => {
    const b = e.target.closest('[data-project]');
    if (b) openProject(+b.dataset.project);
  });
  const projectFromHash = () => d.projects.findIndex((_, i) => projectHash(i) === location.hash);
  pm.addEventListener('close', () => {
    if (!closingFromHistory && location.hash.startsWith('#project/')) history.pushState(null, '', '#projects');
    closingFromHistory = false;
  });
  window.addEventListener('popstate', () => {
    const i = projectFromHash();
    if (i >= 0) openProject(i, false);
    else if (pm.open) { closingFromHistory = true; pm.close(); }
  });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#project/"]');
    if (!a) return;
    const i = d.projects.findIndex((_, k) => projectHash(k) === a.getAttribute('href'));
    if (i >= 0) { e.preventDefault(); openProject(i); }
  });
  window.addEventListener('load', () => { const i = projectFromHash(); if (i >= 0) openProject(i, false); });

  // Publications
  const pubs = [...d.publications.peerReviewed, ...d.publications.additional];
  const conf = pubs.filter(p => p.type === 'Conference').length;
  const jour = pubs.filter(p => p.type === 'Journal').length;
  $('pubCount').textContent = `${conf} conference papers, ${jour} journal article${jour === 1 ? '' : 's'}`;
  const me = s => s.replace(/N\. Rakhaine/g, '<span class="me">N. Rakhaine</span>');
  $('pubList').innerHTML = pubs.sort((a, b) => b.year - a.year).map(p => `
    <li class="pub" data-reveal>
      <div class="pub-year mono">${p.year}</div>
      <div>
        <a class="pub-title" href="${p.link}" ${ext}>${p.title}</a>
        <p class="pub-authors">${me(p.authors)}</p>
        <p class="pub-venue"><span class="mono pub-type">${p.type}</span>${p.venue}</p>
      </div>
    </li>`).join('');

  // Skills
  $('skillList').innerHTML = Object.entries(d.skills).map(([group, items]) => `
    <div class="skill-group" data-reveal>
      <h3 class="label mono">${group}</h3>
      <ul class="chips">${items.map(s => `<li>${skillLogo(s.label)}${s.label}</li>`).join('')}</ul>
    </div>`).join('');

  // Awards
  $('awardList').innerHTML = d.awards.map((a, i) => `
    <button class="award" type="button" data-award="${i}" data-reveal style="--i:${i % 3}">
      <span class="award-img"><img src="${a.thumbnailUrl}" alt="" loading="lazy"></span>
      <span class="award-text">
        <span class="mono award-meta">${a.date} · ${a.issuer}</span>
        <span class="award-title">${a.title}</span>
        <span class="award-sub">${a.highlights}</span>
      </span>
    </button>`).join('');
  const am = $('awardModal');
  $('awardList').addEventListener('click', e => {
    const b = e.target.closest('[data-award]');
    if (!b) return;
    const a = d.awards[+b.dataset.award];
    $('amImage').src = a.fullImageUrl || a.thumbnailUrl;
    $('amImage').alt = a.title;
    $('amMeta').textContent = `${a.date} · ${a.issuer}`;
    $('amTitle').textContent = a.title;
    $('amText').textContent = a.highlights;
    $('amLinks').innerHTML = a.credentialUrl ? `<a class="btn btn-secondary btn-sm" href="${a.credentialUrl}" ${ext}>${icon('arrow-up-right', 16)}View credential</a>` : '';
    am.showModal();
  });

  // Modals: close on button, backdrop click, Escape is native
  document.querySelectorAll('dialog').forEach(dlg => {
    dlg.addEventListener('click', e => {
      if (e.target === dlg || e.target.closest('[data-close]')) dlg.close();
    });
  });

  // Contact
  const c = d.contact;
  const rows = [
    { icon: 'mail', label: 'Email', value: c.email, url: `mailto:${c.email}`, primary: true },
    { icon: 'linkedin', label: 'LinkedIn', value: '/in/nainaiu-rakhaine', url: c.linkedin },
    { icon: 'github', label: 'GitHub', value: '@nainaiurk', url: 'https://github.com/nainaiurk' },
    { icon: 'scholar', label: 'Google Scholar', value: 'Publications', url: h.socials.find(s => s.icon === 'scholar').url },
    { icon: 'message', label: 'WhatsApp', value: c.whatsapp, url: c.whatsappUrl },
    { icon: 'message', label: 'WeChat', value: c.wechat },
    { icon: 'pin', label: 'Based in', value: c.location }
  ];
  $('contactList').innerHTML = rows.map(r => {
    const inner = `<span class="ct-icon">${icon(r.icon, 18)}</span><span class="ct-label">${r.label}</span><span class="ct-value mono">${r.value}</span>${r.url ? `<span class="ct-arrow">${icon('arrow-up-right', 16)}</span>` : ''}`;
    return r.url
      ? `<a class="ct-row${r.primary ? ' ct-primary' : ''}" href="${r.url}" ${r.url.startsWith('http') ? ext : ''}>${inner}</a>`
      : `<div class="ct-row">${inner}</div>`;
  }).join('');

  hydrateIcons();

  // CV menu
  const cvToggle = $('cvToggle'), cvWrap = $('cvWrap');
  cvToggle.addEventListener('click', () => {
    const open = cvWrap.classList.toggle('open');
    cvToggle.setAttribute('aria-expanded', open);
  });
  document.addEventListener('click', e => {
    if (!cvWrap.contains(e.target)) { cvWrap.classList.remove('open'); cvToggle.setAttribute('aria-expanded', false); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { cvWrap.classList.remove('open'); cvToggle.setAttribute('aria-expanded', false); }
  });

  // Mobile menu
  const menuBtn = $('menuBtn'), nav = $('nav');
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('menu-open');
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.innerHTML = icon(open ? 'x' : 'menu', 18);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('menu-open')) {
      nav.classList.remove('menu-open'); menuBtn.setAttribute('aria-expanded', false);
      menuBtn.innerHTML = icon('menu', 18); menuBtn.focus();
    }
  });
  $('navLinks').addEventListener('click', e => {
    if (e.target.closest('a')) { nav.classList.remove('menu-open'); menuBtn.setAttribute('aria-expanded', false); menuBtn.innerHTML = icon('menu', 18); }
  });

  // Nav: hairline once scrolled, active section
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  const navLinks = [...document.querySelectorAll('.nav-links a')];
  const spy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const id = en.target.id;
      navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
      // Keep the address bar on the section in view; replaceState adds no
      // history entries and doesn't scroll. The top of the page has no hash.
      const hash = id === 'top' ? '' : '#' + id;
      if (location.hash !== hash) history.replaceState(null, '', location.pathname + location.search + hash);
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach(s => spy.observe(s));

  // One entrance per element: short fade and rise
  if (!reduce && 'IntersectionObserver' in window) {
    root.classList.add('js-reveal');
    const io = new IntersectionObserver(entries => {
      // stagger whatever arrives together, in page order, so cards stack in one after another
      entries.filter(en => en.isIntersecting)
        .sort((a, b) => a.target.compareDocumentPosition(b.target) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)
        .forEach((en, k) => {
          const el = en.target, delay = Math.min(k, 8) * 110;
          el.style.transitionDelay = delay + 'ms';
          el.style.setProperty('--settle', delay + 600 + 'ms');
          el.classList.add('in'); io.unobserve(el);
          setTimeout(() => { el.style.transitionDelay = ''; }, delay + 1000);
        });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el));
  }
})();
