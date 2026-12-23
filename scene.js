// Scène 3D : le monogramme en or s'ouvre, un ordinateur arrive, son site se démonte puis s'assemble
import * as T from './lib/three.module.min.js';
import lettres from './lib/lettres.js';

const $ = id => document.getElementById(id);
const toile = $('scene'), histoire = $('accueil'), contact = $('contact');
const lisse = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => a + (b - a) * t;

function demarrer() {
  const rendu = new T.WebGLRenderer({ canvas: toile, antialias: true, alpha: true, powerPreference: 'high-performance' });
  rendu.toneMapping = T.ACESFilmicToneMapping;
  rendu.toneMappingExposure = 1.15;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(35, 1, .1, 60);
  camera.position.z = 9;

  // Studio photo : pièce sombre et grands panneaux lumineux, pour de vrais reflets sur l'or
  {
    const studio = new T.Scene();
    studio.background = new T.Color(0x6b5a40);
    const panneau = (c, i, w, h, x, y, z) => {
      const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide }));
      p.position.set(x, y, z); p.lookAt(0, 0, 0); studio.add(p);
    };
    panneau(0xfff4dd, 9, 6, 3, 0, 7, 3); panneau(0xffffff, 7, 1.3, 8, -7, 1, 3);
    panneau(0xffe2ae, 6, 2, 7, 7, 0, 1); panneau(0xffffff, 3, 7, 1, 0, -5, 6); panneau(0xffe9c4, 3.4, 9, 3.2, 1, 3.4, 8); panneau(0xffdfa8, 1.7, 9, 2.4, -1, -1.2, 9); panneau(0x3a2a14, 1, 9, .9, 0, .9, 8.6);
    const p = new T.PMREMGenerator(rendu);
    scene.environment = p.fromScene(studio, .03).texture;
    p.dispose();
  }
  const cle = new T.DirectionalLight(0xfff1d6, 2.2); cle.position.set(-3, 5, 6); scene.add(cle);

  const or = new T.MeshStandardMaterial({ color: 0xe6c37c, metalness: 1, roughness: .24 });
  const orMat = new T.MeshStandardMaterial({ color: 0xcda35a, metalness: 1, roughness: .36 });

  // --- Monogramme GW ---
  const lettre = d => {
    const s = new T.ShapePath(), v = d.match(/[MLQCZ]|-?\d*\.?\d+/g);
    let i = 0, c = '';
    const x = () => +v[i++], y = () => -v[i++];
    while (i < v.length) {
      if (/[A-Z]/.test(v[i])) c = v[i++];
      if (c === 'Z') continue;
      if (c === 'M') s.moveTo(x(), y());
      else if (c === 'L') s.lineTo(x(), y());
      else if (c === 'Q') s.quadraticCurveTo(x(), y(), x(), y());
      else s.bezierCurveTo(x(), y(), x(), y(), x(), y());
    }
    const g = new T.ExtrudeGeometry(s.toShapes(false), { depth: 13, bevelThickness: 1.5, bevelSize: .9, bevelSegments: 5, curveSegments: 14 });
    g.center(); g.scale(.0275, .0275, .0275);
    return new T.Mesh(g, [or, orMat]);
  };
  const gw = new T.Group(), G = lettre(lettres.G.d), W = lettre(lettres.W.d);
  G.position.x = -1.18; W.position.set(.98, 0, -.05); gw.add(G, W); scene.add(gw);
  const ombre = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(70,50,15,.5)'); g.addColorStop(1, 'rgba(70,50,15,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const m = new T.Mesh(new T.PlaneGeometry(5.6, .55), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false }));
    m.position.set(0, -1.45, -.3); gw.add(m); return m;
  })();

  // --- Ordinateur et téléphone ---
  const plaque = (w, h, e, r, mat, b = .015) => {
    const s = new T.Shape(), x = w / 2 - b, y = h / 2 - b;
    s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
    s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
    const g = new T.ExtrudeGeometry(s, { depth: e - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 8 }); g.center();
    return new T.Mesh(g, mat);
  };
  const metal = new T.MeshStandardMaterial({ color: 0xb9b0a0, metalness: 1, roughness: .34 });
  const verre = new T.MeshStandardMaterial({ color: 0x0c0b09, metalness: .4, roughness: .25 });
  const L = 3.36, H = 2.14;
  const ordi = new T.Group(), capot = new T.Group();
  const base = plaque(L, 2.2, .1, .12, metal); base.rotation.x = -Math.PI / 2; ordi.add(base);
  {
    const touches = new T.InstancedMesh(new T.BoxGeometry(.185, .02, .165), new T.MeshStandardMaterial({ color: 0x1d1b17, roughness: .6 }), 70), m = new T.Matrix4();
    for (let i = 0; i < 70; i++) { m.setPosition((i % 14 - 6.5) * .212, .058, -.72 + Math.floor(i / 14) * .195); touches.setMatrixAt(i, m); }
    ordi.add(touches);
    const pave = plaque(1.1, .62, .012, .05, new T.MeshStandardMaterial({ color: 0x777064, metalness: 1, roughness: .5 }), .003);
    pave.rotation.x = -Math.PI / 2; pave.position.set(0, .05, .68); ordi.add(pave);
  }
  capot.position.set(0, .05, -1.08); ordi.add(capot);
  const dos = plaque(L, H, .07, .12, metal); dos.position.y = H / 2; capot.add(dos);
  const noir = plaque(L - .05, H - .05, .012, .1, verre, .004); noir.position.set(0, H / 2, .036); capot.add(noir);
  scene.add(ordi);

  const tel = new T.Group();
  tel.add(plaque(.86, 1.78, .09, .14, orMat));
  const telNoir = plaque(.82, 1.74, .012, .13, verre, .004); telNoir.position.z = .043; tel.add(telNoir);
  scene.add(tel);

  // --- Le site affiché : quatre calques dessinés, que l'on sépare dans l'espace ---
  const calque = (w, h, lw, lh) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.premultiplyAlpha = true;
    const m = new T.Mesh(new T.PlaneGeometry(lw, lh), new T.MeshBasicMaterial({ map: t, transparent: true, premultipliedAlpha: true, toneMapped: false, side: T.DoubleSide }));
    return { x: c.getContext('2d'), t, m, w, h };
  };
  const calques = Array.from({ length: 4 }, (_, i) => {
    const k = calque(1536, 960, 3.2, 2); k.m.position.y = H / 2; k.m.renderOrder = i + 1; capot.add(k.m); return k;
  });
  // Papier derrière les mots, pour qu'ils restent lisibles hors de l'écran
  const papier = new T.Mesh(new T.PlaneGeometry(1.32, .98), new T.MeshBasicMaterial({ color: 0xfbfaf7, transparent: true, toneMapped: false, side: T.DoubleSide }));
  papier.position.set(-.85, .115, -.001); papier.renderOrder = 2.5; calques[2].m.add(papier);
  const mobile = calque(440, 960, .77, 1.68); mobile.m.position.z = .053; tel.add(mobile.m);

  const themes = [
    { a: 'Le travail bien fait, près de chez vous', b: 'Demander un devis', c: ['#f3d9a4', '#e2a765', '#9c6a3c', '#5c3d26', '#2c1e15'] },
    { a: 'Une table face au lac', b: 'Réserver une table', c: ['#f6c7a0', '#d9735a', '#8e3b3f', '#51232e', '#25121b'] },
    { a: 'Ensemble, on va plus loin', b: 'Nous rejoindre', c: ['#eef0c8', '#a9c08a', '#5e8263', '#30513f', '#152a22'] },
    { a: 'Une expertise à votre écoute', b: 'Prendre rendez-vous', c: ['#e4e9ee', '#a5bccb', '#5b7f98', '#2f4b62', '#142535'] },
  ];
  let theme = 0;
  const paysage = (x, X, Y, w, h, c) => {
    x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); x.translate(X, Y);
    const ciel = x.createLinearGradient(0, 0, 0, h * .7); ciel.addColorStop(0, c[1]); ciel.addColorStop(1, c[0]);
    x.fillStyle = ciel; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,250,232,.95)'; x.beginPath(); x.arc(w * .68, h * .27, h * .062, 0, 7); x.fill();
    const lac = h * .72;
    for (let k = 1; k < 4; k++) {
      x.fillStyle = c[k]; x.beginPath(); x.moveTo(0, lac);
      for (let i = 0; i <= w; i += 4) {
        const u = i / h * (1.5 + k * .55) + k * 7.3;
        const tri = v => Math.abs((v % 2 + 2) % 2 - 1);
        x.lineTo(i, h * (.24 + k * .115) + h * .25 * (.58 * tri(u) + .26 * tri(u * 2.3 + 1) + .11 * tri(u * 5.1) + .05 * tri(u * 11.7)));
      }
      x.lineTo(w, lac); x.fill();
    }
    const eau = x.createLinearGradient(0, lac, 0, h); eau.addColorStop(0, c[2]); eau.addColorStop(1, c[4]);
    x.fillStyle = eau; x.fillRect(0, lac, w, h - lac);
    x.fillStyle = 'rgba(255,240,205,.5)';
    for (let i = 0; i < 16; i++) { const l = h * (.02 + .16 * Math.abs(Math.sin(i * 2.7))); x.fillRect(w * .68 - l / 2, lac + 5 + i * i * h * .001 + i * 4, l, 2.5); }
    x.restore();
  };
  // Réduit la taille puis coupe en lignes pour que le texte tienne toujours
  const ecrire = (x, txt, X, Y, larg, taille, police, coul, lignesMax, inter = 1.04) => {
    let l;
    for (;;) {
      x.font = police.replace('$', taille); l = ['']; let ok = true;
      for (const mot of txt.split(/\s+/)) {
        const e = (l.at(-1) + ' ' + mot).trim();
        if (x.measureText(e).width <= larg) l[l.length - 1] = e; else if (l.at(-1)) l.push(mot); else l[l.length - 1] = mot;
        if (x.measureText(mot).width > larg) ok = false;
      }
      if ((ok && l.length <= lignesMax) || taille < 20) break;
      taille *= .93;
    }
    x.fillStyle = coul; l.forEach((t, i) => x.fillText(t, X, Y + i * taille * inter));
    return Y + (l.length - 1) * taille * inter;
  };
  const serif = '600 $px "Cormorant Garamond"', sans = '400 $px "DM Sans"';
  const dessiner = () => {
    const t = themes[theme], nom = $('nom-essai').value.trim() || 'Votre nom';
    const [fond, img, mots, btn] = calques;
    for (const k of [...calques, mobile]) { k.x.clearRect(0, 0, k.w, k.h); k.x.textAlign = 'left'; k.t.needsUpdate = true; }
    let x = fond.x;
    x.fillStyle = '#fbfaf7'; x.fillRect(0, 0, 1536, 960);
    x.font = '400 23px "DM Sans"'; x.fillStyle = t.c[4]; ['Accueil', 'Nos réalisations', 'Contact'].forEach((s, i) => x.fillText(s, [92, 208, 420][i], 78));
    x.fillStyle = t.c[2]; x.fillRect(92, 884, 520, 2); x.fillStyle = '#6a655c'; x.font = '400 21px "DM Sans"'; x.fillText('Haute-Savoie', 92, 925);
    paysage(img.x, 690, 0, 846, 960, t.c);
    const y = ecrire(mots.x, nom, 92, 330, 560, 124, serif, t.c[4], 3, .95);
    ecrire(mots.x, t.a, 94, y + 78, 520, 35, sans, '#5a564f', 2, 1.4);
    x = btn.x; x.fillStyle = t.c[3]; x.beginPath(); x.roundRect(92, 730, 350, 88, 6); x.fill();
    x.fillStyle = '#fff'; x.font = '500 29px "DM Sans"'; x.textAlign = 'center'; x.fillText(t.b, 267, 784);
    x = mobile.x; x.beginPath(); x.roundRect(0, 0, 440, 960, 52); x.save(); x.clip();
    x.fillStyle = '#fbfaf7'; x.fillRect(0, 0, 440, 960); paysage(x, 0, 0, 440, 430, t.c);
    const z = ecrire(x, nom, 34, 530, 372, 74, serif, t.c[4], 3, .95);
    ecrire(x, t.a, 35, z + 54, 370, 27, sans, '#5a564f', 2, 1.4);
    x.fillStyle = t.c[3]; x.fillRect(34, 836, 372, 78); x.fillStyle = '#fff'; x.font = '500 27px "DM Sans"'; x.textAlign = 'center'; x.fillText(t.b, 220, 884); x.restore();
  };
  dessiner();
  Promise.all(['600 60px "Cormorant Garamond"', '400 20px "DM Sans"'].map(f => document.fonts.load(f))).then(dessiner);
  $('nom-essai').addEventListener('input', dessiner);
  $('themes').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    [...$('themes').children].forEach((k, i) => { const o = k === b; k.setAttribute('aria-pressed', o); if (o) theme = i; });
    dessiner();
  });

  // --- Mise en scène ---
  const panneaux = [...document.querySelectorAll('.panneau')].map(el => ({ el, de: +el.dataset.de, a: +el.dataset.a }));
  const clair = new T.Color(0xf9f8f6), sombre = new T.Color(0x1a1814), tiede = new T.Color(0x9a8a6c), teinte = new T.Color();
  let large = 1, haut = 1, petit = false;
  const taille = () => {
    large = innerWidth; haut = toile.clientHeight || innerHeight; petit = large <= 800;
    rendu.setPixelRatio(Math.min(devicePixelRatio, petit ? 1.75 : 2));
    rendu.setSize(large, haut, false);
    camera.aspect = large / haut; camera.updateProjectionMatrix();
  };
  addEventListener('resize', taille); taille();
  const souris = { x: 0, y: 0, lx: 0, ly: 0 };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { souris.x = e.clientX / large - .5; souris.y = e.clientY / haut - .5; } });

  const avancement = () => Math.max(0, -histoire.getBoundingClientRect().top / (histoire.offsetHeight - innerHeight));
  let p = avancement(), avant = 0, debut = 0;

  const placer = (temps, dt) => {
    const cible = avancement(), enContact = contact.getBoundingClientRect().top < innerHeight;
    const visible = cible < 1 + innerHeight / (histoire.offsetHeight - innerHeight) || enContact;
    toile.style.visibility = visible ? 'visible' : 'hidden';
    if (!visible) { p = Math.min(1, cible); document.body.style.backgroundColor = '#1a1814'; return false; }
    p += (Math.min(1, cible) - p) * (1 - Math.exp(-dt * 7));
    const amorti = 1 - Math.exp(-dt * 4);
    souris.lx += (souris.x - souris.lx) * amorti; souris.ly += (souris.y - souris.ly) * amorti;
    const vueH = 2 * 9 * Math.tan(17.5 * Math.PI / 180), vueL = vueH * camera.aspect;
    const entree = 1 - Math.pow(1 - Math.min(1, (temps - debut) / 1.9), 4);

    const nuit = enContact ? 1 : lisse(.08, .16, p);
    if (nuit < .5) teinte.lerpColors(clair, tiede, nuit * 2); else teinte.lerpColors(tiede, sombre, nuit * 2 - 1);
    document.body.style.backgroundColor = '#' + teinte.getHexString();
    for (const { el, de, a } of panneaux) {
      const o = de < 0 ? 1 - lisse(a - .06, a, p) : lisse(de, de + .03, p) * (1 - lisse(a - .03, a, p));
      el.style.setProperty('--o', o.toFixed(3)); el.style.setProperty('--dy', ((p < (de + a) / 2 ? 1 : -1) * (1 - o) * 26).toFixed(1) + 'px');
      el.style.visibility = o < .02 ? 'hidden' : 'visible';
    }

    // Les deux lettres s'écartent comme une porte
    gw.visible = enContact || p < .27; ordi.visible = !enContact && p > .135; tel.visible = !enContact && p > .66;
    if (enContact) {
      const e = petit ? Math.min(.52, vueL / 5) : Math.min(.92, vueL / 12), r = contact.getBoundingClientRect();
      gw.scale.setScalar(e);
      gw.position.set(petit ? 0 : vueL * .27, (petit ? vueH * .27 : 0) - r.top / haut * vueH * (r.top > 0 || petit ? 1 : 0), 0);
      gw.rotation.set(souris.ly * .3, Math.sin(temps * .45) * .5 + souris.lx * .6, 0);
      G.position.set(-1.18, 0, 0); W.position.set(.98, 0, -.05); G.rotation.y = W.rotation.y = 0; ombre.visible = false;
    } else if (gw.visible) {
      const o = lisse(.05, .26, p), e = petit ? Math.min(.56, vueL / 4.9) : Math.min(1.04, vueL / 11.6);
      ombre.visible = true; ombre.material.opacity = entree * (1 - lisse(.02, .1, p));
      gw.scale.setScalar(e * mix(.6, 1, entree));
      gw.position.set(mix(petit ? 0 : vueL * .245, 0, lisse(.02, .16, p)), petit ? mix(vueH * .235, vueH * .1, o) : .05, mix(-3, 0, entree) + o * 7.2);
      gw.rotation.set(mix(.5, .06, entree) + souris.ly * .25, mix(-2.6, -.38, entree) * (1 - lisse(.02, .14, p)) + (Math.sin(temps * .6) * .1 + souris.lx * .6) * (1 - o), 0);
      G.position.set(-1.18 - o * 2.6, 0, 0); W.position.set(.98 + o * 2.6, 0, -.05);
      G.rotation.y = -o * 1.1; W.rotation.y = o * 1.1;
    }

    if (ordi.visible) {
      const vient = lisse(.12, .25, p), eclate = lisse(.21, .29, p) * (1 - lisse(.62, .73, p)), fin = lisse(.62, .75, p);
      const e = petit ? vueL / 4.4 : Math.min(1.12, vueL / 8.6);
      ordi.scale.setScalar(e * mix(1, petit ? .86 : 1.06, fin));
      ordi.position.set(petit ? mix(-.05, -.12, fin) : mix(vueL * .19, -vueL * .17, fin), (petit ? mix(vueH * .1, vueH * .165, fin) : -1.05) - (1 - vient) * 1.2, mix(-9, 0, vient) - eclate * .7);
      ordi.rotation.set(mix(.5, .16, vient) + souris.ly * .12, mix(-1.6, -.62, vient) + fin * (petit ? .5 : .84) + lisse(.33, .65, p) * -.16 + souris.lx * .22 + Math.sin(temps * .5) * .025, 0);
      capot.rotation.x = mix(Math.PI / 2, -.16, lisse(.15, .235, p));
      // Calque mis en avant : mots, puis images, puis bouton
      const actif = [0, lisse(.38, .42, p) * (1 - lisse(.5, .54, p)), 1 - lisse(.38, .42, p), lisse(.5, .54, p)];
      calques.forEach((k, i) => {
        k.m.position.z = .046 + i * .0025 + eclate * i * (petit ? .5 : .66) + eclate * (i ? actif[i] * .3 : 0);
        k.m.material.opacity = i ? mix(1, mix(.42, 1, actif[i]), eclate) : 1;
      });
      papier.material.opacity = calques[2].m.material.opacity; papier.visible = eclate > .01;
    }
    if (tel.visible) {
      const v = lisse(.68, .8, p), e = petit ? vueL / 4.4 : Math.min(1.12, vueL / 8.6);
      tel.scale.setScalar(e * (petit ? .8 : .95));
      tel.position.set(petit ? vueL * .33 : -vueL * .17 + 1.95 * e, mix(-4.5, petit ? vueH * .165 + .35 * e : -.62 * e - .1, v), petit ? 1 : 1.5);
      tel.rotation.set(.05 + souris.ly * .12, mix(-2.4, -.3, v) + souris.lx * .3, 0);
    }
    return true;
  };

  const boucle = ms => {
    const t = ms / 1000, dt = Math.min(.05, t - avant); avant = t; debut ||= t;
    if (placer(t, dt)) rendu.render(scene, camera);
  };
  toile.addEventListener('webglcontextlost', () => { rendu.setAnimationLoop(null); document.documentElement.classList.remove('avec3d'); toile.classList.remove('pret'); });
  document.documentElement.classList.add('avec3d');
  // La page change de hauteur : on revient sur l'ancre demandée
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  p = avancement();
  rendu.compile(scene, camera);
  rendu.setAnimationLoop(boucle);
  toile.classList.add('pret');
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  try { demarrer(); } catch (e) { console.warn('3D indisponible', e); document.documentElement.classList.remove('avec3d'); }
}
