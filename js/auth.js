/* =========================================================
   TaskFlow Pro — auth.js
   Login / Signup (sliding panel design) and Forgot password.
   SECURITY NOTE: This is frontend-only demo authentication stored in LocalStorage.
   It is NOT secure. Real authentication needs a backend.
   ========================================================= */
(function () {
  const TF = window.TF, esc = TF.esc;
  const page = document.body.dataset.page;

  const field = (id, type, ph, ac) => '<div class="af"><input id="' + id + '" type="' + type + '" placeholder="' + ph + '" aria-label="' + ph + '" autocomplete="' + ac + '"><small class="af-err" data-for="' + id + '" role="alert"></small></div>';

  function safeNext() {
    const n = new URLSearchParams(location.search).get('next');
    return n && n.charAt(0) === '/' && n.charAt(1) !== '/' && n.indexOf(':') < 0 ? n : null;
  }
  const setErr = (root, id, msg) => { const e = root.querySelector('[data-for="' + id + '"]'); if (e) e.textContent = msg || ''; const i = root.querySelector('#' + id); if (i) i.classList.toggle('bad', !!msg); };
  const goHome = () => { location.href = safeNext() || TF.url('pages/dashboard.html'); };

  /* ---------- Login / Signup ---------- */
  function initCard(root) {
    const initial = page === 'signup' ? 'signup' : 'login';
    root.innerHTML =
      '<a class="auth-brand" href="' + TF.url('index.html') + '">' + TF.logo(30) + '<span>TaskFlow <b>Pro</b></span></a>' +
      '<div class="auth-card" id="auth-card" data-state="' + initial + '">' +
      '<section class="auth-form login-form" aria-label="Login"><h1>Login Account</h1><p class="or">Use your email and password</p>' +
      '<form id="login-form" novalidate>' + field('l-email', 'email', 'Email', 'email') + field('l-pass', 'password', 'Password', 'current-password') +
      '<a class="forgot" href="forgot-password.html">Forgot your password?</a><small class="af-err form-err" id="l-err" role="alert"></small><button class="gold-btn" type="submit">SIGN IN</button></form></section>' +
      '<section class="auth-form signup-form" aria-label="Sign up"><h1>Create Account</h1><p class="or">Use your email to register</p>' +
      '<form id="signup-form" novalidate>' + field('s-name', 'text', 'Name', 'name') + field('s-email', 'email', 'Email', 'email') + field('s-pass', 'password', 'Password', 'new-password') +
      '<small class="af-err form-err" id="s-err" role="alert"></small><button class="gold-btn" type="submit">SIGN UP</button></form></section>' +
      '<aside class="auth-panel"><div class="ap-bg ap-login"></div><div class="ap-bg ap-signup"></div>' +
      '<div class="ap-text t-login"><h2>Hello Friend!</h2><p>Register with your personal details to access the site features</p><button type="button" class="ghost-btn" data-switch="signup">SIGN UP</button></div>' +
      '<div class="ap-text t-signup"><h2>Welcome Back!</h2><p>Enter your personal details to access the site features</p><button type="button" class="ghost-btn" data-switch="login">SIGN IN</button></div></aside></div>';

    const card = root.querySelector('#auth-card');
    const sync = () => {
      const s = card.dataset.state;
      card.querySelector('.login-form').inert = s !== 'login'; card.querySelector('.signup-form').inert = s !== 'signup';
      document.title = (s === 'login' ? 'Login' : 'Sign up') + ' · TaskFlow Pro';
    };
    const toggle = state => {
      if (card.dataset.state === state) return; card.dataset.state = state; sync();
      try { history.replaceState(null, '', (state === 'login' ? 'login.html' : 'signup.html') + location.search); } catch (e) {}
      setTimeout(() => { const i = card.querySelector((state === 'login' ? '#l-email' : '#s-name')); i && i.focus({ preventScroll: true }); }, TF.reducedMotion() ? 0 : 520);
    };
    sync();
    root.addEventListener('click', e => {
      const sw = e.target.closest('[data-switch]'); if (sw) toggle(sw.dataset.switch);
    });

    const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    root.querySelector('#login-form').onsubmit = e => {
      e.preventDefault(); const em = root.querySelector('#l-email').value.trim(), pw = root.querySelector('#l-pass').value; let bad = false;
      setErr(root, 'l-email'); setErr(root, 'l-pass'); root.querySelector('#l-err').textContent = '';
      if (!em) { setErr(root, 'l-email', 'Email is required.'); bad = true; } else if (!emailOk(em)) { setErr(root, 'l-email', 'Enter a valid email.'); bad = true; }
      if (!pw) { setErr(root, 'l-pass', 'Password is required.'); bad = true; }
      if (bad) return;
      const r = TF.auth.login(em, pw); if (!r.ok) { root.querySelector('#l-err').textContent = r.error; return; }
      TF.toast('Welcome back, ' + r.user.name.split(' ')[0] + '!'); setTimeout(goHome, 350);
    };
    root.querySelector('#signup-form').onsubmit = e => {
      e.preventDefault(); const nm = root.querySelector('#s-name').value.trim(), em = root.querySelector('#s-email').value.trim(), pw = root.querySelector('#s-pass').value; let bad = false;
      ['s-name', 's-email', 's-pass'].forEach(i => setErr(root, i)); root.querySelector('#s-err').textContent = '';
      if (nm.length < 2) { setErr(root, 's-name', 'Enter your name (2+ characters).'); bad = true; }
      if (!emailOk(em)) { setErr(root, 's-email', 'Enter a valid email.'); bad = true; }
      if (pw.length < 8 || !/[A-Za-z]/.test(pw) || !/\d/.test(pw)) { setErr(root, 's-pass', 'Min 8 characters with a letter and a number.'); bad = true; }
      if (bad) return;
      const users = TF.db.get('users');
      if (users.some(u => u.email.toLowerCase() === em.toLowerCase())) { setErr(root, 's-email', 'This email is already registered.'); return; }
      const colors = ['#7655D9', '#2F7DE1', '#E0457B', '#12A150', '#D98A06', '#0E9AA7'];
      const maxId = users.reduce((m, u) => Math.max(m, Number(String(u.id).replace(/\D/g, '')) || 0), 1000);
      users.push({ id: 'U-' + (maxId + 1), name: nm, email: em, passHash: TF.hash(pw), registeredAt: TF.d.today(), avatarColor: colors[users.length % colors.length] });
      TF.db.set('users', users); TF.auth.login(em, pw); TF.toast('Account created! Welcome to TaskFlow Pro.'); setTimeout(goHome, 400);
    };
  }

  /* ---------- Forgot password ---------- */
  function initForgot(root) {
    root.innerHTML = '<a class="auth-brand" href="' + TF.url('index.html') + '">' + TF.logo(30) + '<span>TaskFlow <b>Pro</b></span></a>' +
      '<div class="auth-card single"><section class="auth-form solo"><h1>Reset Password</h1><p class="or">No email is sent. Enter your account email, then choose a new password right here.</p>' +
      '<form id="fp-1" novalidate>' + field('f-email', 'email', 'Email', 'email') + '<button class="gold-btn" type="submit">CONTINUE</button></form>' +
      '<form id="fp-2" novalidate hidden>' + field('f-pass', 'password', 'New password', 'new-password') + field('f-pass2', 'password', 'Confirm new password', 'new-password') + '<button class="gold-btn" type="submit">RESET PASSWORD</button></form>' +
      '<a class="forgot back" href="login.html">← Back to login</a></section></div>';
    let found = null;
    root.querySelector('#fp-1').onsubmit = e => {
      e.preventDefault(); const em = root.querySelector('#f-email').value.trim().toLowerCase(); setErr(root, 'f-email');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { setErr(root, 'f-email', 'Enter a valid email.'); return; }
      found = TF.db.get('users').find(u => u.email.toLowerCase() === em);
      if (!found) { setErr(root, 'f-email', 'No account uses this email.'); return; }
      root.querySelector('#fp-1').hidden = true; root.querySelector('#fp-2').hidden = false; root.querySelector('#f-pass').focus();
    };
    root.querySelector('#fp-2').onsubmit = e => {
      e.preventDefault(); const p1 = root.querySelector('#f-pass').value, p2 = root.querySelector('#f-pass2').value; let bad = false; setErr(root, 'f-pass'); setErr(root, 'f-pass2');
      if (p1.length < 8 || !/[A-Za-z]/.test(p1) || !/\d/.test(p1)) { setErr(root, 'f-pass', 'Min 8 characters with a letter and a number.'); bad = true; }
      if (p1 !== p2) { setErr(root, 'f-pass2', 'Passwords do not match.'); bad = true; }
      if (bad) return;
      const users = TF.db.get('users'), u = users.find(x => x.id === found.id); u.passHash = TF.hash(p1); TF.db.set('users', users);
      TF.toast('Password updated. You can log in now.'); setTimeout(() => location.href = 'login.html', 900);
    };
  }

  TF.ready.then(() => {
    const root = document.getElementById('auth-root');
    if (TF.auth.user() && page !== 'forgot') { goHome(); return; }
    page === 'forgot' ? initForgot(root) : initCard(root);
  });
})();
