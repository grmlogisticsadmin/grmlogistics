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
