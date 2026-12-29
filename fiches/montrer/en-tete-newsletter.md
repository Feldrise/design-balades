---
titre: L'en-tête de newsletter
resume: Une Scène et le mois, dans une seule image.
type: modele
ordre: 6
---

## À quoi ça sert

Faire reconnaître la newsletter dès qu'elle s'ouvre, puis laisser la place au programme.

<!-- modele: en-tete-newsletter -->

## De quoi c'est fait

Une seule image, deux fois plus large que haute : le titre du mois, une espèce du moment qui entre par la droite, un [Personnage](../commun/personnages.md) qui la montre. Le titre peut être en Zilla Slab, puisqu'il est dans l'image.

Pour changer de mois, modifier `modeles/en-tete-newsletter/index.html`, puis lancer `pnpm bel newsletter`. L'image arrive dans `modeles/newsletter/`, au double de sa largeur pour rester nette.

## Variantes et états

Une par mois, avec une autre espèce. Le cadre et la place du titre ne bougent pas : c'est ce qui la fait reconnaître.

## Accessibilité

Son texte de remplacement est son titre, « Les balades de janvier ». La newsletter se comprend entièrement sans elle, car beaucoup de messageries bloquent les images.

## Règles

- Ni date de balade, ni prix, ni bouton dans l'image : ils sont écrits en texte dessous.
- Un fond blanc, qui se fond dans le bloc suivant.
- Le [logo](../commun/logo.md) est au-dessus, à part, pas dans l'image.
- La tête de l'animal se voit, et le Personnage la montre.

## À faire et à éviter

<!-- a-faire: le-regard -->
Les deux se font face.

<!-- a-eviter: la-tete-coupee -->
Le cerf s'en va, sa tête est coupée. Le Personnage montre un dos.
