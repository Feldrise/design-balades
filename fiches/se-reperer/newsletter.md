---
titre: La newsletter
resume: La prochaine balade en grand, les suivantes en liste, et une raison d'ouvrir même sans réserver.
type: modele
ordre: 20
---

## À quoi ça sert

Une fois par mois, donner envie de sortir et permettre de réserver tout de suite.

<!-- modele: newsletter -->

## De quoi c'est fait

1. **Le logo, puis [l'en-tête](../montrer/en-tete-newsletter.md)**, du Registre Montrer. Tout le reste suit Se repérer.
2. **Une question et deux phrases** sur la saison.
3. **La prochaine balade** : une grande photo, la date en premier, le lieu, le guide, le prix, et le seul [bouton jaune](../commun/bouton.md).
4. **Les suivantes**, en rangées : la date à gauche, la balade à droite. Pas de photo.
5. **Une curiosité à guetter**, que chacun peut chercher sans réserver. Elle finit par une question à laquelle on peut répondre.
6. **Le pied vert** : nous écrire, gérer son abonnement, se désabonner.

### L'importer dans MailPoet

1. Prendre le fichier dans [Télécharger](../../MARQUES.md), ou `sorties/mailpoet/newsletter.json`.
2. Dans MailPoet, créer une newsletter, ouvrir le choix des modèles, puis « Importer un modèle ».
3. Changer les textes, les liens et les photos dans l'éditeur. Les couleurs, les tailles et les boutons sont déjà réglés.
4. **S'envoyer un essai**, et le lire sur un téléphone et sur un ordinateur.

Les images sont lues sur le site de ce design system. Il doit donc être en ligne avant le premier envoi.

### Préparer le mois ici

Un agent peut aussi écrire le mois dans `modeles/newsletter/contenu.json`, puis lancer `pnpm bel newsletter` et `pnpm generer`. Le Modèle ci-dessus et le fichier MailPoet viennent de ce même contenu. Une image déjà envoyée garde son nom : la remplacer changerait les anciennes newsletters. Pour un vrai mois, déposer donc les images dans la médiathèque du site.

## Variantes et états

- **Une seule balade** : enlever les rangées et le second bouton.
- **Plus de six balades** : garder les cinq prochaines, et « Voir toutes les balades ».
- **Une balade complète** : écrire « Complet » à la place du prix, ou la retirer.
- **Aucune balade** : la curiosité passe en premier.

Sur un téléphone, la date passe au-dessus de sa balade.

## Accessibilité

- Tout se lit avec les images bloquées : aucune information n'est seulement dans une image.
- La date et le prix sont à l'encre, en 16 px au moins.
- Les titres sont de vrais titres, les liens portent le nom de la balade.
- Si la messagerie assombrit le message, vérifier que le logo et l'en-tête restent lisibles.

## Règles

- **Le moins de boutons jaunes possible**, et chacun pour réserver une balade. Ici, un seul, pour la prochaine ; le second est blanc à contour vert.
- **Lato, sinon Arial**, titres compris. Zilla Slab ne vit que dans l'image d'en-tête.
- **500 Ko au plus**, images comprises (Conseil).
- **Un sujet qui se mange renvoie vers un guide** (Bloquant).
- La curiosité est vraie, et relue par un guide.

## À faire et à éviter

<!-- a-faire: la-prochaine-d-abord -->
On sait ce qui vient, et quoi faire.

<!-- a-eviter: un-bouton-partout -->
Des boutons partout, et le prix a disparu : on ne sait plus ce qu'on réserve.
