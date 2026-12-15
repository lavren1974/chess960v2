# Methodik der ersten Chess960v2-Meisterschaft

🌐 [English](methodology.md) · [Русский](methodology.ru.md) · **Deutsch** · [Français](methodology.fr.md) · [Español](methodology.es.md)

[Projektübersicht](README.de.md) · [Spielregeln](rules.de.md)

**Stockfish 15.1 spielte alle 921.600 geordneten Paare von Startaufstellungen.** Wir wollten wissen, wie viele Punkte jede Aufstellung erzielt, wenn sie gegen jede mögliche gegnerische Aufstellung einmal mit Weiß und einmal mit Schwarz spielt. Die ersten Partien fanden am 22. Januar 2026 statt, die letzte endete am 15. Dezember 2026 nach Moskauer Zeit.

[Abschlusstabelle](https://chess960v2.com/de/standings960?champ=1) · [Partiearchiv](https://chess960v2.com/de/results/all?champ=1) · [Lokale Einrichtung (auf Englisch)](setup.md)

## 1. Spielplan

Jede der 960 [Aufstellungen](rules.de.md) hat zwei Einträge in der Datenbank. Für die Nummer `n` lautet die Kennung für Weiß `1000 + n` und für Schwarz `2000 + n`. Jeder Eintrag hat eigene Punkte und eine eigene Elo-Zahl.

- Die Meisterschaft umfasste **960 Runden mit je 960 Partien**. Jede Aufstellung spielte in jeder Runde einmal mit Weiß und einmal mit Schwarz.
- Weiß blieb in numerischer Reihenfolge. Vor [Runde 1](https://chess960v2.com/de/results/round/1?champ=1) wurde die Liste für Schwarz gemischt. Vor jeder weiteren Runde rückte der letzte schwarze Eintrag an die erste Stelle, alle anderen rückten um einen Platz nach rechts.
- So traf Schwarz Nr. 346 in Runde 1 auf Weiß Nr. 1 und in Runde 2 auf Weiß Nr. 2. Nach 960 Runden war jede geordnete Paarung genau einmal vorgekommen, darunter 960 Paarungen mit derselben Aufstellung auf beiden Seiten.

Das ergibt über beide Farben zusammen 1.920 Partien pro Aufstellung. Im Mittelpunkt stand der Vergleich der Aufstellungen bei festem Spielplan. Die Engine musste die gegnerische Wahl nicht vorhersagen.

## 2. Engine und Bedenkzeit

In jeder Partie spielten zwei Instanzen von **Stockfish 15.1**. Vor jeder Suche erhielt die Engine die Ausgangsstellung als FEN und die bisherige Zugfolge. Das [Turnierprogramm](../server/game/engine.go) nutzte den Chess960-Modus und die klassische Bewertung mit ausdrücklich deaktiviertem NNUE. Jede Instanz hatte einen Thread und eine Hashtabelle von 512 MiB. Das Rechnen während der gegnerischen Bedenkzeit war deaktiviert. Bei `MultiPV = 1` spielte die Engine den besten gefundenen Zug ohne Zufallsauswahl.

Pro Zug standen jeder Seite **2 Sekunden** zur Verfügung (`go movetime 2000`). Ungenutzte Zeit verfiel. Eine feste Suchtiefe war nicht vorgegeben. Für die separate Analyse im Browser nutzt die Website Stockfish 19.

Um diese Einstellungen auszuprobieren, kopiere [config.sample.json](../server/game/config.sample.json) nach `server/game/config.json`. Trage unter `engine` den Pfad zu Stockfish 15.1 ein und übernimm die folgenden Werte. Die Beispielkonfiguration selbst sieht nur 100 ms pro Zug vor.

```json
{
  "search_mode": "time",
  "time_per_move_ms": 2000,
  "enable_chess960": true,
  "enable_nnue": false,
  "threads": 1,
  "hash_size_mb": 512,
  "multi_pv": 1,
  "enforce_draws": true,
  "max_moves": 1000
}
```

Aus dem Verzeichnis `server/game` kannst du eine Partie ohne Datenbank starten.

```sh
go run . -config config.json -out example.pgn BQRBNNKR bbrknnqr
```

Vergleiche sie mit [Partie Nr. 543746](https://chess960v2.com/de/results/game/543746). Bei fester Bedenkzeit hängt die Zahl der untersuchten Stellungen von Hardware und Auslastung ab. Die Zugfolge kann daher abweichen. Der [Demospielplan](../supabase/seed.sql) umfasst nur zwei Partien.

## 3. Partieende

Schachmatt hat Vorrang. Das Programm erkannte auch Patt und unzureichendes Mattmaterial. Dazu gehören zwei alleinige Könige, König mit Läufer oder Springer gegen König sowie Stellungen, in denen außer den Königen nur Läufer auf Feldern derselben Farbe übrig sind.

Im Engine-Turnier war kein Remisantrag erforderlich. Die Partie endete automatisch beim **dritten tatsächlichen Auftreten einer Stellung** oder nach **100 Halbzügen in Folge** ohne Bauernzug und ohne Schlagfall. Ein Halbzug ist der Zug einer Seite. Ein erst durch einen beabsichtigten Zug möglicher Antrag zählte nicht. Der [Stellungsvergleich](../server/game/internal/chess960/position.go) berücksichtigt Zugrecht, Figuren und Felder, Rochaderechte und legale Möglichkeiten zum Schlagen en passant. Die Ausgangsstellung zählt mit. Keine Partie erreichte die Sicherheitsgrenze von 1.000 vollen Zügen.

| Partieende | Partien |
|---|---:|
| Schachmatt | 358.537 |
| Patt | 4.756 |
| Ungenügendes Material zum Mattsetzen | 272.055 |
| Dreifache Stellungswiederholung | 204.667 |
| 50-Züge-Regel | 81.585 |
| **Gesamt** | **921.600** |

Am Ende standen **249.250 Siege für Weiß, 563.063 Remis und 109.287 Siege für Schwarz**. Jede entschiedene Partie endete mit Matt.

## 4. Punkte und Feinwertung

Ein Sieg brachte 1 Punkt, ein Remis ½ Punkt und eine Niederlage 0 Punkte. Für die [Sonneborn-Berger-Wertung](../server/game/berger/compute.go) wurde das Ergebnis jeder Partie mit der endgültigen Punktzahl des Gegners **in der gespielten Farbe** multipliziert. Die Summe dieser Produkte ergibt die Feinwertung. Ein Remis gegen einen Teilnehmer mit 600 Punkten trägt 300 bei.

Die [Gesamttabelle](../server/web/src/components/standings/standings-960-utils.ts) addiert die Punkte beider Farben und getrennt davon die beiden Feinwertungen. Zuerst entscheidet die höhere Punktzahl, dann die höhere Sonneborn-Berger-Wertung. Bei weiterem Gleichstand zählt die größere Anzahl gespielter Partien, zuletzt die kleinere Aufstellungsnummer. Alle Aufstellungen spielten jeweils 1.920 Partien.

**Nr. 386 gewann** mit 789,5 Punkten als Weiß und 644 als Schwarz, insgesamt **1.433,5 von 1.920 Punkten**. Die Feinwertung betrug 314.252,25 + 348.563,50 = 662.815,75.

## 5. Elo-Verlauf

Die Elo-Zahlen werden je Farbe getrennt geführt und entscheiden nicht über den Meistertitel. Alle 1.920 Teilnehmer starteten mit **2.000** und **K = 20**. Bei eigener Wertungszahl `R` und gegnerischer Wertungszahl `R_opponent` steht `S` für das Partieergebnis und `E` für den Erwartungswert.

```text
E = 1 / (1 + 10^((R_opponent - R) / 400))
R_new = floor(R + 20 × (S - E) + 0.5)
```

Die [Berechnung](../server/game/main.go) verwendet beide Wertungszahlen vor der Partie und rundet jede neue Zahl auf die nächste ganze Zahl, bei genau 0,5 aufwärts. Für die Neuberechnung wurden die Partien nach dem ursprünglichen Zeitstempel `recorded_at` des weißen Elo-Eintrags und bei Gleichstand nach `match_id` sortiert. So blieb die ursprüngliche Reihenfolge auch bei parallelen und später fortgesetzten Partien erhalten.

Bei der Prüfung wurden beide Elo-Einträge für [Partie Nr. 711807](https://chess960v2.com/de/results/game/711807) wiederhergestellt. Nach dem Remis sank Weiß von 2005 auf 2004, Schwarz stieg von 1955 auf 1956.

## 6. Korrekturen und Prüfung

Beim Nachspielen des Archivs nach Runde 960 fanden wir **2.975 vorzeitig gewertete Remispartien**. Figuren und Zugrecht stimmten überein, die Rochaderechte hatten sich aber geändert. In [Partie Nr. 152](https://chess960v2.com/de/results/game/152) besaß Weiß nach `16...Qxa2` noch das Recht zur langen Rochade. Im 17. Zug zog der Turm. Nach `20...Qa2` war die Stellung mit den neuen Rechten erst zum zweiten Mal entstanden. Nach der Fortsetzung `21.Ra1` stand die Stellung aus den Zügen `17.Ra1` und `19.Ra1` zum dritten Mal auf dem Brett.

1. Alle ursprünglichen Züge blieben erhalten. Jede betroffene Partie wurde an der Stelle fortgesetzt, an der sie abgebrochen worden war. Stockfish 15.1 begann mit leerer Hashtabelle und erhielt vor jeder Suche die Ausgangs-FEN und alle UCI-Züge. Bei gleicher Bedenkzeit kamen **53.518 Halbzüge** hinzu.
2. **2.856** Partien blieben remis. Weiß gewann **78**, Schwarz **41**. Die **119** geänderten Ergebnisse sind in den obigen Zahlen bereits enthalten. Wir berechneten Tabellen, Feinwertungen und Elo-Verläufe neu.
3. Wir prüften alle Fortsetzungen unabhängig mit Python (Paket `chess` 1.11.2) und Go. Nach dem Import in eine neue SQLite-Datenbank spielte die Desktopanwendung **921.600 Partien** mit **147.407.888 Halbzügen** und **1.255.461 Rochaden** fehlerfrei nach. Alle Endstellungen und Beendigungsgründe wurden geprüft. Die **1.843.200** Elo-Einträge bilden lückenlose Verläufe.

Zuletzt endete [Partie Nr. 917730](https://chess960v2.com/de/results/game/917730) aus Runde 956 nach `118.Ka5` aufgrund der 50-Züge-Regel. Damit endete die Meisterschaft am **15. Dezember 2026 um 00:08:07 Uhr Moskauer Zeit** (14. Dezember, 21:08:07 UTC). Das PGN-Feld `Date` enthält das ursprüngliche Partiedatum.

Der SHA-256-Wert der **unkomprimierten endgültigen PGN-Datei** (1.201.588.339 Byte) lautet `f5f4b24a46b56f219a77c8c468b4d32f292364e3e03ae167f767c4cd0171690c`.

## 7. Aussagekraft der Ergebnisse

Jede Aufstellung spielte mit beiden Farben gegen dasselbe vollständige Feld. Für jede geordnete Paarung liegt nur eine Beobachtung vor. Die Punktzahl beschreibt das Abschneiden mit dieser Engine und Bedenkzeit. Sie beweist weder einen erzwungenen Gewinn noch sagt sie die Rangfolge in einem Turnier mit Menschen voraus.

## 8. Daten herunterladen und prüfen

Öffnen Sie unter [GitHub Releases](https://github.com/lavren1974/chess960v2/releases) die Version **v1.0.0** und klappen Sie **Assets** auf. Die Turnierdaten sind getrennt vom Quellcode verfügbar. Laden Sie die gewünschte Datei oder zur Prüfung alle sechs Dateien herunter.

| Datei | Inhalt |
|---|---|
| `chess960v2-season-1-pgn.zip` | Entpacken Sie `chess960v2-season-1.pgn`. Verwenden Sie ein Chess960-Programm, das die `FEN` jeder Partie ausliest. Weiß und Schwarz können unterschiedliche Aufstellungen haben. |
| `chess960v2-season-1-standings.csv` | Alle 960 Aufstellungen nach Gesamtrang. Die Summe aus `white_points` und `black_points` ergibt `points`. |
| `chess960v2-season-1-statistics.csv` | Erst 960 Einträge für Weiß, dann 960 für Schwarz. Rang sowie anfängliche und abschließende Elo-Zahl gelten jeweils für eine Farbe. |
| `chess960v2-season-1-games.csv.gz` | Mit gzip komprimierter Index in PGN-Reihenfolge. Er enthält Runde, beide Aufstellungsnummern, Ergebnis, Beendigungsgrund, Anzahl der Halbzüge und Reihenfolge der Elo-Berechnung. |
| `METHODOLOGY.md` | Englische Fassung dieser Beschreibung mit Links zum Quellcode der Version. |
| `SHA256SUMS` | SHA-256-Prüfsummen der fünf Dateien vor dem Entpacken. |

Die CSV-Dateien verwenden UTF-8, Kommas als Trennzeichen und den Dezimalpunkt. Importieren Sie `result` als Text, damit `1-0`, `0-1` und `1/2-1/2` erhalten bleiben. `position_id` reicht von 1 bis 960 und `scharnagl_index` von 0 bis 959. Lesen Sie `back_rank` von a bis h. `score_pct` entspricht 100 × Punkte / Partien.

Im Index entspricht `match_id` der Partienummer auf der Website und der laufenden Nummer in der PGN-Datei, beginnend mit 1. In [Partie 543746](https://chess960v2.com/de/results/game/543746) traf `w-386` auf `b-737`. Für die Elo-Berechnung sortieren Sie die Zeilen numerisch aufsteigend nach `elo_order` und wenden die Formel aus Abschnitt 5 an.

Führen Sie das [Prüfskript](verify-season-1.py) mit Python ab Version 3.11 im Stammverzeichnis des Repositorys aus. Ersetzen Sie `PATH_TO_ASSETS` durch den Ordner mit allen sechs Originaldateien. Das Skript prüft die Prüfsummen und berechnet aus dem Index Ranglisten, Feinwertungen und Elo-Zahlen. Es benötigt weder Datenbank noch Engine.

```sh
python doc/verify-season-1.py "PATH_TO_ASSETS"
```
