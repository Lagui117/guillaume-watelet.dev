// Comportements de la page, sans la 3D (qui est dans scene.js)
{
  const $ = id => document.getElementById(id);
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Menu sur téléphone
  const bouton = document.querySelector('.menu-btn'), menu = $('menu');
  const ouvrir = o => { menu.classList.toggle('ouvert', o); bouton.setAttribute('aria-expanded', o); };
  bouton.addEventListener('click', () => ouvrir(!menu.classList.contains('ouvert')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) ouvrir(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') ouvrir(false); });

  // Texte qui se tape
  const mots = ['Sites internet sur mesure', 'Animation et 3D', 'En Haute-Savoie et à distance'];
  let m = 0, n = mots[0].length, efface = true;
  const taper = () => {
    n += efface ? -1 : 1;
    $('frappe').textContent = mots[m].slice(0, n);
    let d = efface ? 35 : 70;
    if (!efface && n === mots[m].length) { efface = true; d = 2400; }
    else if (efface && n === 0) { efface = false; m = (m + 1) % mots.length; d = 250; }
    setTimeout(taper, d);
  };
  if (!calme) setTimeout(taper, 2400);

  // Les cartes d'offre s'inclinent vers la souris et préparent la demande
  for (const c of document.querySelectorAll('.cartes a')) {
    if (!calme && matchMedia('(hover: hover)').matches) {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 7 + 'deg');
        c.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 7 + 'deg');
      });
      c.addEventListener('pointerleave', () => { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); });
    }
    c.addEventListener('click', () => { $('besoin').value = c.dataset.besoin; });
  }

  // Le film du livre se joue une fois quand on arrive dessus
  const film = $('film');
  const jouer = () => { film.currentTime = 0; film.play().catch(() => { film.controls = true; }); };
  $('revoir').addEventListener('click', jouer);
  if (!calme) {
    const vu = new IntersectionObserver(([e]) => { if (e.isIntersecting) { jouer(); vu.disconnect(); } }, { threshold: .45 });
    vu.observe(film);
  }

  // Le nom essayé dans la scène 3D est repris dans la demande
  let modifie = false;
  $('qui').addEventListener('input', () => { modifie = true; });
  $('nom-essai').addEventListener('input', e => { if (!modifie) $('qui').value = e.target.value; });

  const message = () => {
    const nom = $('qui').value.trim(), det = $('details').value.trim();
    return `Bonjour Guillaume,\n\nJe voudrais ${$('besoin').value}.\n${det ? '\n' + det + '\n' : ''}\nPouvez-vous me recontacter ?\n\n${nom}`.trim();
  };
  $('demande').addEventListener('submit', e => {
    e.preventDefault();
    location.href = 'mailto:guillaumewatelet06@gmail.com?subject=' + encodeURIComponent('Mon projet de site') + '&body=' + encodeURIComponent(message());
    $('etat').textContent = "Si votre messagerie ne s'ouvre pas, copiez le message et envoyez-le à l'adresse ci-dessous.";
  });
  $('copier').addEventListener('click', () => {
    navigator.clipboard.writeText(message()).then(
      () => { $('etat').textContent = "Message copié. Collez-le dans un e-mail à l'adresse ci-dessous."; },
      () => { $('etat').textContent = "La copie a été refusée. Écrivez-moi directement à l'adresse ci-dessous."; });
  });
}
