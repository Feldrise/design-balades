---
titre: Le bon cadeau
resume: Une page A4 : un bon coloré à découper, et un mode d'emploi sur fond blanc.
type: modele
ordre: 14
---

## À quoi ça sert

C'est un cadeau, puis un moyen de payer. Il doit être beau quand on l'offre, et facile à utiliser six mois plus tard.

<!-- modele: bon-cadeau -->

## De quoi c'est fait

**Le bon**, 186 mm de large, dans le style des [Découpes](../montrer/principes.md) :
- **la face**, sur la menthe : le [logo](../commun/logo.md) sur son étiquette blanche, « Bon cadeau », pour qui et de la part de qui, le message, tout à l'encre. En bas, deux [Collines](../commun/colline.md), vanille puis verte, un soleil clair et une Scène coupée par la perforation ;
- **le code**, à l'encre sur du jaune cerné d'encre : c'est ce qu'il faut saisir ;
- **la souche**, en vanille : l'[ovale du prix](../commun/ovale-du-prix.md), puis le montant répété à l'encre et la date limite.

**Le mode d'emploi**, dessous, reste sur le blanc du papier : on l'imprime chez soi. Il a trois étapes avec les trois Personnages de l'illustratrice : choisir une balade, saisir le code, garder le solde. En bas, l'adresse où lire le solde.

Dans le PDF, Zilla Slab sert au titre, à « Mode d'emploi » et aux étapes. Lato sert au reste. Les Collines et le soleil y sont dessinés, avec les courbes de `composants/colline.css` ; seuls le cerf et le Personnage sont des images, dans `assets/bon-cadeau/`. Le décor est écrit une seule fois, dans `morceaux/bon-decor.html`.

## Variantes et états

| Cas | Ce qui change |
|---|---|
| **Acheté** | « Pour Camille, de la part de Léa » |
| **Offert par nous** | « Offert par Balade EcoLogique » |
| **Sans nom ni message** | La ligne disparaît, la Scène garde sa place |
| **Textes longs** | Le titre et la Scène rapetissent |

<!-- exemple: offert -->

**Quand un texte est long.** Un nom va jusqu'à 60 caractères, un message jusqu'à 300, sur plusieurs lignes. Si les noms dépassent une ligne ou si le message en dépasse trois, on passe à la version longue. Dans l'ordre : le titre rapetisse, puis la Scène, puis le message, **jamais sous 9 points**. Un message avec trop de retours à la ligne se remet en paragraphe. Rien n'est coupé, et le code garde sa taille. Au pire, le bon s'allonge.

<!-- modele: bon-cadeau-long -->

**L'aperçu dans l'app** est le même bon, sans le mode d'emploi, avec un code factice. C'est une image : le nom, le message et le montant se lisent aussi dans le formulaire à côté.

<!-- modele: offrir -->

## Accessibilité

- Imprimé, 9 points au moins (Bloquant), et 13 points pour le code.
- Le code est coupé en groupes de quatre, sans lettre ni chiffre qui se confondent.
- Le PDF a un titre, sa langue, et du vrai texte qu'on peut copier.
- Le montant, la date et le code restent lisibles en noir et blanc.

## Règles

- Le jaune entoure le code, et rien d'autre (Bloquant : « à vous »).
- Aucun texte ne passe sur une Colline, sur le soleil ni sur le cerf. Le cadre jaune du code, lui, s'y pose.
- Aucun point ni pastille de couleur, aucun texte penché, pas de rouge.
- Le montant est écrit deux fois : dans l'ovale, et à l'encre (Bloquant).
- Une seule page, qu'on peut plier.

## À faire et à éviter

<!-- a-faire: code-lisible -->
Des groupes de quatre, et une phrase qui dit quoi en faire.

<!-- a-eviter: decore -->
Des pastilles partout, et un code d'un seul bloc, en italique.
