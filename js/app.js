/* =========================================================
   TaskFlow Pro — app.js
   App shell (sidebar/topbar), icons, toast, modal, menu,
   theme, demo auth helpers.
   ========================================================= */
(function () {
  const TF = window.TF;
  const esc = TF.esc;

  /* ---------- Icons (Feather-style, inline SVG) ---------- */
  const P = {
    home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    'check-square': '<polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    list: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>',
    sun: '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.2" y1="4.2" x2="5.6" y2="5.6"/><line x1="18.4" y1="18.4" x2="19.8" y2="19.8"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.2" y1="19.8" x2="5.6" y2="18.4"/><line x1="18.4" y1="5.6" x2="19.8" y2="4.2"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    alert: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
    folder: '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.7" y2="16.7"/>',
    menu: '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6M9 6V4h6v2"/>',
    undo: '<polyline points="1 4 1 10 7 10"/><path d="M3.5 15a9 9 0 1 0 2.1-9.4L1 10"/>',
    left: '<polyline points="15 18 9 12 15 6"/>',
    right: '<polyline points="9 18 15 12 9 6"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
    more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    refresh: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.500 9a9 9 0 0 1 14.800-3.400L23 10M1 14l4.700 4.400A9 9 0 0 0 20.500 15"/>'
  };
  TF.icon = (n, size) => '<svg class="i" width="' + (size || 18) + '" height="' + (size || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || P.info) + '</svg>';
  const I = TF.icon;
  TF.logo = (s) => '<svg width="' + (s || 32) + '" height="' + (s || 32) + '" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#7655D9"/><path d="M9 16.5l4.5 4.5L23 11" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="24" r="3" fill="#9274F2"/></svg>';

  /* ---------- Small UI helpers ---------- */
  TF.initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  TF.avatar = (u, size) => '<span class="avatar" style="width:' + (size || 36) + 'px;height:' + (size || 36) + 'px;background:' + esc((u && u.avatarColor) || '#7655D9') + ';font-size:' + Math.round((size || 36) * .38) + 'px">' + esc(TF.initials(u && u.name)) + '</span>';
  TF.pageHead = (title, sub, actions) => '<div class="page-head"><div><h1>' + esc(title) + '</h1>' + (sub ? '<p class="muted">' + sub + '</p>' : '') + '</div>' + (actions ? '<div class="page-actions">' + actions + '</div>' : '') + '</div>';
  TF.empty = (icon, title, text, action) => '<div class="empty"><div class="empty-ic">' + I(icon, 28) + '</div><h3>' + esc(title) + '</h3><p class="muted">' + (text || '') + '</p>' + (action || '') + '</div>';
  TF.skeleton = n => Array.from({ length: n || 3 }, () => '<div class="skeleton sk-card"></div>').join('');
  TF.cats = {
    all() { return TF.db.get('categories'); },
    get(id) { return TF.cats.all().find(c => c.id === id); },
    name(id) { const c = TF.cats.get(id); return c ? c.name : 'Uncategorised'; },
    color(id) { const c = TF.cats.get(id); return c ? c.color : '#8B87A0'; }
  };

  /* ---------- Theme (light / dark / system) ---------- */
  TF.theme = {
    init() { TF.theme.apply(TF.prefs.get().theme); },
    apply(mode) {
      const dark = mode === 'dark' || (mode === 'system' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
      const b = document.getElementById('theme-btn'); if (b) { b.innerHTML = I(dark ? 'sun' : 'moon'); b.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode'); }
    },
    toggle() { const dark = document.documentElement.dataset.theme === 'dark'; TF.prefs.set({ theme: dark ? 'light' : 'dark' }); TF.theme.apply(dark ? 'light' : 'dark'); }
  };

  /* ---------- Toast ---------- */
  TF.toast = (msg, type, opts) => {
    let box = document.getElementById('toasts');
    if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.className = 'toasts'; box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    const t = document.createElement('div'); type = type || 'success';
    t.className = 'toast ' + type;
    t.innerHTML = '<span class="toast-ic">' + I(type === 'error' ? 'alert' : type === 'info' ? 'info' : 'check', 16) + '</span><span class="toast-msg">' + esc(msg) + '</span>' +
      (opts && opts.action ? '<button class="toast-act">' + esc(opts.action.label) + '</button>' : '') + '<button class="toast-x" aria-label="Dismiss">' + I('x', 14) + '</button>';
    box.appendChild(t);
    const kill = () => { t.classList.add('out'); setTimeout(() => t.remove(), 220); };
    t.querySelector('.toast-x').onclick = kill;
    if (opts && opts.action) t.querySelector('.toast-act').onclick = () => { opts.action.onClick(); kill(); };
    setTimeout(kill, (opts && opts.ms) || 3600);
  };

  /* ---------- Modal ---------- */
  const modalStack = [];
  TF.modal = {
    open(o) {
      const prev = document.activeElement;
      const wrap = document.createElement('div'); wrap.className = 'modal-wrap';
      wrap.innerHTML = '<div class="modal-back"></div><div class="modal ' + (o.size || 'md') + '" role="dialog" aria-modal="true" aria-label="' + esc(o.title || 'Dialog') + '">' +
        '<div class="modal-head"><h2>' + esc(o.title || '') + '</h2><button class="icon-btn" data-close aria-label="Close">' + I('x') + '</button></div>' +
        '<div class="modal-body"></div>' + (o.footer ? '<div class="modal-foot"></div>' : '') + '</div>';
      const body = wrap.querySelector('.modal-body');
      body.innerHTML = o.body || '';
      if (o.footer) wrap.querySelector('.modal-foot').innerHTML = o.footer;
      document.body.appendChild(wrap); document.documentElement.classList.add('modal-open');
      const api = {
        el: wrap, body,
        close(result) {
          if (api.closed) return; api.closed = true;
          const i = modalStack.indexOf(api); if (i > -1) modalStack.splice(i, 1);
          wrap.classList.add('closing');
          setTimeout(() => { wrap.remove(); if (!modalStack.length) document.documentElement.classList.remove('modal-open'); }, TF.reducedMotion() ? 0 : 180);
          if (prev && prev.focus) try { prev.focus(); } catch (e) {}
          o.onClose && o.onClose(result);
        }
      };
      wrap.addEventListener('click', e => { if (e.target.classList.contains('modal-back') || e.target.closest('[data-close]')) api.close(); });
      modalStack.push(api);
      setTimeout(() => { const f = wrap.querySelector('input:not([type=hidden]):not([type=checkbox]):not([type=radio]),textarea,select') || wrap.querySelector('.modal'); f && f.focus && f.focus(); }, 40);
      return api;
    },
    closeTop() { const m = modalStack[modalStack.length - 1]; if (m) { m.close(); return true; } return false; }
  };
  TF.confirm = o => new Promise(resolve => {
    let done = false;
    const m = TF.modal.open({
      title: o.title || 'Are you sure?', size: 'sm',
      body: '<p class="confirm-text">' + (o.message || '') + '</p>',
      footer: '<button class="btn btn-ghost" data-close>Cancel</button><button class="btn ' + (o.danger ? 'btn-danger' : 'btn-primary') + '" data-ok>' + esc(o.confirmText || 'Confirm') + '</button>',
      onClose: () => { if (!done) resolve(false); }
    });
    m.el.querySelector('[data-ok]').onclick = () => { done = true; resolve(true); m.close(); };
  });

  /* ---------- Dropdown menu ---------- */
  let openMenu = null;
  function closeMenu() { if (openMenu) { openMenu.el.remove(); document.removeEventListener('mousedown', openMenu.out, true); window.removeEventListener('resize', closeMenu); openMenu = null; } }
  TF.menu = (anchor, items) => {
    closeMenu();
    const m = document.createElement('div'); m.className = 'menu'; m.setAttribute('role', 'menu');
    m.innerHTML = items.map((it, i) => it.divider ? '<div class="menu-sep"></div>' :
      '<button class="menu-item ' + (it.danger ? 'danger' : '') + '" role="menuitem" data-i="' + i + '">' + (it.icon ? I(it.icon, 16) : '') + '<span>' + esc(it.label) + '</span></button>').join('');
    document.body.appendChild(m);
    const r = anchor.getBoundingClientRect(), mw = m.offsetWidth, mh = m.offsetHeight;
    let left = r.right - mw, top = r.bottom + 6;
    if (left < 8) left = Math.min(r.left, window.innerWidth - mw - 8);
    if (top + mh > window.innerHeight - 8) top = Math.max(8, r.top - mh - 6);
    m.style.left = left + 'px'; m.style.top = top + 'px';
    m.onclick = e => { const b = e.target.closest('[data-i]'); if (b) { const it = items[b.dataset.i]; closeMenu(); it.onClick && it.onClick(); } };
    const out = e => { if (!m.contains(e.target) && !anchor.contains(e.target)) closeMenu(); };
    document.addEventListener('mousedown', out, true); window.addEventListener('resize', closeMenu);
    openMenu = { el: m, out };
  };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (TF.modal.closeTop()) e.preventDefault(); closeMenu(); } });

  /* ---------- Demo authentication helpers (frontend only, NOT secure) ---------- */
  TF.auth = {
    session() { return TF.db.get('current'); },
    user() { const s = TF.auth.session(); return s && s.id ? TF.db.get('users').find(u => u.id === s.id) || null : null; },
    login(email, password) {
      const u = TF.db.get('users').find(x => x.email.toLowerCase() === String(email).trim().toLowerCase());
      if (!u || u.passHash !== TF.hash(password)) return { ok: false, error: 'Invalid email or password.' };
      TF.db.set('current', { id: u.id, name: u.name, email: u.email, loginAt: new Date().toISOString() });
      return { ok: true, user: u };
    },
    logout() { TF.db.remove('current'); location.href = TF.url('auth/login.html'); }
  };

  /* ---------- Navigation ---------- */
  const NAV = [
    { id: 'dashboard', label: 'Dashboard', icon: 'home', href: 'pages/dashboard.html' },
    { id: 'tasks', label: 'All Tasks', icon: 'list', href: 'pages/tasks.html' },
    { id: 'today', label: 'Today', icon: 'sun', href: 'pages/today.html' },
    { id: 'upcoming', label: 'Upcoming', icon: 'clock', href: 'pages/upcoming.html' },
    { id: 'completed', label: 'Completed', icon: 'check', href: 'pages/completed.html' },
    { id: 'calendar', label: 'Calendar', icon: 'calendar', href: 'pages/calendar.html' },
    { id: 'projects', label: 'Projects', icon: 'folder', href: 'pages/projects.html' },
    { id: 'settings', label: 'Settings', icon: 'user', href: 'pages/settings.html' }
  ];
  function currentNavId() { const p = document.body.dataset.page; return p === 'project-details' ? 'projects' : p; }

  function refreshBadges() {
    const today = TF.d.today();
    const overdue = TF.db.get('tasks').filter(t => t.status !== 'completed' && t.dueDate && t.dueDate < today).length;
    TF.$$('[data-badge]').forEach(el => { el.textContent = overdue > 99 ? '99+' : overdue; el.hidden = !overdue; el.title = overdue + ' overdue'; });
  }

  /* ---------- Shell ---------- */
  function buildShell(user) {
    const body = document.body, view = document.getElementById('view'), active = currentNavId();
    const shell = document.createElement('div'); shell.className = 'app';
    shell.innerHTML =
      '<aside class="sidebar" id="sidebar" aria-label="Main navigation">' +
        '<div class="sb-head"><a class="brand" href="' + TF.url('pages/dashboard.html') + '">' + TF.logo(32) + '<span class="brand-text">TaskFlow <b>Pro</b></span></a>' +
        '<button class="icon-btn sb-collapse" id="sb-collapse" aria-label="Collapse sidebar">' + I('left') + '</button></div>' +
        '<div class="sb-create"><button class="create-btn" id="sb-new" title="Create a new task">' + I('plus', 22) + '<span>Create task</span></button></div>' +
        '<nav class="sb-nav"><div class="sb-group">' + NAV.map(it =>
          '<a class="sb-link ' + (it.id === active ? 'active' : '') + '" href="' + TF.url(it.href) + '" title="' + esc(it.label) + '"' + (it.id === active ? ' aria-current="page"' : '') + '>' + I(it.icon, 18) + '<span class="sb-text">' + esc(it.label) + '</span>' +
          (it.id === 'tasks' ? '<span class="sb-badge" data-badge hidden></span>' : '') + '</a>').join('') + '</div></nav>' +
        '<div class="sb-foot"><div class="sb-user">' + TF.avatar(user, 36) + '<div class="sb-user-text"><b>' + esc(user.name) + '</b><span>' + esc(user.email) + '</span></div>' +
        '<button class="icon-btn" id="logout-btn" aria-label="Log out" title="Log out">' + I('logout') + '</button></div></div>' +
      '</aside><div class="scrim" id="scrim"></div>' +
      '<div class="main"><header class="topbar">' +
        '<button class="icon-btn menu-btn" id="menu-btn" aria-label="Open menu">' + I('menu', 22) + '</button>' +
        '<button class="search-trigger" id="search-trigger" aria-label="Search tasks">' + I('search') + '<span>Search tasks…</span></button>' +
        '<div class="topbar-actions"><button class="btn btn-primary btn-new" id="quick-new">' + I('plus') + '<span>New task</span></button>' +
        '<button class="icon-btn" id="theme-btn" aria-label="Toggle theme"></button>' +
        '<button class="avatar-btn" id="avatar-btn" aria-label="Account menu">' + TF.avatar(user, 34) + '</button></div></header>' +
      '<div class="content" id="content"></div></div>' +
      '<button class="fab" id="fab" aria-label="New task">' + I('plus', 24) + '</button>';
    body.prepend(shell);
    document.getElementById('content').appendChild(view);
    view.classList.add('view', 'page-enter');
    if (TF.prefs.get().sidebarCollapsed && window.innerWidth > 1024) shell.classList.add('collapsed');

    const sidebar = TF.$('#sidebar'), scrim = TF.$('#scrim');
    const setMenu = open => { sidebar.classList.toggle('open', open); scrim.classList.toggle('show', open); };
    const setCollapsed = c => { shell.classList.toggle('collapsed', c); const b = TF.$('#sb-collapse'); b.setAttribute('aria-label', c ? 'Expand sidebar' : 'Collapse sidebar'); b.title = b.getAttribute('aria-label'); TF.prefs.set({ sidebarCollapsed: c }); };
    TF.$('#menu-btn').onclick = () => { if (window.innerWidth > 1024) setCollapsed(!shell.classList.contains('collapsed')); else setMenu(true); };
    scrim.onclick = () => setMenu(false);
    TF.$$('.sb-link').forEach(a => a.addEventListener('click', () => setMenu(false)));
    TF.$('#sb-collapse').onclick = () => setCollapsed(!shell.classList.contains('collapsed'));
    TF.$('#logout-btn').onclick = () => TF.auth.logout();
    TF.$('#theme-btn').onclick = TF.theme.toggle; TF.theme.apply(TF.prefs.get().theme);
    // Search: on the task list pages focus the search box, otherwise open All Tasks with search focused.
    TF.$('#search-trigger').onclick = () => { const q = document.getElementById('t-q'); if (q) q.focus(); else location.href = TF.url('pages/tasks.html?search=1'); };
    const newTask = () => { setMenu(false); TF.tasks.openForm(); };
    TF.$('#quick-new').onclick = newTask; TF.$('#sb-new').onclick = newTask; TF.$('#fab').onclick = newTask;
    TF.$('#avatar-btn').onclick = e => TF.menu(e.currentTarget, [
      { label: 'Settings', icon: 'user', onClick: () => location.href = TF.url('pages/settings.html') },
      { divider: true }, { label: 'Log out', icon: 'logout', danger: true, onClick: () => TF.auth.logout() }]);
    TF.on('tasks:changed', refreshBadges);
  }

  /* ---------- Boot ---------- */
  async function boot() {
    const b = document.body, mode = b.dataset.shell || 'app';
    TF.theme.init();
    if (mode === 'public') return true;
    await TF.seed.ensure();
    if (mode === 'auth') return true;

    const user = TF.auth.user();
    if (!user) {
      TF.db.remove('current');
      location.replace(TF.url('auth/login.html?next=' + encodeURIComponent(location.pathname + location.search)));
      return new Promise(() => {});
    }
    buildShell(user);
    refreshBadges();
    return true;
  }
  TF.ready = new Promise(res => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', res) : res()).then(boot);
  TF.ready.catch(e => console.error('Boot error', e));
})();
