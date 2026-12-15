# Règles officielles de Chess960v2

🌐 [English](rules.md) · [Русский](rules.ru.md) · [Deutsch](rules.de.md) · **Français** · [Español](rules.es.md)

[Présentation du projet](README.fr.md) · [Méthodologie du championnat](methodology.fr.md)

**Les Blancs et les Noirs choisissent indépendamment la disposition de leurs pièces sur leur rangée de départ.** Les deux joueurs voient toute la position avant le premier coup des Blancs. Le choix de la disposition fait partie du jeu.

Ce document présente les règles du projet Chess960v2. Le jeu sur l’échiquier suit les [règles de la FIDE](https://handbook.fide.com/chapter/e012023), y compris le roque décrit à la section II.3 des directives sur le Chess960. Dans Chess960v2, chaque camp choisit sa propre disposition au lieu de partager celle du Chess960 classique.

## 1. Préparer l’échiquier

1. Utilisez un échiquier classique de 8 × 8 cases, avec une case blanche à droite de chaque joueur au premier plan. Les pions blancs occupent la deuxième rangée et les pions noirs la septième. Les rangées 3 à 6 restent libres.
2. Les Blancs occupent la première rangée et les Noirs la huitième. Chaque camp place un roi, une dame, deux tours, deux fous et deux cavaliers.
3. Les deux fous d’un même camp occupent des cases de couleurs opposées. Il doit y avoir une tour de chaque côté du roi, sans obligation de la placer juste à côté de lui.

Chaque camp dispose de **960 choix légaux**. Chaque fou a quatre cases possibles de sa couleur (4 × 4). Il reste six cases pour la dame, puis dix façons de choisir deux des cinq cases libres pour les cavaliers. Les trois dernières cases accueillent, dans l’ordre, une tour, le roi et l’autre tour.

## 2. Choisir et révéler les positions

Chaque joueur peut choisir l’une des 960 dispositions. Les deux choix peuvent être identiques. Le premier numéro d’une paire désigne toujours les Blancs. Inverser deux numéros différents change donc la position de départ. Il y a **960 × 960 = 921 600** combinaisons possibles.

Avant la partie, convenez de la cadence et de la manière d’enregistrer les choix. Par exemple, chacun peut noter son numéro en secret, puis les deux joueurs révèlent leurs numéros simultanément. Une fois confirmés, les choix sont définitifs. Vérifiez que les deux dispositions sont légales avant de lancer la pendule.

Dans un tournoi de moteurs, le calendrier peut fixer les deux dispositions. Le [premier championnat](methodology.fr.md) a couvert chaque paire exactement une fois.

## 3. Lire une position

Chess960v2 numérote les dispositions **de 1 à 960** en ajoutant un à l’indice de Scharnagl. La disposition classique porte le **n° 519** (indice 518, `RNBQKBNR`). Le [générateur de positions](../supabase/seed.sql) utilise cette numérotation.

Lisez les deux rangées de la colonne a à la colonne h, y compris pour les Noirs. Le programme emploie les initiales anglaises `K` pour le roi, `Q` pour la dame, `R` pour la tour, `B` pour le fou et `N` pour le cavalier. Les majuscules désignent les Blancs, les minuscules les Noirs.

Dans la [partie n° 543746](https://chess960v2.com/fr/results/game/543746), les Blancs ont joué avec le n° 386 et les Noirs avec le n° 737. Voici les deux rangées vues du côté des Blancs.

| Position de départ | a → h |
|---|:---:|
| Noirs · n° 737 | ![bbrknnqr](../server/web/public/img/b/bbrknnqr.png)<br>`bbrknnqr` |
| Blancs · n° 386 | ![BQRBNNKR](../server/web/public/img/w/BQRBNNKR.png)<br>`BQRBNNKR` |

La chaîne FEN ci-dessous provient du fichier PGN de cette partie. Ouvrez la partie en mode Chess960 pour que le logiciel interprète correctement les droits de roque.

```text
bbrknnqr/pppppppp/8/8/8/8/PPPPPPPP/BQRBNNKR w KQkq - 0 1
```

## 4. Roquer

Le roque compte pour un seul coup et chaque camp ne peut roquer qu’une fois. La tour concernée dépend du côté du roi où elle se trouvait au départ. La case initiale de la dame n’intervient pas.

| Roque | Tour concernée | Cases finales des Blancs | Cases finales des Noirs |
|---|---|---|---|
| Petit roque `O-O` | Du côté de la colonne h | Roi g1, tour f1 | Roi g8, tour f8 |
| Grand roque `O-O-O` | Du côté de la colonne a | Roi c1, tour d1 | Roi c8, tour d8 |

- Le roi et la tour d’origine concernés ne doivent jamais avoir bougé. Revenir sur la case initiale ne rétablit pas le droit de roquer. Une autre tour ne peut pas en hériter.
- Vérifiez le trajet de chaque pièce sur la rangée, case d’arrivée comprise. Seuls le roi et la tour qui participent au roque peuvent occuper des cases sur ces deux trajets.
- Le roi ne peut être en échec au départ, traverser une case attaquée ni se retrouver en échec. Vérifiez aussi la position après le déplacement de la tour. Une attaque contre la tour seule n’empêche pas le roque.

Les deux pièces peuvent se déplacer ou échanger leurs places. Si l’une est déjà sur sa case d’arrivée, seule l’autre bouge. Devant l’échiquier, annoncer le roque évite les malentendus.

Avec le **n° 4** (`BQNNRKRB`), les Blancs peuvent roquer dès le premier coup en échangeant les places du roi en f1 et de la tour en g1. Dans la [partie n° 543746](https://chess960v2.com/fr/results/game/543746), les Noirs ont roqué au 16ᵉ coup. Sur la réponse `17.O-O`, le roi blanc est resté en g1 et seule la tour est passée de h1 à f1.

## 5. Déroulement et fin de la partie

Les Blancs commencent, puis les joueurs jouent à tour de rôle. Les règles habituelles s’appliquent aux déplacements, aux prises, à la prise en passant, à la promotion et à l’échec. Un coup ne peut laisser son propre roi en échec. Le mat donne la victoire. Le pat et la position morte, où aucune suite de coups légaux ne peut mener au mat, entraînent la nulle.

Les [articles 5, 6 et 9](https://handbook.fide.com/chapter/e012023) régissent l’abandon, la chute du drapeau, la nulle par accord et les demandes de nulle. Le joueur au trait peut réclamer la nulle à la troisième occurrence d’une position ou après 50 coups de chaque camp sans mouvement de pion ni prise. Il peut aussi déclarer le coup qu’il compte jouer si celui-ci remplit la condition. À la cinquième occurrence ou après 75 coups de ce type par camp, la nulle est automatique. Le mat au dernier coup prévaut.

Les répétitions peuvent être espacées. Il faut le même camp au trait, les mêmes types de pièces des mêmes couleurs sur chaque case, les mêmes droits de roque et les mêmes possibilités légales de prise en passant. Le simple aller-retour d’une tour peut donc rendre distinctes deux positions d’apparence identique.

Le championnat de moteurs a [automatisé certaines décisions de nulle](methodology.fr.md). Les deux secondes par coup et le système de classement étaient propres à cette compétition.
