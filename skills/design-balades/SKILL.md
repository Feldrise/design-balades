---
name: design-balades
description: Le design system de Balade EcoLogique. À charger avant d'écrire ou de modifier ce que des gens verront - écran de l'app ou de l'espace guide, e-mail, bon cadeau, newsletter, page de la vitrine, affiche, publication, story, panneau - ou un texte, une couleur, une icône, une photo de Balade EcoLogique. Mène du Support aux Fiches utiles, porte les règles Bloquantes et décrit la relecture.
---

# Le design system de Balade EcoLogique

Tu produis quelque chose qui doit se reconnaître comme Balade EcoLogique, même logo caché. Les chemins ci-dessous partent de la racine du dépôt `Feldrise/design-balades`. Si tu ne l'as pas sur le disque, chaque fichier se lit à `https://raw.githubusercontent.com/Feldrise/design-balades/master/<chemin>`.

## 1. Du Support aux Fiches

Lis la page de ton Support, puis **seulement** les Fiches qu'elle nomme et dont ta tâche a besoin.

<!-- supports:debut (généré, ne pas modifier) -->

- **L'app publique** : `skills/design-balades/supports/app.md`
- **L'espace guide** : `skills/design-balades/supports/espace-guide.md`
- **Les e-mails** : `skills/design-balades/supports/email.md`
- **Le bon cadeau** : `skills/design-balades/supports/bon-cadeau.md`
- **La newsletter** : `skills/design-balades/supports/newsletter.md`
- **Le site vitrine** : `skills/design-balades/supports/vitrine.md`
- **Les affiches** : `skills/design-balades/supports/affiche.md`
- **Les publications et les stories** : `skills/design-balades/supports/publication.md`
- **Les panneaux d'expo** : `skills/design-balades/supports/panneau.md`

<!-- supports:fin -->

Un écran ou un visuel nouveau part d'un **Modèle** (`modeles/`) : le copier et changer son contenu, plutôt que d'inventer une mise en page. Pour une affiche, une publication ou une story, la Fiche du Modèle donne les commandes, de la copie au fichier prêt.

## 2. Les valeurs

Jamais une couleur, une police ou une mesure écrite à la main. Un nom vaut partout : `couleur-vert`.

| Où | Comment |
|---|---|
| App et espace guide | `Valeurs.couleurVert`, dans `lib/themes/valeurs.dart` |
| API | `valeurs.CouleurVert`, dans `pkg/valeurs` ; dans un modèle d'e-mail, `valeurs.ParNom` |
| Affiches, réseaux, site | `var(--couleur-vert)`, dans `sorties/css/valeurs.css`, et les éléments de `composants/` |
| Vitrine | `sorties/wordpress/reglages.json` |
| Newsletter | `sorties/mailpoet/newsletter.json`, à importer dans MailPoet |

Changer une valeur se fait ici, dans `valeurs/balade.tokens.json`, puis `pnpm generer` et `pnpm copier <chemin du Support>`. Jamais dans le fichier copié.

## 3. Les règles

Une règle **Bloquante** n'a pas d'exception. On s'écarte d'un **Conseil** en disant pourquoi : ne pas l'appliquer comme un interdit, un écran trop bridé devient plat. Les Conseils sont dans `fiches/commun/regles.md`.

<!-- bloquantes:debut (généré depuis fiches/commun/regles.md, ne pas modifier) -->

## Bloquant

### Accessibilité

- **Contraste.** WCAG 2.2, niveau AA, partout : 4,5:1 pour un texte courant, 3:1 pour un grand texte (24 px, ou 18,7 px en gras) et pour ce qui se manipule. _Vérifier : la commande de vérification pour les valeurs, un outil de contraste pour un texte posé sur une photo._
- **Infos pratiques.** Date, lieu et prix à 7:1 en texte courant, 4,5:1 en grand texte. Le prix de l'ovale est toujours répété à l'encre, dans le même Ticket ou à côté. Dans Montrer, elles sont toujours sur un aplat, jamais sur une photo. _Vérifier : chercher le prix en encre sur chaque image de l'écran._
- **Zone à toucher.** 44 px au moins, dans les deux sens. _Vérifier : mesurer le plus petit bouton sur un écran de 390 px._
- **Taille du texte.** 16 px au moins pour un texte courant, 14 pour une mention, 13 dans les tables de l'espace guide. Tout reste utilisable quand le texte est agrandi à 200 %. _Vérifier : agrandir à 200 % et refaire le parcours._
- **Taille imprimée.** 9 points au moins sur un document tenu en main, 18 points pour les infos pratiques d'une A3. QR code de 3 cm au moins, avec l'adresse écrite à côté. _Vérifier : mesurer sur le PDF à taille réelle._
- **Clavier et lecteur d'écran.** Tout se fait au clavier, le focus se voit, chaque image utile a un texte. Aucune information ne passe par la couleur seule. _Vérifier : parcourir sans souris, puis en noir et blanc._
- **Mouvement réduit.** Rien ne bouge si le système en demande moins. _Vérifier : activer ce réglage et refaire les gestes._

### Honnêteté

- **Rien d'inventé.** Ni avis, ni chiffre, ni nombre de places inventé. Un avis cite sa source. Un Modèle dit que ses personnes sont inventées. _Vérifier : demander d'où vient chaque chiffre et chaque citation._
- **Aucun faux succès.** Un écran ne dit « c'est fait » que si c'est fait. _Vérifier : couper le réseau et refaire l'action._
- **Aucune image générée.** Ni animal, ni plante, ni champignon, ni personne, ni complément de photo. Seule exception : les Croquis de Personnages. Détourer une vraie photo est permis. _Vérifier : chaque photo a sa fiche, avec son origine._
- **Accord des personnes.** Une nouvelle photo où quelqu'un est reconnaissable demande son accord écrit, ou celui des parents. _Vérifier : l'accord est noté dans la fiche de la photo._

### Sécurité

- **Espèces comestibles.** Aucun visuel ne laisse croire qu'il suffit à reconnaître une espèce comestible. Il renvoie vers un guide. _Vérifier : lire le visuel comme quelqu'un qui a un panier à la main._

### Identité

- **Logo intact.** Ni redessiné, ni recoloré, ni déformé, ni découpé. _Vérifier : comparer avec le fichier de référence._
- **Notre nom.** « Balade EcoLogique », avec ses deux majuscules. _Vérifier : chercher « écologique » dans les textes._
- **Nos valeurs seulement.** Aucune couleur, police ou taille hors du fichier de valeurs. Les affiches règlent leurs tailles dans leurs Modèles. _Vérifier : la commande de vérification._
- **Le jaune, pour « à vous ».** Il ne sert qu'à ce qui attend un geste : réserver, offrir, payer, confirmer. Il est toujours cerné d'encre. _Vérifier : pointer chaque jaune, dire quel geste il attend et voir son contour._

<!-- bloquantes:fin -->

## 4. Avant de dire que c'est fini

1. Dans le dépôt du design system : `pnpm verifier <chemin de ton Support>`. Elle contrôle les couleurs en dur et les copies, puis lance les tests touchés. Pour un visuel d'ici : `pnpm verifier`.
2. Regarder ce que tu as produit, en image, à 390 px et sur grand écran, ou à taille réelle pour un imprimé.
3. Faire relire par un agent qui n'a pas fait le travail, avec `skills/design-balades/relecteur.md`.
4. Avant de publier un visuel, Victor valide la forme ; le guide concerné valide l'espèce, la date et le lieu.
