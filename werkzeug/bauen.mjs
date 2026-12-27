// Baut die Prüfseite auf GitHub aus dem Spielordner: node bauen.mjs <Spiel> <Zielordner (Klon von Kat-Attack-Pruefseite)>
import fs from 'fs'; import path from 'path';
const [q, z] = process.argv.slice(2).map(p => path.resolve(p)), stopp = t => { console.error('ABGEBROCHEN: ' + t); process.exit(1); };
if (!fs.existsSync(path.join(z, '.git')) || !fs.existsSync(path.join(q, 'js/app.js'))) stopp('Ordner stimmen nicht');
for (const f of fs.readdirSync(z)) if (!['.git', 'README.md', 'CLAUDE.md', 'werkzeug'].includes(f)) fs.rmSync(path.join(z, f), { recursive: true });
for (const f of fs.readdirSync(q)) if (['index.html', 'js', 'bilder', 'ton', 'videos'].includes(f) || f.endsWith('.css')) fs.cpSync(path.join(q, f), path.join(z, f), { recursive: true });
function aendere(datei, liste) { const p = path.join(z, datei); let s = fs.readFileSync(p, 'utf8'); for (const [a, b] of liste) { if (s.split(a).length !== 2) stopp(datei + ': ' + a); s = s.replace(a, () => b); } fs.writeFileSync(p, s); }
aendere('js/app.js', [["const KEY = 'catattack-rohbau-v1';", "const KEY = 'catattack-pruefseite'; // Prüfseite: eigener Spielstand"],
  ['const TEST = TEST_GEWUENSCHT && lehrer;', 'const TEST = true; // Prüfseite: alles offen, mit dem Knopf ✓ „geschafft“']]);
const stand = new Date().toLocaleString('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
let h = fs.readFileSync(path.join(z, 'index.html'), 'utf8').replace(/<title>[^<]*<\/title>/, '<title>Kat-Attack · Prüfseite</title>').replace(/window\.KAT_FORTSETZUNG = true;/, 'window.KAT_FORTSETZUNG = false;');
h = h.replace(/(<meta charset=[^>]*>)/, `$1\n<meta name="robots" content="noindex, nofollow"><meta name="stand" content="${stand}">`); fs.writeFileSync(path.join(z, 'index.html'), h);
fs.writeFileSync(path.join(z, '.nojekyll'), '');
fs.writeFileSync(path.join(z, 'README.md'), `# Kat-Attack · Prüfseite\n\nHier liegt der neueste Stand zum Ausprobieren, auch Unfertiges. Alle Kapitel sind offen, der Spielstand ist vom richtigen Spiel getrennt.\n\nStand: ${stand} Uhr. Das richtige Spiel liegt in \`shlosbergmikhail-ship-it/Kat-Attack\`. Diese Seite wird daraus neu gebaut und nicht von Hand geändert.\n`);
console.log('fertig', stand);
