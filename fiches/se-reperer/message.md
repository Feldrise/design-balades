---
titre: Le message
resume: Ce qui vient de se passer, puis quoi faire. Un cadre, une icône, des mots.
type: element
ordre: 8
---

## À quoi ça sert

Dire qu'une action a réussi, qu'il faut faire attention, ou que quelque chose a échoué. Il s'affiche là où le regard est déjà.

<!-- exemple: principal -->

## De quoi c'est fait

Un bloc blanc, un contour et une icône dans la couleur du message. Un titre court en gras, puis une phrase à l'encre, puis un lien ou un bouton s'il y a une suite.

## Variantes et états

| Variante | Couleur | Quand |
|---|---|---|
| **Fait, ou bon à savoir** | Vert | Une action a réussi, une information utile |
| **Attention** | Ocre | Une conséquence que la personne ne voit pas venir |
| **Erreur** | Rouge sombre | Quelque chose n'a pas marché |

- **Bref** : la confirmation d'un petit geste peut passer en bas de l'écran. Elle reste au moins 5 secondes, et ne porte jamais une erreur.
- **Sous un champ**, une erreur est plus simple : voir [Le champ](champ.md).
- **À la place d'une liste** : le message, avec « Réessayer ».

## Accessibilité

- Il est annoncé sans déplacer le focus : tout de suite pour une erreur, poliment pour le reste.
- L'icône est un décor, le titre dit tout.
- Il ne disparaît pas seul s'il attend une décision.

## Règles

- **Aucun faux succès** (Bloquant). « C'est réservé » s'affiche quand le serveur l'a dit.
- Le problème, puis la solution. Ni code d'erreur, ni point d'exclamation, ni accusation.
- Pas de barre colorée sur le côté, pas d'émoji, pas de fond de couleur.
- Pas de jaune : il est réservé à l'action.
- Un message à la fois.

## À faire et à éviter

<!-- a-faire: suite -->
On sait ce qui n'a pas été fait, et comment recommencer.

<!-- a-eviter: barre -->
Une alerte, un code, et rien à faire.
