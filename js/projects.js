/* =========================================================
   TaskFlow Pro — projects.js
   Project model + Projects page + Project Details page.
   ========================================================= */
(function () {
  const TF = window.TF, esc = TF.esc, I = TF.icon;
  const COLORS = ['#7655D9', '#2F7DE1', '#12A150', '#D98A06', '#E0457B', '#0E9AA7', '#DC3B3B', '#64748B'];
  const today = () => TF.d.today();

  const P = TF.projects = {
    all() { return TF.db.get('projects'); },
    get(id) { return P.all().find(p => p.id === id); },
    save(list) { TF.db.set('projects', list); TF.emit('tasks:changed'); },
    tasksOf(id) { return TF.tasks.all().filter(t => t.projectId === id); },
    stats(id) {
      const ts = P.tasksOf(id), done = ts.filter(t => t.status === 'completed').length;
      return { total: ts.length, done, open: ts.length - done, overdue: ts.filter(t => TF.tasks.isOverdue(t)).length };
    },
    progress(id) { const s = P.stats(id); return s.total ? Math.round(s.done / s.total * 100) : 0; },
    create(d) {
      const p = { id: TF.uid('p'), name: d.name, description: d.description || '', color: d.color || COLORS[0], deadline: d.deadline || '', createdAt: new Date().toISOString() };
      const l = P.all(); l.unshift(p); P.save(l); return p;
    },
    update(id, patch) { const l = P.all(), p = l.find(x => x.id === id); if (p) { Object.assign(p, patch); P.save(l); } return p; },
    remove(id) {
      const tasks = TF.tasks.all(); tasks.forEach(t => { if (t.projectId === id) t.projectId = ''; }); TF.db.set('tasks', tasks);
      P.save(P.all().filter(x => x.id !== id));
    },
    daysLeft(p) {
      if (!p.deadline) return { text: 'No deadline', cls: '' };
      const n = TF.d.diff(p.deadline, today());
      if (n < 0) return { text: TF.plural(Math.abs(n), 'day') + ' overdue', cls: 'late' };
      return { text: n === 0 ? 'Due today' : TF.plural(n, 'day') + ' left', cls: n <= 3 ? 'soon' : '' };
    },

    openForm(src) {
      const edit = !!(src && src.id), p = edit ? src : { name: '', description: '', color: COLORS[0], deadline: '' };
      const m = TF.modal.open({
        title: edit ? 'Edit project' : 'New project', size: 'md',
        body: '<form id="proj-form" novalidate>' +
          '<div class="field"><label for="pf-name">Project name *</label><input id="pf-name" class="input" maxlength="80" value="' + esc(p.name) + '"><small class="err" data-err="name"></small></div>' +
          '<div class="field"><label for="pf-desc">Description</label><textarea id="pf-desc" class="input" rows="3" maxlength="500">' + esc(p.description) + '</textarea></div>' +
          '<div class="field"><label>Colour</label><div class="swatches" role="radiogroup" aria-label="Project colour">' + COLORS.map(c => '<label class="swatch"><input type="radio" name="pf-color" value="' + c + '"' + (c.toLowerCase() === (p.color || '').toLowerCase() ? ' checked' : '') + '><span style="background:' + c + '"></span></label>').join('') + '</div></div>' +
          '<div class="field"><label for="pf-end">Deadline</label><input id="pf-end" type="date" class="input" value="' + esc(p.deadline) + '"></div></form>',
        footer: '<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="proj-form">' + (edit ? 'Save changes' : 'Create project') + '</button>'
      });
      const f = m.el.querySelector('#proj-form'), q = id => f.querySelector('#' + id);
      f.onsubmit = e => {
        e.preventDefault();
        const err = f.querySelector('[data-err="name"]'), name = q('pf-name').value.trim(); err.textContent = '';
        if (!name) { err.textContent = 'Please enter a project name.'; q('pf-name').focus(); return; }
        const data = { name, description: q('pf-desc').value.trim(), color: (f.querySelector('[name=pf-color]:checked') || { value: COLORS[0] }).value, deadline: q('pf-end').value };
        if (edit) P.update(p.id, data); else P.create(data);
        TF.toast(edit ? 'Project updated' : 'Project created'); m.close();
      };
    },
    confirmDelete(id, after) {
      const p = P.get(id); if (!p) return; const n = P.tasksOf(id).length;
      TF.confirm({ title: 'Delete project?', message: 'Delete <b>' + esc(p.name) + '</b>? Its ' + TF.plural(n, 'task') + ' will stay in your task list without a project.', confirmText: 'Delete project', danger: true })
        .then(ok => { if (ok) { P.remove(id); TF.toast('Project deleted', 'info'); after && after(); } });
    },
    menu(anchor, id) {
      const p = P.get(id); if (!p) return;
      TF.menu(anchor, [
        { label: 'Open', icon: 'eye', onClick: () => location.href = TF.url('pages/project-details.html?id=' + id) },
        { label: 'Edit', icon: 'edit', onClick: () => P.openForm(p) },
        { divider: true }, { label: 'Delete', icon: 'trash', danger: true, onClick: () => P.confirmDelete(id) }]);
    }
  };

  const page = document.body.dataset.page;
  const deadlineLabel = p => { const d = P.daysLeft(p); return '<span class="due ' + d.cls + '">' + I('calendar', 13) + esc(d.text) + '</span>'; };

  /* =========================================================
     Projects page
     ========================================================= */
  if (page === 'projects') {
    const S = { q: '', sort: 'newest' };
    const card = p => {
      const s = P.stats(p.id), pr = P.progress(p.id);
      return '<article class="proj-card" data-open="' + p.id + '" tabindex="0" style="--pc:' + esc(p.color) + '">' +
        '<div class="pc-top"><span class="pc-dot"></span><h3>' + esc(p.name) + '</h3><button class="icon-btn" data-pmenu="' + p.id + '" aria-label="Project actions">' + I('more') + '</button></div>' +
        '<p class="pc-desc">' + esc(p.description || 'No description') + '</p>' +
        '<div class="pc-prog"><div class="bar"><span style="width:' + pr + '%"></span></div><b>' + pr + '%</b></div>' +
        '<div class="pc-foot"><span>' + I('check-square', 14) + s.done + '/' + s.total + ' tasks</span>' + deadlineLabel(p) + '</div></article>';
    };
    const render = () => {
      const grid = document.getElementById('p-grid'); if (!grid) return;
      const list = P.all().filter(p => !S.q || p.name.toLowerCase().includes(S.q.toLowerCase()));
      const by = { newest: (a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''), name: (a, b) => a.name.localeCompare(b.name), deadline: (a, b) => (a.deadline || '9999').localeCompare(b.deadline || '9999'), progress: (a, b) => P.progress(b.id) - P.progress(a.id) };
      list.sort(by[S.sort]);
      grid.innerHTML = list.length ? list.map(card).join('') : TF.empty('folder', S.q ? 'No projects match your search' : 'No projects yet', 'Create a project to group related tasks and track progress.', S.q ? '' : '<button class="btn btn-primary" id="p-new2">' + I('plus') + 'New project</button>');
      grid.classList.toggle('is-empty', !list.length);
    };
    TF.ready.then(() => {
      const root = document.getElementById('view');
      root.innerHTML = TF.pageHead('Projects', 'Group tasks into projects and track progress.', '<button class="btn btn-primary" id="p-new">' + I('plus') + 'New project</button>') +
        '<div class="toolbar card"><div class="search-field">' + I('search', 16) + '<input id="p-q" type="search" placeholder="Search projects…" aria-label="Search projects"></div><div class="filters">' +
        '<select id="p-sort" class="select sm" aria-label="Sort"><option value="newest">Sort: Newest</option><option value="name">Sort: Name</option><option value="deadline">Sort: Deadline</option><option value="progress">Sort: Progress</option></select></div></div>' +
        '<div class="proj-grid" id="p-grid"></div>';
      const $ = id => document.getElementById(id);
      $('p-q').oninput = TF.debounce(e => { S.q = e.target.value; render(); }, 150);
      $('p-sort').onchange = e => { S.sort = e.target.value; render(); };
      $('p-new').onclick = () => P.openForm();
      root.addEventListener('click', e => {
        if (e.target.closest('#p-new2')) return P.openForm();
        const mb = e.target.closest('[data-pmenu]'); if (mb) { e.stopPropagation(); return P.menu(mb, mb.dataset.pmenu); }
        const c = e.target.closest('[data-open]'); if (c) location.href = TF.url('pages/project-details.html?id=' + c.dataset.open);
      });
      root.addEventListener('keydown', e => { const c = e.target.closest && e.target.closest('[data-open]'); if (c && e.key === 'Enter' && e.target === c) location.href = TF.url('pages/project-details.html?id=' + c.dataset.open); });
      TF.on('tasks:changed', render);
      render();
    });
  }

  /* =========================================================
     Project details page
     ========================================================= */
  if (page === 'project-details') {
    const id = new URLSearchParams(location.search).get('id'); let tab = 'all';
    const render = () => {
      const root = document.getElementById('view'), p = P.get(id);
      if (!p) { root.innerHTML = TF.empty('folder', 'Project not found', 'This project may have been deleted.', '<a class="btn btn-primary" href="' + TF.url('pages/projects.html') + '">Back to projects</a>'); return; }
      const s = P.stats(id), pr = P.progress(id);
      const shown = P.tasksOf(id).filter(t => tab === 'all' || (tab === 'open' ? t.status !== 'completed' : t.status === 'completed'))
        .sort((a, b) => (a.status === 'completed') - (b.status === 'completed') || (a.dueDate || '9999').localeCompare(b.dueDate || '9999'));
      const free = TF.tasks.all().filter(t => !t.projectId && t.status !== 'completed');
      root.innerHTML =
        '<a class="back-link" href="' + TF.url('pages/projects.html') + '">' + I('left', 16) + 'All projects</a>' +
        '<div class="page-head pd-head" style="--pc:' + esc(p.color) + '"><div><h1><span class="pc-dot big"></span>' + esc(p.name) + '</h1><p class="muted">' + esc(p.description || 'No description') + '</p></div>' +
        '<div class="page-actions"><button class="btn btn-primary" id="pd-add">' + I('plus') + 'Add task</button><button class="btn btn-ghost" id="pd-edit">' + I('edit') + 'Edit</button>' +
        '<button class="btn btn-ghost danger" id="pd-del">' + I('trash') + 'Delete</button></div></div>' +
        '<div class="pd-summary card" style="--pc:' + esc(p.color) + '"><div class="pd-progress"><div class="pc-prog"><div class="bar"><span style="width:' + pr + '%"></span></div><b>' + pr + '%</b></div><span class="muted small">Progress</span></div>' +
        '<div class="pd-stats">' + [['Total tasks', s.total], ['Completed', s.done], ['Pending', s.open], ['Overdue', s.overdue]].map(x => '<div><b>' + x[1] + '</b><span>' + x[0] + '</span></div>').join('') + '</div>' +
        '<div class="pd-dates"><div><span>Deadline</span><b>' + TF.d.fmtShort(p.deadline) + '</b></div><div><span>Status</span>' + deadlineLabel(p) + '</div></div></div>' +
        '<section class="card pd-tasks"><div class="card-head"><h3>Tasks</h3><div class="seg" role="tablist">' + [['all', 'All'], ['open', 'Pending'], ['done', 'Done']].map(x => '<button class="' + (tab === x[0] ? 'active' : '') + '" data-tab="' + x[0] + '">' + x[1] + '</button>').join('') + '</div></div>' +
        (shown.length ? shown.map(t => '<div class="pd-task">' + TF.tasks.miniRow(t) + '<button class="icon-btn" data-unlink="' + t.id + '" title="Remove from project" aria-label="Remove from project">' + I('x', 16) + '</button></div>').join('') : TF.empty('check-square', 'No tasks here', 'Add a new task or assign an existing one.')) +
        (free.length ? '<div class="assign-row"><select id="pd-free" class="select sm" aria-label="Assign existing task"><option value="">Assign an existing task…</option>' + free.map(t => '<option value="' + t.id + '">' + esc(t.title) + '</option>').join('') + '</select><button class="btn btn-ghost sm" id="pd-assign">Assign</button></div>' : '') + '</section>';
      const $ = x => root.querySelector(x);
      $('#pd-add').onclick = () => TF.tasks.openForm({ projectId: id });
      $('#pd-edit').onclick = () => P.openForm(p);
      $('#pd-del').onclick = () => P.confirmDelete(id, () => location.href = TF.url('pages/projects.html'));
      root.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); });
      root.querySelectorAll('[data-unlink]').forEach(b => b.onclick = () => { TF.tasks.update(b.dataset.unlink, { projectId: '' }); TF.toast('Removed from project'); });
      const as = $('#pd-assign'); if (as) as.onclick = () => { const v = $('#pd-free').value; if (v) { TF.tasks.update(v, { projectId: id }); TF.toast('Task assigned'); } };
    };
    TF.ready.then(() => { render(); TF.on('tasks:changed', render); });
  }
})();
