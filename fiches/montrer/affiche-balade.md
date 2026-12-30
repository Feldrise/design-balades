---
titre: L'affiche d'une balade
resume: Une photo, une date et trois lignes : on s'arrête, on comprend, on réserve.
type: modele
ordre: 2
---

## À quoi ça sert

Arrêter quelqu'un qui passe, puis lui dire si la balade est pour lui : quand, où, avec qui, à quel prix.

<!-- modele: affiche-balade -->

**Les découpes** est la mise en page par défaut. Les quatre autres sont plus bas, et [Montrer, en bref](principes.md) dit quand les prendre.

## De quoi c'est fait

1. **Un titre très grand**, sur deux ou trois lignes.
2. **Le vivant**, une vraie photo, qui occupe l'image.
3. **Un [Personnage](../commun/personnages.md)** qui le regarde ou le montre.
4. **Une [Colline](../commun/colline.md)**, qui mène de l'image aux informations.
5. **La date en grand**, puis le lieu, le guide et le prix, sur un seul aplat.
6. **Le jaune cerné d'encre**, avec le QR code et la même adresse écrite.
7. **Le [logo](../commun/logo.md)**, une fois, sur son étiquette blanche.

### En faire une nouvelle

Le guide donne une photo, une date et trois lignes. Rien d'autre ne change.

1. Choisir la mise en page d'après la photo, puis copier son Modèle : `cp -r modeles/affiche-balade productions/ma-balade`. Le dossier `productions/` reste sur l'ordinateur.
2. Dans `index.html`, changer le titre, la date et les trois lignes, puis la photo. Quatre réglages la placent, en centièmes de la largeur : `--haut`, `--x`, `--y`, et `--tourne` en degrés. Une Colline a sa hauteur, `--haut`, et son `--relief`.
3. `pnpm bel qr <adresse> productions/ma-balade/qr.svg`, puis écrire la même adresse dans `data-qr` et en toutes lettres. Dans une copie, ce bloc se change à la main ; dans les Modèles, il vient de `morceaux/affiche-reserver.html`.
4. `pnpm bel exporter productions/ma-balade` donne le PDF pour l'imprimeur et un aperçu de son rendu sur le papier. Avec `--png`, une image pour un écran.

La commande relit le fichier produit : tailles, contrastes, textes qui débordent ou cachés, QR code. Elle affiche la finesse de chaque photo et l'encre moyenne, et signale un dépassement du [repère](../identite/sobriete.md).

### Pour l'imprimeur

Le PDF est en CMJN, avec 2 mm de fond perdu, les textes et les dessins en noir pur, les polices dans le fichier. Un imprimeur qui demande autre chose a son fichier dans `imprimeurs/`, copié de `standard.json` : fond perdu, profil, polices ou tracés, traits de coupe. On le choisit avec `--imprimeur <nom>`.

## Variantes et états

### Plein champ

<!-- modele: affiche-plein-champ -->

L'animal est coupé par la Colline du bas : on le détoure plus vite, sans les pattes. Il passe devant la dernière ligne du titre, jamais devant toute la ligne.

### Le grand regard

<!-- modele: affiche-grand-regard -->

La photo n'est pas détourée. `--cadre` choisit la partie qu'on voit dans la loupe.

### La photo entière

<!-- modele: affiche-photo-entiere -->

La photo couvre l'affiche jusqu'à la Colline. Le titre va sur sa partie la plus unie. S'il n'y en a pas, prendre Le grand regard.

### La phrase

<!-- modele: affiche-phrase -->

Trois lignes très courtes, une couleur par ligne. L'animal est facultatif : sans bonne photo, l'enlever, et tourner un Personnage vers les mots, comme sur [la publication](publication.md).

### Dans toutes

| Cas | Comment |
|---|---|
| **Un titre long** | La classe `bel-titre--long`, trois lignes au plus. |
| **Le vivant à gauche** | La classe `bel-visuel__vivant--gauche`, et le Personnage se retourne avec `bel-retourne`. |
| **Un partenaire** | Une ligne de plus dans le bloc du bas, avec la classe `bel-visuel__partenaire` : « Avec le soutien de… ». |

## Accessibilité

- Date, lieu, prix et adresse : 18 points au moins sur une A3. Ils portent la classe `bel-pratique`, que l'export contrôle.
- Le QR code fait 3 cm au moins, et l'adresse est écrite à côté.
- La date, le lieu et le prix ne vont jamais sur une photo. Seul le titre de La photo entière y est permis, si le contraste tient partout sous lui.

## Règles

- **Une seule idée**, et quelqu'un qui la regarde.
- **Un vrai animal, une vraie plante** (Bloquant : aucune image générée).
- **Un sujet qui se mange renvoie vers un guide**, en toutes lettres (Bloquant) : « Goûter s'apprend avec un guide ». La fiche de la photo porte `comestible`, et l'export refuse un visuel qui n'en parle pas.
- **La photo entière et La phrase** : une affiche imprimée sur cinq au plus. Leur `modele.json` porte `rare`, qui leur donne leur propre repère d'encre.
- **Pas de portrait de guide** : son nom suffit, le Personnage tient ce rôle.
- **Une photo assez grande** : 150 points par pouce au moins, 300 au mieux. Demander l'original au guide, pas la photo du site.
- Victor valide la forme ; le guide valide l'espèce, la date et le lieu.

Les photos de ce Modèle sont celles du site, trop petites pour une A3. Elles montrent la mise en page, elles ne s'impriment pas.

## À faire et à éviter

<!-- a-faire: une-idee -->
Un oiseau, quelqu'un qui le montre, une date. On comprend en passant.

<!-- a-eviter: trop-plein -->
Quatre animaux et un slogan : on ne sait ni quoi regarder, ni quand venir.
