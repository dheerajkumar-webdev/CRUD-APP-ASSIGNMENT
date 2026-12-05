/* =========================================================
   TaskFlow Pro — tasks.js
   Task model + actions (shared by every page), task form,
   and the task list pages (All, Today, Upcoming, Completed).
   ========================================================= */
(function () {
  const TF = window.TF, esc = TF.esc, I = TF.icon;

  TF.PRIORITIES = {
    low: { label: 'Low', color: '#64748B', rank: 0 },
    medium: { label: 'Medium', color: '#2F7DE1', rank: 1 },
    high: { label: 'High', color: '#D98A06', rank: 2 }
  };

  const today = () => TF.d.today();
  const projOf = id => id ? TF.db.get('projects').find(p => p.id === id) : null;

  /* Older saved data may use extra priorities/statuses or archived tasks. Convert it to the simple model. */
  function normalize(list) {
    let changed = false;
    const out = list.filter(t => { if (t.archived) { changed = true; return false; } return true; }).map(t => {
      const pr = TF.PRIORITIES[t.priority] ? t.priority : (t.priority === 'urgent' ? 'high' : 'medium');
      const st = t.status === 'completed' ? 'completed' : 'todo';
      if (pr !== t.priority || st !== t.status) { changed = true; return Object.assign({}, t, { priority: pr, status: st }); }
      return t;
    });
    if (changed) TF.db.set('tasks', out);
    return out;
  }

  /* ---------- Model ---------- */
  const T = TF.tasks = {
    all() { return normalize(TF.db.get('tasks')); },
    get(id) { return T.all().find(t => t.id === id); },
    save(list) { const ok = TF.db.set('tasks', list); TF.emit('tasks:changed'); return ok; },
    isDone(t) { return t.status === 'completed'; },
    isOverdue(t) { return t.status !== 'completed' && !!t.dueDate && t.dueDate < today(); },
    isToday(t) { return t.dueDate === today(); },
    isUpcoming(t) { return t.status !== 'completed' && !!t.dueDate && t.dueDate > today(); },

    create(data) {
      const now = new Date().toISOString();
      const t = Object.assign({ title: '', description: '', priority: 'medium', status: 'todo', dueDate: '', category: '', projectId: '' }, data,
        { id: TF.uid('t'), createdAt: now, completedAt: data.status === 'completed' ? now : '' });
      const list = T.all(); list.unshift(t); T.save(list);
      return t;
    },
    update(id, patch) {
      const list = T.all(), t = list.find(x => x.id === id); if (!t) return null;
      Object.assign(t, patch); T.save(list); return t;
    },
    remove(id) { const t = T.get(id); if (t) T.save(T.all().filter(x => x.id !== id)); return t; },

    setStatus(id, status, silent) {
      const t = T.get(id); if (!t || t.status === status) return t;
      const was = t.status;
      T.update(id, { status, completedAt: status === 'completed' ? new Date().toISOString() : '' });
      if (!silent && status === 'completed') TF.toast('Completed “' + t.title + '”', 'success', { action: { label: 'Undo', onClick: () => T.setStatus(id, was, true) } });
      return t;
    },
    toggleComplete(id, el) {
      const t = T.get(id); if (!t) return;
      const row = el && el.closest ? el.closest('[data-row]') : null;
      if (t.status !== 'completed' && row && !TF.reducedMotion()) { row.classList.add('just-done'); setTimeout(() => T.setStatus(id, 'completed'), 340); }
      else T.setStatus(id, t.status === 'completed' ? 'todo' : 'completed');
    },

    /** Search + filter + sort, shared by the list pages. */
    query(list, o) {
      o = o || {}; const q = (o.q || '').trim().toLowerCase(), td = today();
      const r = list.filter(t => {
        if (q && !(t.title.toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q))) return false;
        if (o.priority && t.priority !== o.priority) return false;
        if (o.status === 'open' && t.status === 'completed') return false;
        if (o.status === 'completed' && t.status !== 'completed') return false;
        if (o.project && (o.project === 'none' ? t.projectId : t.projectId !== o.project)) return false;
        if (o.due === 'overdue' && !T.isOverdue(t)) return false;
        if (o.due === 'today' && t.dueDate !== td) return false;
        if (o.due === 'week' && !(t.dueDate && t.dueDate >= td && t.dueDate <= TF.d.add(td, 7))) return false;
        if (o.due === 'none' && t.dueDate) return false;
        return true;
      });
      const by = {
        newest: (a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''),
        due: (a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'),
        priority: (a, b) => TF.PRIORITIES[b.priority].rank - TF.PRIORITIES[a.priority].rank || (a.dueDate || '9999').localeCompare(b.dueDate || '9999'),
        alpha: (a, b) => a.title.localeCompare(b.title),
        completed: (a, b) => (b.completedAt || '').localeCompare(a.completedAt || '')
      };
      return r.sort(by[o.sort] || by.newest);
    },

    /* ---------- Small HTML helpers ---------- */
    priorityBadge(p) { const x = TF.PRIORITIES[p] || TF.PRIORITIES.medium; return '<span class="badge pr-' + p + '"><i style="background:' + x.color + '"></i>' + x.label + '</span>'; },
    dueHtml(t) {
      if (!t.dueDate) return '<span class="due muted">No date</span>';
      const late = T.isOverdue(t);
      return '<span class="due ' + (late ? 'late' : '') + '">' + I('calendar', 13) + (late ? 'Overdue · ' : '') + TF.d.rel(t.dueDate) + '</span>';
    },
    miniRow(t) {
      const done = t.status === 'completed', p = projOf(t.projectId);
      return '<div class="mini-row ' + (done ? 'done' : '') + '" data-row><button class="circle ' + (done ? 'on' : '') + '" data-task-toggle="' + t.id + '" aria-label="' + (done ? 'Reopen' : 'Complete') + ' task">' + I('check', 13) + '</button>' +
        '<div class="mini-main"><button class="mini-title" data-task-open="' + t.id + '">' + esc(t.title) + '</button><div class="mini-sub">' + (p ? '<span class="pdot" style="background:' + esc(p.color) + '"></span>' + esc(p.name) + ' · ' : '') + T.dueHtml(t) + '</div></div>' + T.priorityBadge(t.priority) + '</div>';
    }
  };

  /* ---------- Actions ---------- */
  T.confirmDelete = function (id, after) {
    const t = T.get(id); if (!t) return;
    TF.confirm({ title: 'Delete task?', message: 'Delete <b>' + esc(t.title) + '</b>?', confirmText: 'Delete', danger: true }).then(ok => {
      if (!ok) return; const copy = JSON.parse(JSON.stringify(t)); T.remove(id); after && after();
      TF.toast('Task deleted', 'info', { action: { label: 'Undo', onClick: () => { const l = T.all(); l.unshift(copy); T.save(l); } } });
    });
  };
  T.menu = function (anchor, id) {
    const t = T.get(id); if (!t) return;
    TF.menu(anchor, [
      { label: 'Edit', icon: 'edit', onClick: () => T.openForm(t) },
      t.status === 'completed' ? { label: 'Mark as not done', icon: 'undo', onClick: () => T.setStatus(id, 'todo') } : { label: 'Mark complete', icon: 'check', onClick: () => T.setStatus(id, 'completed') },
      { divider: true }, { label: 'Delete', icon: 'trash', danger: true, onClick: () => T.confirmDelete(id) }]);
  };
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-task-open]'); if (o) { T.openForm(T.get(o.dataset.taskOpen)); return; }
    const c = e.target.closest('[data-task-toggle]'); if (c) { T.toggleComplete(c.dataset.taskToggle, c); return; }
    const m = e.target.closest('[data-task-menu]'); if (m) T.menu(m, m.dataset.taskMenu);
  });

  /* ---------- Task form (create / edit) ---------- */
  const selOpts = (pairs, sel) => pairs.map(p => '<option value="' + esc(p[0]) + '"' + (p[0] === sel ? ' selected' : '') + '>' + esc(p[1]) + '</option>').join('');

  /** src: an existing task to edit, or default values for a new one (e.g. { dueDate, projectId }). */
  T.openForm = function (src) {
    const edit = !!(src && src.id && T.get(src.id));
    const t = Object.assign({ title: '', description: '', priority: 'medium', dueDate: '', category: '', projectId: '', status: 'todo' }, edit ? T.get(src.id) : (src || {}));
    const projects = TF.db.get('projects'), cats = TF.cats.all();
    const html =
      '<form id="task-form" novalidate autocomplete="off">' +
      '<div class="field"><label for="f-title">Title *</label><input id="f-title" class="input" maxlength="120" value="' + esc(t.title) + '" placeholder="What needs to be done?"><small class="err" data-err="title"></small></div>' +
      '<div class="field"><label for="f-desc">Description</label><textarea id="f-desc" class="input" rows="3" maxlength="1000" placeholder="Optional details">' + esc(t.description) + '</textarea></div>' +
      '<div class="grid-2"><div class="field"><label for="f-pr">Priority</label><select id="f-pr" class="select">' + selOpts(Object.keys(TF.PRIORITIES).map(k => [k, TF.PRIORITIES[k].label]), t.priority) + '</select></div>' +
      '<div class="field"><label for="f-due">Due date</label><input id="f-due" type="date" class="input" value="' + esc(t.dueDate) + '"></div></div>' +
      '<div class="grid-2"><div class="field"><label for="f-proj">Project</label><select id="f-proj" class="select">' + selOpts([['', 'No project']].concat(projects.map(p => [p.id, p.name])), t.projectId) + '</select></div>' +
      '<div class="field"><label for="f-cat">Category</label><select id="f-cat" class="select">' + selOpts([['', 'None']].concat(cats.map(c => [c.id, c.name])), t.category) + '</select></div></div>' +
      (edit ? '<label class="switch-row"><input type="checkbox" id="f-done" ' + (t.status === 'completed' ? 'checked' : '') + '><span>Completed</span></label>' : '') +
      '</form>';
    const m = TF.modal.open({
      title: edit ? 'Edit task' : 'New task', size: 'md', body: html,
      footer: (edit ? '<button type="button" class="btn btn-ghost danger" id="f-del">' + I('trash', 16) + 'Delete</button><span style="flex:1"></span>' : '') +
        '<button type="button" class="btn btn-ghost" data-close>Cancel</button><button type="submit" form="task-form" class="btn btn-primary">' + (edit ? 'Save changes' : 'Create task') + '</button>'
    });
    const form = m.el.querySelector('#task-form'), q = id => form.querySelector('#' + id);
    const del = m.el.querySelector('#f-del'); if (del) del.onclick = () => T.confirmDelete(t.id, () => m.close());

    form.addEventListener('submit', e => {
      e.preventDefault();
      const errEl = form.querySelector('[data-err="title"]'), title = q('f-title').value.trim();
      errEl.textContent = '';
      if (!title) { errEl.textContent = 'Please enter a title.'; q('f-title').focus(); return; }
      const data = { title, description: q('f-desc').value.trim(), priority: q('f-pr').value, dueDate: q('f-due').value, projectId: q('f-proj').value, category: q('f-cat').value };
      if (edit) {
        const done = q('f-done').checked;
        if (done !== (t.status === 'completed')) { data.status = done ? 'completed' : 'todo'; data.completedAt = done ? new Date().toISOString() : ''; }
        T.update(t.id, data); TF.toast('Task updated');
      } else { T.create(data); TF.toast('Task created'); }
      m.close();
    });
  };

  /* =========================================================
     Task list pages
     ========================================================= */
  const page = document.body.dataset.page;
  const VIEWS = {
    tasks: { title: 'All Tasks', sub: 'Every task in your workspace.', f: () => true, sort: 'newest', href: 'pages/tasks.html', tab: 'All' },
    today: { title: 'Today', sub: 'Everything due today — ' + TF.d.fmtLong(today()), f: t => T.isToday(t), sort: 'priority', href: 'pages/today.html', tab: 'Today' },
    upcoming: { title: 'Upcoming', sub: 'Open tasks with a future due date.', f: t => T.isUpcoming(t), sort: 'due', href: 'pages/upcoming.html', tab: 'Upcoming' },
    completed: { title: 'Completed', sub: 'Everything you have finished — most recent first.', f: t => t.status === 'completed', sort: 'completed', href: 'pages/completed.html', tab: 'Completed' }
  };
  const V = VIEWS[page];
  if (!V) return;

  const params = new URLSearchParams(location.search);
  const S = { q: params.get('q') || '', priority: '', status: '', project: '', due: ['overdue', 'today', 'week', 'none'].indexOf(params.get('due')) >= 0 ? params.get('due') : '', sort: V.sort, page: 1, perPage: 10 };

  function shell() {
    const root = document.getElementById('view'), projs = TF.db.get('projects');
    const sel = (id, label, opts, val) => '<select id="' + id + '" class="select sm" aria-label="' + label + '"><option value="">' + label + ': All</option>' + opts.map(o => '<option value="' + esc(o[0]) + '"' + (o[0] === val ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>';
    root.innerHTML = TF.pageHead(V.title, V.sub, '<button class="btn btn-primary" id="t-new">' + I('plus') + 'New task</button>') +
      '<nav class="view-tabs" aria-label="Task views">' + Object.keys(VIEWS).map(k => '<a href="' + TF.url(VIEWS[k].href) + '" class="' + (k === page ? 'active' : '') + '">' + VIEWS[k].tab + '<span class="tab-count" data-count="' + k + '"></span></a>').join('') + '</nav>' +
      '<div class="toolbar card"><div class="search-field">' + I('search', 16) + '<input id="t-q" type="search" placeholder="Search tasks…" value="' + esc(S.q) + '" aria-label="Search tasks"></div>' +
      '<div class="filters">' + sel('flt-priority', 'Priority', Object.keys(TF.PRIORITIES).map(k => [k, TF.PRIORITIES[k].label]), S.priority) +
      (page === 'tasks' || page === 'today' ? sel('flt-status', 'Status', [['open', 'Pending'], ['completed', 'Completed']], S.status) : '') +
      sel('flt-project', 'Project', [['none', 'No project']].concat(projs.map(p => [p.id, p.name])), S.project) +
      (page === 'tasks' ? sel('flt-due', 'Due', [['overdue', 'Overdue'], ['today', 'Today'], ['week', 'Next 7 days'], ['none', 'No due date']], S.due) : '') +
      '<select id="t-sort" class="select sm" aria-label="Sort by">' + [['newest', 'Newest'], ['due', 'Due date'], ['priority', 'Priority'], ['alpha', 'A–Z']].concat(page === 'completed' ? [['completed', 'Recently completed']] : [])
        .map(o => '<option value="' + o[0] + '"' + (o[0] === S.sort ? ' selected' : '') + '>Sort: ' + o[1] + '</option>').join('') + '</select>' +
      '<button class="btn btn-ghost sm" id="t-clear">Clear</button></div></div>' +
      '<div class="card task-list" id="t-list"></div><div id="t-pager" class="pager-wrap" hidden></div>';
  }

  function row(t) {
    const p = projOf(t.projectId), done = t.status === 'completed';
    return '<div class="task-row ' + (done ? 'done' : '') + (T.isOverdue(t) ? ' overdue' : '') + '" data-row data-id="' + t.id + '">' +
      '<button class="circle ' + (done ? 'on' : '') + '" data-task-toggle="' + t.id + '" aria-label="' + (done ? 'Mark as not done' : 'Complete task') + '">' + I('check', 13) + '</button>' +
      '<div class="tr-main"><button class="tr-title" data-task-open="' + t.id + '">' + esc(t.title) + '</button>' +
      (t.description || p || t.category ? '<div class="tr-meta">' +
        (p ? '<span class="chip"><span class="pdot" style="background:' + esc(p.color) + '"></span>' + esc(p.name) + '</span>' : '') +
        (t.category ? '<span class="chip"><span class="pdot" style="background:' + TF.cats.color(t.category) + '"></span>' + esc(TF.cats.name(t.category)) + '</span>' : '') +
        (t.description ? '<span class="tr-desc muted">' + esc(t.description) + '</span>' : '') + '</div>' : '') + '</div>' +
      '<div class="tr-badges">' + T.priorityBadge(t.priority) + '</div><div class="tr-due">' + T.dueHtml(t) + '</div>' +
      '<button class="icon-btn" data-task-menu="' + t.id + '" aria-label="Task actions">' + I('more') + '</button></div>';
  }

  function render() {
    const list = document.getElementById('t-list'); if (!list) return;
    const all = T.all();
    TF.$$('[data-count]').forEach(el => { el.textContent = all.filter(VIEWS[el.dataset.count].f).length; });
    const items = T.query(all.filter(V.f), S), pg = TF.pager.slice(items, S.page, S.perPage); S.page = pg.page;
    const filtered = S.q || S.priority || S.status || S.project || S.due;
    list.innerHTML = pg.items.length ?
      '<div class="tlist-head"><span class="muted">' + TF.plural(items.length, 'task') + '</span></div>' + pg.items.map(row).join('') :
      TF.empty(filtered ? 'search' : 'check-square', filtered ? 'No tasks match your filters' : 'Nothing here yet',
        filtered ? 'Try clearing the filters or searching for something else.' : 'Tasks that belong in this view will appear here.',
        filtered ? '<button class="btn btn-ghost" id="empty-clear">Clear filters</button>' : '<button class="btn btn-primary" id="empty-new">' + I('plus') + 'New task</button>');
    TF.pager.render(document.getElementById('t-pager'), { total: items.length, page: pg.page, perPage: S.perPage, label: 'tasks',
      onPage: p => { S.page = p; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }, onPerPage: n => { S.perPage = n; S.page = 1; render(); } });
  }

  function bind() {
    const root = document.getElementById('view'), $ = id => document.getElementById(id);
    const ids = [['flt-priority', 'priority'], ['flt-status', 'status'], ['flt-project', 'project'], ['flt-due', 'due'], ['t-sort', 'sort']];
    $('t-q').oninput = TF.debounce(e => { S.q = e.target.value; S.page = 1; render(); }, 180);
    ids.forEach(p => { if ($(p[0])) $(p[0]).onchange = e => { S[p[1]] = e.target.value; S.page = 1; render(); }; });
    const clear = () => {
      Object.assign(S, { q: '', priority: '', status: '', project: '', due: '', sort: V.sort, page: 1 });
      $('t-q').value = ''; ids.forEach(p => { if ($(p[0])) $(p[0]).value = p[1] === 'sort' ? V.sort : ''; });
      if (location.search) history.replaceState(null, '', location.pathname);
      render();
    };
    $('t-clear').onclick = clear;
    $('t-new').onclick = () => T.openForm(page === 'today' ? { dueDate: today() } : null);
    root.addEventListener('click', e => { if (e.target.closest('#empty-clear')) clear(); if (e.target.closest('#empty-new')) T.openForm(page === 'today' ? { dueDate: today() } : null); });
    TF.on('tasks:changed', render);
    if (params.get('search')) $('t-q').focus();
  }

  TF.ready.then(() => { shell(); bind(); render(); });
})();
