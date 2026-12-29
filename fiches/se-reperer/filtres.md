---
titre: Les filtres
resume: Trois questions : où, quand, avec qui. On touche, la liste change tout de suite.
type: element
ordre: 4
---

## À quoi ça sert

Trouver une balade par lieu, date ou guide. Dans l'espace guide, ils servent à retrouver une réservation.

<!-- exemple: principal -->

## De quoi c'est fait

- **Une recherche** : un [champ](champ.md) avec une loupe.
- **Des choix** : un bouton par lieu et par guide. Choisi, il devient vert et porte une coche.
- **Un calendrier** : seuls les jours de balade se touchent. Les flèches changent de mois.

Le programme est à côté, et son compte se met à jour : « 4 balades ».

## Variantes et états

| État | Ce qu'on voit |
|---|---|
| **Disponible** | Fond clair, texte à l'encre |
| **Choisi** | Fond vert, texte blanc, coche ; on touche encore pour l'enlever |
| **Jour complet** | Contour rouge en tirets, avec sa légende |
| **Jour sans balade** | Un simple nombre |

- **Sur un téléphone**, tout se replie derrière une ligne : « Choisir un lieu, une date, un guide ». La liste arrive en premier.
- **Dans l'espace guide**, les choix portent leur compte : « À confirmer, 1 ».
- **Aucun résultat** : voir [L'état vide](etat-vide.md), avec « Effacer les filtres ».

## Accessibilité

- Chaque choix est un bouton qui dit s'il est enfoncé (`aria-pressed`). La coche le montre sans la couleur.
- Un jour se lit « 23 janvier, 1 balade » ou « 30 janvier, 1 balade, complète ».
- Le compte des balades est annoncé quand il change.
- 44 px au moins, jours du calendrier compris.

## Règles

- La liste change au geste. Il n'y a pas de bouton « Filtrer ».
- Le calendrier appartient à l'app. La vitrine et la newsletter y renvoient.
- Pas de jaune : un filtre n'attend rien.

## À faire et à éviter

<!-- a-faire: coche -->
Le vert et la coche disent le choix ensemble.

<!-- a-eviter: ouverts-sur-telephone -->
Dépliés sur un téléphone, les filtres cachent ce qu'on est venu chercher.
