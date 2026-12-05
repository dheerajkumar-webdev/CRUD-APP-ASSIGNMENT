/* =========================================================
   TaskFlow Pro — fetch-data.js
   Uses native fetch() to load LOCAL JSON files (not a server/backend).
   After the first load, all changes are stored in LocalStorage only.
   ========================================================= */
(function () {
  const TF = window.TF;

  /* ---------- Loading / error overlay ---------- */
  TF.loader = {
    el() {
      let e = document.getElementById('tf-loader');
      if (!e) { e = document.createElement('div'); e.id = 'tf-loader'; e.className = 'loader-overlay'; document.body.appendChild(e); }
      return e;
    },
    show(msg) {
      this.el().innerHTML = '<div class="loader-card"><div class="spinner"></div><h3>' + TF.esc(msg || 'Loading…') + '</h3>' +
        '<div class="skeleton sk-line"></div><div class="skeleton sk-line short"></div></div>';
    },
    error(title, detail, retry) {
      const e = this.el();
      e.innerHTML = '<div class="loader-card error"><h3>' + TF.esc(title) + '</h3><p class="muted">' + TF.esc(detail) + '</p>' +
        (location.protocol === 'file:' ? '<p class="muted small">You opened this file directly (file://). Please run it with <b>VS Code Live Server</b> or another local HTTP server so fetch() can load the JSON files.</p>' : '') +
        '<button class="btn btn-primary" id="tf-retry">Retry</button></div>';
      document.getElementById('tf-retry').onclick = () => { this.show('Retrying…'); retry(); };
    },
    hide() { const e = document.getElementById('tf-loader'); if (e) e.remove(); }
  };

  /* ---------- fetch() wrapper ---------- */
  TF.data = {
    cache: {},
    async load(file) {
      if (TF.data.cache[file]) return TF.data.cache[file];
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      let res;
      try { res = await fetch(TF.url('data/' + file), { signal: ctrl.signal, cache: 'no-store' }); }
      catch (e) { throw new Error(e.name === 'AbortError' ? 'Request for ' + file + ' timed out.' : 'Could not load data/' + file + '. ' + e.message); }
      finally { clearTimeout(timer); }
      if (!res.ok) throw new Error('data/' + file + ' returned HTTP ' + res.status);
      let json;
      try { json = JSON.parse(await res.text()); } catch (e) { throw new Error('data/' + file + ' contains invalid JSON.'); }
      TF.data.cache[file] = json;
      return json;
    }
  };

  /* ---------- Seeding ---------- */
  const off = n => (n === undefined || n === null || n === '') ? '' : TF.d.add(TF.d.today(), n);
  const isoAt = (n, h) => { const d = new Date(); d.setDate(d.getDate() + n); d.setHours(h, 0, 0, 0); return d.toISOString(); };

  TF.seed = {
    needsData() { return ['tasks', 'projects', 'categories'].some(n => !TF.db.has(n)); },

    async fetchAll() {
      const [tasks, projects, categories] = await Promise.all([TF.data.load('tasks.json'), TF.data.load('projects.json'), TF.data.load('categories.json')]);
      if (!Array.isArray(tasks) || tasks.some(t => !t || typeof t.title !== 'string')) throw new Error('data/tasks.json has an invalid format.');
      if (!Array.isArray(projects)) throw new Error('data/projects.json has an invalid format.');
      if (!Array.isArray(categories)) throw new Error('data/categories.json has an invalid format.');
      return { tasks, projects, categories };
    },

    buildTasks(raw) {
      return raw.map((t, i) => ({
        id: t.id || 't_' + i, title: t.title, description: t.description || '',
        priority: ['low', 'medium', 'high'].indexOf(t.priority) >= 0 ? t.priority : 'medium',
        status: t.status === 'completed' ? 'completed' : 'todo',
        dueDate: off(t.dueOffset), category: t.category || '', projectId: t.project || '',
        createdAt: isoAt(-30 + i % 25, 9),
        completedAt: t.status === 'completed' ? isoAt(t.completedOffset == null ? 0 : t.completedOffset, 14) : ''
      }));
    },

    buildProjects(raw) {
      return raw.map((p, i) => ({
        id: p.id || 'p_' + i, name: p.name, description: p.description || '', color: p.color || '#7655D9',
        deadline: off(p.deadlineOffset), createdAt: isoAt(-40 + i, 9)
      }));
    },

    buildUsers() {
      return [{ id: TF.DEMO_ID, name: 'TaskFlow User', email: 'demo@taskflow.pro', passHash: TF.hash('Demo@123'), registeredAt: TF.d.today(), avatarColor: '#7655D9' }];
    },

    /** Make sure the data exists. Fetches JSON only when something is missing. */
    async ensure() {
      if (!TF.db.has('users')) TF.db.set('users', this.buildUsers());
      if (!TF.db.has('prefs')) TF.db.set('prefs', TF.defaultPrefs());
      cleanOldKeys();
      upgradeSampleData();
      if (!this.needsData()) return;
      TF.loader.show('Loading data…');
      const run = async () => {
        const data = await this.fetchAll();
        const who = TF.db.get('current'), isDemo = !who || !who.id || who.id === TF.DEMO_ID;
        // The demo user gets sample tasks and projects. New accounts start with an empty workspace.
        if (!TF.db.has('tasks')) TF.db.set('tasks', isDemo ? this.buildTasks(data.tasks) : []);
        if (!TF.db.has('projects')) TF.db.set('projects', isDemo ? this.buildProjects(data.projects) : []);
        if (!TF.db.has('categories')) TF.db.set('categories', data.categories);
      };
      await new Promise(resolve => {
        const attempt = () => run().then(() => { TF.loader.hide(); resolve(); }).catch(err => {
          console.error(err);
          TF.loader.error('Could not load data', err.message, attempt);
        });
        attempt();
      });
    },

    /** Reset the current user's workspace back to the starting data. */
    async reset() {
      TF.data.cache = {};
      TF.db.clearWorkspace();
      return this.ensure();
    }
  };

  /* When the sample data in data/*.json changes, refresh the sample account's workspace once
     (other accounts are never touched). */
  const DATA_VERSION = '2';
  function upgradeSampleData() {
    try {
      if (localStorage.getItem('taskflow_data_version') === DATA_VERSION) return;
      ['taskflow_tasks', 'taskflow_projects', 'taskflow_categories'].forEach(k => localStorage.removeItem(k));
      const users = TF.db.get('users'), u = users.find(x => x.id === TF.DEMO_ID);
      if (u && u.name === 'Demo User') { u.name = 'TaskFlow User'; TF.db.set('users', users); }
      const cur = TF.db.get('current');
      if (cur && cur.id === TF.DEMO_ID && cur.name === 'Demo User') { cur.name = 'TaskFlow User'; TF.db.set('current', cur); }
      localStorage.setItem('taskflow_data_version', DATA_VERSION);
    } catch (e) {}
  }

  /* Remove LocalStorage keys left behind by the older, bigger version of the app. */
  function cleanOldKeys() {
    try {
      const old = ['taskflow_focus_sessions', 'taskflow_achievements', 'taskflow_notifications', 'taskflow_activity'];
      Object.keys(localStorage).forEach(k => { if (old.some(o => k === o || k.indexOf(o + '_') === 0)) localStorage.removeItem(k); });
    } catch (e) {}
  }
})();
