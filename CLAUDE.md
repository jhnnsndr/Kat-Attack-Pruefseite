# Kat-Attack · Prüfseite

Hier liegt der neueste Stand zum Ausprobieren, auch Unfertiges von Johannes und Mike: https://jhnnsndr.github.io/Kat-Attack-Pruefseite/
Entwickelt wird weiter in `shlosbergmikhail-ship-it/Kat-Attack` auf einem eigenen Zweig. Hier wird nur gezeigt.

## Eigene Änderungen zeigen
Hier liegen oft Änderungen des anderen, die noch nicht im Hauptspiel sind. Darum nie den ganzen Ordner überschreiben, sondern nur die eigenen Änderungen übertragen:

1. `git pull` in diesem Repository.
2. Im Spielordner auf dem eigenen Zweig, alles committet und `git fetch origin` ausgeführt:
   `git diff --binary origin/main...HEAD -- index.html js bilder ton videos '*.css' > /tmp/zeigen.patch`
3. Hier: `git apply --reject /tmp/zeigen.patch`. Was schon hier liegt oder nicht passt, von Hand einarbeiten; danach keine `.rej`-Dateien übrig lassen.
   Lag ein früherer Stand desselben Zweigs schon hier, statt des ganzen Zweigs nur die neuen Commits übertragen: `git diff --binary <letzter gezeigter Commit>..HEAD -- …`
4. Bei geänderten Dateien das `?v=` in `index.html` erhöhen, sonst zeigt der Browser die alte Datei.
5. Im Browser prüfen, committen (mit Name und kurzer Beschreibung), direkt nach `main` pushen. Nach ein bis zwei Minuten ist es online.

## Neu bauen
Nur wenn alles, was hier gezeigt wird, schon in `main` des Spiels gemergt ist (sonst geht die Arbeit des anderen verloren): `node werkzeug/bauen.mjs <Spielordner> <dieser Ordner>`

## Was hier absichtlich anders ist (nicht ins Spiel übernehmen)
- `js/app.js`: eigener Spielstand (`KEY`) und `TEST = true`: alle Kapitel offen, in jeder Station der Knopf ✓ „geschafft“.
- `index.html`: Titel, `noindex`, keine Sperre nach Kapitel 1.

## Regeln
- Die Seite ist öffentlich: keine Namen von Kindern, keine Zugangsdaten.
- Notizen gibt es hier nicht, die bleiben im Artefakt „Prüfen und Notieren“.
- Keine Datei über 100 MB, zusammen höchstens etwa 1 GB.
