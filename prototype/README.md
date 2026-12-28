# PROTOTYPE jetable : direction visuelle

Question : [Direction visuelle, de l'app à l'affiche](https://github.com/Feldrise/design-balades/issues/8). Jamais fusionné.

Lancer : `python3 -m http.server 8765 -d prototype`, puis http://localhost:8765 (← → pour changer de direction).

- Tour 1 : A, B, C. Tour 2, après les retours de Victor (moins de lignes, vert en fond de page, plus de liberté) : D, E, F, G.
- Contenus réels de l'app, dates décalées à 2027, réservations inventées.
- `img/croquis-*.svg` : croquis provisoires de l'Agent, à remplacer par des dessins de l'illustratrice.
- Animaux et champignons : photos de couverture des balades, détourées.
- `img/actuelle/accueil-*` montre des participants : usage interne.

## Tour 3 : une marque, deux registres

`index.html` montre le tour 3 ; `tours-1-2.html`, les pistes précédentes. « Montrer » : affiches, publications, story (`montrer.js`). « Se repérer » : l'app et l'espace guide (`site.js`).
Impression : `node imprimer.js` donne les PDF A3 (301 x 424 mm, 2 mm de fond perdu), puis Ghostscript les passe en CMJN FOGRA39.
