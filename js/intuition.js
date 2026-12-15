'use strict';
/* „Die Idee“: anschauliche Erklärungen in Alltagssprache, je Thema */
window.INTUITION = {
  'mengen-logik': {
    lead: 'Logik ist die Grammatik der Mathematik, Mengen sind ihre Wörter.',
    html: R`
<p class="lead">Logik ist die Grammatik der Mathematik, Mengen sind ihre Wörter. Und beides ist eigentlich dasselbe in zwei Schreibweisen.</p>
<h3>Bild im Kopf</h3>
<p>Eine <b>Menge</b> ist ein Sack mit Dingen drin – Reihenfolge und Doppelte sind egal. Die Mengenoperationen sind nur Logik in Bildern: $x\in A\cap B$ heißt „$x\in A$ <b>und</b> $x\in B$“, $x\in A\cup B$ heißt „<b>oder</b>“, das Komplement heißt „<b>nicht</b>“. Deshalb sieht De Morgan für Mengen und für Aussagen genau gleich aus.</p>
<h3>Die Implikation als Versprechen</h3>
<p>„Wenn es regnet, nehme ich einen Schirm mit.“ Gebrochen ist das Versprechen nur, wenn es regnet und ich <i>keinen</i> Schirm dabeihabe. Regnet es nicht, habe ich nichts versprochen – egal was ich tue, ich habe nicht gelogen. Darum ist $A\Rightarrow B$ wahr, sobald $A$ falsch ist.</p>
<h3>Quantoren als Spiel</h3>
<p>$\forall\varepsilon\;\exists\delta$ ist ein Zweipersonenspiel: Der Gegner wählt zuerst ein $\varepsilon$, dann antwortest du mit einem $\delta$. Die <b>Reihenfolge</b> der Quantoren sagt, wer wann zieht – deswegen darf man sie nicht vertauschen. Und eine Aussage zu verneinen heißt: Jetzt gewinnt der Gegner. Aus „für alle“ wird „es gibt einen, für den nicht“.</p>`,
  },
  zahlen: {
    lead: 'ℝ ist der Zahlenstrahl ohne Löcher – und fast jede Ungleichung ist eine Abstandsaussage.',
    html: R`
<p class="lead">$\mathbb R$ ist der Zahlenstrahl <b>ohne Löcher</b>. Das klingt banal, ist aber der Grund, warum Analysis überhaupt funktioniert.</p>
<h3>ℚ ist löchrig</h3>
<p>Die rationalen Zahlen liegen überall dicht – zwischen zwei Brüchen gibt es immer noch einen. Trotzdem fehlen Punkte: $\sqrt2$, $\pi$, $e$. Stell dir einen Zahlenstrahl aus feinstem Sand vor, in dem trotzdem unendlich viele unsichtbare Löcher sind. $\mathbb R$ stopft genau diese Löcher.</p>
<h3>Supremum = die niedrigste Zimmerdecke</h3>
<p>Eine obere Schranke ist eine Decke, unter die alle Elemente passen. Das <b>Supremum</b> ist die niedrigste solche Decke. Die Elemente müssen sie nicht berühren: $1-\frac1n$ kommt der $1$ beliebig nahe, erreicht sie aber nie. Das <b>Vollständigkeitsaxiom</b> sagt: Wenn es überhaupt eine Decke gibt, gibt es auch eine niedrigste – in $\mathbb Q$ könnte sie genau in ein Loch fallen.</p>
<h3>Betrag = Abstand</h3>
<p>$|x-a|$ ist einfach der Abstand von $x$ zu $a$. „$|x-a|<r$“ heißt also „$x$ ist weniger als $r$ von $a$ entfernt“ – ein Intervall um $a$. Fast alles in der Analysis (Konvergenz, Stetigkeit, Ableitung) ist am Ende eine solche Abstandsaussage. Die Dreiecksungleichung sagt: Ein Umweg ist nie kürzer als der direkte Weg.</p>`,
  },
  'komplex-1': {
    lead: 'Komplexe Zahlen sind Pfeile in der Ebene, mit denen man rechnen kann – i ist eine Vierteldrehung.',
    html: R`
<p class="lead">Komplexe Zahlen sind <b>Punkte bzw. Pfeile in der Ebene</b>, mit denen man rechnen kann. Und $i$ ist nichts Mysteriöses, sondern eine Vierteldrehung.</p>
<h3>Warum eine zweite Richtung?</h3>
<p>Auf dem Zahlenstrahl hat $x^2=-1$ keine Lösung. Statt aufzugeben, erweitert man den Strahl zu einer Ebene: Die reellen Zahlen liegen auf der waagerechten Achse, $i$ zeigt senkrecht nach oben.</p>
<h3>Mal $i$ = 90° drehen</h3>
<p>Multipliziere $1$ immer wieder mit $i$: $1\to i\to-1\to-i\to1$. Das sind vier Vierteldrehungen. Damit ist $i\cdot i=-1$ ganz anschaulich: <b>zwei Vierteldrehungen sind eine halbe Drehung</b>, und eine halbe Drehung macht aus $1$ die $-1$. Ebenso dreht Multiplikation mit $-1$ um 180° – das kannten wir schon, ohne es so zu nennen.</p>
<h3>Die anderen Operationen</h3>
<ul>
<li><b>Addition</b> = Pfeile aneinanderhängen (wie Vektoren).</li>
<li><b>Konjugation</b> $\overline z$ = Spiegeln an der reellen Achse.</li>
<li><b>Betrag</b> $|z|$ = Länge des Pfeils.</li>
<li><b>Division</b>: Man erweitert mit $\overline w$, weil $w\overline w=|w|^2$ eine <i>reelle</i> Zahl ist – der Trick macht den Nenner reell.</li>
</ul>`,
  },
  induktion: {
    lead: 'Unendlich viele Aussagen mit zwei endlichen Beweisen – das Dominoprinzip.',
    html: R`
<p class="lead">Wie beweist man unendlich viele Aussagen $A(1), A(2), A(3),\dots$ auf einmal? Man stößt nicht jeden Dominostein einzeln an.</p>
<h3>Domino</h3>
<p>Damit alle Steine fallen, braucht man genau zwei Dinge: Der <b>erste fällt</b> (Induktionsanfang), und die Steine stehen so, dass <b>jeder seinen Nachfolger umwirft</b> (Induktionsschritt). Dann fällt der 1000. Stein, ohne dass man ihn je angefasst hat. Fehlt eins von beiden – kein Anstoß oder eine zu große Lücke irgendwo – bleibt etwas stehen. Das zeigt die Animation unten.</p>
<h3>Warum darf ich die IV „benutzen“?</h3>
<p>Der Induktionsschritt ist eine <b>Wenn-dann-Aussage</b>: „<i>Falls</i> Stein $n$ fällt, <i>dann</i> fällt auch Stein $n+1$.“ Man behauptet nicht, dass $A(n)$ wahr ist – man zeigt nur, was daraus folgen würde. Das ist kein Zirkelschluss, sondern genau die Mechanik zwischen zwei benachbarten Steinen.</p>
<h3>Leiter-Bild</h3>
<p>Alternativ: Du kannst eine unendlich hohe Leiter hochklettern, wenn du die erste Sprosse erreichst und von jeder Sprosse auf die nächste kommst.</p>`,
  },
  abbildungen: {
    lead: 'Jede Eingabe bekommt genau eine Ausgabe – injektiv, surjektiv, bijektiv beschreiben, wie die Pfeile landen.',
    html: R`
<p class="lead">Eine Abbildung ist eine Zuordnungsvorschrift: <b>Jede</b> Eingabe bekommt <b>genau eine</b> Ausgabe. Stell sie dir als Pfeile von einer Menge $X$ in eine Menge $Y$ vor.</p>
<h3>Die drei Eigenschaften als Garderobe</h3>
<ul>
<li><b>injektiv</b>: Keine zwei Jacken bekommen dieselbe Nummer – kein Ziel wird doppelt getroffen. Man kann also aus dem Ergebnis eindeutig zurückschließen.</li>
<li><b>surjektiv</b>: Jeder Haken ist belegt – jedes Ziel wird getroffen.</li>
<li><b>bijektiv</b>: Perfekte Paarung. Dann kann man alle Pfeile umdrehen und erhält wieder eine Abbildung: die <b>Umkehrabbildung</b>.</li>
</ul>
<h3>Am Graphen erkennen</h3>
<p>Zieh eine waagerechte Linie durch den Graphen: Schneidet sie <i>höchstens einmal</i>, ist die Funktion injektiv; schneidet <i>jede</i> Linie im Zielbereich <i>mindestens einmal</i>, ist sie surjektiv.</p>
<h3>Der Bereich gehört dazu</h3>
<p>„$x^2$“ allein ist keine vollständige Angabe. Auf $\mathbb R$ ist sie nicht injektiv ($(-2)^2=2^2$), auf $[0,\infty)$ schon. Wer eine Umkehrfunktion will, schneidet sich den Bereich passend zurecht – genau so entstehen $\sqrt{x}$, $\arcsin$ und $\ln$.</p>`,
  },
  'elementare-funktionen': {
    lead: 'Ein kleiner Baukasten – Wachstum (exp), Zählen von Verdopplungen (ln) und Kreisbewegung (sin, cos).',
    html: R`
<p class="lead">Fast alle Funktionen, die dir begegnen, sind aus einem kleinen Baukasten zusammengesetzt. Jedes Bauteil hat eine eigene „Persönlichkeit“.</p>
<h3>exp und ln: Wachstum</h3>
<p>$e^x$ beschreibt Wachstum, das proportional zum Bestand ist – Zinseszins, Bakterien, Gerüchte. Die Regel $e^{x+y}=e^xe^y$ heißt anschaulich: „$x+y$ Jahre wachsen = erst $x$ Jahre, dann $y$ Jahre“. Der Logarithmus fragt umgekehrt: <i>Wie lange muss ich wachsen, um $x$ zu erreichen?</i> Darum verwandelt er Produkte in Summen.</p>
<h3>sin und cos: Kreisbewegung</h3>
<p>Ein Punkt läuft auf dem Einheitskreis (wie eine Gondel im Riesenrad). Seine <b>Höhe</b> ist $\sin$, sein <b>seitlicher Abstand</b> ist $\cos$. Daraus folgt alles: Werte zwischen $-1$ und $1$, Periode $2\pi$ (eine Runde), $\sin^2+\cos^2=1$ (Pythagoras im Kreis). $\tan$ ist die Steigung des Zeigers. Im 3D-Modell unten sieht man: Zieht man die Kreisbewegung zeitlich auseinander, wird sie zur Schraube – und deren Schatten sind die Sinus- und Kosinuskurve.</p>
<h3>Transformationen</h3>
<p>Was <i>außen</i> passiert ($a\cdot f+d$), wirkt wie erwartet nach oben/unten. Was <i>innen</i> passiert ($f(b(x-c))$), wirkt scheinbar „verkehrt“ auf die $x$-Achse: $x-2$ verschiebt nach <b>rechts</b>, denn der Graph erreicht denselben Wert erst 2 Einheiten später.</p>`,
  },
  'komplex-2': {
    lead: 'Jede komplexe Zahl ist eine Drehstreckung: Längen multiplizieren, Winkel addieren.',
    html: R`
<p class="lead">In Polarform ist jede komplexe Zahl eine Anweisung: „<b>Strecke um $r$, drehe um $\varphi$</b>.“ Und Multiplizieren heißt, diese Anweisungen hintereinander auszuführen.</p>
<h3>Zwei Sprachen für dieselbe Zahl</h3>
<p>$a+bi$ ist wie eine Wegbeschreibung „3 nach rechts, 4 nach oben“; $re^{i\varphi}$ wie „5 km in Richtung 53°“. Zum <b>Addieren</b> ist die erste Sprache bequem, zum <b>Multiplizieren, Potenzieren, Wurzelziehen</b> die zweite – denn dort gilt einfach: Längen mal, Winkel plus.</p>
<h3>Euler-Formel als Schraube</h3>
<p>$e^{i\varphi}$ ist der Punkt, den man erreicht, wenn man auf dem Einheitskreis den Weg $\varphi$ läuft. Trägt man zusätzlich die Zeit nach oben auf, entsteht eine <b>Schraube</b> (3D-Modell). Von oben gesehen: ein Kreis. Von der Seite: eine Kosinuskurve. Von vorn: eine Sinuskurve. Das ist $e^{i\varphi}=\cos\varphi+i\sin\varphi$ in einem Bild.</p>
<h3>Warum hat $z^n=w$ genau n Lösungen?</h3>
<p>Ein Winkel liegt nur bis auf volle Umdrehungen fest: $\psi$, $\psi+360°$, $\psi+720°$, … sind dieselbe Richtung. Teilt man durch $n$, werden daraus aber <i>verschiedene</i> Richtungen – genau $n$ Stück, gleichmäßig verteilt. Die Wurzeln bilden ein regelmäßiges $n$-Eck.</p>`,
  },
  polynome: {
    lead: 'Nullstellen sind Bausteine wie Primfaktoren – und im 3D-Betragsgebirge sieht man, warum es über ℂ immer welche gibt.',
    html: R`
<p class="lead">Polynome verhalten sich wie ganze Zahlen: Man kann sie dividieren, und Nullstellen spielen die Rolle von Primfaktoren.</p>
<h3>Nullstelle = Faktor</h3>
<p>$p(a)=0$ heißt genau, dass man $(x-a)$ „herausteilen“ kann. Polynomdivision ist schlicht schriftliches Dividieren mit Potenzen statt Ziffern. Eine Nullstelle der Vielfachheit 2 ist ein doppelter Faktor – der Graph berührt die Achse nur, statt sie zu kreuzen.</p>
<h3>Das Betragsgebirge (3D)</h3>
<p>Trägt man über jedem Punkt $z$ der komplexen Ebene die Höhe $|p(z)|$ auf, entsteht eine Landschaft. Weit draußen dominiert die höchste Potenz – die Landschaft steigt ringsum an wie eine Schüssel. Jede Senke darin reicht bis ganz auf den Boden: Das sind die Nullstellen. Das ist der <b>Fundamentalsatz der Algebra</b> zum Anschauen.</p>
<p>Bei $x^2+1$ läuft die reelle Achse (rote Linie) genau zwischen zwei Tälern bei $\pm i$ hindurch, ohne eins zu berühren. Deshalb hat die Parabel keine reelle Nullstelle – die Nullstellen sind nur „neben“ der reellen Achse.</p>
<h3>Konjugierte Paare</h3>
<p>Bei reellen Koeffizienten ist das Gebirge spiegelsymmetrisch zur reellen Achse. Ein Tal bei $z$ hat also immer ein Spiegeltal bei $\overline z$.</p>`,
  },
  'rationale-funktionen': {
    lead: 'Nullstellen des Zählers graben Täler, Nullstellen des Nenners türmen Vulkane auf.',
    html: R`
<p class="lead">Eine rationale Funktion ist ein Bruch aus Polynomen. Der Zähler gräbt Täler (Nullstellen), der Nenner türmt Vulkane auf (Polstellen).</p>
<h3>Polstellen</h3>
<p>Teilt man durch fast Null, wird das Ergebnis riesig. Im 3D-Betragsgebirge sind Polstellen deshalb Spitzen, die ins Unendliche ragen. Auf der reellen Achse sieht man davon den bekannten senkrechten Ast nach $\pm\infty$.</p>
<h3>Hebbare Lücken</h3>
<p>Verschwinden Zähler und Nenner an derselben Stelle, heben sich Tal und Vulkan gegenseitig auf. Übrig bleibt eine ganz normale Landschaft, in der nur ein einziger Punkt fehlt – den man „heben“, also einfach ergänzen kann.</p>
<h3>Weit draußen</h3>
<p>Für große $|x|$ zählen nur die höchsten Potenzen, der Rest ist Kleinkram. Deshalb nähert sich die Funktion einer Asymptote an: $0$, einer Konstanten oder einem Polynom.</p>
<h3>Partialbruchzerlegung</h3>
<p>Wie ein Akkord sich in einzelne Töne zerlegen lässt, zerfällt eine rationale Funktion in einfache Bausteine $\frac{A}{x-a}$ – <b>jeder Pol bekommt seinen eigenen Baustein</b>. Das macht später z.B. das Integrieren leicht.</p>`,
  },
  vektorraeume: {
    lead: 'Alles, was man addieren und strecken kann, ist ein Vektorraum – Pfeile, Polynome, Funktionen.',
    html: R`
<p class="lead">Ein Vektorraum ist <b>alles, womit man sinnvoll addieren und strecken kann</b> – Pfeile, aber auch Polynome, Funktionen oder Matrizen.</p>
<h3>Warum so abstrakt?</h3>
<p>Ob die Objekte Pfeile oder Polynome sind, ist für viele Fragen egal: Es kommt nur darauf an, dass Addition und Skalarmultiplikation sich „vernünftig“ verhalten. Beweist man etwas einmal für allgemeine Vektorräume, gilt es sofort überall. Das ist wie eine Bedienungsanleitung, die für alle Geräte mit denselben Knöpfen funktioniert.</p>
<h3>Untervektorräume im ℝ³</h3>
<p>Die Untervektorräume des $\mathbb R^3$ sind genau: der Nullpunkt, <b>Geraden durch 0</b>, <b>Ebenen durch 0</b> und der ganze Raum. Warum durch 0? Weil $0\cdot v=0$ immer drin sein muss. Bei einer verschobenen Ebene sieht man im 3D-Modell, was schiefgeht: Addiert man zwei Punkte der Ebene, landet man <i>neben</i> der Ebene.</p>
<h3>Span = Farbmischen</h3>
<p>Der Spann von $v_1,\dots,v_k$ ist alles, was man aus diesen Zutaten mischen kann (beliebig viel von jeder, auch negativ). Zwei Pfeile in verschiedene Richtungen mischen eine ganze Ebene; zeigen sie in dieselbe Richtung, kommt man nur auf einer Geraden voran.</p>`,
  },
  'basis-dimension': {
    lead: 'Eine Basis ist ein Koordinatensystem, die Dimension zählt die Freiheitsgrade.',
    html: R`
<p class="lead">Eine Basis ist ein <b>Koordinatensystem</b>, die Dimension zählt die <b>Freiheitsgrade</b> – wie viele unabhängige Regler man braucht, um jeden Punkt zu erreichen.</p>
<h3>Die zwei Bedingungen</h3>
<ul>
<li><b>Erzeugend</b>: Man kommt überall hin. (Genug Regler.)</li>
<li><b>Linear unabhängig</b>: Kein Regler ist überflüssig – keiner lässt sich durch die anderen ersetzen. (Nicht zu viele.)</li>
</ul>
<p>Beides zusammen heißt: Jeder Punkt hat <b>genau ein</b> „Rezept“ – das sind seine Koordinaten.</p>
<h3>Dimension</h3>
<p>Eine Ebene braucht 2 Regler, der Raum 3, die Polynome vom Grad ≤ 2 brauchen 3 (die Koeffizienten von $1, x, x^2$). Erstaunlich ist, dass <i>jede</i> Basis gleich viele Elemente hat – man kann die Regler austauschen, aber nicht einsparen.</p>
<h3>Koordinaten hängen von der Basis ab</h3>
<p>Der Vektor ist ein Ort, die Koordinaten sind seine Adresse in einem bestimmten Stadtplan. Ein schiefer Stadtplan (andere Basis) gibt demselben Ort eine andere Adresse. Das zeigt das schiefe Gitter unten.</p>`,
  },
  matrizen: {
    lead: 'Eine Matrix ist eine Abbildung in Tabellenform, das Produkt ist Hintereinanderausführen.',
    html: R`
<p class="lead">Eine Matrix ist eine <b>lineare Abbildung in Tabellenform</b>, und das Matrixprodukt bedeutet <b>Hintereinanderausführen</b>.</p>
<h3>Die Spalten verraten alles</h3>
<p>Die $j$-te Spalte von $A$ ist das Ziel des $j$-ten Einheitsvektors. Wenn man weiß, wohin die Achsen gehen, weiß man, wohin alles geht – der Rest ist Linearkombination.</p>
<h3>AB heißt: erst B, dann A</h3>
<p>Wie bei $f(g(x))$ liest man von rechts nach links. Und weil „erst drehen, dann strecken“ etwas anderes ist als „erst strecken, dann drehen“, ist $AB\ne BA$. Alltagsbeispiel: Erst Socken, dann Schuhe ist nicht dasselbe wie umgekehrt. Die Animation unten zeigt das an einem „F“.</p>
<h3>Inverse = rückgängig machen</h3>
<p>$A^{-1}$ macht $A$ ungeschehen. Das geht genau dann nicht, wenn $A$ Information vernichtet – wenn sie den Raum <b>plattdrückt</b>, sodass verschiedene Punkte aufeinanderfallen. Dann ist $\det A=0$. Und $(AB)^{-1}=B^{-1}A^{-1}$: Zum Ausziehen erst die Schuhe, dann die Socken.</p>
<p>„Zeile mal Spalte“ ist nur das Rechenrezept, das sich aus all dem ergibt.</p>`,
  },
  lgs: {
    lead: 'Jede Gleichung mit drei Unbekannten ist eine Ebene – Lösen heißt, den gemeinsamen Schnitt zu finden.',
    html: R`
<p class="lead">Jede lineare Gleichung mit drei Unbekannten beschreibt eine <b>Ebene im Raum</b>. Ein LGS lösen heißt: den <b>gemeinsamen Schnitt</b> aller Ebenen finden.</p>
<h3>Drei Ebenen – drei Möglichkeiten</h3>
<ul>
<li>Sie treffen sich in einem <b>Punkt</b> → genau eine Lösung.</li>
<li>Sie teilen sich eine <b>Gerade</b> (wie Buchseiten am Buchrücken) → unendlich viele Lösungen, ein freier Parameter.</li>
<li>Sie haben <b>nichts gemeinsam</b> – z.B. parallele Ebenen oder drei Ebenen, die ein „Prisma“ bilden → keine Lösung.</li>
</ul>
<h3>Was macht Gauß geometrisch?</h3>
<p>Jede Zeilenumformung ersetzt eine Ebene durch eine andere – aber immer so, dass der <b>gemeinsame Schnitt gleich bleibt</b>. Im 3D-Modell kannst du Schritt für Schritt zusehen: Die Ebenen kippen, der Lösungspunkt rührt sich nicht. Am Ende (reduzierte Stufenform) stehen die Ebenen parallel zu den Koordinatenebenen, z.B. $x=1$, $y=2$, $z=3$ – dann kann man die Lösung direkt ablesen.</p>
<h3>Freie Variablen</h3>
<p>Ein freier Parameter ist eine Richtung, in die man sich auf der Lösungsmenge bewegen darf. Die Lösungsmenge ist immer „Lösungsmenge des homogenen Systems (durch 0), parallel verschoben“.</p>`,
  },
  'gauss-anwendungen': {
    lead: 'Gauß ist das Schweizer Taschenmesser: Rang, Kern, Bild und Inverse sind alles LGS-Fragen.',
    html: R`
<p class="lead">Gauß ist das Schweizer Taschenmesser der linearen Algebra: Fast jede Frage lässt sich in ein LGS übersetzen.</p>
<h3>Was die Begriffe bedeuten</h3>
<ul>
<li><b>Rang</b>: Wie viele Dimensionen nach der Abbildung übrig bleiben – „wie platt wird der Raum?“</li>
<li><b>Kern</b>: Alles, was auf 0 zusammenfällt – die Richtungen, die verloren gehen.</li>
<li><b>Bild</b>: Alle Orte, an denen man landen kann.</li>
<li><b>Determinante</b>: Faktor, um den sich Volumen ändert. $\det=0$ ⇔ platt.</li>
</ul>
<h3>Rangsatz als Erhaltungssatz</h3>
<p>Jede Dimension des Startraums geht entweder <b>verloren</b> (Kern) oder <b>kommt an</b> (Bild): $\dim\ker+\operatorname{Rang}=n$. Ein 3D-Raum, der auf eine Ebene gequetscht wird, verliert genau eine Richtung.</p>
<h3>Warum funktioniert $(A|E)\to(E|A^{-1})$?</h3>
<p>Jede Zeilenumformung ist selbst eine Matrixmultiplikation von links. Alle Umformungen zusammen, die $A$ in $E$ verwandeln, sind also genau $A^{-1}$. Schreibt man $E$ daneben und macht alles mit, <b>protokolliert</b> die rechte Seite dieses Produkt – und dort steht am Ende $A^{-1}$.</p>`,
  },
  'lineare-abbildungen': {
    lead: 'Linear heißt: Gitterlinien bleiben gerade, parallel und gleichmäßig, der Ursprung bleibt fest.',
    html: R`
<p class="lead">„Linear“ hat eine sehr anschauliche Bedeutung: <b>Gitterlinien bleiben gerade, parallel und gleichmäßig verteilt, und der Ursprung bleibt, wo er ist.</b></p>
<h3>Was ist linear, was nicht?</h3>
<p>Drehen, Spiegeln, Strecken, Scheren und Projizieren sind linear. <b>Verschieben</b> nicht (der Ursprung bewegt sich), <b>Verbiegen</b> nicht (Linien werden krumm). Daher der Schnelltest $f(0)=0$.</p>
<h3>Wohin gehen die Achsen?</h3>
<p>Weil Gitter Gitter bleiben, ist alles bestimmt, sobald man weiß, wohin $e_1, e_2, e_3$ gehen. Diese Bilder sind die Spalten der Matrix. Der Einheitswürfel wird zu einem schiefen Spat – sein Volumen ist $|\det A|$, ein negatives Vorzeichen bedeutet eine Spiegelung (Rechts- wird zu Linkshand).</p>
<h3>Kern und Bild</h3>
<p>Wird der Würfel <b>plattgedrückt</b>, ist $\det A=0$: Eine ganze Richtung (der Kern) wird auf 0 gequetscht, und das Bild ist nur noch eine Ebene oder Gerade. Die Dimensionsformel zählt genau das: Was im Kern verschwindet, fehlt im Bild.</p>`,
  },
  matrixdarstellung: {
    lead: 'Dieselbe Abbildung sieht in verschiedenen Koordinatensystemen verschieden aus – manche machen sie ganz einfach.',
    html: R`
<p class="lead">Dieselbe Abbildung sieht in verschiedenen Koordinatensystemen verschieden aus – und die richtige Wahl kann sie <b>ganz einfach</b> machen.</p>
<h3>Übersetzen</h3>
<p>Eine Wegbeschreibung in Metern und eine in Fuß beschreiben denselben Weg mit anderen Zahlen. Genauso ist $M_B$ „die Abbildung, beschrieben in der Sprache der Basis $B$“. Die Formel $T^{-1}AT$ liest man von rechts: <b>übersetzen</b> von $B$-Koordinaten in Standardkoordinaten ($T$), <b>abbilden</b> ($A$), <b>zurückübersetzen</b> ($T^{-1}$).</p>
<h3>Spalten = Bilder der Basisvektoren</h3>
<p>Das Prinzip ist dasselbe wie bei Matrizen: Die $j$-te Spalte sagt, wo der $j$-te Basisvektor landet – nur ausgedrückt in Koordinaten der Zielbasis.</p>
<h3>Die beste Basis</h3>
<p>Wenn eine Abbildung bestimmte Richtungen nur streckt (nicht dreht), und man genau diese Richtungen als Basis nimmt, wird die Matrix <b>diagonal</b>: „Strecke die erste Richtung um 3, spiegle die zweite.“ Probier es unten aus – das ist ein Ausblick auf Eigenvektoren.</p>
<p>Auch Polynome haben Koordinaten: $3+2x-x^2$ hat bzgl. $(1,x,x^2)$ die Koordinaten $(3,2,-1)$. Dadurch wird z.B. das Ableiten zu einer Matrix.</p>`,
  },
  konvergenz: {
    lead: 'Konvergent heißt: Irgendwann bleiben alle Glieder beliebig nah am Grenzwert – nicht nur ab und zu.',
    html: R`
<p class="lead">Eine Folge konvergiert, wenn ihre Glieder <b>irgendwann alle</b> beliebig nah am Grenzwert bleiben – nicht nur gelegentlich vorbeischauen.</p>
<h3>Der ε-Schlauch</h3>
<p>Wieder ein Spiel: Der Gegner legt einen Schlauch der Breite $\varepsilon$ um den Grenzwert. Du musst einen Index $N$ nennen, ab dem <i>alle</i> Glieder im Schlauch bleiben. Macht der Gegner den Schlauch enger, wird dein $N$ größer – aber bei einer konvergenten Folge findest du <b>immer</b> eins. Endlich viele Ausreißer am Anfang sind egal.</p>
<h3>Divergenz</h3>
<p>Divergent heißt: Es gibt einen Schlauch, aus dem immer wieder Glieder herausspringen – egal wie lange man wartet. $(-1)^n$ pendelt ewig zwischen zwei Orten und kann sich für keinen entscheiden.</p>
<h3>Monoton und beschränkt</h3>
<p>Stell dir einen Ball vor, der nur nach oben steigen darf, aber gegen eine Decke stößt. Er muss sich irgendwo anstauen – nicht unbedingt an der Decke, aber an einem festen Punkt. Dass dieser Punkt existiert, ist wieder die Lückenlosigkeit von $\mathbb R$.</p>
<h3>Teilfolgen</h3>
<p>Wenn verschiedene Teile der Folge zu verschiedenen Orten streben (Häufungspunkte), kann die ganze Folge nicht konvergieren.</p>`,
  },
  grenzwerte: {
    lead: 'Grenzwerte rechnet man mit Bausteinen und Dominanz – der Schnellste gewinnt.',
    html: R`
<p class="lead">Grenzwerte berechnet man kaum mit $\varepsilon$, sondern mit <b>Bausteinen</b> und dem Prinzip „<b>der Schnellste gewinnt</b>“.</p>
<h3>Bausteine</h3>
<p>Die Grenzwertsätze sind wie Lego: Kennt man die Grenzwerte der Teile, kennt man den der Summe, des Produkts und des Quotienten. Deshalb lohnt es sich, ein paar Standardfolgen ($\frac1n$, $q^n$, $\sqrt[n]n$, $(1+\frac1n)^n$) einfach zu kennen.</p>
<h3>Dominanz</h3>
<p>Für große $n$ zählt nur der am schnellsten wachsende Term: $\ln n \ll n^k \ll 2^n \ll n! \ll n^n$. In $\frac{3n^2+n}{5n^2-7}$ sind $n$ und $-7$ bei $n=10^6$ nur Rauschen – übrig bleibt $\frac35$. Das Wachstumsdiagramm unten zeigt die Rangordnung.</p>
<h3>Sandwich</h3>
<p>Wird eine Folge zwischen zwei Folgen eingeklemmt, die zum selben Ziel laufen, muss sie mit – wie jemand zwischen zwei Polizisten.</p>
<h3>Unbestimmte Formen</h3>
<p>„$\infty-\infty$“ oder „$0\cdot\infty$“ ist ein Tauziehen: Wer gewinnt, hängt davon ab, <i>wie schnell</i> die Teile wachsen. Darum muss man umformen, bis das Tauziehen entschieden ist.</p>
<h3>Rekursive Folgen</h3>
<p>Im Spinnennetz-Diagramm sieht man, wie die Folge zu einem Fixpunkt (Schnitt mit der Diagonalen) läuft – oder davon wegspringt.</p>`,
  },
  stetigkeit: {
    lead: 'Kleine Änderung der Eingabe ⇒ kleine Änderung der Ausgabe. Keine Sprünge.',
    html: R`
<p class="lead">Stetig heißt: <b>Kleine Änderungen der Eingabe bewirken nur kleine Änderungen der Ausgabe.</b> Keine Sprünge, kein Flackern.</p>
<h3>„Ohne abzusetzen zeichnen“</h3>
<p>Das ist die bekannte Faustregel und für Funktionen auf Intervallen eine gute Intuition. Ein Lichtschalter ist unstetig: Ein winziges Drücken ändert den Zustand komplett. Ein Dimmer ist stetig.</p>
<h3>ε-δ als Toleranz-Versprechen</h3>
<p>Ein Kunde verlangt: „Das Ergebnis soll höchstens um $\varepsilon$ vom Sollwert abweichen.“ Der Hersteller antwortet: „Kein Problem, wenn die Eingabe höchstens um $\delta$ abweicht.“ Stetig heißt: Für <b>jede</b> noch so strenge Forderung $\varepsilon$ gibt es so eine Toleranz $\delta$. Bei einer Sprungstelle kann man das nicht versprechen – egal wie genau man die Eingabe kontrolliert, das Ergebnis kann auf die andere Seite springen.</p>
<h3>Folgenkriterium</h3>
<p>Egal auf welchem Weg man sich $x_0$ nähert – von links, von rechts, hüpfend –, die Funktionswerte müssen sich $f(x_0)$ nähern. Bei $\sin\frac1x$ findet man Wege, auf denen die Werte immer $1$ sind, und andere, auf denen sie immer $-1$ sind.</p>`,
  },
  'saetze-stetig': {
    lead: 'Stetige Funktionen auf Intervallen lassen keinen Wert aus und können nicht entkommen.',
    html: R`
<p class="lead">Stetige Funktionen auf Intervallen haben zwei Superkräfte: Sie <b>lassen keinen Wert aus</b>, und auf geschlossenen Intervallen <b>können sie nicht entkommen</b>.</p>
<h3>Zwischenwertsatz = Bergwanderung</h3>
<p>Du wanderst von 500 m auf einen Gipfel in 1500 m Höhe. Ohne zu springen musst du irgendwann <i>genau</i> auf 1000 m gewesen sein. Das ist der ganze Satz. Mit ihm beweist man, dass Gleichungen Lösungen haben, ohne sie auszurechnen.</p>
<h3>Bisektion = Zahlenraten</h3>
<p>„Ich denke mir eine Zahl zwischen 1 und 100.“ – „Ist sie größer als 50?“ Jede Frage halbiert den Bereich. Genauso halbiert die Bisektion das Intervall, in dem der Vorzeichenwechsel steckt. Nach 20 Schritten ist man auf ein Millionstel genau.</p>
<h3>Extremwertsatz</h3>
<p>Auf einem <b>geschlossenen, beschränkten</b> Wanderweg gibt es einen höchsten und einen tiefsten Punkt. Ist der Weg offen, kann man sich dem Rand beliebig nähern, ohne ihn zu erreichen – wie $\frac1x$, das vor der Wand bei $0$ immer höher wird. Ist er unbeschränkt, kann man ewig weiterlaufen (wie $\arctan$ zu $\frac\pi2$).</p>`,
  },
  differenzierbarkeit: {
    lead: 'Differenzierbar heißt: Aus der Nähe betrachtet sieht der Graph aus wie eine Gerade.',
    html: R`
<p class="lead">Differenzierbar heißt: <b>Wenn man nah genug heranzoomt, sieht der Graph aus wie eine Gerade.</b> Die Steigung dieser Geraden ist die Ableitung.</p>
<h3>Zoomen</h3>
<p>Im Zoom-Widget unten wird $x^2$ bei 1000-facher Vergrößerung zu einer schnurgeraden Linie. $|x|$ dagegen bleibt in 0 ein Knick, egal wie weit man zoomt – deshalb ist es dort nicht differenzierbar. Lokal ist eine differenzierbare Funktion „fast linear“; die Ableitung ist der Faktor dieser linearen Näherung.</p>
<h3>Momentane Änderungsrate</h3>
<p>Der Differenzenquotient ist die Durchschnittsgeschwindigkeit über eine Strecke, die Ableitung ist, was der Tacho in einem Moment anzeigt. Lässt man die Strecke schrumpfen ($h\to0$), wird aus der Sekante die Tangente.</p>
<h3>Die Regeln anschaulich</h3>
<ul>
<li><b>Produktregel</b>: Ein Rechteck mit Seiten $f$ und $g$ wächst. Der Flächenzuwachs besteht aus zwei Streifen $f'g$ und $fg'$ – das winzige Eckstück fällt im Grenzwert weg.</li>
<li><b>Kettenregel</b>: Zahnräder. Dreht sich das erste Rad 3-mal so schnell wie die Kurbel und das zweite 2-mal so schnell wie das erste, dreht es sich 6-mal so schnell wie die Kurbel. Änderungsraten multiplizieren sich.</li>
</ul>`,
  },
  'diff-anwendungen': {
    lead: 'Die Ableitung verrät, wo eine Funktion steigt, fällt und umkehrt.',
    html: R`
<p class="lead">Die Ableitung ist ein Kompass: Sie verrät, wo eine Funktion steigt, wo sie fällt und wo sie umkehrt.</p>
<h3>Auf dem Gipfel ist der Boden waagerecht</h3>
<p>An einem Hoch- oder Tiefpunkt (im Inneren) ist die Tangente waagerecht: $f'(x_0)=0$. Aber Achtung, nicht jede waagerechte Stelle ist ein Gipfel: $x^3$ hat in 0 eine kurze waagerechte „Terrasse“ und steigt danach weiter. Und Gipfel können auch am Rand oder an einem Knick liegen – darum prüft man immer alle Kandidaten.</p>
<h3>Newton-Verfahren = Rutschbahn</h3>
<p>Statt die Kurve direkt zu lösen, legt man die Tangente an und rutscht auf ihr bis zur $x$-Achse. Dort ist man meist schon viel näher an der Nullstelle. Wiederholt man das, verdoppelt sich die Zahl der richtigen Stellen ungefähr bei jedem Schritt. Startet man an einer flachen Stelle, schießt die Tangente aber weit daneben.</p>
<h3>Linearisierung</h3>
<p>Nahe $x_0$ ist $f(x)\approx f(x_0)+f'(x_0)(x-x_0)$. Physiker benutzen das ständig, z.B. $\sin x\approx x$ für kleine Winkel.</p>`,
  },
  mittelwertsatz: {
    lead: 'Wer im Schnitt 100 km/h fährt, war irgendwann genau 100 km/h schnell.',
    html: R`
<p class="lead">Wer 100 km in einer Stunde fährt, war <b>in mindestens einem Moment genau 100 km/h schnell</b> – ganz egal, wie er gefahren ist.</p>
<h3>Der Satz</h3>
<p>Durchschnittsgeschwindigkeit = Steigung der Sekante, momentane Geschwindigkeit = Steigung der Tangente. Der Mittelwertsatz sagt: Irgendwo ist die Tangente parallel zur Sekante. Die Animation mit dem Auto unten zeigt genau das. Sonderfall <b>Rolle</b>: Start und Ziel auf gleicher Höhe ⇒ irgendwo ist es waagerecht.</p>
<h3>Was daraus folgt</h3>
<ul>
<li>Zeigt der Tacho immer 0, bewegt man sich nicht: $f'=0\Rightarrow f$ konstant.</li>
<li>Zeigt er immer etwas Positives, kommt man voran: $f'>0\Rightarrow f$ wachsend.</li>
<li>Fährt man nie schneller als 130, schafft man in 2 h höchstens 260 km: $|f'|\le L\Rightarrow|f(x)-f(y)|\le L|x-y|$.</li>
</ul>
<h3>L'Hospital als Wettrennen</h3>
<p>Laufen Zähler und Nenner beide gegen 0, entscheidet das Verhältnis ihrer <b>Geschwindigkeiten</b>, wer „schneller bei 0 ankommt“ – also das Verhältnis der Ableitungen.</p>`,
  },
  taylor: {
    lead: 'Taylor kopiert eine Funktion lokal durch ein Polynom, das immer mehr Ableitungen übernimmt.',
    html: R`
<p class="lead">Taylor ersetzt eine komplizierte Funktion in der Nähe eines Punktes durch ein Polynom, das <b>immer mehr Eigenschaften kopiert</b>.</p>
<h3>Stufe für Stufe</h3>
<ul>
<li>$T_0$: kopiert die <b>Höhe</b> – eine waagerechte Linie.</li>
<li>$T_1$: zusätzlich die <b>Steigung</b> – die Tangente.</li>
<li>$T_2$: zusätzlich die <b>Krümmung</b> – die Schmiegeparabel.</li>
<li>… und so weiter mit höheren Ableitungen.</li>
</ul>
<h3>Vorhersage-Bild</h3>
<p>Wenn du von einem Auto Ort, Geschwindigkeit, Beschleunigung und Ruck kennst, kannst du vorhersagen, wo es gleich sein wird. Je mehr dieser Größen du kennst, desto länger stimmt die Vorhersage. Genau das macht das Taylorpolynom: Je höher der Grad, desto weiter reicht die gute Näherung (siehe Animation „n hochzählen“).</p>
<h3>Restglied</h3>
<p>Das Restglied ist die ehrliche Angabe „so viel verrechnet man sich höchstens“. Weil $(n+1)!$ so schnell wächst, wird der Fehler bei $e^x$, $\sin$, $\cos$ für jedes feste $x$ irgendwann winzig – so ungefähr berechnen Taschenrechner diese Funktionen.</p>`,
  },
  'taylor-anwendungen': {
    lead: 'Nahe einem Punkt verhält sich jede glatte Funktion wie ihr erster nicht verschwindender Taylorterm.',
    html: R`
<p class="lead">Ganz nah an einem Punkt verhält sich jede glatte Funktion wie ihr <b>erster nicht verschwindender Taylorterm</b>. Daraus folgen fast alle Anwendungen.</p>
<h3>Grenzwerte</h3>
<p>$\sin x-x$ sieht kompliziert aus, aber $\sin x=x-\frac{x^3}6+\dots$ – also ist $\sin x-x\approx-\frac{x^3}6$. Teilt man durch $x^3$, sieht man den Grenzwert $-\frac16$ sofort. Statt dreimal l'Hospital genügt ein Blick auf die Reihe.</p>
<h3>Extrema</h3>
<p>Ist $f'(x_0)=0$, entscheidet der nächste nicht verschwindende Term. Sieht $f$ nahe $x_0$ aus wie $c\,x^2$ oder $c\,x^4$ (gerade Potenz), ist es eine Mulde oder ein Hügel. Sieht es aus wie $c\,x^3$ (ungerade), geht es auf einer Seite hoch und auf der anderen runter – ein Sattel. Im Widget unten sieht man das gestrichelt.</p>
<h3>Näherungen mit Garantie</h3>
<p>Das Restglied sagt vorher, wie viele Terme man für eine gewünschte Genauigkeit braucht – man rechnet also nicht „aufs Geratewohl“, sondern mit Fehlergarantie.</p>`,
  },
};
