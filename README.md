# Mathe anschaulich – Analysis 1 & Lineare Algebra

Eine Seite, die die abstrakten Themen aus Analysis 1 und Linearer Algebra **anschaulich** macht – zum Anschauen statt zum Abarbeiten, als Begleitung neben den Übungsaufgaben. Jedes der 25 Themen hat:

- **Die Idee** – worum es eigentlich geht, in Alltagssprache mit Bildern im Kopf (Domino, Bergwanderung, Tacho, Zahnräder …)
- **3D-Modelle zum Drehen** (three.js) – z.B. Euler-Formel als Schraube, Betragsgebirge |p(z)| mit Null- und Polstellen, LGS als Ebenen mit Gauß Schritt für Schritt, 3×3-Matrix verformt den Einheitswürfel, Unterräume im ℝ³
- **Animationen und Spielwiesen** – Hineinzoomen bis zur Geraden, Mittelwertsatz als Autofahrt, Dominoeffekt, Matrixprodukt als Hintereinanderausführen, ε-Schlauch, Taylorpolynome und mehr
- **Formales zum Nachschlagen** – Definitionen und Sätze, standardmäßig eingeklappt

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

und dann http://localhost:8000 öffnen. (KaTeX und three.js werden von jsDelivr geladen, dafür braucht es Internet.)

## Aufbau

- `index.html` – Gerüst
- `css/style.css` – Layout, helles und dunkles Farbschema
- `js/core.js` – Plot-Klasse (Canvas), Bruchrechnung mit BigInt, Gauß-Algorithmus, Polynom-Hilfen
- `js/three3d.js` – kleine 3D-Helfer auf Basis von three.js (Szene, Pfeile, Ebenen, Beschriftungen)
- `js/topics/*.js` – die Themen mit `theory` und `widgets`; `visual.js` enthält die 3D-Modelle und Animationen
- `js/intuition.js` – die anschaulichen Erklärtexte („Die Idee“)
- `js/app.js` – Navigation, Startseite, Fortschritt
