/* =========================================================
   TaskFlow Pro — dashboard.js
   Simple overview. Every number comes from the real task data.
   ========================================================= */
(function () {
  const TF = window.TF, esc = TF.esc, I = TF.icon, T = TF.tasks;

  function render() {
    const root = document.getElementById('view'); if (!root) return;
    const user = TF.auth.user(), td = TF.d.today(), hr = new Date().getHours();
    const all = T.all(), done = all.filter(t => t.status === 'completed'), pending = all.filter(t => t.status !== 'completed');
    const overdue = pending.filter(t => T.isOverdue(t)), todayT = all.filter(t => t.dueDate === td);
    const pct = all.length ? Math.round(done.length / all.length * 100) : 0;
    const todayList = todayT.slice().sort((a, b) => (a.status === 'completed') - (b.status === 'completed') || TF.PRIORITIES[b.priority].rank - TF.PRIORITIES[a.priority].rank);
    const upcoming = pending.filter(t => t.dueDate && t.dueDate > td).sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 5);
    const overdueList = overdue.slice().sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 5);
    const projects = TF.projects.all().slice(0, 5);
    const card = (cls, title, body, link) => '<section class="card ' + cls + '"><div class="card-head"><h3>' + title + '</h3>' + (link || '') + '</div>' + body + '</section>';
    const link = (href, text) => '<a class="link" href="' + TF.url(href) + '">' + text + '</a>';

    root.innerHTML = TF.pageHead((hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening') + ', ' + esc((user.name || '').split(' ')[0]), TF.d.fmtLong(td),
      '<button class="btn btn-primary" id="db-new">' + I('plus') + 'New task</button>') +
      '<div class="stat-row">' + [
        ['Total tasks', all.length, 'list', 'pages/tasks.html', ''],
        ['Completed', done.length, 'check', 'pages/completed.html', 'ok'],
        ['Pending', pending.length, 'clock', 'pages/tasks.html', ''],
        ['Overdue', overdue.length, 'alert', 'pages/tasks.html?due=overdue', overdue.length ? 'bad' : ''],
        ["Due today", todayT.filter(t => t.status === 'completed').length + '/' + todayT.length, 'sun', 'pages/today.html', '']
      ].map(s => '<a class="stat card ' + s[4] + '" href="' + TF.url(s[3]) + '"><span class="stat-ic">' + I(s[2], 18) + '</span><div><b>' + s[1] + '</b><span>' + s[0] + '</span></div></a>').join('') + '</div>' +
      '<section class="card db-progress"><div class="card-head"><h3>Overall progress</h3><small class="muted">' + done.length + ' of ' + TF.plural(all.length, 'task') + ' done</small></div>' +
      '<div class="pc-prog"><div class="bar"><span style="width:' + pct + '%"></span></div><b>' + pct + '%</b></div></section>' +
      '<div class="db-grid">' +
      card('db-today', "Today's tasks", todayList.length ? todayList.map(T.miniRow).join('') : TF.empty('sun', 'A clear day', 'No tasks due today.'), link('pages/today.html', 'View all')) +
      card('db-up', 'Upcoming deadlines', upcoming.length ? upcoming.map(T.miniRow).join('') : TF.empty('calendar', 'No deadlines', 'Nothing due soon.'), link('pages/upcoming.html', 'View all')) +
      (overdueList.length ? card('db-over', 'Overdue', overdueList.map(T.miniRow).join(''), link('pages/tasks.html?due=overdue', 'View all')) : '') +
      card('db-proj', 'Projects', projects.length ? projects.map(p => { const pr = TF.projects.progress(p.id); return '<a class="proj-line" href="' + TF.url('pages/project-details.html?id=' + p.id) + '"><div><b>' + esc(p.name) + '</b><small class="muted">' + TF.projects.daysLeft(p).text + '</small></div><div class="bar"><span style="width:' + pr + '%;background:' + esc(p.color) + '"></span></div><em>' + pr + '%</em></a>'; }).join('')
        : TF.empty('folder', 'No projects', 'Create your first project.', '<a class="btn btn-primary sm" href="' + TF.url('pages/projects.html') + '">Go to projects</a>'), link('pages/projects.html', 'All projects')) +
      '</div>';
    document.getElementById('db-new').onclick = () => T.openForm();
  }

  TF.ready.then(() => { render(); TF.on('tasks:changed', render); });
})();
