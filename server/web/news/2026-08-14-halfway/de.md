---
title: "Halbzeit: 460.800 Partien liegen hinter uns"
date: "2026-08-14"
announcement: "Runde 480 hat genau die Hälfte der Meisterschaft abgeschlossen. Was eine halbe Million Partien gezeigt hat — und warum die klassische Aufstellung nur auf Platz 562 von 960 landet."
draft: false
---

**Runde 480 ist gespielt, genau die Hälfte des Weges liegt hinter uns.** Das sind 460.800 Partien von 921.600.

Die kürzest mögliche Zusammenfassung: **Die Stellung, mit der jede klassische Partie beginnt, steht auf Platz 562 von 960.** Unter dem Durchschnitt.

### Wozu das alles

Im klassischen Schach gibt es eine einzige Ausgangsstellung, und um sie herum ist über Jahrhunderte die Eröffnungstheorie gewachsen. Im Fischer-Random-Schach gibt es 960 Stellungen, aber beide Seiten bekommen dieselbe — spiegelverkehrt —, und wählen darf niemand: Man spielt, was ausgelost wurde.

Uns interessierte eine Frage, auf die weder das eine noch das andere Format eine Antwort gibt: **Wie wichtig ist die Ausgangsaufstellung überhaupt?**

Um das herauszufinden, muss man die Seiten entkoppeln. Weiß und Schwarz sollen ihre Formation unabhängig voneinander wählen. Dann spielt jede Aufstellung gegen alle übrigen und bekommt eine faire Bewertung.

### Wie der Durchlauf aufgebaut ist

Ein Aufbau ohne Kniffe:

*   Engine **Stockfish 15.1**, dieselbe Version für das gesamte Turnier — sonst ließen sich die ersten Runden nicht mit den letzten vergleichen
*   Bedenkzeit **2 Sekunden pro Zug** auf beiden Seiten
*   **16 Partien gleichzeitig**, 3–4 Runden pro Tag
*   jede der 960 Aufstellungen spielt sowohl mit Weiß als auch mit Schwarz — deshalb stehen 1.920 Teilnehmer in der Tabelle
*   keine Paarung wiederholt sich: Jede Kombination „Aufstellung Weiß gegen Aufstellung Schwarz“ wird genau einmal gespielt

Das Projekt ist vollständig offen. Man kann eine eigene Kopie aufsetzen, die Bedenkzeit ändern und eigene Zahlen bekommen.

### Die Einschränkungen, mit denen man ehrlicherweise anfängt

**Zwei Sekunden pro Zug sind eine schnelle Bedenkzeit.** Alle Schlüsse unten gelten für sie. Bei langer Bedenkzeit kann sich das Bild ändern: Es gäbe mehr Remis, und der Abstand zwischen den Aufstellungen würde sich höchstwahrscheinlich verringern.

**Jede Paarung wurde einmal gespielt.** Die Mittelwerte pro Aufstellung sind belastbar — hinter jeder stehen 480 Partien. Eine einzelne Zelle „diese Aufstellung gegen jene“ ist dagegen ein einziges Ergebnis, und daraus lässt sich nichts folgern.

### Weiß hat es hier besser als im gewöhnlichen Schach

Von 460.800 Partien hat Weiß **121.579** gewonnen, Schwarz **52.153**, und **287.067** endeten remis.

Weiß gewinnt mehr als doppelt so oft. In Punkten sind das 57,5 % gegen 42,5 %. Im klassischen Schach wird der Vorteil des ersten Zuges bescheidener geschätzt, etwa auf 54–55 %.

Warum er hier größer ist, dafür haben wir keine geprüfte Erklärung. Eine plausible Vermutung: Da die Formationen unabhängig gewählt werden, erwischt Schwarz nicht selten eine ungünstige, und Weiß hat etwas zu verwerten. Aber das ist eine Vermutung, kein Ergebnis.

Auf etwas anderes lässt sich der Unterschied jedenfalls nicht schieben: Auf beiden Seiten spielt dasselbe Programm mit derselben Zeit pro Zug. Keine Müdigkeit, keine Nerven, keine unterschiedliche Spielstärke der Gegner.

### Die Aufstellung zählt weit mehr, als man gemeinhin annimmt

Es gilt als ausgemacht, dass im Fischer-Random-Schach alle Ausgangsstellungen ungefähr gleichwertig sind. Das stimmt nicht. Hier die beste und die schlechteste Aufstellung für Weiß:

![764 — 81,9 % der Punkte, erster Platz](/img/w/RKNNBRQB.png#320x40)

![374 — 32,8 % der Punkte, letzter Platz](/img/w/NRBBKRNQ.png#320x40)

Die erste holt mehr als acht Punkte von zehn, die zweite knapp mehr als drei. Dasselbe Programm, dieselbe Zeit pro Zug. Es ändert sich allein die Reihenfolge der Figuren auf der Grundreihe.

Für Schwarz sieht es genauso aus:

![386 — 67,1 % der Punkte, erster Platz](/img/b/bqrbnnkr.png#320x40)

![246 — 19,6 % der Punkte, letzter Platz](/img/b/nrbbkqnr.png#320x40)

### Schwarz hat ein Wahlrecht — und es wiegt schwerer als der erste Zug

Da beide Seiten ihre Formation unabhängig wählen, stellt sich die Frage: Was zählt mehr — das Recht auf den ersten Zug oder eine gute Wahl?

Der erste Zug bringt rund 15 Punkte Unterschied auf hundert Partien. Zwischen einer guten und einer schlechten Aufstellung liegen etwa 50. **Dreimal so viel.**

Was das am Brett bedeutet:

*   gegen die stärkste Aufstellung von Schwarz holt Weiß nur **32,9 %** — steht also im Minus
*   jede fünfte Aufstellung mit Schwarz gewinnt im Mittel, obwohl sie am Zug die zweite ist

Schlicht gesagt: Der Vorteil von Weiß wird hier nicht automatisch ausgehändigt. Schwarz nimmt ihn sich, wenn klug gewählt wurde.

### Die gewohnte Aufstellung ist solides Mittelfeld

Genau die, mit der jede klassische Partie beginnt:

![Die klassische Aufstellung für Weiß](/img/w/RNBQKBNR.png#320x40)

![Die klassische Aufstellung für Schwarz](/img/b/rnbqkbnr.png#320x40)

Mit Weiß steht sie auf Platz 549 von 960, mit Schwarz auf 574 und in der Gesamttabelle auf **562**. In beiden Fällen unter dem Durchschnitt.

Die gesamte Eröffnungstheorie, die die Menschheit über Jahrhunderte geschrieben hat, ist also um eine Formation herum gewachsen, die objektiv mehr als der Hälfte aller übrigen unterlegen ist.

### Eine gute Formation ist mit beiden Farben gut

Ist eine Aufstellung stark, dann ist sie es unabhängig von der Farbe. Aufstellung 386 steht mit Weiß auf Platz zwei und mit Schwarz auf Platz eins. Aufstellung 764 mit Weiß auf Platz eins und mit Schwarz auf Platz vier. Und so durch die ganze Tabelle: Der Platz einer Aufstellung in der einen Farbe sagt ihren Platz in der anderen fast immer voraus.

Hier ist 386 in beiden Rollen. Jede Reihe wird von der Seite des jeweiligen Spielers gezeigt, deshalb wirken die Bilder gespiegelt — es ist ein und dieselbe Aufstellung:

![386 mit Weiß, Blick von der weißen Seite](/img/w/BQRBNNKR.png#320x40)

![386 mit Schwarz, Blick von der schwarzen Seite](/img/b/bqrbnnkr.png#320x40)

### Das Geheimnis starker Aufstellungen ist ein König am Rand

Wir haben uns angesehen, was die besten gemeinsam haben. Es lief auf den König hinaus — und man muss eine Aufstellung **von der Seite ihres eigenen Spielers** lesen, nicht nach den Buchstaben auf dem Brett. Entscheidend ist nicht, auf welcher Linie eine Figur steht, sondern welche Form die Formation am eigenen Rand ergibt.

Steht der König neben einem Eckturm — an welchem Rand, ist gleichgültig —, holt die Aufstellung im Mittel 65 von hundert Punkten. Steht der König im Zentrum, sind es 55.

Der Grund ist einfach. Im Fischer-Random-Schach muss der König zwischen den Türmen stehen. Hat er also die Linie neben einer Ecke besetzt, steht zwangsläufig ein Turm genau in dieser Ecke — die Rochade ist praktisch schon vor dem ersten Zug erledigt. Eine solche Stellung muss keine Zeit auf die Unterbringung des Königs verwenden, sie kann sofort spielen.

Von da an wird die Form genauer, und das Ergebnis steigt in Stufen:

*   Turm in der Ecke, König daneben — **65,3** von hundert Punkten (216 Aufstellungen)
*   dazu zwei Springer als Nächstes — **73,8** (16 Aufstellungen)
*   dazu ein Läufer in der fernen Ecke — **78,8** (8 Aufstellungen)

Drei Aufstellungen aus den ersten zehn für Weiß sind genau so gebaut. Sehen Sie sich den Anfang an: Turm, König, zwei Springer — und ein Läufer, der in die ferne Ecke geht.

![764 — 1. Platz](/img/w/RKNNBRQB.png#320x40)

![768 — 3. Platz](/img/w/RKNNRQBB.png#320x40)

![752 — 10. Platz](/img/w/RKNNQRBB.png#320x40)

Für Schwarz wirkt genau dieselbe Form, sie muss nur von der achten Reihe aus gezählt werden. Die Stufen sind dieselben: 50,5 von hundert Punkten, dann 59,1, dann 63,7.

Daher der eigentümliche Effekt auf der Website: Die obersten Zeilen der weißen und der schwarzen Tabelle sehen **gleich** aus. Die führende Aufstellung für Schwarz ist das Spiegelbild der führenden für Weiß, und der Streifen jedes Spielers wird von seiner Seite des Brettes gezeigt. Die beiden Spiegelungen heben einander auf, und übrig bleibt dasselbe Bild.

Nur ziehen Sie daraus bitte nicht den Schluss, die stärksten Könige bevorzugten unterschiedliche Flügel. Aufstellung 764 steht mit Schwarz gespielt auf Platz vier mit 65,5 Punkten gegen 67,1 der Ersten — ein Unterschied kleiner als die Messgenauigkeit. Welcher der beiden Zwillinge die oberste Zeile bekommt, entscheidet der Zufall, nicht eine Eigenschaft der Stellung.

### Wie ein Treffen der beiden Führenden aussieht

Stellen wir die stärkste Aufstellung für Weiß gegen die stärkste für Schwarz und betrachten wir nicht mehr den Streifen, sondern das ganze Brett.

![Die Stellung mit den Augen von Weiß](/img/board-white.png#400x400)

![Dieselbe Stellung mit den Augen von Schwarz](/img/board-black.png#400x400)

Die beiden Bilder stimmen überein. Es ist nicht dasselbe Bild zweimal eingefügt: Die Stellung besitzt **Drehsymmetrie**. Drehen Sie das Brett um 180°, und es geht in sich selbst über, nur mit vertauschten Farben. Der Turm auf a1 kommt dorthin, wo der Turm auf h8 stand, der König auf b1 dorthin, wo der König auf g8 stand, und so für alle sechzehn Figuren.

Und es ist eine andere Art von Symmetrie als im klassischen Schach. Dort ist die Stellung spiegelsymmetrisch zur Brettmitte: Dame steht Dame genau gegenüber, König dem König. Hier sehen die Figuren einander nicht an — die weiße Dame steht auf g1, die schwarze auf b8, diagonal über das ganze Brett. Auch die Könige sind an entgegengesetzte Ränder gegangen.

Treffen also zwei gleich starke Formationen aufeinander, entsteht eine Stellung von grundlegend anderem Zuschnitt als jene, die seit fünfhundert Jahren untersucht wird.

### Der Fehler, den wir unterwegs gemacht haben

Zuerst hatten wir uns über etwas anderes gefreut. Lesen Sie die beste Aufstellung für Weiß, **RKNNBRQB**, von rechts nach links, dann ergibt sich **BQRBNNKR** — und das ist die beste Aufstellung für Schwarz. Und das nächste Paar stimmte ebenfalls überein.

Es sah aus wie eine Entdeckung. Es war Symmetrie.

Spiegeln Sie das Brett von links nach rechts: Aus der a-Linie wird h, aus b wird g. Die Schachregeln ändern sich dadurch nicht, die Rochade bleibt nach beiden Seiten möglich. Also behält die Aufstellung genau dieselbe Stärke, nur seitenverkehrt. Und da alle 960 Aufstellungen samt ihren Spiegelbildern zu ein und derselben Menge gehören, ergibt sich die Gleichheit der Zwillinge von selbst — da ist nichts zu entdecken.

Etwas Interessanteres kam allerdings dabei heraus. **Alle 960 Aufstellungen zerfallen in genau 480 Spiegelpaare**, und keine fällt mit sich selbst zusammen. Das heißt: Strategisch verschiedene Ausgangsstellungen gibt es im Fischer-Random-Schach nicht 960, sondern halb so viele — jede existiert in zwei gespiegelten Exemplaren.

![764 — 1. Platz mit Weiß](/img/w/RKNNBRQB.png#320x40)

![386 — ihr Spiegelbild und 2. Platz](/img/w/BQRBNNKR.png#320x40)

### Warum man diesen Zahlen trauen kann

Aus dem Fehler wurde Nutzen.

Spiegelzwillinge müssen der Sache nach gleich stark sein. Ihre tatsächliche Abweichung ist deshalb ein reines Maß für den Zufall: wie stark das Ergebnis über 480 Partien „rauscht“. Gemessen: im Mittel weniger als vier Punkte auf hundert Partien, während es zwischen zwei beliebigen Aufstellungen mehr als zehn sind.

Und der Abstand zwischen der besten und der schlechtesten Aufstellung beträgt fast fünfzig Punkte auf hundert. Das Fünfzehnfache des Rauschens.

Die Unterschiede zwischen den Aufstellungen sind echt. Es ist kein Zufall der Stichprobe.

### Wie es weitergeht: chess.band

Das Engine-Turnier ist die eine Hälfte des Vorhabens. Die andere besteht darin, lebende Menschen ihre Aufstellung wählen zu lassen. Wir bauen gerade die Spielplattform **chess.band** und sind dabei genau auf eine Weggabelung gestoßen, über die wir gern diskutieren würden.

Die Aufstellung lässt sich auf drei Arten wählen, und davon hängt das ganze Spiel ab.

**Verdeckte Wahl.** Beide wählen im Verborgenen, im ersten Zug werden die Aufstellungen aufgedeckt, danach ist es gewöhnliches Schach. Jeder spielt immer seine eigene Formation, aber blind — man braucht eine Aufstellung, die gegen alles zugleich standhält.

**Offene Wahl.** Weiß stellt auf und zeigt es, Schwarz antwortet. Das kommt dem klassischen Schach am nächsten, wo Weiß die Eröffnung ansagt und Schwarz eine Erwiderung wählt. Echte Vorbereitung auf den Gegner entsteht, aber Schwarz verliert einen Teil seiner Freiheit: Man spielt nicht, was einem gefällt, sondern was zum Gesehenen passt.

**Nebel des Krieges.** Die Aufstellung des Gegners bleibt die ganze Partie über verborgen: Statt seiner Figuren sehen Sie gewöhnliche Bauern und erfahren erst dann, wo die Dame steht, wenn sie sich zeigt. Man muss aufklären und bezahlt Information mit Tempi.

Die Gabelung ist nicht kosmetisch. Aus den Zahlen oben geht hervor, dass das Recht, als Zweiter zu antworten, ein Vorteil ist, und kein kleiner. Im offenen Modus fließt er zu Schwarz, und die Frage ist nur, ob er den Vorteil des ersten Zuges ausgleicht oder über das Gleichgewicht hinausschießt. Eine genaue Antwort haben wir noch nicht.

**Eine Frage an Sie.** Was ist als Spiel interessanter: die verdeckte Wahl, bei der jeder seine eigene Linie durchzieht, oder die offene, bei der der Zweite auf den Ersten antwortet? Und würde der offene Modus die Vielfalt nicht töten — liefe am Ende nicht alles auf eine Handvoll auswendig gelernter Paare aus „Wahl und Antwort“ hinaus?

### Wie es im Turnier weitergeht

Vor uns liegen weitere 480 Runden und weitere 460.800 Partien. Das Turnier pausiert derzeit — genau in der Mitte der Distanz, solange wir uns über das Format der Plattform klar werden.

Alles ist offen: Tabelle und Ergebnisse lassen sich auf der Website ansehen, und jede Partie kann direkt im Browser gemeinsam mit der Engine analysiert werden.

👉 Mitdiskutieren und das Experiment verfolgen: [t.me/Chess960v2](https://t.me/Chess960v2)
