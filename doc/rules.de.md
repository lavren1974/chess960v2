# Offizielle Regeln für Chess960v2

🌐 [English](rules.md) · [Русский](rules.ru.md) · **Deutsch** · [Français](rules.fr.md) · [Español](rules.es.md)

[Projektübersicht](README.de.md) · [Methodik der Meisterschaft](methodology.de.md)

**Weiß und Schwarz wählen die Aufstellung ihrer Grundreihe unabhängig voneinander.** Bevor Weiß den ersten Zug macht, sehen beide die gesamte Stellung. Die Wahl der Aufstellung ist Teil des Spiels.

Dies sind die Regeln des Projekts Chess960v2. Für das Spiel auf dem Brett gelten die [FIDE-Schachregeln](https://handbook.fide.com/chapter/e012023) einschließlich der Rochaderegeln in Abschnitt II.3 der Richtlinien für Chess960. An die Stelle der gemeinsamen Grundaufstellung im Chess960 tritt die freie Wahl für jede Seite.

## 1. Das Brett vorbereiten

1. Gespielt wird auf einem gewöhnlichen Brett mit 8 × 8 Feldern. Rechts unten liegt für beide Seiten ein helles Feld. Die weißen Bauern stehen auf der zweiten Reihe, die schwarzen auf der siebten. Die Reihen 3 bis 6 bleiben frei.
2. Weiß besetzt die erste Reihe, Schwarz die achte. Jede Seite stellt einen König, eine Dame, zwei Türme, zwei Läufer und zwei Springer auf.
3. Die beiden Läufer einer Seite stehen auf Feldern unterschiedlicher Farbe. Auf jeder Seite des Königs muss ein Turm stehen. Die Türme müssen nicht direkt neben dem König stehen.

Jede Seite hat **960 mögliche Aufstellungen**. Für die Läufer gibt es je vier Felder der passenden Farbe (4 × 4), für die Dame bleiben sechs Felder. Für die Springer gibt es zehn Möglichkeiten, zwei der fünf freien Felder zu besetzen. Auf die letzten drei Felder kommen der Reihe nach Turm, König und Turm.

## 2. Aufstellungen wählen und aufdecken

Beide dürfen aus allen 960 Aufstellungen wählen und auch dieselbe Nummer nehmen. Die erste Nummer gehört immer Weiß. Vertauscht man zwei unterschiedliche Aufstellungen, ergibt sich eine andere Ausgangsstellung. Insgesamt sind **960 × 960 = 921.600** Kombinationen möglich.

Vereinbart vor der Partie die Bedenkzeit und das Verfahren zur Abgabe der Wahl. Bei einer verdeckten Wahl schreiben beispielsweise beide ihre Nummer geheim auf und decken die Zettel gleichzeitig auf. Bestätigte Aufstellungen sind verbindlich. Prüft vor dem Start der Uhr, ob beide zulässig sind.

Bei einem Engine-Turnier kann der Spielplan beide Aufstellungen vorgeben. In der [ersten Meisterschaft](methodology.de.md) kam jede Paarung genau einmal vor.

## 3. Eine Stellung lesen

Chess960v2 nummeriert die Aufstellungen **von 1 bis 960**. Die Nummer ist der Scharnagl-Index plus eins. Die klassische Grundaufstellung hat die **Nr. 519** (Index 518, `RNBQKBNR`). Der [Generator für die Startaufstellungen](../supabase/seed.sql) verwendet diese Nummerierung.

Lies beide Grundreihen von der a-Linie zur h-Linie, auch bei Schwarz. Das Programm verwendet englische Kürzel. `K` steht für König, `Q` für Dame, `R` für Turm, `B` für Läufer und `N` für Springer. Weiß hat Großbuchstaben, Schwarz Kleinbuchstaben.

In [Partie Nr. 543746](https://chess960v2.com/de/results/game/543746) spielte Weiß mit Nr. 386 und Schwarz mit Nr. 737. Beide Grundreihen sind aus weißer Sicht dargestellt.

| Startaufstellung | a → h |
|---|:---:|
| Schwarz · Nr. 737 | ![bbrknnqr](../server/web/public/img/b/bbrknnqr.png)<br>`bbrknnqr` |
| Weiß · Nr. 386 | ![BQRBNNKR](../server/web/public/img/w/BQRBNNKR.png)<br>`BQRBNNKR` |

Die folgende FEN stammt aus der PGN-Aufzeichnung dieser Partie. Öffne sie im Chess960-Modus, damit das Programm die Rochaderechte richtig erkennt.

```text
bbrknnqr/pppppppp/8/8/8/8/PPPPPPPP/BQRBNNKR w KQkq - 0 1
```

## 4. Rochade

Die Rochade zählt als ein Zug. Jede Seite darf einmal pro Partie rochieren. Entscheidend ist, auf welcher Seite des Königs der beteiligte Turm anfangs stand. Das Ausgangsfeld der Dame spielt keine Rolle.

| Rochade | Beteiligter Turm | Zielfelder Weiß | Zielfelder Schwarz |
|---|---|---|---|
| kurz `O-O` | Auf der h-Seite | König g1, Turm f1 | König g8, Turm f8 |
| lang `O-O-O` | Auf der a-Seite | König c1, Turm d1 | König c8, Turm d8 |

- Weder der König noch der beteiligte ursprüngliche Turm dürfen schon gezogen haben. Die Rückkehr zum Ausgangsfeld stellt das Rochaderecht nicht wieder her. Ein anderer Turm kann es nicht übernehmen.
- Prüfe den Weg beider Figuren auf der Grundreihe einschließlich der Zielfelder. Auf beiden Wegen dürfen nur der rochierende König und der beteiligte Turm stehen.
- Der König darf weder im Schach stehen noch ein angegriffenes Feld überqueren oder im Schach landen. Prüfe auch die Stellung nach dem Turmzug. Ein Angriff auf den Turm allein verhindert die Rochade nicht.

Beide Figuren können ziehen oder die Plätze tauschen. Steht eine bereits auf ihrem Zielfeld, zieht nur die andere. Am Brett hilft es, die Rochade vorher anzukündigen.

Bei **Nr. 4** (`BQNNRKRB`) kann Weiß im ersten Zug rochieren, indem König f1 und Turm g1 die Plätze tauschen. In [Partie Nr. 543746](https://chess960v2.com/de/results/game/543746) rochierte Schwarz im 16. Zug. Bei der Antwort `17.O-O` blieb der weiße König auf g1 und nur der Turm zog von h1 nach f1.

## 5. Spielverlauf und Partieende

Weiß beginnt, danach ziehen beide Seiten abwechselnd. Es gelten die üblichen Regeln für Figurenzüge, Schlagen, Schlagen en passant, Bauernumwandlung und Schach. Ein Zug darf den eigenen König nicht im Schach lassen. Wer mattsetzt, gewinnt. Patt und eine tote Stellung, in der keine legale Zugfolge zu einem Matt führen kann, bedeuten Remis.

Für Aufgabe, Zeitüberschreitung, Remisvereinbarung und Remisanträge gelten die [Artikel 5, 6 und 9](https://handbook.fide.com/chapter/e012023). Wer am Zug ist, kann bei dreifacher Stellungswiederholung oder nach 50 Zügen beider Seiten ohne Bauernzug und ohne Schlagfall Remis beantragen. Das geht auch durch Angabe eines beabsichtigten Zuges, der die Bedingung erfüllt. Bei fünffacher Wiederholung oder nach 75 solchen Zügen je Seite endet die Partie automatisch remis. Ein Matt im letzten Zug hat Vorrang.

Die Wiederholungen müssen nicht unmittelbar aufeinanderfolgen. Zugrecht, Art und Farbe der Figuren auf allen Feldern, Rochaderechte und legale Möglichkeiten zum Schlagen en passant müssen übereinstimmen. Zieht ein Turm weg und wieder zurück, können sich zwei gleich aussehende Stellungen im Rochaderecht unterscheiden.

In der Engine-Meisterschaft wurden bestimmte [Remisfälle automatisch gewertet](methodology.de.md). Die zwei Sekunden pro Zug und das Wertungssystem gehörten zum Reglement dieses Turniers.
