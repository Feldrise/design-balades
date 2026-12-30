---
titre: L'en-tête et le pied de page
resume: Le haut dit où l'on est, le bas ferme la page. L'app et la vitrine ont les mêmes.
type: element
ordre: 2
---

## À quoi ça sert

L'en-tête mène partout en un geste. Le pied donne ce qu'on cherche à la fin : la newsletter, un contact, les liens. En passant de la vitrine à l'app, on ne doit pas avoir l'impression de changer de site.

<!-- exemple: app -->

## De quoi c'est fait

**L'en-tête**, blanc, 80 px de haut et 64 px sur un téléphone :
1. le [logo](../commun/logo.md), qui mène à l'accueil ;
2. les liens, en gras ; la page où l'on est se voit à son trait vert ;
3. un bouton **blanc à contour vert**.

**Le pied**, vert, sur toute la largeur. Le menu de l'espace guide a la même couleur. Il porte la newsletter, l'adresse pour les groupes, les liens, puis l'année.

## Variantes et états

| Où | L'en-tête | Le bouton |
|---|---|---|
| **App** | Balades, Mes réservations, « Vous êtes guide ? » | « Offrir un bon cadeau » |
| **Vitrine** | Programme, Qui sommes-nous ?, Blog nature, Contact | « Réserver » |
| **E-mail, newsletter** | Le logo seul, sur le fond clair | Aucun |

- **Sur un téléphone**, les liens et le bouton passent dans un menu, qui s'ouvre sous l'en-tête. Ce menu répète tout, avec « Se connecter » et « Nous écrire ».
- **Le pied d'un e-mail** : deux lignes, « Une question ? » et qui nous sommes. Voir [Les e-mails](email.md).
- **L'espace guide** n'a ni l'un ni l'autre : il a son [menu](table-et-menu.md).

## Accessibilité

- Un lien « Aller au contenu » est le premier arrêt du clavier.
- La page où l'on est est annoncée (`aria-current`), pas seulement colorée.
- Le bouton du menu se nomme « Menu » et dit s'il est ouvert. Échap ou un second appui le ferme.
- Chaque lien fait 44 px de haut, dans le pied aussi. Sur le vert, le contour de focus est blanc.

## Règles

- **Pas de jaune dans l'en-tête.** Le bouton jaune est dans la page (Conseil : le moins possible).
- Le logo reste intact, sur du blanc (Bloquant).
- Aucune Scène ni Personnage posé sur le pied.
- L'en-tête reste blanc, même au-dessus d'un haut de page menthe : le logo garde son fond.

## À faire et à éviter

<!-- a-faire: un-jaune -->
L'en-tête reste calme, la page garde la seule action jaune.

<!-- a-eviter: deux-jaunes -->
Deux boutons jaunes : on ne sait plus si l'on vient réserver ou offrir.
