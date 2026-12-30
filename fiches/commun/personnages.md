---
titre: Les Personnages
resume: Des figures au trait noir, sans nom, qui regardent toujours quelque chose.
type: element
ordre: 4
---

## À quoi ça sert

Un Personnage montre comment regarder. Il rend le vivant plus grand, et l'image plus drôle. Il est à la marque : ce n'est le portrait d'aucun guide.

<!-- poses -->

Ces dessins sont des **Croquis** : provisoires, mais publiables en attendant ceux de l'illustratrice.

## De quoi c'est fait

- **Un trait noir** d'épaisseur régulière.
- **Un corps rempli de blanc**, pour tenir sur la menthe, la vanille et le vert.
- **Une pose qui dit une action** : se pencher, montrer, s'asseoir, s'allonger.

## Variantes et états

Chaque pose est un fichier, dans `assets/personnages/`, avec sa petite fiche à côté. Un Modèle appelle la pose par son nom, jamais par sa version.

| Pose | Quand |
|---|---|
| `loupe` | Un petit sujet, [Le grand regard](../montrer/principes.md) où elle est géante, une confirmation, un [Paysage](../se-reperer/paysage.md) sans photo |
| `dos` | Un grand sujet, au loin, les mots de La phrase, ou le titre d'une balade sans photo, en haut de sa page |
| `assis` | Posé sur un titre ou un bloc |
| `couche` | Posé sur le haut d'une liste |

**Quand le dessin de l'illustratrice arrive**, il remplace le Croquis au même endroit, sous le même nom, avec le même cadre (`viewBox`) et le regard du même côté. Dans la petite fiche, `etat` passe de `croquis` à `dessin`. Aucun Modèle n'est à reprendre.

Pour qu'il regarde de l'autre côté, on le retourne avec la classe `bel-retourne`.

## Accessibilité

Dans une Scène, il décore : son texte de remplacement est vide. S'il porte seul un message, on reprend le texte de sa petite fiche.

## Règles

- **Il regarde ou montre quelque chose.** Un Personnage qui regarde dans le vide affaiblit la Signature principale.
- Il ne bouge pas, il ne parle pas, et il n'a pas de nom.
- Un Croquis est la seule image générée permise (Bloquant). Jamais un animal, une plante ou un champignon.
- Il reste lisible à 80 px de haut. Plus petit, on l'enlève.

## À faire et à éviter

<!-- a-faire: regarde -->
Il regarde l'oiseau, et nous avec lui.

<!-- a-eviter: dans-le-vide -->
Il tourne le dos au sujet : il ne sert plus qu'à remplir.
