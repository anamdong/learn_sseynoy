/* Shared navigation for the static app, reference, and creator workspace. */
(() => {
  const page = document.body.dataset.page || 'learn';
  const isApp = page === 'learn';
  const icon = name => `<img class="ui-icon" src="assets/icons/${name}.svg" alt="" width="24" height="24">`;
  const destinations = [
    ['learn', 'home', 'Learn', 'index.html#learn'],
    ['practice', 'practice', 'Practice', 'index.html#practice'],
    ['words', 'words', 'Dictionary', 'index.html#words'],
    ['guide', 'guide', 'Language guide', 'index.html#guide']
  ];
  const link = ([id, glyph, label, href]) => `<a href="${isApp ? '#' + id : href}" data-tab="${id}" ${!isApp && id === 'guide' && page === 'reference' ? 'class="active" aria-current="page"' : ''}>${icon(glyph)}<span class="nav-desktop-label">${label}</span><span class="nav-mobile-label">${id === 'words' ? 'Words' : id === 'guide' ? 'Guide' : label}</span></a>`;
  const header = document.querySelector('header');
  header.className = 'site-header';
  header.innerHTML = `<a class="logo" href="${isApp ? '#learn' : 'index.html#learn'}">Sseynoy.</a><a class="header-search" href="${isApp ? '#words' : 'index.html#words'}">${icon('search')}<span>Look up a word or character</span></a><span class="header-session" aria-live="polite"></span><div class="header-links"><a href="${isApp ? '#learn' : 'index.html#learn'}">Learning path</a><a href="sseynoy-about.html">Language guide</a></div><label class="language-control"><span class="sr-only">Language</span><select data-language-select aria-label="Language / 表示言語" translate="no"><option value="en" lang="en">English</option><option value="ja" lang="ja">日本語</option></select></label><button class="menu-toggle icon-button" type="button" aria-label="Open navigation menu" aria-haspopup="dialog"><span class="desktop-menu-icon">${icon('options')}</span><span class="mobile-menu-icon">${icon('menu')}</span></button>`;
  let nav = document.getElementById('nav');
  if (!nav) { nav = document.createElement('nav'); nav.id = 'nav'; document.body.append(nav); }
  nav.className = 'nav';
  nav.setAttribute('aria-label', 'Main navigation');
  nav.innerHTML = `<span class="sidebar-caption">Your workspace</span><div class="nav-items">${destinations.map(link).join('')}</div><div class="creator-nav"><span class="sidebar-caption">Creator tools</span><a href="curriculum-review.html" ${page === 'review' ? 'class="active" aria-current="page"' : ''}>${icon('pen')}Creator review</a></div><div class="sidebar-note"><strong>Your learning stays here.</strong><p>Progress is saved on this device.</p><div class="stats"><span id="xp">0 XP</span><span id="streak">0 days</span></div></div>`;
  if (!isApp) nav.querySelector('.stats').remove();
  const menu = document.createElement('dialog');
  menu.className = 'navigation-dialog';
  menu.setAttribute('aria-labelledby', 'menuTitle');
  menu.innerHTML = `<div class="dialog-heading"><h2 id="menuTitle">Your workspace</h2><button class="icon-button" type="button" aria-label="Close navigation menu">×</button></div><nav aria-label="More navigation">${destinations.map(link).join('')}<a href="sseynoy-about.html">${icon('guide')}Linguistic reference</a><a href="curriculum-review.html">${icon('pen')}Creator review</a><a href="learning-method.html">How learning works</a><a href="reading-system.html">Reading sources</a></nav><p class="muted">Your progress and review decisions are saved in this browser.</p>`;
  document.body.append(menu);
  header.querySelector('.menu-toggle').addEventListener('click', () => menu.showModal());
  menu.querySelector('button').addEventListener('click', () => menu.close());
  menu.addEventListener('click', event => { if (event.target === menu || event.target.closest('a')) menu.close(); });
  document.addEventListener('keydown', event => {
    const button = document.getElementById('continue');
    if (event.key === 'Enter' && document.body.classList.contains('in-session') && button && !event.target.closest('button,summary,a,dialog')) { event.preventDefault(); button.click(); }
  });
})();
