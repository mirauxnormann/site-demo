/* ═══════════════════════════════════════════════
   LES TOITS DE L’ÎLE — Main JS · La Réunion (974)
   ═══════════════════════════════════════════════ */

// ─── Navbar scroll effect ───
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

// ─── Mobile burger menu ───
const burger = document.getElementById('burger');
const navLinks = document.querySelector('.nav-links');
function setMenu(open) {
  burger.classList.toggle('open', open);
  navLinks.classList.toggle('open', open);
  document.body.classList.toggle('menu-open', open); // bloque le défilement de la page derrière le menu
}
burger.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => setMenu(false));
});

// ─── Reveal on scroll ───
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal-up').forEach(el => revealObserver.observe(el));

// ─── Gallery filter + lightbox integration ───
const filterBtns = document.querySelectorAll('.filter-btn');
let allItems = Array.from(document.querySelectorAll('.gallery-item[data-src]'));
let visibleItems = [...allItems];

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;
    visibleItems = filter === 'all' ? [...allItems] : allItems.filter(i => i.dataset.category === filter);

    allItems.forEach(item => {
      const match = filter === 'all' || item.dataset.category === filter;
      item.style.transition = 'opacity 0.3s, transform 0.3s';
      if (match) {
        item.style.opacity = '1';
        item.style.transform = 'scale(1)';
        item.style.display = '';
      } else {
        item.style.opacity = '0';
        item.style.transform = 'scale(0.94)';
        setTimeout(() => { item.style.display = 'none'; }, 300);
      }
    });
  });
});

// ─── Lightbox ───
const lightbox  = document.getElementById('lightbox');
const lbImg     = document.getElementById('lbImg');
const lbTitle   = document.getElementById('lbTitle');
const lbDesc    = document.getElementById('lbDesc');
const lbCat     = document.getElementById('lbCat');
const lbCurrent = document.getElementById('lbCurrent');
const lbTotal   = document.getElementById('lbTotal');
const lbLoader  = document.getElementById('lbLoader');
const lbClose   = document.getElementById('lbClose');
const lbPrev    = document.getElementById('lbPrev');
const lbNext    = document.getElementById('lbNext');
const lbBackdrop = document.getElementById('lbBackdrop');

let lbIndex = 0;

function lbOpen(index) {
  lbIndex = index;
  lbRender();
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function lbClose_() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

function lbRender() {
  const item = visibleItems[lbIndex];
  if (!item) return;

  // loader
  lbLoader.classList.remove('hidden');
  lbImg.classList.add('loading');

  const src = item.dataset.src;
  const img = new Image();
  img.onload = () => {
    lbImg.src = src;
    lbImg.alt = item.dataset.title || '';
    lbImg.classList.remove('loading');
    lbLoader.classList.add('hidden');
  };
  img.src = src;

  lbTitle.textContent   = item.dataset.title || '';
  lbDesc.textContent    = item.dataset.desc  || '';
  lbCat.textContent     = item.dataset.cat   || '';
  lbCurrent.textContent = lbIndex + 1;
  lbTotal.textContent   = visibleItems.length;

  lbPrev.disabled = lbIndex === 0;
  lbNext.disabled = lbIndex === visibleItems.length - 1;
}

function lbGo(dir) {
  const next = lbIndex + dir;
  if (next >= 0 && next < visibleItems.length) {
    lbIndex = next;
    lbRender();
  }
}

// Open on click
allItems.forEach((item, _) => {
  item.style.cursor = 'pointer';
  item.addEventListener('click', () => {
    const idx = visibleItems.indexOf(item);
    if (idx !== -1) lbOpen(idx);
  });
});

lbClose.addEventListener('click', lbClose_);
lbBackdrop.addEventListener('click', lbClose_);
lbPrev.addEventListener('click', (e) => { e.stopPropagation(); lbGo(-1); });
lbNext.addEventListener('click', (e) => { e.stopPropagation(); lbGo(1); });

document.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape')      lbClose_();
  if (e.key === 'ArrowLeft')   lbGo(-1);
  if (e.key === 'ArrowRight')  lbGo(1);
});

// Touch swipe on lightbox
let touchStartX = 0;
lightbox.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
lightbox.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(dx) > 50) lbGo(dx < 0 ? 1 : -1);
});

// ─── Avant / Après sliders (multi) ───
(function () {
  let activeSlider = null;

  document.querySelectorAll('.ba-slider').forEach(slider => {
    const before = slider.querySelector('.ba-before');
    const handle = slider.querySelector('.ba-handle');
    if (!before || !handle) return;

    function setPosition(clientX) {
      const rect = slider.getBoundingClientRect();
      let pct = (clientX - rect.left) / rect.width;
      pct = Math.min(Math.max(pct, 0.03), 0.97);
      before.style.clipPath = `inset(0 ${(1 - pct) * 100}% 0 0)`;
      handle.style.left = (pct * 100) + '%';
    }

    slider.addEventListener('mousedown', e => {
      activeSlider = { slider, setPosition };
      slider.classList.add('dragging');
      setPosition(e.clientX);
      e.preventDefault();
    });

    slider.addEventListener('touchstart', e => {
      activeSlider = { slider, setPosition };
      slider.classList.add('dragging');
      setPosition(e.touches[0].clientX);
    }, { passive: true });
  });

  window.addEventListener('mousemove', e => {
    if (activeSlider) activeSlider.setPosition(e.clientX);
  });
  window.addEventListener('mouseup', () => {
    if (activeSlider) { activeSlider.slider.classList.remove('dragging'); activeSlider = null; }
  });
  window.addEventListener('touchmove', e => {
    if (activeSlider) activeSlider.setPosition(e.touches[0].clientX);
  }, { passive: true });
  window.addEventListener('touchend', () => {
    if (activeSlider) { activeSlider.slider.classList.remove('dragging'); activeSlider = null; }
  });
})();

// ─── Météo & Vigilance ───
(function () {
  const loading = document.getElementById('meteoLoading');
  const content = document.getElementById('meteoContent');
  const denied  = document.getElementById('meteoDenied');
  if (!content) return;

  const WMO = {
    0:  ['Ciel dégagé','☀️'],   1:  ['Peu nuageux','🌤️'],
    2:  ['Partiellement nuageux','⛅'], 3: ['Couvert','☁️'],
    45: ['Brouillard','🌫️'],    48: ['Brouillard givrant','🌫️'],
    51: ['Bruine légère','🌦️'], 53: ['Bruine','🌦️'],   55: ['Bruine dense','🌧️'],
    61: ['Pluie légère','🌧️'],  63: ['Pluie modérée','🌧️'], 65: ['Pluie forte','🌧️'],
    71: ['Neige légère','❄️'],   73: ['Neige modérée','❄️'], 75: ['Neige forte','❄️'],
    77: ['Grains de neige','🌨️'],
    80: ['Averses légères','🌦️'], 81: ['Averses','🌦️'], 82: ['Averses violentes','⛈️'],
    85: ['Averses de neige','🌨️'], 86: ['Averses de neige fortes','🌨️'],
    95: ['Orage','⛈️'], 96: ['Orage avec grêle','⛈️'], 99: ['Orage violent','⛈️'],
  };

  const LEVELS = {
    vert:   { label: 'Pas de vigilance cyclonique', color: '#22c55e', bg: 'rgba(34,197,94,0.1)',   icon: '🟢' },
    jaune:  { label: 'Pré-alerte cyclonique',       color: '#eab308', bg: 'rgba(234,179,8,0.12)',  icon: '🟡' },
    orange: { label: 'Alerte cyclonique niveau 1',  color: '#f97316', bg: 'rgba(249,115,22,0.15)', icon: '🟠' },
    rouge:  { label: 'Alerte cyclonique niveau 2',  color: '#ef4444', bg: 'rgba(239,68,68,0.15)',  icon: '🔴' },
  };
  const PRIO = { vert: 0, jaune: 1, orange: 2, rouge: 3 };

  function level(gust, code) {
    const storm = [95, 96, 99].includes(code);
    if (gust >= 117 || (storm && gust >= 89)) return 'rouge';
    if (gust >= 89  || (storm && gust >= 70)) return 'orange';
    if (gust >= 70  || storm)                  return 'jaune';
    return 'vert';
  }

  function fmtDatetime(iso) {
    return new Date(iso).toLocaleString('fr-FR', { weekday:'long', day:'numeric', month:'long', hour:'2-digit', minute:'2-digit' });
  }

  async function getCity(lat, lon) {
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`, { headers: { 'Accept-Language': 'fr' } });
      const d = await r.json();
      return d.address.city || d.address.town || d.address.village || d.address.municipality || 'Votre région';
    } catch { return 'Votre région'; }
  }

  async function getWeather(lat, lon) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}`
      + `&current=temperature_2m,wind_speed_10m,wind_gusts_10m,weather_code,precipitation`
      + `&hourly=wind_speed_10m,wind_gusts_10m,weather_code`
      + `&forecast_days=4&wind_speed_unit=kmh&timezone=auto`;
    const r = await fetch(url);
    return r.json();
  }

  function peakAlert(hourly) {
    const now = new Date();
    let best = 'vert', maxGust = 0, start = null, end = null;
    for (let i = 0; i < Math.min(hourly.time.length, 72); i++) {
      if (new Date(hourly.time[i]) < now) continue;
      const g = hourly.wind_gusts_10m[i];
      const lv = level(g, hourly.weather_code[i]);
      if (PRIO[lv] > PRIO[best]) best = lv;
      if (g > maxGust) { maxGust = g; }
      if (lv !== 'vert') { if (!start) start = hourly.time[i]; end = hourly.time[i]; }
    }
    return { level: best, gust: maxGust, start, end };
  }

  function render(city, data) {
    const cur = data.current;
    const h   = data.hourly;
    const [wLabel, wIcon] = WMO[cur.weather_code] || ['Variable', '🌡️'];
    const alert = peakAlert(h);
    const al = LEVELS[alert.level];

    // next 24h bars
    const now = new Date();
    const bars = [];
    for (let i = 0; i < h.time.length && bars.length < 24; i++) {
      if (new Date(h.time[i]) >= now) bars.push({ t: h.time[i], g: h.wind_gusts_10m[i], c: h.weather_code[i] });
    }
    const maxG = Math.max(...bars.map(b => b.g), 30);
    const barsHTML = bars.map((b, idx) => {
      const lv = level(b.g, b.c);
      const pct = Math.max(Math.round((b.g / Math.max(maxG, 120)) * 100), 4);
      const hr = new Date(b.t).toLocaleString('fr-FR', { hour:'2-digit', minute:'2-digit' });
      const lbl = idx % 6 === 0 ? `<span class="meteo-bar-label">${hr}</span>` : '';
      return `<div class="meteo-bar-wrap"><div class="meteo-bar" style="height:${pct}%;background:${LEVELS[lv].color}" title="${Math.round(b.g)} km/h · ${hr}"></div>${lbl}</div>`;
    }).join('');

    let alertHTML;
    if (alert.level === 'vert') {
      alertHTML = `<div class="meteo-alert" style="--al-color:${al.color};--al-bg:${al.bg}">
        <span class="meteo-alert-icon">${al.icon}</span>
        <div><strong>${al.label}</strong><p>Aucune perturbation cyclonique significative prévue dans les 72 prochaines heures.</p></div>
      </div>`;
    } else {
      const typeLabel = ['rouge','orange'].includes(alert.level) ? 'RISQUE CYCLONIQUE' : 'VENTS FORTS';
      alertHTML = `<div class="meteo-alert meteo-alert--active" style="--al-color:${al.color};--al-bg:${al.bg}">
        <span class="meteo-alert-icon">${al.icon}</span>
        <div>
          <strong>${al.label} — ${typeLabel}</strong>
          <p>Rafales cycloniques pouvant atteindre <strong>${Math.round(alert.gust)} km/h</strong></p>
          ${alert.start ? `<p>Début prévu : <strong>${fmtDatetime(alert.start)}</strong></p>` : ''}
          ${alert.end   ? `<p>Fin estimée : <strong>${fmtDatetime(alert.end)}</strong></p>`   : ''}
        </div>
      </div>`;
    }

    const now2 = new Date();
    const updated = now2.toLocaleString('fr-FR', { hour:'2-digit', minute:'2-digit' });

    content.innerHTML = `
      <div class="meteo-header">
        <div class="meteo-location">📍 <strong>${city}</strong></div>
        <div class="meteo-updated">Mis à jour à ${updated}${precise ? '' : ' · <button type="button" class="meteo-locate">Utiliser ma position exacte</button>'}</div>
      </div>
      <div class="meteo-current">
        <div class="meteo-main">
          <span class="meteo-icon">${wIcon}</span>
          <span class="meteo-temp">${Math.round(cur.temperature_2m)}°C</span>
          <span class="meteo-desc">${wLabel}</span>
        </div>
        <div class="meteo-stats">
          <div class="meteo-stat"><span class="meteo-stat-icon">💨</span><span class="meteo-stat-val">${Math.round(cur.wind_speed_10m)} km/h</span><small>Vent</small></div>
          <div class="meteo-stat"><span class="meteo-stat-icon">🌬️</span><span class="meteo-stat-val">${Math.round(cur.wind_gusts_10m)} km/h</span><small>Rafales</small></div>
          <div class="meteo-stat"><span class="meteo-stat-icon">🌧️</span><span class="meteo-stat-val">${cur.precipitation} mm</span><small>Précip.</small></div>
        </div>
      </div>
      ${alertHTML}
      <div class="meteo-forecast">
        <div class="meteo-forecast-label">Rafales sur les 24 prochaines heures</div>
        <div class="meteo-bars">${barsHTML}</div>
      </div>`;

    loading.style.display = 'none';
    content.style.display = 'block';
  }

  // Position approximative d'après la connexion internet (sans autorisation à demander).
  async function getIpLocation() {
    const r = await fetch('https://get.geojs.io/v1/ip/geo.json');
    const d = await r.json();
    if (!d.latitude || !d.longitude) throw new Error('position IP inconnue');
    return { lat: +d.latitude, lon: +d.longitude, city: d.city || null };
  }

  // Position précise du navigateur, seulement si le visiteur l'autorise.
  function getBrowserLocation() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) return reject(new Error('géolocalisation indisponible'));
      navigator.geolocation.getCurrentPosition(
        pos => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude, city: null }),
        reject,
        { timeout: 15000, maximumAge: 10 * 60 * 1000 }
      );
    });
  }

  const FALLBACK = { lat: -21.0545, lon: 55.2265, city: 'Saint-Gilles-les-Bains' };
  let precise = false;

  async function show(loc) {
    const [weather, city] = await Promise.all([
      getWeather(loc.lat, loc.lon),
      loc.city ? Promise.resolve(loc.city) : getCity(loc.lat, loc.lon),
    ]);
    render(city, weather);
    denied.style.display = 'none';
  }

  let lastPrecise = null;

  // Position précise : seulement si le visiteur l'a déjà autorisée ou s'il clique sur le bouton
  // (demander la position dès l'ouverture de la page est intrusif, surtout sur téléphone).
  async function usePrecise() {
    try {
      lastPrecise = await getBrowserLocation();
      precise = true;
      await show(lastPrecise);
    } catch { /* refus ou indisponible : on garde la ville estimée */ }
  }
  content.addEventListener('click', e => {
    if (!e.target.closest('.meteo-locate')) return;
    e.target.textContent = 'Localisation…';
    usePrecise();
  });

  async function load() {
    if (precise && lastPrecise) {
      try { await show(lastPrecise); return; } catch {}
    }
    try {
      if (navigator.permissions) {
        const st = await navigator.permissions.query({ name: 'geolocation' });
        if (st.state === 'granted') { await usePrecise(); if (precise) return; }
      }
    } catch {}
    try {
      await show(await getIpLocation());
    } catch {
      try { await show(FALLBACK); }
      catch {
        // service météo momentanément indisponible : nouvel essai dans 20 secondes
        if (content.style.display !== 'block') loading.innerHTML = '<p style="padding:40px;text-align:center">Météo momentanément indisponible, nouvel essai en cours…</p>';
        setTimeout(load, 20000);
      }
    }
  }

  load();
  setInterval(load, 30 * 60 * 1000);
})();

// ─── Carte zones d'intervention ───
(function () {
  const mapEl = document.getElementById('zonesMap');
  if (!mapEl || typeof L === 'undefined') return;

  const reunionCenter = [-21.115, 55.536];

  // Sur téléphone, le doigt doit faire défiler la page et non rester bloqué dans la carte
  // (le zoom par pincement et les boutons +/- restent disponibles).
  const touch = L.Browser.mobile;
  const map = L.map('zonesMap', {
    center: reunionCenter,
    zoom: 10,
    scrollWheelZoom: false,
    dragging: !touch,
    tap: false,
    zoomControl: true,
  });

  // Les tuiles CARTO exigent désormais une clé d'API : on utilise les tuiles OpenStreetMap.
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19,
  }).addTo(map);

  const mainIcon = L.divIcon({
    className: '',
    html: '<div class="zone-pin zone-pin--main"></div>',
    iconSize: [20, 20],
    iconAnchor: [10, 10],
    popupAnchor: [0, -16],
  });

  const cityIcon = L.divIcon({
    className: '',
    html: '<div class="zone-pin zone-pin--city"></div>',
    iconSize: [12, 12],
    iconAnchor: [6, 6],
    popupAnchor: [0, -10],
  });

  // Siège + les 24 communes de La Réunion (toutes desservies).
  const cities = [
    { name: 'Saint-Gilles-les-Bains', coords: [-21.0545, 55.2265], main: true,  label: '<strong>Les Toits de l\'Île</strong><br>48 rue des Sables, Saint-Gilles-les-Bains' },
    { name: "Saint-Paul", coords: [-21.0096, 55.2707], main: false, label: "<strong>Saint-Paul</strong><br>Commune desservie" },
    { name: "Le Port", coords: [-20.937, 55.2919], main: false, label: "<strong>Le Port</strong><br>Commune desservie" },
    { name: "La Possession", coords: [-20.9253, 55.3358], main: false, label: "<strong>La Possession</strong><br>Commune desservie" },
    { name: "Trois-Bassins", coords: [-21.1044, 55.2988], main: false, label: "<strong>Trois-Bassins</strong><br>Commune desservie" },
    { name: "Saint-Leu", coords: [-21.1706, 55.2886], main: false, label: "<strong>Saint-Leu</strong><br>Commune desservie" },
    { name: "Les Avirons", coords: [-21.242, 55.339], main: false, label: "<strong>Les Avirons</strong><br>Commune desservie" },
    { name: "L’Étang-Salé", coords: [-21.265, 55.366], main: false, label: "<strong>L’Étang-Salé</strong><br>Commune desservie" },
    { name: "Saint-Denis", coords: [-20.8823, 55.4504], main: false, label: "<strong>Saint-Denis</strong><br>Commune desservie" },
    { name: "Sainte-Marie", coords: [-20.8969, 55.549], main: false, label: "<strong>Sainte-Marie</strong><br>Commune desservie" },
    { name: "Sainte-Suzanne", coords: [-20.9061, 55.6067], main: false, label: "<strong>Sainte-Suzanne</strong><br>Commune desservie" },
    { name: "Saint-André", coords: [-20.9633, 55.6503], main: false, label: "<strong>Saint-André</strong><br>Commune desservie" },
    { name: "Bras-Panon", coords: [-21.0017, 55.6767], main: false, label: "<strong>Bras-Panon</strong><br>Commune desservie" },
    { name: "Saint-Benoît", coords: [-21.034, 55.713], main: false, label: "<strong>Saint-Benoît</strong><br>Commune desservie" },
    { name: "Sainte-Rose", coords: [-21.1272, 55.7936], main: false, label: "<strong>Sainte-Rose</strong><br>Commune desservie" },
    { name: "La Plaine-des-Palmistes", coords: [-21.135, 55.628], main: false, label: "<strong>La Plaine-des-Palmistes</strong><br>Commune desservie" },
    { name: "Salazie", coords: [-21.027, 55.539], main: false, label: "<strong>Salazie</strong><br>Commune desservie" },
    { name: "Saint-Louis", coords: [-21.286, 55.411], main: false, label: "<strong>Saint-Louis</strong><br>Commune desservie" },
    { name: "Saint-Pierre", coords: [-21.3393, 55.4781], main: false, label: "<strong>Saint-Pierre</strong><br>Commune desservie" },
    { name: "Le Tampon", coords: [-21.278, 55.517], main: false, label: "<strong>Le Tampon</strong><br>Commune desservie" },
    { name: "Entre-Deux", coords: [-21.247, 55.472], main: false, label: "<strong>Entre-Deux</strong><br>Commune desservie" },
    { name: "Petite-Île", coords: [-21.354, 55.565], main: false, label: "<strong>Petite-Île</strong><br>Commune desservie" },
    { name: "Saint-Joseph", coords: [-21.378, 55.619], main: false, label: "<strong>Saint-Joseph</strong><br>Commune desservie" },
    { name: "Saint-Philippe", coords: [-21.359, 55.768], main: false, label: "<strong>Saint-Philippe</strong><br>Commune desservie" },
    { name: "Cilaos", coords: [-21.134, 55.472], main: false, label: "<strong>Cilaos</strong><br>Commune desservie" },
  ];

  cities.forEach(city => {
    L.marker(city.coords, { icon: city.main ? mainIcon : cityIcon, title: city.name, alt: city.name })
      .addTo(map)
      .bindPopup(city.label);
  });
  const fit = () => map.fitBounds(L.latLngBounds(cities.map(c => c.coords)), { padding: [20, 20] });
  fit();

  // La carte est créée pendant l'animation d'apparition : on recalcule sa taille une fois visible.
  new IntersectionObserver((entries, obs) => {
    if (entries[0].isIntersecting) { setTimeout(() => { map.invalidateSize(); fit(); }, 800); obs.disconnect(); }
  }).observe(mapEl);
})();

// ─── Contact form ───
const form = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');
if (form) {
  // Les demandes de devis sont envoyées par email (lestoitsdelile@gmail.com) via Web3Forms.
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const label = btn.querySelector('span');
    btn.disabled = true;
    label.textContent = 'Envoi en cours…';
    const d = Object.fromEntries(new FormData(form));
    if (d.botcheck) return; // case cachée cochée = robot : on n'envoie rien
    const payload = {
      access_key: '5e032bd9-95c5-4986-98ef-343eb29e3bec',
      subject: `Nouvelle demande de devis — ${d.nom}`,
      from_name: "Site Les Toits de l'Île",
      Nom: d.nom,
      Téléphone: d.tel,
      Email: d.email || 'non renseigné',
      'Type de travaux': d.service || 'non précisé',
      Message: d.message || ''
    };
    if (d.email) payload.replyto = d.email;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 20000); // pas de blocage infini
    try {
      const r = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      });
      const res = await r.json().catch(() => ({}));
      if (!r.ok || !res.success) throw new Error(res.message || r.status);
      form.style.display = 'none';
      formSuccess.classList.add('show');
    } catch (err) {
      console.error('Envoi du formulaire :', err);
      btn.disabled = false;
      label.textContent = 'Envoyer ma demande';
      alert("L'envoi n'a pas fonctionné. Appelez-nous au 06 93 42 73 08 ou écrivez à lestoitsdelile@gmail.com.");
    } finally {
      clearTimeout(timer);
    }
  });
}

// ─── Active nav link ───
const sections   = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navAnchors.forEach(a => a.classList.remove('active-link'));
      const active = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
      if (active) active.classList.add('active-link');
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });
sections.forEach(s => navObserver.observe(s));
