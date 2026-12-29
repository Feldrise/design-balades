---
titre: L'affiche d'une balade
resume: Une photo, une date et trois lignes : on s'arrête, on comprend, on réserve.
type: modele
ordre: 2
---

## À quoi ça sert

Arrêter quelqu'un qui passe, puis lui dire si la balade est pour lui : quand, où, avec qui, à quel prix.

<!-- modele: affiche-balade -->

## De quoi c'est fait

1. **Le vivant, détouré**, qui entre par un bord et le dépasse.
2. **Un titre vert**, sur deux lignes.
3. **Un [Personnage](../commun/personnages.md)** qui regarde ou montre le vivant.
4. **La date, le lieu, le guide et le prix**, à l'encre.
5. **Le jaune cerné d'encre**, avec le QR code et la même adresse écrite.
6. **Le [logo](../commun/logo.md)**, une fois.

### En faire une nouvelle

Le guide donne une photo, une date et trois lignes. Rien d'autre ne change.

1. `cp -r modeles/affiche-balade productions/ma-balade` : le dossier `productions/` reste sur l'ordinateur.
2. Dans `index.html`, changer le titre, la date et les trois lignes, puis la photo. Quatre réglages la placent, en centièmes de la largeur : `--haut`, `--x`, `--y`, et `--tourne` en degrés.
3. `pnpm bel qr <adresse> productions/ma-balade/qr.svg`, puis écrire la même adresse dans `data-qr` et en toutes lettres.
4. `pnpm bel exporter productions/ma-balade` donne le PDF pour l'imprimeur et un aperçu de son rendu sur le papier. Avec `--png`, une image pour un écran.

La commande relit le fichier produit : tailles, contrastes, textes qui débordent, QR code. Elle affiche la finesse de chaque photo et l'encre moyenne.

### Pour l'imprimeur

Le PDF est en CMJN, avec 2 mm de fond perdu, les textes et les dessins en noir pur, les polices dans le fichier. Un imprimeur qui demande autre chose a son fichier dans `imprimeurs/`, copié de `standard.json` : fond perdu, profil, polices ou tracés, traits de coupe. On le choisit avec `--imprimeur <nom>`.

## Variantes et états

| Cas | Comment |
|---|---|
| **Un titre long** | La classe `bel-titre--long`, trois lignes au plus. Le Personnage rapetisse tout seul. |
| **Une seconde photo** | Petite, en haut à gauche, si elle sert la même idée. Sinon, l'enlever. |
| **Le vivant à gauche** | La photo entre par la gauche, et le Personnage se retourne avec `bel-retourne`. |
| **Un partenaire** | Une ligne sous le bloc jaune, avec la classe `bel-visuel__partenaire` : « Avec le soutien de… ». |

## Accessibilité

- Date, lieu, prix et adresse : 18 points au moins sur une A3. Ils portent la classe `bel-pratique`, que l'export contrôle.
- Le QR code fait 3 cm au moins, et l'adresse est écrite à côté.
- Rien n'est écrit sur une photo.

## Règles

- **Une seule idée**, et quelqu'un qui la regarde.
- **Un vrai animal, une vraie plante** (Bloquant : aucune image générée).
- **Un sujet qui se mange renvoie vers un guide**, en toutes lettres (Bloquant).
- **Pas de portrait de guide** : son nom suffit, le Personnage tient ce rôle.
- **Une photo assez grande** : 150 points par pouce au moins, 300 au mieux. Demander l'original au guide, pas la photo du site.
- Victor valide la forme ; le guide valide l'espèce, la date et le lieu.

Les photos de ce Modèle sont celles du site, trop petites pour une A3. Elles montrent la mise en page, elles ne s'impriment pas.

## À faire et à éviter

<!-- a-faire: une-idee -->
Un oiseau, quelqu'un qui le montre, une date. On comprend en passant.

<!-- a-eviter: trop-plein -->
Quatre animaux et un slogan : on ne sait ni quoi regarder, ni quand venir.
