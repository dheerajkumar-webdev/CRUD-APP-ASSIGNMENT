/* TaskFlow Pro — landing.js : navbar, scroll reveal, FAQ */
(function () {
  const TF = window.TF;
  document.addEventListener('DOMContentLoaded', () => {
    const nav = document.getElementById('nav'), btn = document.getElementById('nav-toggle'), links = document.getElementById('nav-links');
    btn.onclick = () => { const o = links.classList.toggle('open'); btn.setAttribute('aria-expanded', o); };
    links.addEventListener('click', e => { if (e.target.closest('a')) { links.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
    window.addEventListener('scroll', () => nav.classList.toggle('scrolled', window.scrollY > 8), { passive: true });

    // logged-in users get a dashboard shortcut
    try {
      const cur = JSON.parse(localStorage.getItem(TF.KEYS.current) || 'null');
      if (cur && cur.id) { document.querySelectorAll('[data-guest]').forEach(e => e.hidden = true); document.querySelectorAll('[data-user]').forEach(e => e.hidden = false); }
    } catch (e) {}

    // theme toggle
    const tb = document.getElementById('theme-btn');
    const setIcon = () => tb.innerHTML = TF.icon ? TF.icon(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon') : '';
    setIcon(); tb.onclick = () => { TF.theme.toggle(); setIcon(); };

    // reveal on scroll
    const els = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && !TF.reducedMotion()) {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
      els.forEach(e => io.observe(e));
    } else els.forEach(e => e.classList.add('in'));

    // FAQ: one open at a time
    document.querySelectorAll('.faq-item').forEach(d => d.addEventListener('toggle', () => { if (d.open) document.querySelectorAll('.faq-item').forEach(o => { if (o !== d) o.open = false; }); }));
  });
})();
