// Ancien lien direct vers le contact, quand il était sur l'accueil
if (location.pathname === '/' && location.hash === '#contact') location.replace('/contact');

// Adresse propre : grmlogistics.fr/ au lieu de grmlogistics.fr/index.html
if (location.pathname.endsWith('/index.html')) {
  history.replaceState(null, '', location.pathname.slice(0, -'index.html'.length) + location.search + location.hash);
}
// Logo et « Accueil » : retour en haut sans recharger la page
document.querySelectorAll('a[href="/"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    if (location.pathname !== '/' || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    if (location.hash || location.search) history.pushState(null, '', '/');
    window.scrollTo({ top: 0 });
  })
);

// Menu mobile
const toggle = document.querySelector('.burger');
const nav = document.getElementById('menu');
if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  });
  // Échap referme le menu et rend le focus au bouton
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Ouvrir le menu');
      toggle.focus();
    }
  });
  nav.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Ouvrir le menu');
    })
  );
}

// Sous-menu « Nos services »
const subToggle = document.querySelector('.sub-toggle');
if (subToggle) {
  const holder = subToggle.parentElement;
  const setSub = (open) => subToggle.setAttribute('aria-expanded', String(open));
  subToggle.addEventListener('click', () => setSub(subToggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', (e) => { if (!holder.contains(e.target)) setSub(false); });
  holder.addEventListener('focusout', (e) => { if (e.relatedTarget && !holder.contains(e.relatedTarget)) setSub(false); });
  holder.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setSub(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && subToggle.getAttribute('aria-expanded') === 'true') {
      setSub(false);
      if (holder.contains(document.activeElement) && subToggle.offsetParent) subToggle.focus();
    }
  });
}

// Défilé des services sur l'accueil
const slides = document.querySelector('.slides');
if (slides) {
  const items = [...slides.querySelectorAll('.slide')];
  const tabs = [...slides.querySelectorAll('.slide-nav button')];
  const pause = slides.querySelector('.slide-pause');
  let index = 0;
  let timer;
  let hold = false; // souris ou clavier sur le défilé
  let paused = false;
  const show = (n) => {
    index = (n + items.length) % items.length;
    items.forEach((el, i) => { el.classList.toggle('on', i === index); el.inert = i !== index; });
    tabs.forEach((el, i) => (i === index ? el.setAttribute('aria-current', 'true') : el.removeAttribute('aria-current')));
  };
  const plan = () => {
    clearInterval(timer);
    if (!paused && !hold) timer = setInterval(() => show(index + 1), 4500);
  };
  const setPaused = (value) => {
    paused = value;
    slides.classList.toggle('paused', paused);
    pause.setAttribute('aria-label', paused ? 'Reprendre le défilement' : 'Mettre le défilement en pause');
    plan();
  };
  tabs.forEach((el, i) => el.addEventListener('click', () => { show(i); plan(); }));
  pause.addEventListener('click', () => setPaused(!paused));
  slides.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hold = true; plan(); } });
  slides.addEventListener('pointerleave', () => { hold = false; plan(); });
  slides.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) { hold = true; plan(); } });
  slides.addEventListener('focusout', () => { hold = false; plan(); });
  // Glisser du doigt sur téléphone
  let startX = null;
  slides.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  slides.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) { show(index + (dx < 0 ? 1 : -1)); plan(); }
  });
  setPaused(paused);
}

// Année du pied de page
const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// Formulaire de contact : ouvre la messagerie avec la demande pré-remplie (aucun serveur nécessaire)
const form = document.getElementById('contact-form');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const subject = `Demande de devis : ${d.get('service')}`;
    const body = [
      `Nom / société : ${d.get('nom')}`,
      `Email : ${d.get('email')}`,
      `Téléphone : ${d.get('telephone') || '-'}`,
      `Besoin : ${d.get('service')}`,
      '',
      d.get('message'),
    ].join('\n');
    window.location.href =
      `mailto:${form.dataset.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}
