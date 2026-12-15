# [![Chess960v2](images/banner.svg)](https://chess960v2.com/de)

🌐 [English](../README.md) · [Русский](README.ru.md) · **Deutsch** · [Français](README.fr.md) · [Español](README.es.md)

**Was wäre, wenn Weiß und Schwarz ihre Startaufstellungen unabhängig voneinander wählen könnten?** Bei Chess960v2 hat jede Seite 960 Möglichkeiten, ihre Figuren auf der Grundreihe aufzustellen. Die Läufer stehen auf Feldern unterschiedlicher Farbe und der König steht zwischen den Türmen. Die Bauern beginnen auf den gewohnten Feldern. Für die Rochade gelten die Regeln von Chess960.

[Offizielle Spielregeln](rules.de.md) · [Methodik der ersten Meisterschaft](methodology.de.md) · [Lokale Einrichtung (auf Englisch)](setup.md)<br>
[Projektwebsite](https://chess960v2.com/de) · [Tabelle nach Startaufstellung](https://chess960v2.com/de/standings960?champ=1) · [Partiearchiv](https://chess960v2.com/de/results/all?champ=1)

## Erste Meisterschaft

Stockfish 15.1 spielte bei allen **960 × 960 = 921.600** Kombinationen von Startaufstellungen gegen sich selbst. Pro Zug standen zwei Sekunden zur Verfügung. Jede Aufstellung kam in 960 Partien mit Weiß und 960 Partien mit Schwarz zum Einsatz.

Aufstellung Nr. 386 gewann die Meisterschaft mit 789,5 Punkten als Weiß und 644 Punkten als Schwarz. Ihr Spiegelbild, Nr. 764, belegte den zweiten Platz. Aufstellung Nr. 737 landete auf Platz 397, besiegte die Siegerin aber mit beiden Farben.

| Aufstellung (a–h) | Platz | Punkte von 1.920 |
|:---:|---:|---:|
| ![BQRBNNKR](../server/web/public/img/w/BQRBNNKR.png)<br>**Nr. 386** · `BQRBNNKR` | 1 | 1.433,5 |
| ![RKNNBRQB](../server/web/public/img/w/RKNNBRQB.png)<br>**Nr. 764** · `RKNNBRQB` | 2 | 1.417,5 |
| ![BBRKNNQR](../server/web/public/img/w/BBRKNNQR.png)<br>**Nr. 737** · `BBRKNNQR` | 397 | 988 |
| ![RNBQKBNR](../server/web/public/img/w/RNBQKBNR.png)<br>**Nr. 519** · `RNBQKBNR` (klassisches Schach) | 576 | 911,5 |

**[Daten der ersten Meisterschaft herunterladen](https://github.com/lavren1974/chess960v2/releases)** · Alle 921.600 Partien im PGN-Format, Tabellen und Elo-Zahlen als CSV · `v1.0.0`

## Eine einzelne Partie spielen lassen

Für eine einzelne Partie brauchst du keine Datenbank. Installiere Go 1.26 oder neuer und [Stockfish](https://stockfishchess.org/download/). Das Beispiel setzt voraus, dass `stockfish` über `PATH` aufrufbar ist. Alternativ kannst du in einer lokalen Kopie der [Beispielkonfiguration](../server/game/config.sample.json) unter `engine` den Pfad zur ausführbaren Datei der UCI-Engine eintragen und die Kopie mit `-config` angeben.

```sh
cd server/game
go run . -config config.sample.json -out sample.pgn BQRBNNKR bbrknnqr
```

Weiß spielt mit Aufstellung Nr. 386, Schwarz mit Nr. 737. Gib die Figuren beider Grundreihen von der a-Linie bis zur h-Linie an. Verwende Großbuchstaben für Weiß und Kleinbuchstaben für Schwarz.

Öffne `sample.pgn` in einem PGN-Programm, das Chess960 unterstützt. Die Beispielkonfiguration sieht nur 100 ms pro Zug vor. Das Ergebnis kann daher von dem der [Partie aus der ersten Meisterschaft](https://chess960v2.com/de/results/game/543746) abweichen.

## Chess960v2 entdecken

<table>
  <tr>
    <th width="50%"><a href="https://chess960v2.com/de">Startaufstellungen</a></th>
    <th width="50%"><a href="https://chess960v2.com/de/standings960?champ=1">Abschlusstabelle</a></th>
  </tr>
  <tr>
    <td><img src="images/de/home.png" alt="Startseite mit unterschiedlichen Aufstellungen für Weiß und Schwarz"></td>
    <td><img src="images/de/standings.png" alt="Die zehn besten Aufstellungen der ersten Meisterschaft mit Nr. 386 auf Platz eins"></td>
  </tr>
</table>

In [Partie Nr. 543746](https://chess960v2.com/de/results/game/543746) rochierte Schwarz mit `16...O-O` kurz. Weiß antwortete ebenfalls mit der kurzen Rochade `17.O-O`. Stockfish 15.1 spielte beide Seiten. Der Screenshot zeigt, wie Stockfish 19 die Stellung im Browser analysiert.

![Stellung nach 17.O-O in Partie Nr. 543746 mit Zugliste und Analyse von Stockfish 19](images/de/analysis.png)

## Aufbau des Repositorys

| Pfad | Inhalt |
|---|---|
| [server/game](../server/game) | Ein Go-Programm, das UCI-Engines startet, PGN-Dateien erstellt und die Tabelle sowie die Elo-Wertungen in Supabase aktualisiert. |
| [server/web](../server/web) | Eine Next.js-Website mit Tabellen, Wertungen, Partien zum Nachspielen, Startaufstellungen und Analyse im Browser. Die Website ist in fünf Sprachen verfügbar. |
| [supabase](../supabase) | Das Datenbankschema für ein neues Supabase-Projekt und eine optionale Demo mit zwei Partien. |
| [doc/rules.de.md](rules.de.md) | Wahl und Notation der Startaufstellung, Rochade und Partieende. |
| [doc/methodology.de.md](methodology.de.md) | Spielplan, Engine-Einstellungen, Wertung, Korrekturen und Prüfung des Archivs. |
| [doc/setup.md](setup.md) | Englische Anleitung zum Einrichten der Umgebung, zum Starten beider Komponenten und zur Überprüfung der Ergebnisse. |

Für ein eigenes Turnier brauchst du ein Supabase-Projekt und einen Spielplan. Das [Demoskript](../supabase/seed.sql) erzeugt alle 960 Startaufstellungen und setzt zwei Partien mit vertauschten Farben an. Auf der Projektwebsite findest du das [Archiv der ersten Meisterschaft](https://chess960v2.com/de/results/all?champ=1).

## Lizenz und Komponenten von Drittanbietern

Chess960v2 steht unter der [MIT-Lizenz](../LICENSE).

Für die mitgelieferte Chess960-Bibliothek gilt weiterhin die [ursprüngliche MIT-Lizenz](../server/game/internal/chess960/LICENSE). Angaben zur Urheberschaft und zu den lokalen Änderungen findest du in [NOTICE.md](../server/game/internal/chess960/NOTICE.md).

Für die Analyse im Browser verwendet die Website [Stockfish.js](https://github.com/nmrugg/stockfish.js). Die Installation erfolgt über pnpm. Das Turnierprogramm verwendet eine separat installierte UCI-Engine. Für jede Engine gelten die jeweiligen Lizenzbedingungen.
