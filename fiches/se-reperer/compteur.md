---
titre: Le compteur
resume: Moins, un nombre, plus. Une ligne par tarif.
type: element
ordre: 6
---

## À quoi ça sert

Dire combien de personnes viennent, par tarif, sans clavier.

<!-- exemple: principal -->

## De quoi c'est fait

Le tarif et son prix à gauche. À droite, deux boutons ronds de 48 px et le nombre entre les deux, qui garde sa place quand il change. Un filet fin sépare les tarifs.

## Variantes et états

- **À zéro** : « moins » est en tirets.
- **À la limite** : « plus » est en tirets, et la raison est écrite dessous.
- **Un seul tarif** : une ligne, « Personnes ».
- **Plus de monde que de places** : on peut continuer ; un [message](message.md) prévient que toute la réservation passera en liste d'attente.

Chaque geste met à jour les participants, et le total du [Ticket](../commun/ticket.md).

## Accessibilité

- Chaque bouton dit ce qu'il fait et pour quel tarif : « Ajouter une personne, Adulte ».
- Le nouveau nombre est annoncé.
- Les deux boutons sont assez loin l'un de l'autre pour un pouce.

## Règles

- Seulement pour un petit nombre. Un montant s'écrit dans un [champ](champ.md).
- Jamais un bouton impossible sans sa raison.
- Les places restantes sont vraies (Bloquant).

## À faire et à éviter

<!-- a-faire: limite -->
On voit la limite, et on sait pourquoi.

<!-- a-eviter: liste -->
Une liste à dérouler : trois gestes au lieu d'un, et pas de tarif.
