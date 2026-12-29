# Une source copiée dans chaque Support, un site fait maison, un dépôt public

Les Supports sont en Flutter, en Go, sous WordPress, dans MailPoet et en HTML pour les affiches. Aucun paquet ne les sert tous, et une seule personne les fait évoluer avec ses agents.

- **Un seul ensemble**, rangé par Registre, sans socle ni familles.
- **Un seul fichier de valeurs.** Une commande génère le fichier de chaque Support et l'y copie ; une autre signale les copies en retard. Ni paquet, ni numéro de version.
- **Un site de documentation fait maison**, à notre identité, généré depuis les Fiches. Il s'adresse d'abord aux personnes non techniques, avec des Modèles visuels.
- **Un dépôt public**, comme l'app et l'API. Le nom, le logo, les dessins et les photos restent réservés (`MARQUES.md`).

Sur la vitrine, Vera écrit dans l'éditeur par défaut de WordPress. Les valeurs y arrivent donc par une petite extension, qui règle aussi cet éditeur : nos couleurs, polices et tailles y sont les seules proposées.

## Pistes écartées

- **Des paquets npm et Dart**, comme chez Webisport : rien ne justifie leur entretien ici.
- **Un outil de documentation tout prêt** : le site doit appliquer le design system qu'il décrit.
- **Un dépôt privé** : il empêchait de publier le site simplement et cachait ce qui sert de vitrine.

## Conséquences

- Une copie peut prendre du retard : la vérification le signale, et c'est à qui travaille dans le Support de la mettre à jour.
- MailPoet et WordPress reçoivent leurs fichiers à la main.
- Rien de privé (`gestion-balades`, données de participants) n'entre dans ce dépôt ni dans ses issues.

Décidé à la Question [Règles, inventaire, forme livrée et migration](https://github.com/Feldrise/design-balades/issues/12).
