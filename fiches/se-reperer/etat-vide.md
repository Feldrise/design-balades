---
titre: L'état vide
resume: Rien à montrer, mais toujours quelque chose à faire. Une petite Scène, une phrase, une suite.
type: element
ordre: 9
---

## À quoi ça sert

Éviter l'impasse quand il n'y a rien : une recherche sans résultat, une page introuvable, une première visite.

<!-- exemple: principal -->

## De quoi c'est fait

1. **Une petite [Scène](../commun/scene.md)**, le vivant à 176 px.
2. **Un titre** qui dit ce qui se passe.
3. **Une phrase** qui aide à continuer.
4. **Une action**, deux au plus.

Aligné à gauche, à la place de ce qui manque.

## Variantes et états

| Moment | Titre | Suite |
|---|---|---|
| **Aucun résultat** | Aucune balade ne correspond | Effacer les filtres ; offrir un bon |
| **Page introuvable** | Cette page est introuvable | Voir les balades ; retour à l'accueil |
| **Balade introuvable** | Cette balade est introuvable | Toutes les balades |
| **Pas de réservation** | Pas encore de réservation | Voir les balades |
| **Fin de la liste** | C'est tout pour l'instant | La newsletter ; offrir un bon |
| **Pas connecté** | Connectez-vous pour voir vos réservations | Se connecter |

Le bouton est jaune s'il est la seule chose à faire sur la page. À côté d'une liste ou de filtres, il est blanc.

<!-- modele: introuvable -->

<!-- modele: programme-vide -->

**Dans l'espace guide**, ni Scène ni Personnage : un titre, une phrase, un bouton.

<!-- exemple: espace-guide -->

**Une panne n'est pas un état vide** : c'est un [message](message.md) d'erreur, avec « Réessayer ». Il ne dit pas « aucune balade » si le programme n'a pas chargé.

## Accessibilité

- La Scène est un décor, son texte de remplacement est vide.
- Le titre est un vrai titre. Après une recherche, le compte « 0 balade » est annoncé.

## Règles

- Toujours une suite possible.
- Le Personnage regarde le vivant : il ne fait pas semblant d'être triste.
- Une seule Scène par page : si le haut en a une, elle s'efface.
- Ne pas confondre « rien » et « en panne » (Bloquant : honnêteté).

## À faire et à éviter

<!-- a-faire: suite -->
Même vide, la page mène au programme.

<!-- a-eviter: impasse -->
« Aucune donnée » : et maintenant ?
