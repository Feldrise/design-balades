---
titre: La table et le menu de l'espace guide
resume: Le vert dit où l'on est, la table dit l'essentiel, le jaune dit ce qui attend.
type: element
ordre: 15
---

## À quoi ça sert

Un guide y travaille : il compte, il cherche, il appelle. Tout tient sur un écran, sans décor.

<!-- modele: espace-guide -->

## De quoi c'est fait

- **Le menu**, vert, à gauche : le logo sur un bloc blanc, puis une icône et un mot par lieu. Là où l'on est, l'entrée est blanche.
- **Le titre** de la page, en Zilla Slab.
- **Les chiffres**, en une ligne de texte : « 9/12 places prises ». Pas d'encadré.
- **La table**, blanche : texte de 14 px, en-têtes et détails de 13 px, rangées de 44 px au moins, un filet fin entre elles. Des groupes : « Attendues », « Liste d'attente », « Annulées ».
- **Un bouton vert** pour l'action principale. Le bouton jaune n'existe pas ici.

## Variantes et états

<!-- modele: espace-guide-balades -->

<!-- modele: espace-guide-reservations -->

- **Tablette** : le menu garde ses icônes seules, avec leur nom au survol et pour un lecteur d'écran.
- **Téléphone** : le menu passe en bas, sous le pouce. Chaque rangée devient un petit bloc, sans défilement de côté ; le statut et le paiement y gardent la même place. Avec un texte agrandi, le menu passe sur deux lignes.
- **Rien à montrer** : une phrase et un bouton. Voir [L'état vide](etat-vide.md).
- **L'appel**, le jour de la balade : une case de 44 px par personne, à cocher d'une main.
- **Une action grave**, comme annuler une balade : un lien rouge à part, puis une question qui dit la conséquence.

## Accessibilité

- Une vraie table, avec ses en-têtes. Un titre dit ce qu'elle contient.
- 13 px au moins, seulement ici (Bloquant).
- Chaque [statut](statut.md) se lit en mots.
- Un nombre et un montant s'alignent à droite.

## Règles

- **Le jaune, seulement pour ce qui attend une action** (Bloquant).
- Ni Colline, ni Paysage, ni Scène, ni Personnage, ni Ticket, ni ovale.
- Les couleurs restent les nôtres : pas de couleur de plus pour un statut de plus.
- Aucune donnée de participant dans une capture d'écran publique.

## À faire et à éviter

<!-- a-faire: une-attente -->
Une seule tache jaune : c'est là qu'on commence.

<!-- a-eviter: encadres -->
Quatre encadrés pour quatre nombres : la table passe sous l'écran.
