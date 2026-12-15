---
title: "À mi-chemin : 460 800 parties jouées"
date: "2026-08-14"
announcement: "La ronde 480 a bouclé exactement la moitié du championnat. Ce qu'un demi-million de parties a montré — et pourquoi la disposition classique n'arrive qu'au 562e rang sur 960."
draft: false
---

**La ronde 480 est jouée, exactement la moitié du parcours est derrière nous.** Cela fait 460 800 parties sur 921 600.

Le résumé le plus court possible : **la position par laquelle commence toute partie classique occupe le 562e rang sur 960.** En dessous de la moyenne.

### À quoi bon tout cela

Aux échecs classiques il n'y a qu'une seule position de départ, et la théorie des ouvertures s'est construite autour d'elle pendant des siècles. Aux échecs de Fischer il y a 960 positions, mais les deux camps reçoivent la même — en miroir — et personne ne choisit : on joue ce qui est tombé.

Une question nous intéressait, à laquelle ni l'un ni l'autre format ne répond : **quelle importance a réellement la disposition de départ ?**

Pour le savoir, il faut délier les deux camps. Que les Blancs et les Noirs choisissent leur formation indépendamment. Alors chaque disposition joue contre toutes les autres et obtient une évaluation honnête.

### Comment la campagne est organisée

Un dispositif sans astuces :

*   moteur **Stockfish 15.1**, la même version pour tout le tournoi — sinon les premières rondes ne seraient pas comparables aux dernières
*   cadence de **2 secondes par coup** des deux côtés
*   **16 parties en parallèle**, 3 à 4 rondes par jour
*   chacune des 960 dispositions joue avec les Blancs et avec les Noirs — d'où les 1 920 participants du classement
*   aucune paire ne se répète : chaque combinaison « disposition des Blancs contre disposition des Noirs » est jouée exactement une fois

Le projet est entièrement ouvert. Vous pouvez monter votre propre copie, changer la cadence et obtenir vos propres chiffres.

### Les réserves, par lesquelles il est plus honnête de commencer

**Deux secondes par coup, c'est une cadence rapide.** Toutes les conclusions ci-dessous valent pour elle. À cadence longue le tableau peut changer : il y aurait davantage de nulles, et l'écart entre les dispositions se resserrerait très probablement.

**Chaque paire n'a été jouée qu'une fois.** Les moyennes par disposition sont fiables — chacune repose sur 480 parties. En revanche une case isolée, « cette disposition contre celle-là », c'est un seul résultat, et on n'en peut rien conclure.

### Les Blancs s'en tirent mieux ici qu'aux échecs ordinaires

Sur 460 800 parties, les Blancs en ont gagné **121 579**, les Noirs **52 153**, et **287 067** se sont terminées par la nulle.

Les Blancs gagnent plus de deux fois plus souvent. En points cela donne 57,5 % contre 42,5 %. Aux échecs classiques, l'avantage du premier coup est estimé plus modestement, autour de 54–55 %.

Pourquoi il est plus grand ici, nous n'avons pas d'explication vérifiée. Une hypothèse plausible : les formations étant indépendantes, les Noirs héritent souvent d'une mauvaise, et les Blancs ont de quoi exploiter. Mais c'est une hypothèse, pas une conclusion.

En revanche, impossible d'imputer la différence à autre chose : c'est le même programme qui joue des deux côtés avec le même temps par coup. Ni fatigue, ni nerfs, ni adversaires de force inégale.

### La disposition compte bien plus qu'on ne le croit

On tient pour acquis qu'aux échecs de Fischer toutes les positions de départ se valent à peu près. C'est faux. Voici la meilleure et la pire disposition avec les Blancs :

![764 — 81,9 % des points, première place](/img/w/RKNNBRQB.png#320x40)

![374 — 32,8 % des points, dernière place](/img/w/NRBBKRNQ.png#320x40)

La première rafle plus de huit points sur dix, la seconde à peine plus de trois. Le même programme, le même temps par coup. Seul change l'ordre des pièces sur la première rangée.

Avec les Noirs le tableau est identique :

![386 — 67,1 % des points, première place](/img/b/bqrbnnkr.png#320x40)

![246 — 19,6 % des points, dernière place](/img/b/nrbbkqnr.png#320x40)

### Les Noirs ont un droit de choisir — et il pèse plus lourd que le premier coup

Puisque chaque camp choisit sa formation de son côté, une question se pose : qu'est-ce qui compte le plus, le droit au premier coup ou un bon choix ?

Le premier coup vaut environ 15 points d'écart pour cent parties. Entre une disposition heureuse et une malheureuse, l'écart est d'environ 50. **Trois fois plus.**

Ce que cela signifie sur l'échiquier :

*   contre la disposition la plus forte des Noirs, les Blancs ne marquent que **32,9 %** — ils sont donc perdants
*   une disposition sur cinq avec les Noirs gagne en moyenne, tout en jouant en second

Autrement dit, l'avantage des Blancs n'est pas distribué automatiquement ici. Les Noirs, s'ils ont choisi intelligemment, se l'approprient.

### La disposition habituelle est un solide milieu de tableau

Celle-là même par laquelle commence toute partie classique :

![La disposition classique avec les Blancs](/img/w/RNBQKBNR.png#320x40)

![La disposition classique avec les Noirs](/img/b/rnbqkbnr.png#320x40)

Avec les Blancs elle est 549e sur 960, avec les Noirs 574e, et au classement général **562e**. En dessous de la moyenne dans les deux cas.

Il se trouve donc que toute la théorie des ouvertures que l'humanité a écrite pendant des siècles s'est développée autour d'une formation objectivement inférieure à plus de la moitié des autres.

### Une bonne formation est bonne des deux couleurs

Si une disposition est forte, elle l'est indépendamment de la couleur. La disposition 386 est deuxième avec les Blancs et première avec les Noirs. La 764 est première avec les Blancs et quatrième avec les Noirs. Et ainsi de suite dans tout le classement : le rang d'une disposition dans une couleur prédit presque toujours son rang dans l'autre.

Voici la 386 dans les deux rôles. Chaque rangée est montrée du côté de son propre joueur, c'est pourquoi les images paraissent inversées — c'est une seule et même disposition :

![386 avec les Blancs, vue du côté des Blancs](/img/w/BQRBNNKR.png#320x40)

![386 avec les Noirs, vue du côté des Noirs](/img/b/bqrbnnkr.png#320x40)

### Le secret des dispositions fortes, c'est un roi près du bord

Nous avons regardé ce que les meilleures ont en commun. Tout tenait au roi — et il faut lire une disposition **du côté de son propre joueur**, et non d'après les lettres de l'échiquier. Ce qui compte n'est pas la colonne où se trouve une pièce, mais la forme que prend la formation le long de son propre bord.

Si le roi est placé à côté d'une tour de coin — peu importe de quel bord —, la disposition marque en moyenne 65 points sur cent. Si le roi est au centre, 55.

La raison est simple. Aux échecs de Fischer, le roi doit se trouver entre les tours. Donc s'il a pris la colonne voisine d'un coin, une tour se tient forcément dans ce coin même : le roque est pour ainsi dire déjà fait avant le premier coup. Une telle position n'a pas à dépenser de temps pour installer son roi, elle peut jouer tout de suite.

Ensuite la forme se précise et le résultat monte par paliers :

*   tour dans le coin, roi à côté — **65,3** points sur cent (216 dispositions)
*   plus deux cavaliers à la suite — **73,8** (16 dispositions)
*   plus un fou dans le coin opposé — **78,8** (8 dispositions)

Trois dispositions du top dix avec les Blancs sont bâties exactement ainsi. Regardez le début de chacune : tour, roi, deux cavaliers — et un fou qui part dans le coin opposé.

![764 — 1re place](/img/w/RKNNBRQB.png#320x40)

![768 — 3e place](/img/w/RKNNRQBB.png#320x40)

![752 — 10e place](/img/w/RKNNQRBB.png#320x40)

Avec les Noirs c'est exactement la même forme qui agit, il faut seulement la compter depuis la huitième rangée. Les paliers sont les mêmes : 50,5 points sur cent, puis 59,1, puis 63,7.

D'où un effet curieux sur le site : les premières lignes des classements des Blancs et des Noirs se ressemblent **exactement**. La disposition en tête chez les Noirs est le miroir de celle en tête chez les Blancs, et la bande de chaque joueur est montrée de son côté de l'échiquier. Les deux reflets s'annulent, et il reste la même image.

N'en concluez surtout pas que les rois les plus forts préfèrent des ailes différentes. La disposition 764 jouée avec les Noirs est quatrième avec 65,5 points contre 67,1 pour la première — un écart inférieur à la marge d'erreur. Lequel des deux jumeaux occupe la première ligne, c'est le hasard qui en décide, non une propriété de la position.

### À quoi ressemble la rencontre des deux leaders

Opposons la disposition la plus forte avec les Blancs à la plus forte avec les Noirs, et regardons non plus la bande mais l'échiquier entier.

![La position vue par les Blancs](/img/board-white.png#400x400)

![La même vue par les Noirs](/img/board-black.png#400x400)

Les deux images coïncident. Ce n'est pas la même insérée deux fois : la position possède une **symétrie de rotation**. Faites tourner l'échiquier de 180° et il se transforme en lui-même, seules les couleurs échangent leurs places. La tour de a1 vient à la place de la tour de h8, le roi de b1 à la place du roi de g8, et ainsi pour les seize pièces.

Et c'est une symétrie d'un autre genre que celle des échecs classiques. Là-bas la position est symétrique par réflexion à travers le milieu de l'échiquier : la dame est juste en face de la dame, le roi en face du roi. Ici les pièces ne se font pas face — la dame blanche est en g1, la noire en b8, en diagonale à travers tout l'échiquier. Les rois aussi sont partis vers des bords opposés.

Autrement dit, quand deux formations d'égale force se rencontrent, il en résulte une position d'une tout autre nature que celle qu'on étudie depuis cinq cents ans.

### L'erreur que nous avons commise en chemin

Au début, c'est autre chose qui nous avait réjouis. Lisez la meilleure disposition des Blancs, **RKNNBRQB**, de droite à gauche : vous obtenez **BQRBNNKR**, qui est la meilleure disposition des Noirs. Et la paire suivante coïncidait elle aussi.

Cela avait l'air d'une découverte. C'était une symétrie.

Retournez l'échiquier de gauche à droite : la colonne a devient h, la b devient g. Les règles des échecs n'en sont pas affectées, le roque reste possible des deux côtés. La disposition garde donc exactement la même force, simplement retournée. Et comme les 960 dispositions et leurs reflets appartiennent à un seul et même ensemble, l'égalité des jumeaux vient toute seule — il n'y a rien à découvrir là.

Il en est toutefois sorti quelque chose de plus intéressant. **Les 960 dispositions se répartissent en exactement 480 paires en miroir**, et aucune ne coïncide avec elle-même. Autrement dit, les positions de départ stratégiquement distinctes ne sont pas 960 aux échecs de Fischer, mais deux fois moins — chacune existe en deux exemplaires reflétés.

![764 — 1re place avec les Blancs](/img/w/RKNNBRQB.png#320x40)

![386 — son miroir et 2e place](/img/w/BQRBNNKR.png#320x40)

### Pourquoi on peut se fier à ces chiffres

De l'erreur est sorti un bénéfice.

Les jumeaux en miroir sont tenus d'être égaux sur le fond. Leur écart réel est donc une mesure pure du hasard : de combien le résultat « bruite » sur 480 parties. Nous l'avons mesuré — moins de quatre points pour cent parties en moyenne, alors qu'entre deux dispositions quelconques il dépasse dix.

Et l'écart entre la meilleure et la pire disposition atteint près de cinquante points pour cent. Quinze fois le bruit.

Les différences entre dispositions sont réelles. Ce n'est pas un hasard d'échantillonnage.

### La suite : chess.band

Le tournoi de moteurs, c'est la moitié du projet. L'autre moitié consiste à laisser des humains choisir leur disposition. Nous préparons en ce moment la plateforme de jeu **chess.band** et nous sommes justement tombés sur une bifurcation dont nous aimerions discuter.

La disposition peut se choisir de trois manières, et c'est tout le jeu qui en dépend.

**Choix fermé.** Les deux choisissent en secret, les dispositions sont dévoilées au premier coup, ensuite ce sont des échecs ordinaires. Chacun joue toujours sa propre formation, mais à l'aveugle — il faut une disposition solide contre tout à la fois.

**Choix ouvert.** Les Blancs se placent et le montrent, les Noirs répondent. C'est le plus proche des échecs classiques, où les Blancs annoncent l'ouverture et les Noirs choisissent la réponse. Une vraie préparation contre l'adversaire apparaît, mais les Noirs perdent une part de liberté : il faut jouer non pas ce qui plaît, mais ce qui convient contre ce qu'on vient de voir.

**Brouillard de guerre.** La disposition de l'adversaire reste cachée toute la partie : à la place de ses pièces vous voyez des pions ordinaires, et vous n'apprenez où est la dame que lorsqu'elle se manifeste. Il faut faire de la reconnaissance, en payant l'information en temps.

La bifurcation n'est pas cosmétique. Les chiffres ci-dessus montrent que le droit de répondre en second est un avantage, et non des moindres. En mode ouvert il passera aux Noirs, et la seule question est de savoir s'il compense l'avantage du premier coup ou s'il dépasse l'égalité. Nous n'avons pas encore de réponse précise.

**Une question pour vous.** Qu'est-ce qui est plus intéressant comme jeu : le choix fermé, où chacun tire sa propre ligne, ou le choix ouvert, où le second répond au premier ? Et le mode ouvert ne tuerait-il pas la variété — tout ne se réduirait-il pas à quelques paires apprises par cœur, « choix et réponse » ?

### La suite du tournoi

Restent devant nous 480 rondes et 460 800 parties. Le tournoi est en pause en ce moment — pile au milieu du parcours, le temps que nous fixions le format de la plateforme.

Tout est ouvert : le classement et les résultats se consultent sur le site, et n'importe quelle partie peut être analysée avec le moteur directement dans le navigateur.

👉 En discuter et suivre l'expérience : [t.me/Chess960v2](https://t.me/Chess960v2)
