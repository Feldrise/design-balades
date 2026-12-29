# AGENTS.md

Ce dépôt porte le design system de Balade EcoLogique. Les décisions sont prises (carte `wayfinder:map` fermée, `docs/adr/`) ; les Fiches, les valeurs et le site restent à construire, d'après la [spec](https://github.com/Feldrise/design-balades/issues/14).

**Ce dépôt est public** : rien de `gestion-balades` ni aucune donnée de participant n'y entre, issues comprises.

## Références

- **Charte en vigueur** : `../balade/lib/themes/charte.dart`, et les pages publiques de l'app (`../balade`), qui sont le point de départ.
- **Méthode** : `../../Webisport/webisport-design/` (la plus proche : Flutter et web) et `../../Katalyx/katalyx-design/`. On en reprend la méthode, jamais l'identité.
- **Anti-slop** : le skill [hallmark](https://github.com/nutlope/hallmark) est une source d'idées. Ne pas l'installer, ne pas appliquer ses règles sans les avoir jugées pour Balade EcoLogique.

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
