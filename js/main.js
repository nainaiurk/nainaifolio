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
    document.querySelector('meta[name="theme-color"]').content = root.dataset.theme === 'light' ? '#f6f7f5' : '#090b0a';
    window.dispatchEvent(new Event('themechange'));
  });

  // Hero
  const h = d.hero;
  $('heroRole').textContent = h.role;
  $('heroHeadline').textContent = h.headline;
  $('heroSummary').textContent = h.summary;
  $('heroName').textContent = h.name;
  $('heroLab').textContent = h.lab;
  $('heroImage').src = h.image;
  $('cvAcademic').href = h.academicCvUrl;
  $('cvTabular').href = h.tabularCvUrl;
  $('heroSocials').innerHTML = h.socials.map(s =>
    `<a class="icon-btn" href="${s.url}" ${ext} aria-label="${s.platform}" title="${s.platform}">${icon(s.icon, 18)}</a>`).join('');
  $('heroStats').innerHTML = h.stats.map(s =>
    `<div class="stat"><span class="stat-v">${s.value}</span><span class="stat-l">${s.label}</span></div>`).join('');

  // Serial console: boot log typed out once
  const con = $('console');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stamp = i => `[00:00:00.${String(4 + i * 7).padStart(3, '0')}]`;
  const lines = h.bootLog.map((l, i) => i === 0 ? l : `${stamp(i)} ${l}`);
  function renderLine(l) {
    if (l.startsWith('***')) return `<span class="c-boot">${l}</span>`;
    const m = l.match(/^(\[[^\]]+\]) (\S+)(\s+)(.*)$/);
    return m ? `<span class="c-ts">${m[1]}</span> <span class="c-key">${m[2]}</span>${m[3]}${m[4]}` : l;
  }
  const prompt = '<span class="c-prompt">uart:~$ </span><span class="cursor"></span>';
  if (reduce) {
    con.innerHTML = lines.map(renderLine).join('\n') + '\n' + prompt;
  } else {
    let i = 0;
    con.innerHTML = prompt;
    const tick = () => {
      if (i >= lines.length) return;
      i++;
      con.innerHTML = lines.slice(0, i).map(renderLine).join('\n') + '\n' + prompt;
      setTimeout(tick, i === 1 ? 420 : 160 + Math.random() * 140);
    };
    setTimeout(tick, 500);
  }

  // About
  $('aboutText').innerHTML = d.introduction.paragraphs.map(p => `<p>${p}</p>`).join('');
  $('focusList').innerHTML = d.expertiseAreas.map((a, i) => `
    <article class="focus-item" data-reveal style="--i:${i}">
      <span class="focus-icon">${icon(a.icon, 18)}</span>
      <h3>${a.label}</h3>
      <p>${a.description}</p>
    </article>`).join('');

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

  const pm = $('projectModal');
  function openProject(i) {
    const p = d.projects[i];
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
      `<button type="button" aria-label="Image ${k + 1}"><img src="${src}" alt="" loading="lazy"></button>`).join('') : '';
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
    pm.showModal();
  }
  $('projectList').addEventListener('click', e => {
    const b = e.target.closest('[data-project]');
    if (b) openProject(+b.dataset.project);
  });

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
      <ul class="chips">${items.map(s => `<li>${s.label}</li>`).join('')}</ul>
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
    { icon: 'phone', label: 'Phone', value: c.phone, url: `tel:${c.phone}` },
    { icon: 'message', label: 'WhatsApp', value: c.whatsapp, url: `https://wa.me/${c.whatsapp.replace(/\+/g, '')}` },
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
      if (en.isIntersecting) navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach(s => spy.observe(s));

  // One entrance per element: short fade and rise
  if (!reduce && 'IntersectionObserver' in window) {
    root.classList.add('js-reveal');
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el));
  }
})();
