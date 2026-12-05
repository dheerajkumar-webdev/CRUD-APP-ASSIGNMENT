/* =========================================================
   TaskFlow Pro — calendar.js
   Month calendar. Every entry is a real task from LocalStorage.
   Click a day to see its tasks. Drag a task to another day to reschedule it (desktop).
   ========================================================= */
(function () {
  const TF = window.TF, esc = TF.esc, I = TF.icon, T = TF.tasks;
  let cursor = TF.d.today(), selected = TF.d.today(), dragId = null;
  const WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const dueOn = d => T.all().filter(t => t.dueDate === d).sort((a, b) => (a.status === 'completed') - (b.status === 'completed') || TF.PRIORITIES[b.priority].rank - TF.PRIORITIES[a.priority].rank);
  const chip = t => '<button class="cal-chip' + (t.status === 'completed' ? ' done' : '') + '" style="--edge:' + TF.PRIORITIES[t.priority].color + '" draggable="true" data-id="' + t.id + '" data-task-open="' + t.id + '" title="' + esc(t.title) + '"><i class="cal-dot" style="background:' + TF.PRIORITIES[t.priority].color + '"></i><span>' + esc(t.title) + '</span></button>';

  function month() {
    const first = TF.d.monthStart(cursor), gridStart = TF.d.weekStart(first), td = TF.d.today();
    const weeks = Math.ceil((TF.d.diff(first, gridStart) + TF.d.daysInMonth(first)) / 7);
    let h = '<div class="cal-grid month"><div class="cal-wd">' + WD.map(x => '<span>' + x + '</span>').join('') + '</div><div class="cal-cells" style="grid-template-rows:repeat(' + weeks + ',1fr)">';
    for (let i = 0; i < weeks * 7; i++) {
      const d = TF.d.add(gridStart, i), list = dueOn(d), inMonth = d.slice(0, 7) === cursor.slice(0, 7);
      h += '<div class="cal-cell ' + (inMonth ? '' : 'out') + (d === td ? ' today' : '') + (d === selected ? ' sel' : '') + '" data-date="' + d + '" tabindex="0" aria-label="' + TF.d.fmtLong(d) + ', ' + TF.plural(list.length, 'task') + '">' +
        '<div class="cal-num"><span>' + Number(d.slice(8)) + '</span><button class="cal-add" data-newon="' + d + '" aria-label="Add task on ' + TF.d.fmtLong(d) + '">' + I('plus', 13) + '</button></div><div class="cal-items">' +
        list.slice(0, 3).map(chip).join('') + (list.length > 3 ? '<span class="cal-more">+' + (list.length - 3) + ' more</span>' : '') + '</div></div>';
    }
    return h + '</div></div>';
  }
  function dayPanel(d) {
    const list = dueOn(d);
    return '<section class="card cal-panel"><div class="card-head"><h3>' + TF.d.fmtLong(d) + '</h3><button class="btn btn-primary sm" data-newon="' + d + '">' + I('plus', 15) + 'Add task</button></div>' +
      (list.length ? list.map(T.miniRow).join('') : '<p class="muted pad">Nothing scheduled. Click “Add task” to plan this day.</p>') + '</section>';
  }

  function render() {
    const box = document.getElementById('cal-body'); if (!box) return;
    document.getElementById('cal-title').textContent = TF.d.parse(cursor).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    box.innerHTML = month() + dayPanel(selected);
  }
  function shift(n) {
    cursor = TF.d.addMonths(cursor, n);
    selected = cursor.slice(0, 7) === TF.d.today().slice(0, 7) ? TF.d.today() : TF.d.monthStart(cursor);
    render();
  }

  TF.ready.then(() => {
    const root = document.getElementById('view');
    root.innerHTML = TF.pageHead('Calendar', 'Your tasks by due date. Click a day to see its tasks, or drag a task to another day to reschedule it.', '<button class="btn btn-primary" id="cal-new">' + I('plus') + 'New task</button>') +
      '<div class="cal-toolbar card"><div class="cal-nav"><button class="icon-btn" id="cal-prev" aria-label="Previous month">' + I('left') + '</button><button class="btn btn-ghost sm" id="cal-today">Today</button><button class="icon-btn" id="cal-next" aria-label="Next month">' + I('right') + '</button></div>' +
      '<h2 id="cal-title"></h2></div><div id="cal-body" class="cal-body"></div>';
    const $ = id => document.getElementById(id);
    $('cal-prev').onclick = () => shift(-1); $('cal-next').onclick = () => shift(1);
    $('cal-today').onclick = () => { cursor = selected = TF.d.today(); render(); };
    $('cal-new').onclick = () => T.openForm({ dueDate: selected });
    root.addEventListener('click', e => {
      const add = e.target.closest('[data-newon]'); if (add) { e.stopPropagation(); return T.openForm({ dueDate: add.dataset.newon }); }
      const cell = e.target.closest('.cal-cell');
      if (cell && !e.target.closest('.cal-chip')) { selected = cell.dataset.date; if (cell.classList.contains('out')) cursor = selected; render(); }
    });
    root.addEventListener('keydown', e => { const c = e.target.closest && e.target.closest('.cal-cell'); if (c && (e.key === 'Enter' || e.key === ' ') && e.target === c) { e.preventDefault(); selected = c.dataset.date; render(); } });

    /* drag and drop rescheduling */
    root.addEventListener('dragstart', e => { const c = e.target.closest && e.target.closest('.cal-chip[draggable]'); if (!c) return; dragId = c.dataset.id; c.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', dragId); } catch (_) {} });
    const endDrag = () => { dragId = null; TF.$$('.dragging,.drop', root).forEach(x => x.classList.remove('dragging', 'drop')); };
    document.addEventListener('dragend', endDrag);
    root.addEventListener('dragover', e => { const c = e.target.closest && e.target.closest('.cal-cell'); if (c && dragId) { e.preventDefault(); TF.$$('.drop', root).forEach(x => x !== c && x.classList.remove('drop')); c.classList.add('drop'); } });
    root.addEventListener('drop', e => {
      const c = e.target.closest && e.target.closest('.cal-cell'); if (!c || !dragId) return; e.preventDefault();
      const id = dragId, d = c.dataset.date; endDrag(); const t = T.get(id); if (!t || t.dueDate === d) return render();
      T.update(id, { dueDate: d }); TF.toast('Moved to ' + TF.d.fmt(d, { weekday: 'short', day: 'numeric', month: 'short' }));
    });
    TF.on('tasks:changed', render); render();
  });
})();
