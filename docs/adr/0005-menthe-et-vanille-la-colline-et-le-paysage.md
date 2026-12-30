# Menthe et Vanille, la Colline et le Paysage

> Amende les ADR [0001](0001-personnalite-principes-et-signatures.md) et [0002](0002-une-marque-deux-registres.md) : la couleur, le fond blanc de Montrer, le nombre de Signatures et la place du vert dans Se repérer.

Le design system tenait la sobriété, mais il n'arrêtait pas le regard : des affiches blanches qui se ressemblaient, des photos trop petites, et un vert foncé là où le public connaît le vert menthe de la vitrine. D'un Support à l'autre, rien de commun ne se voyait. Sur prototype, une palette plus vive et un même bord en courbe ont réglé les deux.

## Ce qui change

- **Deux couleurs portent les grands aplats** : la menthe, puis la vanille. Le vert devient un vert profond, pour les titres, les liens et le pied de page. Seule l'encre s'écrit sur la menthe.
- **Le rose et le bleu ne vivent plus que dans le logo.** La palette est plus courte, et rien ne les remplace dans leur rôle.
- **La Colline est la cinquième Signature** : un bord découpé en courbe entre une image ou un aplat et la couleur qui suit. La Signature principale reste un Personnage face au vivant.
- **Montrer perd son fond blanc.** La sobriété veut dire « une seule idée par image », pas « du blanc ». Cinq mises en page remplacent l'unique ; « Le grand regard » y prend la place de la Loupe.
- **Dans Se repérer**, un aplat menthe ouvre l'accueil, le programme, une balade et la confirmation, fermé par une Colline. Il ne coupe jamais une page en deux. Dans l'app et la newsletter, une balade se présente en Paysage : sa photo, une Colline, un aplat et ses informations.
- **Là où l'on travaille, rien ne crie** : réserver, Mes réservations et l'espace guide ne changent que de couleurs.
- **Le moins de boutons jaunes possible**, et chacun pour un vrai geste. Cela remplace « un seul par écran », et reste un Conseil. Le contour d'encre du jaune devient indispensable : sans lui, le bouton se perd sur la menthe et sur la vanille.

Le sens du jaune, les polices, les Personnages, le Ticket, les parcours et les règles Bloquantes d'accessibilité, d'honnêteté et de sécurité ne changent pas.

## Pistes écartées

- **La version « Sobre » et les autres palettes du prototype** : trop sages, ou sans lien avec le vert de la vitrine.
- **Du blanc sur la menthe**, courant ailleurs : 2,4 de contraste, illisible au soleil.
- **Garder des rangées dans le programme** : elles tiennent plus de balades à l'écran, mais sans les photos la page devient impersonnelle.
- **Une couleur par guide, par thème ou par état** dans les Paysages : la couleur suit la place dans la liste, et ne veut rien dire.

## Conséquences

- Les noms `ticket`, `ovale`, `rose` et `bleu` disparaissent des valeurs : dans l'app et l'API, le compilateur montre ce qu'il reste à changer.
- Le programme s'allonge sur téléphone. Si les visiteurs y trouvent moins bien une balade, revoir la hauteur de la photo avant de la retirer.
- Une affiche demande plus d'encre : le repère monte, et il reste un Conseil.
- La menthe et la vanille n'ont pas encore été vues sur le papier : une épreuve est à faire avant le premier tirage.

Décidé dans la [spec Menthe et Vanille](https://github.com/Feldrise/design-balades/issues/20).
