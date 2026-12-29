# La vitrine WordPress

`balade-ecologique/` est une petite extension, pas un thème. Elle met nos couleurs, nos polices et nos tailles sur le site et dans l'éditeur, y ferme les choix libres, et ajoute des compositions à insérer. Son rôle est décrit dans la Fiche [Les pages de la vitrine](../fiches/se-reperer/vitrine.md).

## Ce qu'il y a dedans

| Fichier | Rôle |
|---|---|
| `balade-ecologique.php` | Les réglages de l'éditeur, les compositions, « Réserver » dans le menu |
| `theme.css` | Les couleurs du thème, remplacées par les nôtres, sur le site et dans l'éditeur |
| `contenu.css` | Le texte d'une page ou d'un article, **le même dans l'éditeur et sur le site** |
| `compositions.css` | Le lien entre les blocs de WordPress et nos éléments |
| `site.css` | L'en-tête, la colonne de côté, le pied ; écrit pour Astra 3.7.10 |
| `editeur.css`, `editeur-article.css` | Le fond et la largeur de la page de l'éditeur |
| `compositions/` | Une composition par fichier, un seul bouton jaune chacune |

Les valeurs, les éléments (`composants/`), les polices et les images ne sont pas ici : `pnpm bel extension` les ajoute et écrit `construit/balade-ecologique.zip`. Après un changement de valeur : `pnpm generer`, puis cette commande.

Sans l'extension, rien n'est perdu : une page garde ses textes et ses images.

## L'essayer ici

Avec Docker. Le site est seulement ouvert à cette machine, et ses mots de passe ne protègent rien.

```bash
pnpm bel extension
./wordpress/essai/preparer.sh      # la première fois, une minute environ
```

- Le site : http://localhost:8471. L'éditeur : http://localhost:8471/wp-admin, `essai` / `essai`.
- Un article écrit avant l'extension : http://localhost:8471/ancien-article/.
- Un autre port, dès la première fois : `BEL_PORT=9000 ./wordpress/essai/preparer.sh`.

Après un changement, `pnpm bel extension` suffit : le site lit le dossier construit.

```bash
docker compose -f wordpress/essai/compose.yaml stop       # arrêter, en gardant les pages
docker compose -f wordpress/essai/compose.yaml start      # reprendre
docker compose -f wordpress/essai/compose.yaml down -v    # tout effacer
```

**À regarder à la main** : dans l'éditeur, les couleurs, polices et tailles proposées, et chaque composition insérée puis publiée ; l'ancien article ; le menu d'un téléphone. Pour voir le site sans l'extension : `docker compose -f wordpress/essai/compose.yaml run --rm wp wp plugin deactivate balade-ecologique`, puis `activate`.

## La mettre en ligne

C'est un geste de Victor, après un essai sur une copie du vrai site : elle a ses propres extensions (réservation, MailPoet) et son propre pied, que l'essai local ne reproduit pas.

1. Extensions, Ajouter, Téléverser : `construit/balade-ecologique.zip`.
2. Vérifier l'accueil, un ancien article, le programme et l'inscription à la newsletter, puis l'éditeur.
3. En cas de souci, la désactiver rend le site d'avant.
