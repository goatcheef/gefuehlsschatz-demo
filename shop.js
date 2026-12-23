(() => {
  const S = window.SHOP, D = window.DATEN, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const euro = n => n.toLocaleString('de-DE', { style: 'currency', currency: 'EUR', minimumFractionDigits: Number.isInteger(n) ? 0 : 2 });
  const icon = n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const alter = v => v.alter.replace(/[–-]/, ' bis ');
  const V = k => ({ k, band: +k[0], ...D.vorlagen[k] });
  const seite = (v, kind) => `img/b${v.band}-${v.s + (kind ? 1 : 0)}`;
  const bild = (pfad, alt, extra = '') => `<img src="${pfad}-k.webp" alt="${esc(alt)}" width="480" height="679" draggable="false" ${extra}>`;

  const BAENDE = [
    { t: 'Kennenlernen & Beziehung', p: 'Für die ersten Stunden: ankommen, Regeln finden, Vertrauen aufbauen.', f: '#5b7a69' },
    { t: 'Gefühle erkennen & benennen', p: 'Gefühle entdecken, ihnen einen Namen geben und sie zeigen.', f: '#c39a3f' },
    { t: 'Wut & Impulskontrolle', p: 'Wut verstehen, frühe Zeichen bemerken und Pausen üben.', f: '#b5603d' },
    { t: 'Angst & Sorgen', p: 'Ängsten in kleinen Schritten begegnen und Mut sammeln.', f: '#7484a3' },
    { t: 'Aufmerksamkeit & Selbstorganisation', p: 'Anfangen, dranbleiben und den Alltag ordnen.', f: '#5c8e5e' },
    { t: 'Trauer, Trennung & Familie', p: 'Verluste und Veränderungen begleiten, den Selbstwert stärken.', f: '#8c6b5c' },
  ];

  /* Steuerung für alle Karussells: zurück, Pause, weiter. Automatik stoppt bei Zeiger, Fokus und außerhalb des Bildes. */
  function karussell(el, weiter, ms) {
    const st = $('[data-steuer]', el);
    st.innerHTML = `<button class="rund" type="button" aria-label="Zurück">${icon('links')}</button>` +
      (ms && !ruhig ? `<button class="rund" type="button" data-pause aria-label="Automatik anhalten">${icon('pause')}</button>` : '') +
      `<button class="rund" type="button" aria-label="Weiter">${icon('rechts')}</button>`;
    const kn = $$('button', st), pause = $('[data-pause]', st);
    let an = !!pause, halt = false, sicht = false, uhr;
    const plan = () => { clearTimeout(uhr); if (an && !halt && sicht) uhr = setTimeout(() => { if (!document.hidden) weiter(1, true); plan(); }, ms); };
    kn[0].onclick = () => { weiter(-1); plan(); };
    kn.at(-1).onclick = () => { weiter(1); plan(); };
    if (pause) pause.onclick = () => { an = !an; pause.innerHTML = icon(an ? 'pause' : 'start'); pause.setAttribute('aria-label', an ? 'Automatik anhalten' : 'Automatik starten'); halt = false; plan(); };
    const setz = h => { halt = h; plan(); };
    el.addEventListener('pointerenter', e => e.pointerType === 'mouse' && setz(true));
    el.addEventListener('pointerleave', () => setz(false));
    el.addEventListener('focusin', e => e.target.matches(':focus-visible') && setz(true));
    el.addEventListener('focusout', () => setz(false));
    new IntersectionObserver(([e]) => { sicht = e.isIntersecting; plan(); }, { threshold: .25 }).observe(el);
    return { neu: plan };
  }

  /* Wischen auf Bühnen ohne eigene Scrollspur */
  function wischen(el, fn) {
    let x = null, y;
    el.addEventListener('pointerdown', e => { x = e.clientX; y = e.clientY; });
    el.addEventListener('pointerup', e => { if (x === null) return; const dx = e.clientX - x; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - y)) fn(dx < 0 ? 1 : -1); x = null; });
    el.addEventListener('pointercancel', () => { x = null; });
  }

  /* Karussell mit echter Scrollspur */
  function spur(el, ms) {
    const sp = $('.spur', el);
    karussell(el, (r, auto) => {
      const k = sp.children; if (k.length < 2) return;
      const schritt = k[1].offsetLeft - k[0].offsetLeft, ende = sp.scrollWidth - sp.clientWidth - 4;
      let ziel = sp.scrollLeft + r * schritt * (auto ? 1 : Math.max(1, Math.floor(sp.clientWidth / schritt) - 1));
      if (r > 0 && sp.scrollLeft >= ende) ziel = 0; else if (r < 0 && sp.scrollLeft <= 4) ziel = ende + 4;
      sp.scrollTo({ left: ziel, behavior: ruhig ? 'auto' : 'smooth' });
    }, ms);
  }

  /* Lupe */
  const lupe = $('#lupe'); let gruppe = [], pos = 0;
  const zeigLupe = i => { pos = (i + gruppe.length) % gruppe.length; const g = gruppe[pos], im = $('img', lupe); im.src = g.pfad + '.webp'; im.alt = g.text; $('figcaption', lupe).textContent = g.text; };
  const oeffne = (g, i) => { gruppe = g; zeigLupe(i); lupe.showModal(); };
  $('.lupe-l').onclick = () => zeigLupe(pos - 1);
  $('.lupe-r').onclick = () => zeigLupe(pos + 1);
  lupe.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') zeigLupe(pos - 1); if (e.key === 'ArrowRight') zeigLupe(pos + 1); });
  wischen(lupe, r => zeigLupe(pos + r));
  $$('dialog').forEach(d => { $('.lupe-zu', d).onclick = () => d.close(); d.addEventListener('click', e => e.target === d && d.close()); });

  /* Verzeichnis eines Bandes */
  function verzeichnis(b) {
    const d = $('#verzeichnis');
    $('#vz-titel').textContent = `Band ${b}: ${BAENDE[b - 1].t}`;
    $('ol', d).innerHTML = Object.keys(D.vorlagen).filter(k => +k[0] === b).map(V).map(v => `<li><b>${esc(v.t)}</b><span>${v.art}, ${alter(v)}</span></li>`).join('');
    d.showModal(); d.scrollTop = 0;
  }

  /* Start: Bände als Coverflow */
  {
    const el = $('#flow'), b = $('.flow-buehne', el); let akt = 0;
    b.innerHTML = BAENDE.map((x, i) => `<button type="button" class="cover" aria-label="Band ${i + 1}: ${esc(x.t)}">${bild(`img/b${i + 1}-1`, '', i ? '' : 'fetchpriority="high"')}</button>`).join('');
    const c = [...b.children];
    const zeig = i => { akt = (i + 6) % 6; c.forEach((k, j) => { let d = (j - akt + 6) % 6; if (d > 3) d -= 6; k.style.setProperty('--d', d); k.style.setProperty('--a', Math.abs(d)); k.tabIndex = d ? -1 : 0; }); };
    const k = karussell(el, r => zeig(akt + r), 3200);
    c.forEach((x, i) => x.onclick = () => { if (i !== akt) { zeig(i); k.neu(); } else verzeichnis(i + 1); });
    wischen(b, r => { zeig(akt + r); k.neu(); });
    zeig(0); setTimeout(() => el.classList.add('da'), 60);
  }

  /* Situationen */
  {
    const liste = $('.sit-liste'), feld = $('.sit-feld'), blaetter = $('.blaetter'), sek = $('.finder');
    let kind = true, akt = 0;
    const kurz = ['spricht nicht', 'kommt zum ersten Mal', 'findet keine Worte für Gefühle', 'explodiert', 'macht sich viele Sorgen', 'hat Angst vor Trennung oder Schule', 'ist unruhig', 'hat jemanden verloren', 'lebt in zwei Zuhause', 'traut sich wenig zu'];
    const farbe = [0, 0, 1, 2, 3, 3, 4, 5, 5, 1];
    liste.innerHTML = kurz.map((t, i) => `<button type="button" role="tab" id="sit-${i}" aria-controls="sit-feld">Das Kind ${t}</button>`).join('');
    const tabs = [...liste.children];
    const drehe = () => {
      $$('.wahl button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.seite === 'kind') === kind));
      $$('.blatt', blaetter).forEach(b => { b.classList.toggle('sie', !kind); b.setAttribute('aria-label', `${V(b.dataset.v).t}, Seite ${kind ? 'für das Kind' : 'für Sie'} vergrößern`); });
    };
    const zeig = i => {
      akt = i; const s = D.situationen[i], h = s.stunden[0], vs = h.v.map(V);
      tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; });
      feld.setAttribute('aria-labelledby', 'sit-' + i);
      sek.style.setProperty('--ton', BAENDE[farbe[i]].f);
      $('.sit-nr').textContent = `Stunde ${h.nr} von 50`;
      $('.sit-titel').textContent = h.t;
      blaetter.innerHTML = vs.map((v, j) => `<div class="blatt-platz" style="--i:${j}"><button type="button" class="blatt" data-v="${v.k}"><span>${bild(seite(v, 1), '')}</span><span class="r">${bild(seite(v, 0), '')}</span></button><p><b>${esc(v.t)}</b>Band ${v.band}, ${alter(v)}</p></div>`).join('');
      const g = vs.flatMap(v => [1, 0].map(k => ({ pfad: seite(v, k), text: `${v.t} (Seite für ${k ? 'das Kind' : 'die Fachkraft'})` })));
      $$('.blatt', blaetter).forEach((b, j) => b.onclick = () => oeffne(g, j * 2 + (kind ? 0 : 1)));
      $('.sit-weitere').textContent = 'Vier weitere Stunden dazu: ' + s.stunden.slice(1).map(x => `„${x.t}“`).join(', ') + '.';
      blaetter.scrollLeft = 0; drehe();
    };
    tabs.forEach((t, i) => t.onclick = () => { zeig(i); liste.scrollTo({ left: t.offsetLeft - 20, behavior: ruhig ? 'auto' : 'smooth' }); });
    liste.addEventListener('keydown', e => { const r = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!r) return; e.preventDefault(); const n = (akt + r + 10) % 10; zeig(n); tabs[n].focus(); });
    $$('.wahl button').forEach(b => b.onclick = () => { kind = b.dataset.seite === 'kind'; drehe(); });
    zeig(0);
  }

  /* Bände als aufklappende Streifen */
  {
    const el = $('.streifen');
    el.innerHTML = BAENDE.map((x, i) => `<article class="st" style="--f:${x.f}"><img src="img/foto-${i + 1}.webp" alt="" width="1200" height="862" loading="lazy"><button type="button" class="st-knopf" aria-expanded="false"><span>${esc(x.t)}</span></button><div class="st-text"><div><p>${x.p}</p><button type="button" class="btn btn-hell">Alle 25 Vorlagen</button></div></div></article>`).join('');
    const st = [...el.children];
    const auf = i => st.forEach((s, j) => { const o = i === j; s.classList.toggle('offen', o); $('.st-knopf', s).setAttribute('aria-expanded', o); $('.st-text', s).inert = !o; });
    st.forEach((s, i) => { $('.st-knopf', s).onclick = () => auf(i); $('.btn', s).onclick = () => verzeichnis(i + 1); });
    auf(1);
  }

  /* Aufbau einer Vorlage */
  {
    const li = $$('.schritte li'), m = $$('.blatt-gross i');
    const zeig = i => { li.forEach((x, j) => x.classList.toggle('an', i === j)); m.forEach((x, j) => x.classList.toggle('an', i === j)); };
    const mitte = innerWidth <= 760 ? '-80% 0px -18% 0px' : '-48% 0px -48% 0px';
    const o = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && zeig(li.indexOf(e.target))), { rootMargin: mitte });
    li.forEach(x => o.observe(x)); zeig(0);
  }

  /* Fragen aus den Vorlagen, wörtlich aus den Bänden */
  {
    const F = [['Was heizt deine Lok am meisten an?', '3.01'], ['Welche Sorge darf heute parken?', '4.02'], ['Wer sitzt am liebsten neben dir?', '1.04'], ['Wie laut war deine Wut heute?', '2.03'], ['Was ist das Beste an deiner Insel?', '1.01'], ['Was war heute ein bisschen mutig?', '4.06']];
    const el = $('#saetze'), b = $('.satz-buehne', el); let akt = 0;
    b.innerHTML = F.map(([t, k]) => `<figure><blockquote>„${t}“</blockquote><figcaption>${esc(V(k).t)}, Band ${k[0]}</figcaption></figure>`).join('');
    const f = [...b.children], zeig = i => { akt = (i + f.length) % f.length; f.forEach((x, j) => { x.classList.toggle('an', j === akt); x.setAttribute('aria-hidden', j !== akt); }); };
    const k = karussell(el, r => zeig(akt + r), 4500); wischen(b, r => { zeig(akt + r); k.neu(); }); zeig(0);
  }

  /* Einblick */
  {
    const g = ['1.12', '3.01', '2.01', '4.02', '5.09', '6.05', '4.22', '3.07', '2.13', '5.15', '4.01', '6.20', '1.15', '2.05'].map(k => { const v = V(k); return { pfad: seite(v, 1), text: v.t, art: `${v.art}, Band ${v.band}` }; });
    const el = $('#galerie'), sp = $('.spur', el);
    sp.innerHTML = g.map(x => `<button type="button" class="blatt-karte">${bild(x.pfad, '', 'loading="lazy"')}<b>${esc(x.text)}</b><span>${x.art}</span></button>`).join('');
    [...sp.children].forEach((x, i) => x.onclick = () => oeffne(g, i));
    spur(el, 3000);
  }

  /* Bewertungen: nur echte. In der Vorschau stehen gekennzeichnete Platzhalter. */
  {
    const sek = $('#stimmen'), echt = S.bewertungen, sp = $('.spur', sek);
    if (echt.length || !S.live) {
      sek.hidden = false;
      if (echt.length) {
        $('[data-hinweis]').textContent = S.bewertungsHinweis || '';
        sp.innerHTML = echt.map(b => `<figure class="stimme">${b.sterne ? `<p class="sterne" role="img" aria-label="${+b.sterne} von 5 Sternen">${'★'.repeat(b.sterne)}<i>${'★'.repeat(5 - b.sterne)}</i></p>` : ''}<blockquote>„${esc(b.text)}“</blockquote><figcaption><b>${esc(b.name)}</b>${esc([b.rolle, b.ort].filter(Boolean).join(', '))}</figcaption></figure>`).join('');
      } else {
        $('[data-hinweis]').textContent = 'Nur in der Vorschau sichtbar. Hier erscheinen echte Bewertungen, sobald sie in config.js stehen.';
        sp.innerHTML = ['Welche Vorlage kam in der Stunde gut an?', 'Wie lief die Vorbereitung?', 'Wie hat ein stilles Kind mitgemacht?', 'Was sagen die Eltern zum Elternbrief?', 'Wie klappt der Einsatz in der Schule?'].map(t => `<figure class="stimme leer"><p class="marker">Platzhalter</p><blockquote>${t}</blockquote><figcaption><b>Name</b>Beruf, Ort</figcaption></figure>`).join('');
      }
      spur($('#stimmen-karussell'), 0);
    }
  }

  /* Erweiterungen und Kasse */
  const EXTRAS = [
    ['sinne', 'sinne-12', '300 Aktivitäten für Sinne und Feinmotorik', 'Zehn Bereiche mit Ideen aus Alltagsmaterial.'],
    ['gruppe', 'gruppe-9', 'Soziale Kompetenz in der Gruppe', '12 fertige Treffen für 4 bis 8 Kinder.'],
    ['schule', 'schule-16', 'Paket Schule und Kita', 'Werkzeuge und Kurz-Übungen für den Gruppenalltag.'],
    ['karten', 'karten-14', '60 Gefühlskarten', '60 Karten mit Fragen auf der Rückseite und 10 Spielideen.'],
    ['tafeln', 'tafeln-6', 'Kommunikationstafeln', '24 Bildtafeln für Kinder, denen Worte (noch) schwerfallen.'],
    ['spiele', 'spiele-5', '10 Brettspiele', 'Spielpläne, Anleitungen und 120 Karten zum Ausdrucken.'],
    ['ruheinsel', 'ruheinsel-25', 'Die Ruheinsel', '16 Übungen und 24 Strategiekarten für eine Ruheecke.'],
    ['teen', 'teen-4', 'Teen-Paket', '20 Vorlagen für Jugendliche von 12 bis 17 Jahren.'],
  ].map(([id, b, t, p]) => ({ id, b, t, p, preis: S.extraPreise[id] ?? null }));
  const wahl = new Set(), waehlbar = x => x.preis !== null && (!S.live || S.extrasParameter);
  function kasse() {
    const g = EXTRAS.filter(x => wahl.has(x.id));
    $('.gewaehlt').innerHTML = g.map(x => `<div class="zeile"><span>${esc(x.t)}</span><b>${euro(x.preis)}</b><button type="button" class="weg" data-id="${x.id}" aria-label="${esc(x.t)} entfernen">${icon('zu')}</button></div>`).join('');
    $('[data-summe]').textContent = euro(S.preis + g.reduce((s, x) => s + x.preis, 0));
    $$('.weg').forEach(b => b.onclick = () => schalte(b.dataset.id));
    $$('.extra').forEach(e => { const k = $('.btn', e); if (!k) return; const an = wahl.has(e.dataset.id); e.classList.toggle('an', an); k.setAttribute('aria-pressed', an); k.innerHTML = an ? icon('haken') + 'Dabei' : icon('plus') + 'Dazulegen'; });
  }
  const schalte = id => { wahl.has(id) ? wahl.delete(id) : wahl.add(id); kasse(); };
  {
    const el = $('#extras-karussell'), sp = $('.spur', el);
    sp.innerHTML = EXTRAS.map(x => `<article class="extra" data-id="${x.id}"><div class="extra-bild">${bild('img/' + x.b, `Seite aus: ${x.t}`, 'loading="lazy"')}</div><h3>${x.t}</h3><p>${x.p}</p><div class="extra-fuss">${x.preis !== null ? `<b>${euro(x.preis)}</b>` : S.live ? '' : '<b class="offen">Preis offen</b>'}${waehlbar(x) ? '<button type="button" class="btn btn-rand btn-klein"></button>' : ''}</div></article>`).join('');
    $$('.extra .btn', sp).forEach(b => b.onclick = () => schalte(b.closest('.extra').dataset.id));
    spur(el, 0);
  }
  $$('[data-preis]').forEach(e => e.textContent = euro(S.preis));
  $('[data-steuerhinweis]').textContent = S.steuerHinweis || '';
  $('#kaufknopf').onclick = () => {
    if (!S.checkoutUrl) { $('.kasse-meldung').textContent = 'Vorschau: Die Kasse ist noch nicht verbunden.'; return; }
    const u = new URL(S.checkoutUrl, location.href);
    if (S.extrasParameter && wahl.size) u.searchParams.set(S.extrasParameter, [...wahl].join(','));
    location.href = u;
  };
  kasse();

  if (S.lizenz) { const f = $('#frage-lizenz'); f.hidden = false; $('p', f).textContent = S.lizenz; }
  if (S.kontaktEmail) { const k = $('[data-kontakt]'); k.hidden = false; k.href = 'mailto:' + S.kontaktEmail; }

  /* Vorschau-Balken */
  if (!S.live) {
    const offen = EXTRAS.filter(x => x.preis === null).length;
    const f = [!S.checkoutUrl && 'Link zur Kasse', !S.steuerHinweis && 'Steuerhinweis', !S.kontaktEmail && 'Kontaktadresse', !S.lizenz && 'Nutzungsrechte', !S.impressumFertig && 'Impressum', !S.datenschutzFertig && 'Datenschutzerklärung', !S.bewertungen.length && 'echte Bewertungen', offen && `Preise für ${offen} Erweiterungen`, !S.extrasParameter && 'Übergabe der Erweiterungen an die Kasse'].filter(Boolean);
    const v = $('#vorschau'); v.hidden = false;
    v.innerHTML = `<details><summary>Vorschau, noch nicht veröffentlicht. Offen: ${f.length} Punkte</summary><p>${f.join(', ')}.</p></details>`;
  }

  /* Einblenden */
  const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('drin'); o.unobserve(e.target); } }), { threshold: .12 });
  $$('.auf').forEach(e => o.observe(e));
})();
