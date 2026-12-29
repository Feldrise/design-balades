---
titre: Les e-mails
resume: Le logo, une phrase, le Ticket, la suite, un seul bouton jaune. Complet sans images.
type: modele
ordre: 12
---

## À quoi ça sert

Confirmer, rappeler, prévenir. On le lit sur un téléphone, souvent dehors, parfois sans images. En trois secondes, on doit savoir de quelle balade il s'agit et ce qu'on attend de nous.

<!-- modele: email-reservation -->

## De quoi c'est fait

De haut en bas, 600 px de large au plus :

1. **Le logo**, sur le fond clair.
2. **Un titre** qui dit ce qui s'est passé, puis une phrase.
3. **Une petite Scène**, une seule image déjà composée, posée sur le Ticket.
4. **Le [Ticket](../commun/ticket.md)** : la date, le titre, le lieu. Sous la perforation : les participants, les montants.
5. **La suite**, en une ou deux phrases.
6. **Un bouton jaune**, au plus.
7. **Le pied vert** : comment nous répondre, et qui nous sommes.

L'en-tête (1) et le pied (7) sont **écrits une seule fois** pour les six e-mails. Dans ce dépôt, ce sont les fichiers `morceaux/email-*.html`.

**Pour les reprendre dans l'API** : `sorties/email/` contient les six, avec les valeurs écrites en dur. Les parties communes y sont entre deux repères, `morceau` et `/morceau`. Les images sont dans `assets/email/`.

## Variantes et états

| E-mail | Scène | Sous la perforation | Le jaune |
|---|---|---|---|
| **Code de connexion** | Non, et pas de Ticket | | Le code |
| **Réservation enregistrée** | Oui | Les participants, le montant estimé | Voir ma réservation |
| **À confirmer** | Oui | Rien | Confirmer qui vient |
| **Paiement reçu** | Oui | La carte, les bons, le total payé | Voir ma réservation |
| **Balade annulée** | Non | Le motif | Aucun : « Voir les autres balades » est blanc |
| **Bon cadeau** | Oui | Le code | Le code |

<!-- modele: email-a-confirmer -->

<!-- modele: email-paiement -->

<!-- modele: email-annulation -->

<!-- modele: email-bon-cadeau -->

<!-- modele: email-code -->

**Le même e-mail de réservation change de titre** : « Vous êtes en liste d'attente », « Participants ajoutés », « Participants retirés », « Une place s'est libérée », « Réservation mise à jour », « Réservation annulée ». Le Ticket et la suite restent à leur place. Pour une réservation annulée ou en liste d'attente, pas de Scène.

**Un texte facultatif qui manque** (motif, message, tarif) emporte sa ligne entière, titre compris.

## Accessibilité

- **Sans images**, tout est là : la date, le lieu, le montant et le bouton sont du texte. Le logo a son texte de remplacement, la Scène a un texte vide.
- **Il demande à rester clair** (`color-scheme`). Si la messagerie l'assombrit quand même, les images gardent leur fond et le texte reste lisible.
- Les tableaux servent à la mise en page et le disent (`role="presentation"`).
- Texte de 16 px au moins, bouton de 48 px, langue indiquée.
- Le titre de la balade et la date sont de vrais titres.

## Règles

- **Titres en Lato ou Arial, en gras.** Pas de Zilla Slab : une messagerie ne la charge pas.
- **Tableaux et styles sur chaque élément**, valeurs en dur. Ni variable, ni feuille de style, ni image de fond.
- Tout texte écrit par une personne s'affiche tel quel : l'API l'échappe.
- Pas d'encart à barre latérale, d'émoji d'alerte, de menthe ni de « balade écologique ».
- L'objet dit le fait et la date : « C'est réservé, à samedi 23 janvier ».
- 250 Ko au plus, images comprises.
- Ni pixel de suivi, ni image chargée d'un autre site.

## À faire et à éviter

<!-- a-faire: ticket -->
La date d'abord : on sait tout de suite de quoi on parle.

<!-- a-eviter: alerte -->
Une alerte qui crie, et la date nulle part.
