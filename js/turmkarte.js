// Karte des Mattturms (Kapitel 5, Johannes 27.12.2026): der Turm von vorne, aufgeschnitten wie ein Puppenhaus.
// Jede Aufgabe ist eine gezählte Stufe (6, 5, 6 und 5 in der Prüfung = 22). Nach einer Station steigt das Kätzchen so viele Stufen,
// wie sie Aufgaben hatte, und zündet am Ende ihre Fackel an. Die Prüfung zündet Wolkes Laterne an, dann finden Flosses Boote heim.
// Das Bild fährt mit: Man sieht immer das Stockwerk, in dem das Kätzchen gerade ist. Bilder: tools/turm/turm.py (dieselben Zahlen in LAEUFE).
(function () {
  'use strict';
  const CA = window.CatAttack; if (!CA) return;
  const ci = CA.KAPITEL.findIndex(c => c.id === 'k5'); if (ci < 0) return;
  const I = CA.intern, $ = s => document.querySelector(s), K = CA.KAPITEL[ci], HOCH = 1975, MITTE = 512;
  const LAEUFE = [[352, 1541, 6, 53, 1, 1, 48], [603, 1222, 5, 51.5, -1, 7, 48], [395, 967, 6, 46, 1, 12, 45], [628, 692, 5, 42, -1, 18, 45]]; // Fuß x, y, Stufen, Höhe, Richtung, erste Nummer, Breite
  const ANZAHL = { 'k5-flucht': 6, 'k5-mattbilder': 5, 'k5-matt-schach': 6, 'k5-boss': 5 };
  const STOCK = [['Erdgeschoss', 1385], ['1. Stock', 1085], ['2. Stock', 822], ['Ganz oben', 520]], GANZ = 4;
  const STUFE = [null]; LAEUFE.forEach(([x, y, n, h, dr, , b], l) => { for (let k = 0; k < n; k++) STUFE.push({ x: x + dr * b * (k + .5), y: y - h * (k + 1) - 6, dr, l, b }); });
  let nr = 0; const TEILE = K.stationen.filter(s => ANZAHL[s.id]).map(s => { const von = nr + 1; nr += ANZAHL[s.id]; return { id: s.id, st: s, von, bis: nr, l: STUFE[nr].l }; });
  const teil = id => TEILE.find(t => t.id === id), idx = id => K.stationen.findIndex(s => s.id === id), da = id => CA.starsOf(id) > 0;
  const offen = id => CA.kapitelOffen(ci) && I.unlocked(K, idx(id)), frei = id => I.freiwillig(K, idx(id)), fertig = () => da('k5-boss');
  const ziel = () => { const t = TEILE.find(t => offen(t.id) && !da(t.id) && !frei(t.id)); return t ? t.id : null; };
  const stand = () => { if (fertig()) return 22; const z = ziel(); return z ? teil(z).von - 1 : 0; }; // Stufe, auf der das Kätzchen steht
  const ebeneVon = k => (k >= 22 ? GANZ : STUFE[k + 1].l);
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const ruhig = () => { try { return !document.body.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return true; } };
  const warte = ms => new Promise(r => setTimeout(r, ms));
  const kz = () => ((CA.progress().kaetzchen || {}).variante) || 'rot';
  // Auf jeder Stufe steht eine schwarze Figur (Johannes 27.12.); springt das Kätzchen darauf, purzelt sie die Treppe hinunter
  const FIGUR = k => k === 22 ? 'k' : 'pnpbprpnpbpq'[(k * 5) % 12];
  // e rollt von Stufe zu Stufe: weg = [[x, y], …] ab der eigenen Stelle, g = Größe; Rückgabe: Dauer in ms
  function purzle(e, weg, g, ab = 0) {
    const [x0, y0] = weg[0], n = weg.length - 1, F = [{ transform: 'none', offset: 0 }]; let dreh = 0;
    for (let i = 1; i <= n; i++) { const [x, y] = weg[i], [a, b] = weg[i - 1]; dreh -= 125; F.push({ transform: `translate(${(x + a) / 2 - x0}px, ${Math.min(y, b) - y0 - 9}px) rotate(${dreh + 62}deg)`, offset: (i - .5) / n }, { transform: `translate(${x - x0}px, ${y - y0 + g * .2}px) rotate(${dreh}deg)`, offset: i / n }); }
    const ms = 150 * n; e.animate(F, { duration: ms, delay: ab, easing: 'linear', fill: 'forwards' }); return ms + ab;
  }
  let ebene = 0, satz = '', lauf = 0, tuerBlick = false, letzter = null, groesse = 1;

  // ---------- Bild ----------
  const DREHT = { 6: [40, 72], 11: [36, 66], 17: [28, 54] }; // letzte Stufe vor der Kehre: so weit daneben stehen Kätzchen und Fackel auf dem Holzboden
  const ORT = k => (k <= 0 ? { x: 296, y: 1538, h: 84 } : k >= 22 ? { x: 655, y: 402, h: 120 } : { x: STUFE[k].x + (DREHT[k] ? STUFE[k].dr * DREHT[k][0] : 0), y: STUFE[k].y + 2, h: 74 });
  const fackel = (t, an) => {
    const S = STUFE[t.bis], x = S.x + S.dr * (DREHT[t.bis] || [0, -27])[1], r = 330;
    return { licht: `<i class="tk-licht${an ? ' an' : ''}" data-licht="${t.id}" style="left:${x - r}px;top:${S.y - 70 - r}px;width:${2 * r}px;height:${2 * r}px;background-position:${-(x - r)}px ${-(S.y - 70 - r)}px"></i>`,
      stab: `<span class="tk-fackel${an ? ' an' : ''}" data-fackel="${t.id}" style="left:${x - 18}px;top:${S.y - 96}px"><svg width="36" height="100" viewBox="0 0 36 100" aria-hidden="true"><path d="M15 98h6l3-60H12z" fill="#7A4B27" stroke="#17121A" stroke-width="2.4" stroke-linejoin="round"/><path d="M8 32h20l-3 11H11z" fill="#5B5563" stroke="#17121A" stroke-width="2.4" stroke-linejoin="round"/><g class="tk-flamme"><path d="M8 33C2 22 12 18 15 1c11 8 20 20 13 32z" fill="#E8541C" stroke="#7A1F0C" stroke-width="2.2" stroke-linejoin="round"/><path d="M11 33c-3-8 4-11 6-21 7 6 11 14 7 21z" fill="#FF9A2B"/><path d="M14 33c-2-5 2-7 4-12 4 4 6 8 3 12z" fill="#FFE27A"/></g></svg></span>` };
  };
  // Die gemalten Levelsteine (Johannes 27.12.) sind selbst die erste Stufe ihrer Station und tragen deren Zahl, das Kätzchen steht davor; die Fackel steckt am Ende der Station. Bild: tools/turm/steine.py
  const stein = (t, art) => { const S = STUFE[t.von], x = S.x - S.dr * 10, i = TEILE.indexOf(t);
    return `<button type="button" class="tk-stein ${art}" data-kd="${t.id}" aria-label="${esc(t.st.titel)}, ${CA.starsOf(t.id)} von 3 Sternen${art === 'zu' ? ' (noch zu)' : ''}" style="left:${x - 44}px;top:${S.y - 85}px"><i style="background-position:${i * 100 / 3}% 0"></i><b>${t.von}</b></button><span class="tk-name ${art}" data-kd="${t.id}" aria-hidden="true" style="left:${S.x - S.dr * 52}px;top:${S.y - [82, 74, 70, 86][i]}px"><b>${esc(t.st.boss ? 'Prüfung' : t.st.titel)}</b><span class="tk-sterne">${art === 'zu' ? '🔒' : [1, 2, 3].map(j => `<i class="${j <= CA.starsOf(t.id) ? 'da' : ''}">★</i>`).join('')}</span></span>`; };
// Flosses Flotte kommt heim (Bild: tools/turm/boote.py): x, y = Mitte der Wasserlinie, b = Breite, sp = nach links, w = Anfahrt, d = Verzögerung
  const BOOT = (n, x, y, b, sp, w, d) => `<span class="tk-boot${n ? '' : ' flosse'}"${n ? '' : ' data-flosse="1"'} style="left:${x - b / 2}px;top:${y - b * .79}px;width:${b}px;height:${b * .857}px;--w:${w}px;animation-delay:${d}s"><i class="${sp ? 'sp' : ''}" style="background-position:${n * 50}% 0;animation-delay:${-n * .9}s"></i>${n ? '' : `<em>Ahoi!</em>${[0, 1, 2, 3, 4].map(k => `<u style="animation-delay:${k * .75}s;--g:${10 + k * 5 % 13}px;--q:${(k % 3 - 1) * 16}px"></u>`).join('')}`}</span>`;
  function welt(k, an, hell, ruht) { // k = Stufe des Kätzchens, an(id) = Fackel brennt, hell = Laterne brennt
    const z = ziel(), F = TEILE.filter(t => t.id !== 'k5-boss').map(t => fackel(t, an(t.id))), O = ORT(k), T = z && !hell && !ruht ? teil(z) : null;
    let tritte = '', steine = '', figuren = ''; const erste = TEILE.map(t => t.von);
    if (!hell) for (let i = k + 1; i <= 22; i++) if (!erste.includes(i)) figuren += `<span class="tk-figur" data-figur="${i}" style="left:${STUFE[i].x - 17}px;top:${STUFE[i].y - 35}px"><img src="${window.PIECE_IMG[FIGUR(i)]}" alt=""></span>`;
    TEILE.forEach(t => { steine += stein(t, da(t.id) && (an(t.id) || hell) ? 'fertig' : T === t ? 'jetzt' : offen(t.id) ? '' : 'zu'); for (let i = t.von + 1; i <= t.bis; i++) { const S = STUFE[i], art = da(t.id) && (an(t.id) || hell) ? 'fertig' : T === t ? 'jetzt' : offen(t.id) ? '' : 'zu'; tritte += `<i class="tk-tritt ${art}" data-kd="${t.id}" data-stufe="${i}" style="left:${S.x - S.b / 2 - 3}px;top:${S.y - 3}px;width:${S.b + 6}px;background-position:${-(S.x - S.b / 2 - 3)}px ${-(S.y - 3)}px"></i>`; } });
    return `<div class="tk-himmel"></div><div class="tk-turm"></div><div class="tk-lichter">${F.map(f => f.licht).join('')}</div>
      <span class="tk-tuer"><i></i></span><div class="tk-laterne" aria-hidden="true"><i class="tk-strahl l"></i><i class="tk-strahl r"></i><i class="tk-glas"></i><i class="tk-schein"></i></div>
      <div class="tk-boote" aria-hidden="true">${BOOT(1, 965, 1480, 235, true, 620, .2)}${BOOT(2, 1140, 1595, 270, true, 760, .5)}${BOOT(0, -45, 1592, 440, false, -820, 0)}</div>
      ${tritte}${F.map(f => f.stab).join('')}${steine}${figuren}<span class="tk-katze" aria-hidden="true" style="left:${O.x}px;top:${O.y}px;--h:${O.h}px"><img src="bilder/kaetzchen-${kz()}.png?v=1" alt="" draggable="false"></span>`;
  }
  function tafel() { // nur die Stockwerke (Johannes 27.12.); die Level öffnet man über die Steine im Turm
    const z = ziel(), fertigE = fertig(), F = STOCK.map(([n], l) => ({ n, l, T: TEILE.find(t => t.l === l) }));
    return `<div class="tk-etagen">${F.map(({ n, l, T }) => `<button type="button" class="tk-etage${ebene === l ? ' hier' : ''}" data-ebene="${l}"${ebene === l ? ' aria-current="true"' : ''}><i aria-hidden="true">${da(T.id) ? (T.st.boss ? '🏮' : '🔥') : T.id === z ? '🐾' : '🔒'}</i>${n}</button>`).join('')}${fertigE ? `<button type="button" class="tk-etage${ebene === GANZ ? ' hier' : ''}" data-ebene="${GANZ}"><i aria-hidden="true">🗼</i>Ganzer Turm</button>` : ''}</div>${fertigE ? '<button type="button" class="btn primary tk-weiter" id="tk-weiter">Weiter zur Landkarte</button>' : ''}`;
  }
  function text() {
    if (satz) return satz;
    if (fertig()) return 'Mein Licht brennt wieder! Alle Boote finden heim. Du kannst jede Stufe noch einmal üben.';
    const z = ziel(); if (!z) return 'Der Turm ist noch zu.';
    const t = teil(z), n = t.bis - t.von + 1;
    if (t.st.boss) return 'Nur noch fünf Stufen bis zum Licht! Jetzt kommt die Prüfung.';
    if (t.von === 1) return 'Willkommen in meinem Turm! Löst du eine Aufgabe, steigst du eine Stufe. Tippe auf den leuchtenden Stein!';
    return n === 1 ? `Die Fackel brennt! Weiter geht es auf Stufe ${t.von}.` : `Die Fackel brennt! Jetzt kommen die Stufen ${t.von} bis ${t.bis}.`;
  }
  function sprich(t) { const S = window.STIMME; if (!S) return; const id = S.zu(t, 'wolke'); if (id) S.spiele(id); }

  // ---------- Kamera ----------
  function kamera(sanft) {
    const app = $('#app'), f = app.querySelector('.tk-fenster'), w = app.querySelector('.tk-welt'), kd = app.querySelector('.tk'); if (!f) return;
    const B = kd.clientWidth || 1000, kopfH = (app.querySelector('.kd-kopf') || {}).offsetHeight || 60, m = app.querySelector('.kd-mira'), quer = window.innerWidth > window.innerHeight;
    kd.classList.toggle('quer', quer);
    const T = app.querySelector('.tk-tafel'), miraOben = m && quer && window.innerHeight < 480, platz = Math.max(220, window.innerHeight - kopfH - (miraOben ? 0 : (m || {}).offsetHeight || 90));
    const tafelB = quer ? (T.offsetWidth || 180) + 20 : 0, H = quer ? platz : Math.max(260, platz - T.offsetHeight); // hochkant liegt die Tafel darunter
    f.classList.toggle('sanft', !!sanft && !ruhig()); f.style.height = H + 'px'; const frei = B - tafelB;
    const ganz = ebene === GANZ && !tuerBlick, s = ganz ? Math.min(H / (HOCH - 40), frei / 860) : Math.min(1.75, H / (B < 600 ? 430 : 470), frei / 610), V = H / s; groesse = s;
    let y = ganz ? HOCH / 2 + 10 : tuerBlick ? 1760 : STOCK[ebene][1]; if (V < HOCH) y = Math.max(V / 2, Math.min(HOCH - V / 2, y));
    w.style.setProperty('--schrift', Math.max(15, 13 / (ganz ? 1 : s)).toFixed(1) + 'px'); w.classList.toggle('ganz', ganz); w.classList.toggle('sanft', !!sanft && !ruhig()); w.style.transform = `translate(${(frei / 2 - MITTE * s).toFixed(1)}px, ${(H / 2 - y * s).toFixed(1)}px) scale(${s.toFixed(4)})`;
  }
  function tafelNeu() { const t = $('#app .tk-tafel'); if (t) t.innerHTML = tafel(); }
  function fahre(l) { if (l === ebene && !tuerBlick) return; ebene = l; tuerBlick = false; tafelNeu(); kamera(true); }

  // ---------- Bewegung ----------
  const katze = () => $('#app .tk-katze');
  const pose = p => { const i = katze() && katze().querySelector('img'); if (i) i.src = p ? `bilder/kz-${kz()}-${p}.webp?v=1` : `bilder/kaetzchen-${kz()}.png?v=1`; };
  const stelle = k => { const e = katze(), O = ORT(k); if (e) { e.style.left = O.x + 'px'; e.style.top = O.y + 'px'; e.style.setProperty('--h', O.h + 'px'); } };
  async function huepfe(von, bis, gilt) {
    for (let k = von + 1; k <= bis && gilt(); k++) {
      if (k <= 22 && k > 1 && STUFE[k].l !== STUFE[k - 1].l) fahre(STUFE[k].l);
      const a = ORT(k - 1), b = k === 22 ? { x: STUFE[22].x, y: STUFE[22].y } : ORT(k), e = katze(); stelle(k === 22 ? 21 : k); if (k === 22) { e.style.left = b.x + 'px'; e.style.top = b.y + 'px'; }
      const dx = a.x - b.x, dy = a.y - b.y;
      e.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: `translate(${dx * .45}px, ${Math.min(0, dy) - 26}px)`, offset: .5, easing: 'ease-in' }, { transform: 'none', offset: .86 }, { transform: 'scale(1.06, .93)', offset: .93 }, { transform: 'none' }], { duration: 330, easing: 'ease-out' });
      const f = document.querySelector(`#app [data-figur="${k}"]`);
      if (f) { const weg = [], l = STUFE[k].l; for (let j = k; j >= Math.max(1, k - 5) && STUFE[j].l === l; j--) weg.push([STUFE[j].x, STUFE[j].y]); weg.push([weg[weg.length - 1][0] - STUFE[k].dr * 55, weg[weg.length - 1][1] + 48]); setTimeout(() => f.remove(), purzle(f, weg, 34, 90) + 30); }
      await warte(350);
    }
  }
  async function steige(t, von) { // t ist gerade geschafft: Stufe für Stufe hinauf, dann brennt die Fackel
    const nummer = ++lauf, gilt = () => nummer === lauf && !!$('#app .tk-welt');
    await warte(500); if (!gilt()) return; await huepfe(von, t.bis, gilt); if (!gilt()) return;
    const f = document.querySelector(`#app [data-fackel="${t.id}"]`), l = document.querySelector(`#app [data-licht="${t.id}"]`); if (f) f.classList.add('an', 'neu'); if (l) l.classList.add('an'); pose('jubelt');
    document.querySelectorAll(`#app .tk-tritt[data-kd="${t.id}"]`).forEach(e => { e.className = 'tk-tritt fertig'; }); const s = document.querySelector(`#app .tk-stein[data-kd="${t.id}"]`); if (s) s.className = 'tk-stein fertig';
    satz = ''; const m = $('#kd-mira'); if (m) m.textContent = text(); kamera(true); sprich(text());
    await warte(1300); if (!gilt()) return; pose(''); male(true);
    fahre(ebeneVon(stand())); document.querySelectorAll('#app .tk-stein.jetzt, #app .tk-tritt.jetzt').forEach(e => { if (e.animate) e.animate([{ opacity: .3 }, { opacity: 1 }], 400); });
  }
  async function laterne() { // nach der Prüfung, einmal: die letzten fünf Stufen, das Licht, die Boote
    const nummer = ++lauf, gilt = () => nummer === lauf && !!$('#app .tk-welt'); I.markSeen('k5-karte-laterne');
    await warte(700); if (!gilt()) return; await huepfe(17, 22, gilt); if (!gilt()) return;
    stelle(22); $('#app .tk-welt').classList.add('hell'); pose('jubelt'); satz = ''; $('#kd-mira').textContent = text(); kamera(true); sprich(text()); $('#app .tk-stein[data-kd="k5-boss"]').className = 'tk-stein fertig'; await warte(1500); if (!gilt()) return; ebene = GANZ; tafelNeu(); kamera(true); await warte(4700); if (gilt()) pose('');
  }
  async function tuer() { // Kapitelanfang: draußen vor der Tür, die Tür geht auf, das Kätzchen geht hinein
    const nummer = ++lauf, gilt = () => nummer === lauf && !!$('#app .tk-welt'), e = katze(); I.markSeen('k5-karte-tuer');
    await warte(700); if (!gilt()) return; $('#app .tk-tuer').classList.add('auf'); await warte(750); if (!gilt()) return;
    e.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(0, -52px) scale(.86)', offset: .7, opacity: 1 }, { transform: 'translate(0, -62px) scale(.8)', opacity: 0 }], { duration: 900, easing: 'ease-in-out', fill: 'forwards' });
    await warte(950); if (!gilt()) return; e.getAnimations().forEach(a => a.cancel()); stelle(0); $('#app .tk-tuer').classList.remove('auf'); tuerBlick = false; kamera(true);
    e.animate([{ transform: 'translate(-30px, 0)', opacity: 0 }, { transform: 'none', opacity: 1 }], { delay: 500, duration: 500, fill: 'backwards' });
  }

  // ---------- Bildschirm ----------
  function male(nurInhalt, k = stand(), ohne) {
    const w = $('#app .tk-welt'); if (!w) return; const hell = fertig() && !(ohne === 'k5-boss');
    w.innerHTML = welt(k, id => da(id) && id !== ohne, hell, !!ohne); w.classList.toggle('hell', hell); tafelNeu(); const m = $('#kd-mira'); if (m) m.textContent = text();
    if (!nurInhalt) kamera(false);
  }
  function zeige(id, opts = {}) {
    lauf++; satz = '';
    const app = $('#app'), k = stand(), neu = opts.von && teil(opts.von), vorher = letzter; letzter = k;
    const steigt = neu && !neu.st.boss && da(neu.id) && vorher != null && k > vorher && neu.bis > vorher && !ruhig(), erstesLicht = fertig() && !I.seen('k5-karte-laterne') && !ruhig();
    const erstesMal = k === 0 && !I.seen('k5-karte-tuer') && !TEILE.some(t => da(t.id)) && !ruhig(), start = steigt ? neu.von - 1 : erstesLicht ? 17 : k;
    if (steigt) satz = neu.von === neu.bis ? 'Geschafft! Eine Stufe höher!' : `Geschafft! ${neu.bis - neu.von + 1} Stufen höher!`; else if (erstesLicht) satz = 'Geschafft! Jetzt die letzten fünf Stufen!';
    tuerBlick = erstesMal; ebene = steigt ? neu.l : erstesLicht ? 3 : id && teil(id) && da(id) && !opts.von && !fertig() ? teil(id).l : ebeneVon(k);
    app.classList.remove('station-view', 'wk-view'); app.classList.add('kd-view');
    const W = (window.SPRECHER || {}).wolke, max = K.stationen.length * 3;
    app.innerHTML = `<div class="kd tk"><div class="kd-kopf"><button class="btn kd-zurueck" id="kd-zurueck">‹ Landkarte</button><div class="kd-titel">${K.titel} · <span>Mattturm</span></div><div class="kd-summe">⭐ ${I.sterneKapitel(K)}<i> von </i>${max}</div></div>
      <div class="tk-fenster"><div class="tk-welt"></div></div><div class="tk-tafel"></div>
      <div class="kd-mira"><span class="avatar" style="${window.kopfStil(W, true)}">${esc(window.kopfText(W, true))}</span><div class="kd-blase"><b>${esc((W || {}).name || '')}</b><p id="kd-mira"></p></div></div></div>`;
    $('#kd-zurueck').addEventListener('click', () => { lauf++; CA.showHome(); });
    app.querySelector('.tk').addEventListener('click', klick);
    male(false, start, steigt ? neu.id : erstesLicht ? 'k5-boss' : undefined);
    if (tuerBlick) { const e = katze(); e.style.left = '512px'; e.style.top = '1888px'; e.style.setProperty('--h', '100px'); }
    window.scrollTo(0, 0); sprich(text());
    if (steigt) steige(neu, start); else if (erstesLicht) lichtFertig = laterne();
    (async () => { const n = lauf; if (!I.seen('k5-start')) { await I.showScene('k5', 'start'); I.markSeen('k5-start'); } if (erstesMal && lauf === n && $('#app .tk-welt')) tuer(); })();
  }
  // Nach der Prüfung (js/app.js): die Karte mit dem letzten Aufstieg zeigen; fertig, wenn der ganze Turm mit Licht und Booten zu sehen ist
  let lichtFertig = null;
  async function finale() {
    lichtFertig = null; zeige(null); const k = $('#app .tk'); if (k) { k.classList.add('finale'); kamera(false); } // solange nichts antippen
    await (lichtFertig || warte(ruhig() ? 300 : 1500));
  }
  function klick(e) {
    if (e.target.closest('#tk-weiter')) { lauf++; return CA.showHome(); }
    const fl = e.target.closest('[data-flosse]'); if (fl) { fl.classList.remove('huepft'); void fl.offsetWidth; fl.classList.add('huepft'); return; } // Flosse antippen: Er grüßt noch einmal
    const p = e.target.closest('[data-ebene]'); if (p) { if (!p.disabled) fahre(+p.dataset.ebene); return; }
    const b = e.target.closest('[data-kd]'); if (!b) return; const id = b.dataset.kd;
    if (!offen(id)) {
      satz = 'Dieser Stein ist noch zu. Erst der leuchtende Stein!'; $('#kd-mira').textContent = satz; sprich(satz); satz = '';
      b.classList.remove('wackeln'); void b.offsetWidth; b.classList.add('wackeln'); return;
    }
    lauf++; CA.openStation(ci, idx(id));
  }
  let zeit = null; window.addEventListener('resize', () => { clearTimeout(zeit); zeit = setTimeout(() => { if ($('#app .tk-welt')) kamera(false); }, 120); });

  const api = { ci, dorf: () => zeige(null), start: () => zeige(null), zeige, finale, landVon: () => 0, anderesLand: () => false, vorab() { }, zielStein: ziel, steinEl: id => $(`#app .tk-stein[data-kd="${id}"]`), steinNr: () => '', wegZwischen: () => null, laufe: () => 0, STUFE, TEILE, stand, ziel, ebene: () => ebene };
  CA.turmkarte = api; CA.karten = CA.karten || {}; CA.karten[ci] = api;

  // ---------- Beim Spielen: ein Stück Treppe neben dem Brett ----------
  // Je gelöster Aufgabe hüpft das Kätzchen eine Stufe höher, die letzte zündet die Fackel an. Bei jedem Matt kippt der schwarze König um und kullert die Treppe hinunter.
  const GEO = { quer: { W: 400, H: 270, kz: 74, kg: 62, st: 20 }, flach: { W: 460, H: 116, kz: 50, kg: 44, st: 8, fuss: 22 } };
  window.TURM = (app, st) => {
    const t = teil(st.id); if (!t) return {};
    app.dataset.kulisse = 'turm'; app.dataset.welt = 'turm'; app.style.setProperty('--ty', ['74%', '55%', '40%', '22%'][t.l]);
    const n = t.bis - t.von + 1, el = document.createElement('div'); el.className = 'ts'; el.setAttribute('aria-hidden', 'true'); app.appendChild(el);
    let auf = 0, G, warteschlange = Promise.resolve(), an = false;
    const FACKEL = '<svg viewBox="0 0 36 100"><path d="M15 98h6l3-60H12z" fill="#7A4B27" stroke="#17121A" stroke-width="2.4"/><path d="M8 32h20l-3 11H11z" fill="#5B5563" stroke="#17121A" stroke-width="2.4" stroke-linejoin="round"/><g class="tk-flamme"><path d="M8 33C2 22 12 18 15 1c11 8 20 20 13 32z" fill="#E8541C" stroke="#7A1F0C" stroke-width="2.2"/><path d="M11 33c-3-8 4-11 6-21 7 6 11 14 7 21z" fill="#FF9A2B"/><path d="M14 33c-2-5 2-7 4-12 4 4 6 8 3 12z" fill="#FFE27A"/></g></svg>';
    const LAMPE = '<svg viewBox="0 0 60 100"><path d="M30 4 52 24H8z" fill="#6E6A78" stroke="#17121A" stroke-width="3" stroke-linejoin="round"/><path class="ts-glas" d="M12 26h36l4 50H8z" stroke="#17121A" stroke-width="3" stroke-linejoin="round"/><path d="M4 76h52v16H4z" fill="#6E6A78" stroke="#17121A" stroke-width="3" stroke-linejoin="round"/><path d="M24 27l-3 48M36 27l3 48" stroke="#17121A" stroke-width="2"/></svg>';
    const ort = k => { const a = 66, b = G.W - 118, br = (b - a) / n; const y0 = G.H - (G.fuss || 16); return k <= 0 ? [36, G.H - 8] : [a + br * (k - .5), y0 - G.st * k * (6 / n > 1.3 ? 1.2 : 1)]; };
    const oben = () => ort(n)[1] - 2, koenigX = () => G.W - 66;
    function male() {
      const breit = el.clientWidth || 400; G = window.matchMedia && window.matchMedia('(orientation: landscape)').matches ? GEO.quer : GEO.flach;
      const s = breit / G.W, br = (G.W - 118 - 66) / n; let h = '';
      for (let k = 1; k <= n; k++) { const [x, y] = ort(k); h += `<i class="ts-stufe${k <= auf ? ' da' : ''}" data-s="${k}" style="left:${x - br / 2}px;top:${y}px;width:${br + 1}px;height:${G.H - y}px"><b>${t.von + k - 1}</b></i>`; if (k > auf) h += `<span class="ts-figur" data-f="${k}" style="left:${x - G.kg * .36}px;top:${y - G.kg * .68}px;width:${G.kg * .72}px;height:${G.kg * .72}px"><img src="${window.PIECE_IMG[FIGUR(t.von + k - 1)]}" alt=""></span>`; }
      const [kx, ky] = ort(auf), boss = !!t.st.boss, fh = G === GEO.quer ? 104 : 66;
      el.style.height = G.H * s + 'px';
      el.innerHTML = `<div class="ts-bild${an ? ' an' : ''}" style="width:${G.W}px;height:${G.H}px;transform:scale(${s})"><i class="ts-schein"></i>${h}<i class="ts-podest" style="left:${G.W - 118}px;top:${oben()}px;height:${G.H - oben()}px"></i>
        <span class="tk-fackel ts-fackel${an ? ' an' : ''}${boss ? ' lampe' : ''}" style="left:${G.W - (boss ? 44 : 34)}px;top:${oben() - (boss ? fh * .8 : fh * .92)}px;width:${boss ? fh * .5 : fh * .36}px;height:${boss ? fh * .8 : fh}px">${boss ? LAMPE : FACKEL}</span>
        <span class="ts-koenig" style="left:${koenigX() - G.kg / 2}px;top:${oben() - G.kg * .93}px;width:${G.kg}px;height:${G.kg}px"><img src="${window.PIECE_IMG.k}" alt=""></span>
        <span class="ts-katze" style="left:${kx}px;top:${ky + 2}px;--h:${G.kz}px"><img src="bilder/kaetzchen-${kz()}.png?v=1" alt=""></span></div>`;
    }
    const da = () => el.isConnected, q = s => el.querySelector(s), still = () => ruhig() || !el.animate;
    const dann = f => { warteschlange = warteschlange.then(() => (da() ? f() : null)).catch(() => {}); return warteschlange; };
    function zuende() { if (an) return; an = true; const b = q('.ts-bild'), f = q('.ts-fackel'), i = q('.ts-katze img'); b.classList.add('an'); f.classList.add('an', 'neu'); if (!still()) i.src = `bilder/kz-${kz()}-jubelt.webp?v=1`; }
    async function hoch(z) {
      while (auf < Math.min(n, z) && da()) {
        const a = ort(auf), b = ort(++auf), e = q('.ts-katze'), s = q(`[data-s="${auf}"]`); e.style.left = b[0] + 'px'; e.style.top = b[1] + 2 + 'px'; if (s) s.classList.add('da');
        const f = q(`[data-f="${auf}"]`); if (f) { if (still()) f.remove(); else { const weg = []; for (let k = auf; k >= 0; k--) weg.push(ort(k)); weg.push([-G.kg, G.H - 12]); setTimeout(() => f.remove(), purzle(f, weg, G.kg * .7, 90) + 30); } }
        if (!still()) { const dx = a[0] - b[0], dy = a[1] - b[1]; e.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: `translate(${dx * .45}px, -24px)`, offset: .5, easing: 'ease-in' }, { transform: 'none' }], { duration: 340, easing: 'ease-out' }); await warte(360); }
      }
      if (auf >= n) zuende();
    }
    async function koenigFaellt() {
      const e = q('.ts-koenig'); if (!e || still()) return;
      const x0 = koenigX(), y0 = oben(), F = [{ transform: 'none', offset: 0 }, { transform: 'rotate(9deg)', offset: .07 }, { transform: 'rotate(-7deg)', offset: .13 }, { transform: `translate(${-G.kg * .3}px, ${G.kg * .16}px) rotate(-88deg)`, offset: .25 }];
      let dreh = -88; const S = []; for (let k = n; k >= 0; k--) S.push(ort(k)); S.push([-G.kg, G.H - 12]);
      S.forEach(([x, y], i) => { const o = .25 + .72 * (i + 1) / S.length; dreh -= 125; F.push({ transform: `translate(${(x + (i ? S[i - 1][0] : x0)) / 2 - x0}px, ${Math.min(y, i ? S[i - 1][1] : y0) - y0 - 9}px) rotate(${dreh + 62}deg)`, offset: o - .36 / S.length }, { transform: `translate(${x - x0}px, ${y - y0 + G.kg * .2}px) rotate(${dreh}deg)`, offset: Math.min(.999, o) }); });
      const a = e.animate(F, { duration: 700 + 150 * S.length, easing: 'linear', fill: 'forwards' }), c = q('.ts-katze');
      const nah = .25 + .72 * (n - auf) / S.length; setTimeout(() => { if (da() && c.isConnected) c.animate([{ transform: 'none' }, { transform: `translateY(${-G.kg * .95}px)`, offset: .45 }, { transform: 'none' }], { duration: 460, easing: 'ease-in-out' }); }, Math.max(0, (700 + 150 * S.length) * nah - 200)); // das Kätzchen hüpft über ihn weg
      await warte(720 + 150 * S.length);
      if (!da()) return; a.cancel(); e.animate([{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], { delay: 300, duration: 350, fill: 'backwards' });
    }
    let neu = 0; const anpassen = () => { if (!da()) return window.removeEventListener('resize', anpassen); clearTimeout(neu); neu = setTimeout(() => dann(male), 150); }; window.addEventListener('resize', anpassen);
    male(); requestAnimationFrame(() => { if (da()) male(); });
    let zahl = 0;
    CA.turmspiel = { matt: () => { if (da()) dann(koenigFaellt); }, geloest: k => { if (!da()) return; zahl = k || zahl + 1; const z = zahl; dann(() => hoch(z)); }, stelle: k => { zahl = auf = Math.min(n - 1, k); male(); }, stand: () => auf, an: () => an, fertig: () => warteschlange };
    return {
      fertig(sterne) {
        if (!sterne) return; dann(() => hoch(n));
        setTimeout(() => {
          const o = [...document.querySelectorAll('.overlay')].pop(), karte = o && o.querySelector('.card'), row = karte && karte.querySelector('.row'); if (!row) return;
          const z = document.createElement('div'); z.className = 'ar-stand ts-stand'; z.innerHTML = `<span class="tk-fackel${t.st.boss ? ' lampe' : ' an neu'}">${t.st.boss ? LAMPE : FACKEL}</span><p>${t.st.boss ? 'Jetzt noch hinauf zum Licht!' : 'Die Fackel brennt!'}</p>`; karte.insertBefore(z, row);
        }, 0);
      }
    };
  };
})();
