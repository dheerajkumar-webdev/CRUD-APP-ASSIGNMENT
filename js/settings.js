/* =========================================================
   TaskFlow Pro — settings.js
   Profile, password, theme and data settings (one page).
   ========================================================= */
(function () {
  const TF = window.TF, esc = TF.esc, I = TF.icon;
  const COLORS = ['#7655D9', '#2F7DE1', '#E0457B', '#12A150', '#D98A06', '#0E9AA7'];
  const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const pwOk = v => v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v);

  function render() {
    const root = document.getElementById('view'), u = TF.auth.user(), theme = TF.prefs.get().theme;
    root.innerHTML = TF.pageHead('Settings', 'Your account, password and appearance.') +
      '<div class="settings-grid"><div class="stack">' +
      '<section class="card"><div class="card-head"><h3>Profile</h3></div><form id="pf" novalidate><div class="prof-top">' + TF.avatar(u, 64) + '<div><b>' + esc(u.name) + '</b><span class="muted">' + esc(u.email) + '</span></div></div>' +
      '<div class="grid-2"><div class="field"><label for="p-name">Full name *</label><input id="p-name" class="input" maxlength="60" value="' + esc(u.name) + '"><small class="err" data-err="name"></small></div>' +
      '<div class="field"><label for="p-email">Email *</label><input id="p-email" type="email" class="input" value="' + esc(u.email) + '"><small class="err" data-err="email"></small></div></div>' +
      '<div class="field"><label>Avatar colour</label><div class="swatches">' + COLORS.map(c => '<label class="swatch"><input type="radio" name="p-color" value="' + c + '"' + (c === u.avatarColor ? ' checked' : '') + '><span style="background:' + c + '"></span></label>').join('') + '</div></div>' +
      '<button class="btn btn-primary" type="submit">Save profile</button></form></section>' +
      '<section class="card"><div class="card-head"><h3>Appearance</h3></div><div class="seg wide" id="pr-theme">' + [['light', 'Light', 'sun'], ['dark', 'Dark', 'moon'], ['system', 'System', 'info']].map(t => '<button data-theme="' + t[0] + '" class="' + (theme === t[0] ? 'active' : '') + '">' + I(t[2], 16) + t[1] + '</button>').join('') + '</div></section></div>' +
      '<div class="stack"><section class="card"><div class="card-head"><h3>Change password</h3></div><form id="pw" novalidate>' +
      '<div class="field"><label for="w-cur">Current password</label><input id="w-cur" type="password" class="input" autocomplete="current-password"><small class="err" data-err="cur"></small></div>' +
      '<div class="field"><label for="w-new">New password</label><input id="w-new" type="password" class="input" autocomplete="new-password"><small class="err" data-err="new"></small></div>' +
      '<div class="field"><label for="w-new2">Confirm new password</label><input id="w-new2" type="password" class="input" autocomplete="new-password"><small class="err" data-err="new2"></small></div>' +
      '<button class="btn btn-primary" type="submit">Update password</button></form></section>' +
      '<section class="card"><div class="card-head"><h3>Data &amp; session</h3></div><p class="muted">Your tasks and projects are saved in this browser’s LocalStorage. Nothing is sent to a server.</p>' +
      '<div class="btn-row"><button class="btn btn-ghost" id="dm-reset">' + I('refresh') + 'Reset my data</button><button class="btn btn-ghost danger" id="p-logout">' + I('logout') + 'Log out</button></div>' +
      '<p class="muted small">Reset deletes your tasks and projects. The sample account gets its sample tasks back; new accounts start empty.</p></section></div></div>';

    const $ = id => document.getElementById(id), err = (f, k, v) => { f.querySelector('[data-err="' + k + '"]').textContent = v || ''; };
    const pf = $('pf');
    pf.onsubmit = e => {
      e.preventDefault(); err(pf, 'name'); err(pf, 'email');
      const name = $('p-name').value.trim(), email = $('p-email').value.trim(), users = TF.db.get('users'); let bad = false;
      if (name.length < 2) { err(pf, 'name', 'Enter your name.'); bad = true; }
      if (!emailOk(email)) { err(pf, 'email', 'Enter a valid email.'); bad = true; }
      else if (users.some(x => x.id !== u.id && x.email.toLowerCase() === email.toLowerCase())) { err(pf, 'email', 'This email is already used.'); bad = true; }
      if (bad) return;
      const me = users.find(x => x.id === u.id);
      Object.assign(me, { name, email, avatarColor: (pf.querySelector('[name=p-color]:checked') || { value: me.avatarColor }).value });
      TF.db.set('users', users); const s = TF.auth.session(); s.name = name; s.email = email; TF.db.set('current', s);
      TF.toast('Profile saved'); setTimeout(() => location.reload(), 500);
    };
    const pw = $('pw');
    pw.onsubmit = e => {
      e.preventDefault(); ['cur', 'new', 'new2'].forEach(k => err(pw, k)); let bad = false;
      if (TF.hash($('w-cur').value) !== u.passHash) { err(pw, 'cur', 'Current password is incorrect.'); bad = true; }
      if (!pwOk($('w-new').value)) { err(pw, 'new', 'Min 8 characters with a letter and a number.'); bad = true; }
      if ($('w-new').value !== $('w-new2').value) { err(pw, 'new2', 'Passwords do not match.'); bad = true; }
      if (bad) return;
      const users = TF.db.get('users'); users.find(x => x.id === u.id).passHash = TF.hash($('w-new').value); TF.db.set('users', users);
      pw.reset(); TF.toast('Password updated');
    };
    root.querySelectorAll('[data-theme]').forEach(b => b.onclick = () => {
      TF.prefs.set({ theme: b.dataset.theme }); TF.theme.apply(b.dataset.theme);
      root.querySelectorAll('[data-theme]').forEach(x => x.classList.toggle('active', x === b));
    });
    $('p-logout').onclick = () => TF.auth.logout();
    $('dm-reset').onclick = () => TF.confirm({ title: 'Reset your data?', message: 'This deletes all your tasks and projects. This cannot be undone.', confirmText: 'Reset data', danger: true }).then(ok => {
      if (!ok) return;
      TF.seed.reset().then(() => { TF.toast('Data reset'); setTimeout(() => location.reload(), 500); });
    });
  }

  TF.ready.then(render);
})();
