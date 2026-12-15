# [![Chess960v2](images/banner.svg)](https://chess960v2.com/fr)

🌐 [English](../README.md) · [Русский](README.ru.md) · [Deutsch](README.de.md) · **Français** · [Español](README.es.md)

**Et si chaque camp pouvait choisir sa position de départ indépendamment de l’autre ?** Dans Chess960v2, les Blancs et les Noirs ont chacun 960 façons de disposer leurs pièces sur leur rangée de départ. Les fous occupent des cases de couleurs opposées et le roi se trouve entre les deux tours. Les pions commencent sur leurs cases habituelles. Le roque suit les règles du Chess960.

[Règles officielles](rules.fr.md) · [Méthodologie du premier championnat](methodology.fr.md) · [Installation locale (en anglais)](setup.md)<br>
[Site du projet](https://chess960v2.com/fr) · [Classement par position de départ](https://chess960v2.com/fr/standings960?champ=1) · [Archives des parties](https://chess960v2.com/fr/results/all?champ=1)

## Premier championnat

Stockfish 15.1 a joué les deux camps pour chacune des **960 × 960 = 921 600** combinaisons de positions de départ, à raison de deux secondes par coup. Chaque position a disputé 960 parties avec les Blancs et 960 avec les Noirs.

La position n° 386 a remporté le championnat en marquant 789,5 points avec les Blancs et 644 avec les Noirs. Son image miroir, la position n° 764, a pris la deuxième place. La position n° 737 a terminé 397ᵉ, mais elle a battu la championne avec les deux couleurs.

| Position de départ (a–h) | Rang | Points sur 1 920 |
|:---:|---:|---:|
| ![BQRBNNKR](../server/web/public/img/w/BQRBNNKR.png)<br>**N° 386** · `BQRBNNKR` | 1 | 1 433,5 |
| ![RKNNBRQB](../server/web/public/img/w/RKNNBRQB.png)<br>**N° 764** · `RKNNBRQB` | 2 | 1 417,5 |
| ![BBRKNNQR](../server/web/public/img/w/BBRKNNQR.png)<br>**N° 737** · `BBRKNNQR` | 397 | 988 |
| ![RNBQKBNR](../server/web/public/img/w/RNBQKBNR.png)<br>**N° 519** · `RNBQKBNR` (échecs classiques) | 576 | 911,5 |

**[Télécharger les données du premier championnat](https://github.com/lavren1974/chess960v2/releases)** · Les 921 600 parties au format PGN, les classements et les scores Elo au format CSV · `v1.0.0`

## Lancer une seule partie

Vous pouvez lancer une partie sans base de données. Installez Go 1.26 ou une version ultérieure et [Stockfish](https://stockfishchess.org/download/). L’exemple suppose que la commande `stockfish` est accessible via le `PATH`. Vous pouvez aussi créer une copie locale du [fichier de configuration fourni](../server/game/config.sample.json), indiquer le chemin de l’exécutable du moteur UCI dans le champ `engine` et passer le chemin de cette copie à l’option `-config`.

```sh
cd server/game
go run . -config config.sample.json -out sample.pgn BQRBNNKR bbrknnqr
```

Les Blancs jouent avec la position n° 386 et les Noirs avec la position n° 737. Pour les deux camps, indiquez les pièces de la colonne a à la colonne h, en majuscules pour les Blancs et en minuscules pour les Noirs.

Ouvrez `sample.pgn` dans un lecteur de fichiers PGN compatible avec le Chess960. La configuration fournie n’accorde que 100 ms par coup. Le résultat peut donc différer de celui de [la partie du premier championnat](https://chess960v2.com/fr/results/game/543746).

## Découvrir Chess960v2

<table>
  <tr>
    <th width="50%"><a href="https://chess960v2.com/fr">Positions de départ</a></th>
    <th width="50%"><a href="https://chess960v2.com/fr/standings960?champ=1">Classement final</a></th>
  </tr>
  <tr>
    <td><img src="images/fr/home.png" alt="Page d’accueil avec des positions de départ différentes pour les Blancs et les Noirs"></td>
    <td><img src="images/fr/standings.png" alt="Les dix premières positions du championnat, avec la n° 386 en tête"></td>
  </tr>
</table>

Dans la [partie n° 543746](https://chess960v2.com/fr/results/game/543746), les Noirs ont fait le petit roque `16...O-O` et les Blancs ont répondu par `17.O-O`. Stockfish 15.1 jouait les deux camps. La capture montre l’analyse de la position par Stockfish 19 dans le navigateur.

![Position après 17.O-O dans la partie n° 543746, liste des coups et analyse de Stockfish 19](images/fr/analysis.png)

## Structure du dépôt

| Chemin | Contenu |
|---|---|
| [server/game](../server/game) | Un programme en Go qui lance les moteurs UCI, génère les fichiers PGN et met à jour le classement du tournoi et les scores Elo dans Supabase. |
| [server/web](../server/web) | Un site Next.js en cinq langues pour consulter les classements, les scores Elo et les positions de départ, rejouer les parties et les analyser dans le navigateur. |
| [supabase](../supabase) | Le schéma de base de données pour un nouveau projet Supabase et deux parties de démonstration facultatives. |
| [doc/rules.fr.md](rules.fr.md) | Choix et notation de la position de départ, roque et fin de partie. |
| [doc/methodology.fr.md](methodology.fr.md) | Appariements, réglages du moteur, classement, corrections et vérification des archives. |
| [doc/setup.md](setup.md) | Un guide en anglais pour configurer l’environnement, lancer les deux composants et vérifier les résultats. |

Pour organiser votre propre tournoi, créez un projet Supabase et établissez le calendrier des parties. Le [script de démonstration](../supabase/seed.sql) génère les 960 positions de départ et programme deux parties en inversant les couleurs pour la seconde. Les [archives du premier championnat](https://chess960v2.com/fr/results/all?champ=1) sont consultables sur le site du projet.

## Licence et composants tiers

Chess960v2 est distribué sous [licence MIT](../LICENSE).

La bibliothèque Chess960 intégrée conserve sa [licence MIT d’origine](../server/game/internal/chess960/LICENSE). Le fichier [NOTICE.md](../server/game/internal/chess960/NOTICE.md) précise qui en est l’auteur et décrit les modifications apportées au projet.

Pour l’analyse dans le navigateur, le site utilise [Stockfish.js](https://github.com/nmrugg/stockfish.js), installé via pnpm. Le programme qui joue les parties utilise un moteur UCI installé séparément. Chaque moteur est distribué sous sa propre licence.
