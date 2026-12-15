# Méthodologie du premier championnat de Chess960v2

🌐 [English](methodology.md) · [Русский](methodology.ru.md) · [Deutsch](methodology.de.md) · **Français** · [Español](methodology.es.md)

[Présentation du projet](README.fr.md) · [Règles du jeu](rules.fr.md)

**Stockfish 15.1 a joué les 921 600 paires ordonnées de positions de départ.** Nous voulions mesurer le score de chaque disposition face à toutes les dispositions adverses, une fois avec les Blancs et une fois avec les Noirs. Les premières parties ont eu lieu le 22 janvier 2026. La dernière s’est terminée le 15 décembre 2026, heure de Moscou.

[Classement final](https://chess960v2.com/fr/standings960?champ=1) · [Archives des parties](https://chess960v2.com/fr/results/all?champ=1) · [Installation locale (en anglais)](setup.md)

## 1. Appariements

Chacune des 960 [dispositions](rules.fr.md) possède deux entrées dans la base. Pour la disposition `n`, les Blancs ont pour identifiant `1000 + n` et les Noirs `2000 + n`. Chaque entrée a son propre score et son propre classement Elo.

- Le championnat comptait **960 rondes de 960 parties**. À chaque ronde, chaque disposition jouait une fois avec les Blancs et une fois avec les Noirs.
- Les Blancs restaient dans l’ordre numérique. La liste des Noirs a été mélangée avant la [première ronde](https://chess960v2.com/fr/results/round/1?champ=1). À chaque nouvelle ronde, le dernier élément de cette liste passait en tête et les autres se décalaient d’une place vers la droite.
- Les Noirs n° 346 ont ainsi rencontré les Blancs n° 1 à la première ronde et les Blancs n° 2 à la deuxième. Après 960 rondes, chaque paire ordonnée avait été jouée exactement une fois, y compris les 960 paires de dispositions identiques.

Chaque disposition a donc disputé 1 920 parties, les deux couleurs réunies. Le calendrier était fixé à l’avance. Le moteur n’avait pas à anticiper le choix de l’adversaire.

## 2. Moteur et cadence

Deux instances de **Stockfish 15.1** jouaient chaque partie. Avant chaque recherche, le moteur recevait la position initiale au format FEN et la liste des coups déjà joués. Le [programme du tournoi](../server/game/engine.go) utilisait le mode Chess960 et l’évaluation classique, avec NNUE explicitement désactivé. Chaque instance disposait d’un fil d’exécution et d’une table de hachage de 512 Mio. La réflexion sur le temps adverse était désactivée. Avec `MultiPV = 1`, le moteur jouait le meilleur coup trouvé sans tirage au sort parmi les coups candidats.

Chaque camp disposait de **2 secondes par coup** (`go movetime 2000`). Le temps inutilisé ne se cumulait pas. La profondeur de recherche était libre. Le site utilise séparément Stockfish 19 pour l’analyse dans le navigateur.

Pour essayer ces réglages, copiez [config.sample.json](../server/game/config.sample.json) dans `server/game/config.json`. Indiquez dans `engine` le chemin de l’exécutable de Stockfish 15.1 et donnez aux champs suivants les valeurs ci-dessous. L’exemple fourni n’accorde que 100 ms par coup.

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

Depuis `server/game`, lancez cette partie sans base de données.

```sh
go run . -config config.json -out example.pgn BQRBNNKR bbrknnqr
```

Comparez-la à la [partie n° 543746](https://chess960v2.com/fr/results/game/543746). À temps égal, le nombre de positions examinées dépend du matériel et de sa charge. Les coups peuvent donc varier. Le [calendrier de démonstration](../supabase/seed.sql) ne contient que deux parties.

## 3. Fin des parties

Le mat est prioritaire. Le programme reconnaissait aussi le pat et le matériel insuffisant pour mater. Cela inclut les rois seuls, un roi avec un fou ou un cavalier contre un roi seul, ainsi que les positions où, en dehors des rois, il ne reste que des fous sur des cases de même couleur.

Dans ce championnat de moteurs, aucune demande de nulle n’était nécessaire. La partie s’arrêtait automatiquement à la **troisième apparition effective d’une position** ou après **100 demi-coups consécutifs** sans mouvement de pion ni prise. Un demi-coup correspond au coup d’un seul camp. La possibilité de réclamer la nulle en annonçant un coup futur ne suffisait pas. La [comparaison des positions](../server/game/internal/chess960/position.go) tient compte du trait, des pièces et de leurs cases, des droits de roque et de toute prise en passant légale. La position initiale compte. Aucune partie n’a atteint la limite de sécurité de 1 000 coups par camp.

| Fin de partie | Parties |
|---|---:|
| Échec et mat | 358 537 |
| Pat | 4 756 |
| Matériel insuffisant pour mater | 272 055 |
| Triple répétition de la position | 204 667 |
| Règle des 50 coups | 81 585 |
| **Total** | **921 600** |

Le bilan final est de **249 250 victoires des Blancs, 563 063 nulles et 109 287 victoires des Noirs**. Toutes les parties décisives se sont terminées par un mat.

## 4. Points et départage

Une victoire rapportait 1 point, une nulle ½ point et une défaite 0 point. Pour le [départage Sonneborn-Berger](../server/game/berger/compute.go), le résultat de chaque partie est multiplié par le total final de l’adversaire **avec la couleur qu’il jouait**. On additionne ensuite ces produits. Une nulle contre un adversaire ayant marqué 600 points apporte 300 points de départage.

Le [classement général](../server/web/src/components/standings/standings-960-utils.ts) additionne les points des deux couleurs et, séparément, les deux scores de départage. Le plus grand nombre de points l’emporte, puis le meilleur Sonneborn-Berger. En cas d’égalité persistante, le site privilégie le plus grand nombre de parties jouées, puis le plus petit numéro de disposition. Toutes les dispositions ont joué 1 920 parties.

**La n° 386 a gagné** avec 789,5 points avec les Blancs et 644 avec les Noirs, soit **1 433,5 sur 1 920**. Son départage s’élève à 314 252,25 + 348 563,50 = 662 815,75.

## 5. Historique Elo

L’Elo est calculé séparément pour chaque couleur et n’intervient pas dans l’attribution du titre. Les 1 920 participants ont débuté à **2 000** avec **K = 20**. Pour un joueur classé `R` face à un adversaire classé `R_opponent`, `S` désigne le résultat de la partie et `E` le score attendu.

```text
E = 1 / (1 + 10^((R_opponent - R) / 400))
R_new = floor(R + 20 × (S - E) + 0.5)
```

Le [calcul](../server/game/main.go) utilise les deux classements avant la partie. Chaque nouveau classement est arrondi à l’entier le plus proche, les demis vers le haut. Pour le recalcul final, les parties ont été triées selon l’horodatage d’origine `recorded_at` de l’enregistrement Elo des Blancs, puis selon `match_id` en cas d’égalité. Cet ordre préserve la chronologie initiale des mises à jour, même pour les parties jouées en parallèle ou reprises plus tard.

La vérification a permis de rétablir les deux enregistrements Elo de la [partie n° 711807](https://chess960v2.com/fr/results/game/711807). Après la nulle, les Blancs sont passés de 2005 à 2004 et les Noirs de 1955 à 1956.

## 6. Corrections et vérification

Après la ronde 960, la relecture de l’archive a révélé **2 975 nulles prématurées**. Les pièces occupaient les mêmes cases et le trait était le même, mais les droits de roque avaient changé. Dans la [partie n° 152](https://chess960v2.com/fr/results/game/152), les Blancs avaient encore le droit de faire le grand roque après `16...Qxa2`. La tour a bougé au 17ᵉ coup. Après `20...Qa2`, la position avec les nouveaux droits n’était apparue que deux fois. À la reprise, `21.Ra1` a fait apparaître pour la troisième fois la position déjà vue après `17.Ra1` et `19.Ra1`.

1. Nous avons conservé tous les coups d’origine et repris chaque partie au point d’arrêt. Stockfish 15.1 a redémarré avec une table de hachage vide. Avant chaque recherche, il recevait la FEN initiale et tout l’historique des coups UCI. Les reprises ont ajouté **53 518 demi-coups** à la même cadence.
2. **2 856** parties sont restées nulles. Les Blancs en ont gagné **78** et les Noirs **41**. Les chiffres ci-dessus intègrent les **119** résultats modifiés. Nous avons recalculé les classements, les départages et l’historique Elo.
3. Nous avons vérifié toutes les suites de coups indépendamment avec Python (paquet `chess` 1.11.2) et Go. Après importation dans une nouvelle base SQLite, l’application de bureau a rejoué **921 600 parties**, soit **147 407 888 demi-coups** dont **1 255 461 roques**, sans erreur. Toutes les positions finales et les causes de fin de partie ont été vérifiées. Les **1 843 200** enregistrements Elo forment des historiques sans discontinuité.

La dernière partie à se terminer a été la [n° 917730](https://chess960v2.com/fr/results/game/917730) de la ronde 956. La règle des 50 coups s’est appliquée après `118.Ka5`. Le championnat s’est donc achevé le **15 décembre 2026 à 00:08:07, heure de Moscou** (14 décembre à 21:08:07 UTC). La balise PGN `Date` conserve la date d’origine de la partie.

L’empreinte SHA-256 du **fichier PGN final non compressé** (1 201 588 339 octets) est `f5f4b24a46b56f219a77c8c468b4d32f292364e3e03ae167f767c4cd0171690c`.

## 7. Interprétation

Chaque disposition a affronté les 960 dispositions avec les deux couleurs. Chaque paire ordonnée ne fournit qu’une observation. Le score mesure les performances avec ce moteur et cette cadence. Il ne prouve pas un gain forcé et ne permet pas de prédire le classement de joueurs humains.

## 8. Télécharger et vérifier les données

Dans [GitHub Releases](https://github.com/lavren1974/chess960v2/releases), ouvrez **v1.0.0** et dépliez **Assets**. Les données du championnat sont proposées séparément du code source. Téléchargez le fichier qui vous intéresse ou les six fichiers pour effectuer la vérification.

| Fichier | Contenu |
|---|---|
| `chess960v2-season-1-pgn.zip` | Extrayez `chess960v2-season-1.pgn`. Utilisez un logiciel compatible avec le Chess960 qui lit la `FEN` de chaque partie. Les deux camps peuvent avoir des dispositions différentes. |
| `chess960v2-season-1-standings.csv` | Les 960 dispositions dans l’ordre du classement général. La somme de `white_points` et de `black_points` donne `points`. |
| `chess960v2-season-1-statistics.csv` | 960 lignes pour les Blancs, puis 960 pour les Noirs. Chaque couleur a son propre classement, un Elo initial et un Elo final. |
| `chess960v2-season-1-games.csv.gz` | Index compressé avec gzip, dans l’ordre du PGN. Il indique la ronde, les deux numéros de disposition, le résultat, le motif de fin de partie, le nombre de demi-coups et l’ordre de calcul de l’Elo. |
| `METHODOLOGY.md` | Version anglaise de ce guide avec des liens vers le code source de cette version. |
| `SHA256SUMS` | Empreintes SHA-256 des cinq fichiers ci-dessus avant décompression. |

Les CSV sont encodés en UTF-8, avec la virgule comme séparateur de champs et le point comme séparateur décimal. Importez `result` au format texte pour conserver `1-0`, `0-1` et `1/2-1/2`. Le champ `position_id` va de 1 à 960 et `scharnagl_index` de 0 à 959. Lisez `back_rank` de a à h. Le champ `score_pct` vaut 100 × points / parties.

Dans l’index, `match_id` correspond au numéro de la partie sur le site et à son rang dans le PGN, à partir de 1. La [partie 543746](https://chess960v2.com/fr/results/game/543746) oppose `w-386` à `b-737`. Pour recalculer l’Elo, triez les lignes par valeur numérique croissante de `elo_order` avant d’appliquer la formule de la section 5.

Depuis la racine du dépôt, lancez le [script de vérification](verify-season-1.py) avec Python 3.11 ou une version ultérieure. Remplacez `PATH_TO_ASSETS` par le dossier contenant les six fichiers d’origine. Le script vérifie les empreintes et recalcule les classements, les départages et les Elo à partir de l’index, sans base de données ni moteur d’échecs.

```sh
python doc/verify-season-1.py "PATH_TO_ASSETS"
```
