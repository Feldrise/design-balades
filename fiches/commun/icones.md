---
titre: Les icônes
resume: Lucide, au trait arrondi, peu nombreuses et presque toujours avec un mot.
type: element
ordre: 9
---

## À quoi ça sert

Une icône aide à naviguer. La photo montre le vivant, le dessin montre quelqu'un qui le regarde : l'icône ne fait ni l'un, ni l'autre.

<!-- icones -->

## De quoi c'est fait

La famille [Lucide](https://lucide.dev), au trait arrondi, proche de nos Personnages. L'icône prend la couleur du texte à côté d'elle, le plus souvent le vert.

## Variantes et états

- **Avec un mot** : le cas courant. 22 px, à `espace-8` du mot.
- **Seule** : la flèche, le menu, fermer, chercher, plus et moins. Rien d'autre.

| Où | Comment |
|---|---|
| **App** | La police Lucide seule, embarquée et réduite au build aux icônes utilisées. Pas le paquet `lucide_icons_flutter` : il fait télécharger plusieurs Mo de polices avant le premier écran |
| **Ailleurs** | Les SVG d'`assets/icones/` |
| **E-mail** | Aucune icône : un mot suffit |

## Accessibilité

- Avec un mot, elle est cachée au lecteur d'écran.
- Seule, son bouton porte un nom : « Ouvrir le menu ».

## Règles

- Une seule famille. Les icônes Material s'en vont de l'app.
- Pas d'émoji à la place d'une icône, pas de pastille colorée derrière.
- Aucune icône de feuille pour dire « nature ».

## À faire et à éviter

<!-- a-faire: avec-un-mot -->
L'icône aide à trouver la ligne, le mot dit ce que c'est.

<!-- a-eviter: pastilles -->
Des pastilles et des symboles à deviner.
