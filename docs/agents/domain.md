# Docs du domaine

## Avant de travailler, lire

- **`GLOSSARY.md`** : le vocabulaire du design system.
- **`../GLOSSARY.md`** (dossier parent, hors git) : celui de la plateforme (Balade, Guide, Bon cadeau…), et **`../gestion/GLOSSARY.md`** : celui du collectif (Noyau, Format…).
- **`docs/adr/`** : les décisions du design system qui touchent le sujet.

Si l'un de ces fichiers n'existe pas, **continuer sans rien dire**. Le skill `/domain-modeling` les crée quand un terme ou une décision est réellement tranché.

## Où écrire

- Un terme propre au design system va dans `GLOSSARY.md` d'ici ; un terme de la réservation va dans `../GLOSSARY.md` ; un terme du collectif va dans `../gestion/GLOSSARY.md`.
- Une décision sur l'identité ou le design system va dans `docs/adr/`. Une décision technique propre à un Support va dans les ADR de son dépôt.

## Utiliser le vocabulaire du glossaire

Employer les termes tels que définis, sans les synonymes écartés. Un concept absent du glossaire est soit un mot à reconsidérer, soit un manque à noter pour `/domain-modeling`.

## Signaler les conflits avec un ADR

Si une proposition contredit un ADR, le dire explicitement :

> _Contredit l'ADR-0001 (…), mais mérite d'être rouvert parce que…_
