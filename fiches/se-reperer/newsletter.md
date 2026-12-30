---
titre: La newsletter
resume: Un bonjour court, chaque balade en Paysage avec son bouton, puis les nouvelles.
type: modele
ordre: 20
---

## À quoi ça sert

Une fois par mois, donner envie de sortir et permettre de réserver tout de suite.

<!-- modele: newsletter -->

## De quoi c'est fait

1. **Le logo, puis [l'en-tête](../montrer/en-tete-newsletter.md)**, du Registre Montrer. Tout le reste suit Se repérer.
2. **Un bonjour court** : une question et deux phrases sur la saison.
3. **Les balades**, chacune en [Paysage](paysage.md) avec son propre [bouton jaune](../commun/bouton.md).
4. **Les nouvelles** : une curiosité que chacun peut chercher sans réserver, un bon à offrir. Leur bouton est blanc à contour vert.
5. **Le pied vert** : nous écrire, gérer son abonnement, se désabonner.

**L'ordre des parties 2 à 4 est libre à chaque numéro.** Celui-ci est proposé par défaut.

**Une balade**, de haut en bas : l'image, la date en très grand puis l'heure et la durée, le titre, deux phrases, le lieu, le guide, le prix, et le bouton. La couleur suit la place dans la liste : vert, vanille, menthe, vanille, puis on recommence. Le nombre de places n'y est pas : il serait faux quelques heures après l'envoi.

### L'image d'une balade

Une commande la fabrique, avec sa Colline et son Personnage, à partir d'une photo, d'une couleur et d'une pose :

```bash
pnpm bel newsletter cynorrhodons menthe loupe          # une photo d'assets/photos
pnpm bel newsletter ~/Images/loutre.jpg vert dos gauche   # un fichier, le Personnage à gauche
pnpm bel newsletter sans-photo vanille couche          # pas de photo
```

- La couleur est `vert`, `vanille` ou `menthe`, celle du texte dessous. Les poses sont celles des [Personnages](../commun/personnages.md).
- Le Personnage regarde vers le milieu de l'image : le mettre du côté opposé au sujet.
- L'image arrive dans `productions/newsletter/` : 1320 × 720, 90 Ko au plus. Vera la dépose dans la médiathèque, puis dans MailPoet.

### L'importer dans MailPoet

1. Prendre le fichier dans [Télécharger](../../MARQUES.md), ou `sorties/mailpoet/newsletter.json`.
2. Dans MailPoet, créer une newsletter, ouvrir le choix des modèles, puis « Importer un modèle ».
3. Changer les textes, les liens et les images dans l'éditeur. Les couleurs, les tailles et les boutons sont déjà réglés. Pour changer l'ordre, déplacer une balade entière : son image et son fond vont ensemble.
4. **S'envoyer un essai**, et le lire sur un téléphone et sur un ordinateur.

Les images sont lues sur le site de ce design system. Il doit donc être en ligne avant le premier envoi.

### Préparer le mois ici

Un agent peut aussi écrire le mois dans `modeles/newsletter/contenu.json`, puis lancer `pnpm bel newsletter` et `pnpm generer`. Ses `parties` se suivent dans l'ordre où elles sont écrites. Le Modèle ci-dessus et le fichier MailPoet viennent de ce même contenu. Une image déjà envoyée garde son nom : la remplacer changerait les anciennes newsletters. Pour un vrai mois, déposer donc les images dans la médiathèque du site.

## Variantes et états

- **Un mois chargé** : garder les cinq prochaines, et « Voir toutes les balades ».
- **Une balade complète** : écrire « Complet » à la place du prix, ou la retirer.
- **Une balade sans photo** : `sans-photo`, un aplat, une colline au loin et un Personnage. Jamais une photo passe-partout.
- **Aucune balade** : les nouvelles passent en premier.

Sur un téléphone, tout se suit et les boutons prennent la largeur.

## Accessibilité

- Tout se lit avec les images bloquées : le titre, la date, le lieu et le prix sont du texte, jamais dans l'image (Bloquant).
- Sur le vert, le texte est blanc ; sur la menthe et la vanille, à l'encre. 16 px au moins.
- Les titres sont de vrais titres. Chaque bouton dit sa date : « Réserver le 16 janvier ».
- Si la messagerie assombrit le message, vérifier que le logo et l'en-tête restent lisibles.

## Règles

- **Le moins de boutons jaunes possible**, et chacun pour réserver une balade. Les autres sont blancs à contour vert.
- **Lato, sinon Arial**, titres compris. Zilla Slab ne vit que dans l'image d'en-tête.
- **La Colline est toujours dans une image**, et les aplats sont pleins : une messagerie ne dessine pas de courbe.
- **500 Ko au plus**, images comprises (Conseil).
- **Un sujet qui se mange renvoie vers un guide** (Bloquant).
- La curiosité est vraie, et relue par un guide.

## À faire et à éviter

<!-- a-faire: chacune-la-sienne -->
Chaque balade a sa couleur, ses informations en texte et son bouton.

<!-- a-eviter: tout-dans-l-image -->
Images bloquées : la date et le lieu ont disparu avec la photo.
