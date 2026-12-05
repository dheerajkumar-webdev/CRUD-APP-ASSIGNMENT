/* TaskFlow Pro — pagination.js : reusable pagination helper */
(function () {
  const TF = window.TF;
  TF.pager = {
    /** Slice items for the current page; page is clamped so it is always valid after filtering. */
    slice(items, page, perPage) {
      const total = items.length;
      const pages = Math.max(1, Math.ceil(total / perPage));
      const p = Math.min(Math.max(1, page), pages);
      return { items: items.slice((p - 1) * perPage, p * perPage), page: p, pages, total, perPage };
    },
    /** Render pager controls into `el`. Hidden automatically for small lists. */
    render(el, o) {
      const options = o.options || [10, 20, 50];
      const total = o.total, perPage = o.perPage, page = o.page;
      if (!el) return;
      if (total <= Math.min.apply(null, options)) { el.innerHTML = ''; el.hidden = true; return; }
      el.hidden = false;
      const pages = Math.max(1, Math.ceil(total / perPage));
      const from = (page - 1) * perPage + 1, to = Math.min(total, page * perPage);
      const nums = [];
      for (let i = 1; i <= pages; i++) {
        if (i === 1 || i === pages || Math.abs(i - page) <= 1) nums.push(i);
        else if (nums[nums.length - 1] !== '…') nums.push('…');
      }
      el.innerHTML =
        '<div class="pager">' +
        '<div class="pager-info">Showing <b>' + from + '–' + to + '</b> of <b>' + total + '</b> ' + TF.esc(o.label || 'items') + ' · Page ' + page + '/' + pages + '</div>' +
        '<nav class="pager-nav" aria-label="Pagination">' +
        '<button class="pg-btn" data-pg="' + (page - 1) + '" ' + (page <= 1 ? 'disabled' : '') + '>Previous</button>' +
        nums.map(n => n === '…' ? '<span class="pg-dots">…</span>' :
          '<button class="pg-btn pg-num ' + (n === page ? 'active' : '') + '" data-pg="' + n + '" ' + (n === page ? 'aria-current="page"' : '') + '>' + n + '</button>').join('') +
        '<button class="pg-btn" data-pg="' + (page + 1) + '" ' + (page >= pages ? 'disabled' : '') + '>Next</button>' +
        '</nav>' +
        '<label class="pager-size">Per page <select class="select sm" data-pp>' +
        options.map(n => '<option value="' + n + '"' + (n === perPage ? ' selected' : '') + '>' + n + '</option>').join('') +
        '</select></label></div>';
      el.onclick = e => { const b = e.target.closest('[data-pg]'); if (b && !b.disabled) o.onPage(Number(b.dataset.pg)); };
      const sel = el.querySelector('[data-pp]');
      if (sel) sel.onchange = () => o.onPerPage && o.onPerPage(Number(sel.value));
    }
  };
})();
