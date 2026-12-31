# AGENTS.md

Ce dépôt porte le design system de Balade EcoLogique : valeurs, Fiches, Modèles, site de documentation, skill et vérification. Les raisons sont dans `docs/adr/` et la [spec](https://github.com/Feldrise/design-balades/issues/14).

**Pour produire quelque chose** (écran, e-mail, affiche, texte), charger le skill [`design-balades`](skills/design-balades/SKILL.md). La suite de ce fichier sert à **faire évoluer le design system**.

**Ce dépôt est public** : rien de `gestion-balades` ni aucune donnée de participant n'y entre, avis publiés et issues compris. Les trois guides (Val Fortina, Vera Lorenzetti, Valentin Legendre) y sont nommés : ce ne sont pas des participants.

## Références

- **Méthode** : `../../Webisport/webisport-design/` (la plus proche : Flutter et web) et `../../Katalyx/katalyx-design/`. On en reprend la méthode, jamais l'identité.
- **Anti-slop** : le skill [hallmark](https://github.com/nutlope/hallmark) est une source d'idées. Ne pas l'installer, ne pas appliquer ses règles sans les avoir jugées pour Balade EcoLogique.

## Commandes

Node 24 et pnpm. `pnpm install`, et une fois par machine `pnpm exec playwright install --only-shell chromium`.

| Commande | Ce qu'elle fait |
|---|---|
| `pnpm generer` | Écrit les fichiers générés. À lancer après un changement de valeur, de règle, de Fiche ou d'inventaire, puis commiter |
| `pnpm copier <chemin>…` | Copie les fichiers générés dans l'app ou l'API, reconnues par leur contenu. Commiter ici d'abord : la copie porte le commit |
| `pnpm comparer <chemin>…` | Dit quelles copies sont en retard ou modifiées à la main |
| `pnpm verifier [<chemin>…]` | Mode rapide : contrôles statiques et tests touchés. **Un ticket est fini quand elle est verte** |
| `pnpm verifier --complet` | Toutes les suites, le site construit, l'accessibilité dans un navigateur, et plus aucune Fiche « à venir » |
| `pnpm site` | Le site en écriture, sur http://localhost:4330. La recherche n'existe qu'avec `pnpm site servir` |
| `pnpm bel extension` | Construit l'extension WordPress et son archive, dans `wordpress/construit/` |
| `pnpm bel exporter <Modèle>` | Sort une affiche en PDF CMJN (Ghostscript requis), une publication en PNG, dans `productions/` |
| `pnpm bel qr <adresse> <fichier>` | Écrit le QR code d'une affiche |
| `pnpm bel newsletter` | Refait les images de la newsletter, avant `pnpm generer`. Avec `<photo> <couleur> <pose>` : l’image d’une seule balade, dans `productions/newsletter/` |
| `pnpm bel icone <nom>` | Ajoute une icône Lucide à `assets/icones/` |

Avec l'API en mode complet, donner `TEST_DATABASE_URL` : sans elle, ses tests Postgres sont sautés et la vérification échoue. En mode rapide, elle le signale par un ⚠.

`pnpm verifier --aide` donne ses options. Les plus utiles : `--base origin/<branche>` (d'où partent les changements), `--tests <nom>`, `--controles site --pages montrer/story` (une page dans un navigateur, sans le reste).

## Où va chaque chose

| Dossier | Contenu |
|---|---|
| `valeurs/balade.tokens.json` | La seule source des valeurs |
| `sorties/` | Généré, jamais modifié à la main |
| `fiches/<partie>/<fiche>.md` | Les textes de référence ; `regles.md` est la seule référence des règles |
| `exemples/<partie>/<fiche>/<nom>.html` | Les morceaux de HTML que montre une Fiche |
| `composants/<nom>.css` | Le CSS d'un élément, classes `bel-…`, partagé par le site, les exemples et les Modèles |
| `modeles/<nom>/` | Un Modèle : `index.html` et `modele.json` |
| `morceaux/` | Ce que plusieurs Modèles partagent : un en-tête, un pied. Écrit une fois, recopié par `pnpm generer` |
| `imprimeurs/<nom>.json` | Les réglages d'un imprimeur : fond perdu, profil, polices, traits de coupe |
| `productions/` | Les visuels réels, copiés d'un Modèle, et les fichiers exportés. Jamais commité |
| `assets/` | Logo, Personnages, photos, icônes, polices, profil d'impression |
| `wordpress/` | L'extension de la vitrine et son WordPress d'essai : voir [`wordpress/README.md`](wordpress/README.md) |
| `outils/` | Les commandes. Chaque dossier est lu tel quel : aucune liste à tenir |
| `site/` | Le site. Il ne porte ni texte de Fiche, ni valeur |
| `tests/` | Ils passent tous par la ligne de commande, sur des copies jetables |

## Ajouter sans toucher aux fichiers des autres

Tout se découvre en lisant les dossiers. Un ajout est un nouveau fichier, puis `pnpm generer`.

**Une Fiche** : `fiches/<partie>/<fiche>.md`, à l'adresse que lui donne `fiches/inventaire.json`.
- En-tête : `titre`, `resume`, `type` (celui de l'inventaire, ou `texte`), `ordre` dans la partie.
- Un `element` ou un `modele` a les six rubriques, dans cet ordre : À quoi ça sert, De quoi c'est fait, Variantes et états, Accessibilité, Règles, À faire et à éviter. Modèle à suivre : [`bouton.md`](fiches/commun/bouton.md).
- Ce qui n'est pas du texte s'appelle par un commentaire seul sur sa ligne : `<!-- exemple: nom -->`, `<!-- a-faire: nom -->` et `<!-- a-eviter: nom -->` (suivis de leur légende), `<!-- modele: nom -->`, `<!-- valeurs: couleur -->`.
- Une couleur s'y nomme, sa valeur ne s'y recopie pas.
- Le site la montre en carte : son premier Modèle ou exemple, sans rien à déclarer. Une Fiche de texte seul peut recevoir une photo dans `site/components/door.tsx`.
- **Lever sa marque** dans `fiches/a-venir/<ticket>.json`. Ces marques disent ce qu'un ticket doit encore écrire ; le mode complet n'en accepte plus aucune.

**Un Modèle** : `modeles/<nom>/index.html`, une page entière qui charge `../../sorties/css/valeurs.css`, `../../composants/base.css`, puis les éléments utiles. À côté, `modele.json` : `titre`, `resume`, `support` (clé de l'inventaire), `largeur` et `hauteur` de la fenêtre en px, et `telephone` (une hauteur) s'il se lit aussi à 390 px. Un visuel ajoute sa taille d'export, `papier` en mm ou `pixels`, et `rare` si sa mise en page demande beaucoup d'encre. Personnes et réservations inventées : le site l'écrit sous chaque Modèle.

**Un en-tête ou un pied partagé** : `morceaux/<nom>.html`, avec des adresses écrites depuis la racine (`assets/…`). Un Modèle l'appelle entre `<!-- morceau: app-entete, ici: Balades -->` et `<!-- /morceau -->` ; `ici` nomme le lien de la page où l'on est. Ce qui est entre les deux ne se modifie pas à la main.

**Un e-mail** : un Modèle `modeles/email-<nom>/`, avec des styles sur chaque élément et nos variables CSS. `pnpm generer` en fait `sorties/email/<nom>.html`, valeurs en dur, point de départ d'un gabarit de l'API. `pnpm bel images-email` refait les images d'`assets/email/`, et les deux du PDF du bon dans `assets/bon-cadeau/`.

**Une photo ou une pose** : l'image et sa petite fiche `.json` du même nom. Reprendre une fiche voisine. `comestible` si le sujet se mange : l'export demande alors un renvoi vers un guide.

**Un fichier généré** : `outils/sorties/<nom>.ts` exporte `output`. Il peut écrire n'importe où dans le dépôt ; la vérification dit s'il est à jour. Une extension garde donc ses fichiers écrits à la main dans son dossier, et reçoit ses valeurs d'ici.

**Une commande**, un export par exemple : `outils/commandes/<nom>.ts` exporte `command`. Elle se lance par `pnpm bel <nom>`.

**Un contrôle** : `outils/controles/<nom>.ts` exporte `control`, avec `fullOnly` s'il est long. Une mesure va dans `notes`, qui ne bloquent pas.

**Un Support qui reçoit des copies** : `outils/supports/<nom>.ts` exporte `support`.

**Un test** : `tests/<nom>.test.ts`, dont la première ligne dit ce qu'il couvre (`// Couvre : composants/ outils/lib/`). C'est elle qui le fait lancer en mode rapide.

En cas de conflit de fusion dans un fichier généré (`sorties/`, `skills/design-balades/`), garder une version, puis `pnpm generer`.

## Langue

Docs, issues et ADR en français simple.

## Agent skills

### Issue tracker

Issues GitHub du dépôt `Feldrise/design-balades` (CLI `gh`). Voir `docs/agents/issue-tracker.md`.

### Triage labels

Les 5 labels par défaut (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). Voir `docs/agents/triage-labels.md`.

### Domain docs

Single-context : `GLOSSARY.md` et `docs/adr/` à la racine, en complément des glossaires voisins. Voir `docs/agents/domain.md`.

## Commits

Les messages de commit suivent [gitmoji](https://gitmoji.dev) : l'emoji Unicode en tête, puis un message en anglais à l'impératif. Exemple : `✨ Add the colour tokens`.
