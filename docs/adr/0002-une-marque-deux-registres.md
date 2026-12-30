# Une marque, deux registres : Montrer et Se repérer

> **Amendé le 29/12/2026** à la Question [Règles, inventaire, forme livrée et migration](https://github.com/Feldrise/design-balades/issues/12) : en attendant les dessins de l'illustratrice, les Croquis de Personnages se publient. C'est la seule exception à « aucune image générée ». Un animal, une plante ou un champignon généré reste interdit.
>
> **Amendé par l'[ADR 0005](0005-menthe-et-vanille-la-colline-et-le-paysage.md)** : Montrer perd son fond blanc et la Loupe, un aplat menthe peut ouvrir une page de Se repérer, et le nombre de boutons jaunes devient « le moins possible ».

Une affiche doit arrêter quelqu'un ; un site doit l'aider à trouver. Sur prototype, une même mise en page appliquée aux deux donnait de belles affiches et un site illisible, sans structure. On garde donc une seule marque, avec deux registres qui partagent les Signatures, les couleurs et les polices, mais pas la mise en page.

- **Montrer** (affiches, publications, stories, panneaux d'expo, haut de la newsletter, face avant du bon cadeau) : une idée par image, mise en page libre.
- **Se repérer** (app, espace guide, e-mails, corps de la newsletter, mode d'emploi du bon, site vitrine) : grille fixe et structure prévisible, pour trouver une balade puis la réserver. L'app garde sa structure actuelle.

## Règles qui en découlent

- **Montrer** : fond blanc, le vivant détouré entre par les bords, un Personnage le regarde, titre vert. La Loupe, sur fond entièrement vert, reste rare : une par Support, jamais deux côte à côte dans une série.
- **Se repérer** : une seule Scène, en haut de page et jamais sur un texte ; photos entières ; fond clair et blocs blancs, séparés par l'espace ; un seul bouton jaune par écran ; ticket pour ce qui se réserve.
- **Vert** : en fond complet ou en petits repères, jamais en bande au milieu d'une page. Exceptions : le pied de page et le menu de l'espace guide.
- **Polices** : Zilla Slab pour les titres, Lato pour le reste. Lora est abandonnée. Les e-mails n'ont que Lato ou Arial.
- **Images générées** : aucune n'est publiée. Un faux animal abîmerait la confiance dans un collectif de naturalistes.

## Ce que cela change dans l'ADR 0001

- La Signature principale est éprouvée et **confirmée**, si le Personnage regarde ou montre vraiment le vivant.
- **Le rose et le bleu sont resserrés** : petites surfaces, pour une vraie comparaison ou une curiosité, jamais en fond de page ni de bloc entier. Une affiche dont le sujet est une comparaison peut leur donner plus de place. Trop de fonds colorés fatiguent.

## Pistes écartées

- **Deux directions séparées** : l'affiche et le site ne se ressembleraient plus, ce qui était le problème de départ.
- **Une seule mise en page partout.**
- **La planche** (filets d'encre) : trop de lignes. **Le guichet** (tout en ticket) : le vert en bandes. **Le face-à-face** et **le mur d'affiches** : trop de couleurs. **Tout vert** : gardé seulement pour la Loupe.
- **Alfa Slab One, Rokkitt, Nunito** comme polices.

## Conséquences

- Il faut de nouveaux dessins qui observent, et des photos originales en pleine taille : celles en ligne sont trop petites pour une A3.
- La Loupe demande environ trois fois plus d'encre que le modèle courant.
- L'ovale du prix devient un aplat, et `charte.dart` perd son dégradé, Lora et plusieurs couleurs à la migration.

Décidé à la Question [Direction visuelle, de l'app à l'affiche](https://github.com/Feldrise/design-balades/issues/8), qui porte les valeurs et le détail.
