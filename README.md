# Le design system de Balade EcoLogique

Ce qui doit faire reconnaître un écran, un document ou une affiche comme Balade EcoLogique : les couleurs, les polices, les illustrations, les composants, les mots, et les règles qui les tiennent.

- **Pour lire et regarder** : le site de documentation, construit depuis ce dépôt.
- **Pour produire avec un agent** : le skill [`design-balades`](skills/design-balades/SKILL.md).
- **Pour faire évoluer** : [AGENTS.md](AGENTS.md), et une [issue](https://github.com/Feldrise/design-balades/issues) pour demander un changement.

Les valeurs sont dans [`valeurs/`](valeurs/balade.tokens.json), les textes dans [`fiches/`](fiches/), les décisions dans les [ADR](docs/adr/).

## Essayer

```sh
pnpm install
pnpm site        # le site, sur http://localhost:4330
pnpm verifier    # tout est-il bon ?
```

## Droits

Ce dépôt est public pour être lu. Le nom, le logo, les dessins et les photos sont réservés : voir [MARQUES.md](MARQUES.md). Le profil `FOGRA39L_coated.icc` est libre de droits, les icônes Lucide sont sous licence ISC.
