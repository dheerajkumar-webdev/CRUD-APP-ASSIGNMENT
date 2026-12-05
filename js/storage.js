/* =========================================================
   TaskFlow Pro — storage.js
   LocalStorage wrapper, date helpers, preferences, event bus.
   NOTE: LocalStorage is NOT secure. Anyone can read/modify it.
   ========================================================= */
(function () {
  const TF = (window.TF = window.TF || {});

  TF.KEYS = {
    users: 'taskflow_users',
    tasks: 'taskflow_tasks',
    projects: 'taskflow_projects',
    categories: 'taskflow_categories',
    prefs: 'taskflow_preferences',
    current: 'taskflow_current_user'
  };
  const SHAPES = { users: 'array', tasks: 'array', projects: 'array', categories: 'array', prefs: 'object', current: 'object' };

  /* ---------- Event bus ---------- */
  const handlers = {};
  TF.on = (evt, fn) => { (handlers[evt] = handlers[evt] || []).push(fn); };
  TF.emit = (evt, data) => (handlers[evt] || []).forEach(fn => { try { fn(data); } catch (e) { console.error(e); } });

  /* ---------- Defaults ---------- */
  TF.defaultPrefs = () => ({ theme: 'light', sidebarCollapsed: false });
  function defaultFor(name) {
    if (name === 'prefs') return TF.defaultPrefs();
    if (name === 'current') return null;
    return [];
  }
  function shapeOk(name, v) {
    if (SHAPES[name] === 'array') return Array.isArray(v);
    return v && typeof v === 'object' && !Array.isArray(v);
  }

  /* ---------- Per-user workspaces ----------
     Tasks, projects and categories are stored per logged-in user. The demo user (U-1001) keeps the plain
     key names; every other user gets "<key>_<userId>". Users, preferences and the session are shared. */
  const SCOPED = ['tasks', 'projects', 'categories'];
  TF.DEMO_ID = 'U-1001';
  function currentId() { try { const c = JSON.parse(localStorage.getItem(TF.KEYS.current) || 'null'); return c && c.id ? c.id : null; } catch (e) { return null; } }
  function keyFor(name) {
    const base = TF.KEYS[name];
    if (SCOPED.indexOf(name) < 0) return base;
    const id = currentId();
    return !id || id === TF.DEMO_ID ? base : base + '_' + id;
  }
  TF.db = {
    has(name) {
      try {
        const raw = localStorage.getItem(keyFor(name));
        if (raw == null) return false;
        return shapeOk(name, JSON.parse(raw));
      } catch (e) { return false; }
    },
    get(name) {
      const key = keyFor(name);
      try {
        const raw = localStorage.getItem(key);
        if (raw != null) {
          const v = JSON.parse(raw);
          if (shapeOk(name, v)) return v;
          localStorage.removeItem(key); // wrong shape -> discard
        }
      } catch (e) {
        try { localStorage.removeItem(key); } catch (_) {} // invalid JSON -> discard
      }
      return defaultFor(name);
    },
    set(name, value) {
      try { localStorage.setItem(keyFor(name), JSON.stringify(value)); return true; }
      catch (e) { console.warn('Storage write failed', e); TF.toast && TF.toast('Could not save: storage is full or blocked.', 'error'); return false; }
    },
    remove(name) { try { localStorage.removeItem(keyFor(name)); } catch (e) {} },
    /** Remove only the current user's tasks / projects / categories. */
    clearWorkspace() { SCOPED.forEach(n => TF.db.remove(n)); }
  };

  window.addEventListener('storage', e => {
    if (e.key && e.key.indexOf('taskflow_') === 0) TF.emit('tasks:changed');
  });

  /* ---------- Preferences ---------- */
  TF.prefs = {
    get() { return Object.assign(TF.defaultPrefs(), TF.db.get('prefs')); },
    set(patch) { const next = Object.assign(TF.prefs.get(), patch); TF.db.set('prefs', next); return next; }
  };

  /* ---------- Date helpers (all dates are local 'YYYY-MM-DD') ---------- */
  const pad = n => String(n).padStart(2, '0');
  TF.d = {
    toStr(dt) { return dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate()); },
    parse(s) { const p = String(s).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); },
    today() { return TF.d.toStr(new Date()); },
    add(s, n) { const d = TF.d.parse(s); d.setDate(d.getDate() + n); return TF.d.toStr(d); },
    diff(a, b) { return Math.round((TF.d.parse(a) - TF.d.parse(b)) / 864e5); }, // a - b in days
    fmt(s, opt) { return s ? TF.d.parse(s).toLocaleDateString(undefined, opt || { day: 'numeric', month: 'short' }) : '—'; },
    fmtLong(s) { return TF.d.fmt(s, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); },
    fmtShort(s) { return TF.d.fmt(s, { day: 'numeric', month: 'short', year: 'numeric' }); },
    weekStart(s) { const d = TF.d.parse(s); const diff = (d.getDay() + 6) % 7; return TF.d.add(s, -diff); }, // weeks start on Monday
    monthStart(s) { return s.slice(0, 7) + '-01'; },
    addMonths(s, n) { const d = TF.d.parse(s); d.setDate(1); d.setMonth(d.getMonth() + n); return TF.d.toStr(d); },
    daysInMonth(s) { const d = TF.d.parse(s); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); },
    rel(s) {
      if (!s) return 'No date';
      const n = TF.d.diff(s, TF.d.today());
      if (n === 0) return 'Today'; if (n === 1) return 'Tomorrow'; if (n === -1) return 'Yesterday';
      if (n > 1 && n < 7) return 'In ' + n + ' days';
      if (n < -1 && n > -7) return Math.abs(n) + ' days ago';
      return TF.d.fmt(s);
    }
  };

  /* ---------- Misc helpers ---------- */
  TF.uid = (p) => (p || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  TF.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  TF.$ = (sel, root) => (root || document).querySelector(sel);
  TF.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  TF.debounce = (fn, ms) => { let t; return function () { const a = arguments, c = this; clearTimeout(t); t = setTimeout(() => fn.apply(c, a), ms || 200); }; };
  TF.hash = s => { let h = 5381; const str = 'tf-demo:' + s; for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0; return h.toString(16); }; // demo only, NOT secure
  TF.reducedMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  TF.plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  TF.url = p => (document.body.dataset.base || '') + p;
})();
