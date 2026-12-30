---
titre: L'accessibilité
resume: Être lisible sur un sentier en plein soleil, au clavier, agrandi, imprimé.
type: texte
ordre: 2
---

Nos informations servent dehors, au soleil, avec un petit réseau. Ce qui aide une personne malvoyante aide alors tout le monde. Le niveau visé est **WCAG 2.2 AA**, plus quelques exigences à nous. Les [règles](regles.md) disent lesquelles bloquent.

## Les couleurs qui vont ensemble

Ces paires sont mesurées. Une valeur qui en casserait une est refusée.

<!-- contrastes -->

Sur la menthe, seule l'encre convient à un texte courant. Le blanc ne s'y lit pas.

Le jaune sur l'ovale ne convient qu'en grands caractères. C'est pourquoi le prix est **toujours répété à l'encre**.

## À l'écran

- **Au clavier** : tout s'atteint avec la touche Tab, dans l'ordre de lecture. Un contour d'encre montre où l'on est.
- **Dates, lieux et prix** : à l'encre, même dans un lien, ou en blanc sur le vert. Sur un fond clair, seul le trait du lien reste vert. La vérification refuse une date, une heure ou un prix trop pâle. Elle ne reconnaît pas un lieu : le relire, ou le marquer `bel-pratique`. La date de parution d'un article s'écrit dans un `<time>` : ce n'est pas une info pratique.
- **À 200 %, ou sur 320 px de large** : rien n'est coupé, rien n'est caché, et la page ne défile pas de côté.
- **Sans la couleur** : « Complet » s'écrit, il ne se devine pas à un rouge.
- **Sans mouvement** : si la personne le demande à son appareil, rien ne bouge.
- **Sans image** : une Scène est un décor, son texte de remplacement reste vide. Une photo qui informe a le sien.

## Sur le papier

- 9 points au moins sur un document tenu en main.
- 18 points au moins pour la date, le lieu et le prix d'une affiche A3.
- Un QR code de 3 cm au moins, toujours avec l'adresse écrite à côté.

## Dans un e-mail

L'e-mail se lit en entier avec les images bloquées, et reste lisible si la messagerie l'assombrit.
