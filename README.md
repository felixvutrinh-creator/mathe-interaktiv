# Mathe interaktiv – Analysis 1 & Lineare Algebra

Eine Lernseite mit 25 Themen zur Vorbereitung auf den Zwischentest. Jedes Thema hat:

- **Theorie** – Definitionen, Sätze, Rezepte und typische Fallen (mit KaTeX gesetzt)
- **Interaktive Visualisierungen** – Schieberegler, ziehbare Punkte, Animationen
- **Rechner mit Rechenweg** – z.B. Gauß-Algorithmus mit exakten Brüchen, Polynomdivision, Partialbruchzerlegung
- **Klausur-Check** – typische Aufgaben mit ausklappbarer Lösung
- Fortschritt („Kann ich“) und ein Lernplan bis zum Testdatum (gespeichert im Browser)

## Themen

| Grundlagen | Funktionen & komplexe Zahlen | Lineare Algebra | Analysis |
|---|---|---|---|
| 1 Mengen und Logik | 6 Elementare Funktionen 1 | 10 Vektorräume | 17 Konvergenz von Zahlenfolgen |
| 2 Zahlen | 7 Komplexe Zahlen 2 | 11 Basis und Dimension | 18 Berechnung von Grenzwerten |
| 3 Komplexe Zahlen 1 | 8 Polynome | 12 Matrizen | 19 Stetigkeit |
| 4 Vollständige Induktion | 9 Rationale Funktionen | 13 Lineare Gleichungssysteme | 20 Sätze über stetige Funktionen |
| 5 Abbildungen | | 14 Weitere Anwendungen des Gauß-Algorithmus | 21 Differenzierbarkeit |
| | | 15 Lineare Abbildungen | 22 Erste Anwendungen der Differenzierbarkeit |
| | | 16 Koordinaten und Matrixdarstellung | 23 Mittelwertsatz und Anwendungen |
| | | | 24 Taylor-Approximation |
| | | | 25 Anwendungen der Taylor-Approximation |

## Starten

Reines HTML/CSS/JavaScript ohne Build-Schritt. Lokal:

```bash
python3 -m http.server 8000
```

und dann http://localhost:8000 öffnen. (KaTeX wird von jsDelivr geladen, dafür braucht es Internet.)

## Aufbau

- `index.html` – Gerüst
- `css/style.css` – Layout, helles und dunkles Farbschema
- `js/core.js` – Plot-Klasse (Canvas), Bruchrechnung mit BigInt, Gauß-Algorithmus mit Protokoll, Polynom-Hilfen
- `js/topics/*.js` – die Themen, je mit `theory`, `widgets` und `exercises`
- `js/app.js` – Navigation, Startseite, Fortschritt
