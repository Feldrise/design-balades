# État des lieux : Supports, logo, références et contraintes

Rapport de la Question [État des lieux](https://github.com/Feldrise/design-balades/issues/2), relevé le **28/12/2026**. Il sert d'entrée aux Questions suivantes et **ne tranche rien**.

À voir d'abord : la [planche](planche.jpg). Preuves et sources : [annexe reconnaissance](annexe-reconnaissance.md), [annexe contraintes](annexe-contraintes.md), [captures](captures/), [sites comparés](cliches/).

**[M]** mesuré dans le code, le CSS ou le fichier. **[Œ]** jugé à l'œil. **[D]** documenté, source dans l'annexe.

## L'essentiel

1. **Trois apparences cohabitent** : la charte de l'app et du bon cadeau ; un vert menthe sur le site vitrine et dans les e-mails ; des visuels jaune et orange pour les affiches et Instagram. Seul le logo les relie, et les e-mails ne l'ont pas.
2. **Une personne qui réserve traverse deux apparences ou plus** : l'affiche, l'app, puis un e-mail qui ne ressemble ni à l'une ni à l'autre.
3. **Ce qui nous distingue le plus existe déjà** : les personnages au trait, le ticket, le prix en jaune dans l'ovale, le bouton jaune à ombre verte. Hors de l'app et du bon, on ne les voit nulle part.
4. **Le vert ne distingue pas** : 11 sites sur 17 en ont un. L'ovale vert seul non plus : c'est déjà la forme du logo de l'ONF, qui nous soutient.
5. **Les guides ont déjà une couleur par saison** sur leurs affiches de 2024 et 2025.
6. **Le logo n'existe qu'en pixels**, assez pour 12 cm imprimés à 300 ppp.
7. **Un agent peut produire une affiche imprimable** par HTML, puis PDF, puis CMJN. Les verts vifs et le rouge ternissent à l'impression.

## 1. Les Supports

### Comment les captures sont faites

- **App et espace guide** : la version en ligne (code du 09/12/2026) servie en local, avec une API simulée. Balades, textes et photos vrais, dates décalées à 2027 ; réservations, participants et e-mails inventés. Script : [capturer-app.js](captures/capturer-app.js).
- **E-mails et bon cadeau** : les vrais gabarits de l'API (`origin/main`), remplis de données fictives.
- **Vitrine** : lecture publique, accueil et programme. La page Contact, qui porte les téléphones des guides, n'est pas gardée.
- **Affiches et publications** : médiathèque publique du site et Drive du collectif. Téléphones masqués.

### Support par Support

| Support | Couleurs [M] | Polices [M] | Formes et images [Œ] | Ton [Œ] |
|---|---|---|---|---|
| App publique | `#0B6D14`, dégradé `#12B515` → `#1ED45A`, jaune `#FFCB00`, crème `#FFF6D6`, fond `#F6F8F4` | Zilla Slab, Lato, Lora | Ticket à souche, ovale du prix, ombre décalée, personnages, photos légendées | Vouvoiement, simple et précis |
| Espace guide | Les mêmes verts, sans jaune ; bleu et ocre pour les statuts | Lato | Dense, grand aplat vert, pastilles | Utilitaire |
| Bon cadeau (PDF) | Vert plat `#13BE22`, `#0E8C19`, jaune, rouge `#FF1515`, rose `#FFBAB6`, bleu `#37DBFF` | Lato, Lora | Ticket, ovale, étiquette de travers, trois personnages | Joueur : « Mode d'emploi, par nos guides » |
| E-mails (6) | `#5ABA84`, orange `#ED8936`, rouge `#F56565`, gris `#F4F4F4` | Lato (rarement affichée) | Carte blanche, encarts à barre latérale, émojis ⚠️ ; ni logo ni image | Correct, impersonnel (« l'équipe ») |
| Vitrine | `#5BBA84`, `#7BDCB5`, `#FCB900`, liens `#0170B9` | Lato, Lora, Montserrat dans le formulaire | Colonne unique et barre latérale, grandes photos | Chaleureux, à la première personne, émojis |
| Affiches de saison | Printemps `#FFF500`, été `#FFA102`, rentrée `#FC890D`, blanc, noir | Londrina Solid, Farro, Knewave, Arimo | Grande courbe de couleur, photos en cercle, guides nommés, petits dessins d'animaux | « Découvrez une biodiversité (extra)ordinaire » |
| Instagram (2024) | Jaune, rouge, pêche, séparateurs verts | Diverses | Photo pleine, texte sur étiquette, logo au centre | Direct : « Deux balades ce week-end » |
| Newsletter | Bannière à filets verts | Titres en lettrage de bande dessinée | Portraits des guides et photos | Pas de numéro complet trouvé |

Polices des affiches : lues dans le PDF de l'été 2024, fait avec Canva. Les autres ont le même aspect, sans fichier pour le vérifier. `#7BDCB5` et `#FCB900` sont des couleurs proposées d'office par l'éditeur WordPress, et `#0170B9` le bleu d'origine du thème Astra : des réglages par défaut plutôt que des choix.

### Ce qui revient

- Le logo (sauf e-mails), un jaune ou un orange vif pour appeler, la photo au ras du sujet.
- Les guides nommés et montrés : app, affiches, bannières de newsletter.
- Lato et Lora : app, bon cadeau et vitrine.
- Une idée : la nature extraordinaire est à côté de chez vous (affiches, accueil de l'app, vitrine).

### Ce qui se contredit

- **Le vert** : franc dans l'app et le bon, menthe ailleurs. Et le bon garde un aplat `#13BE22` que l'app a remplacé par le dégradé, parce que jugé trop criard.
- **Le jaune** : réservé à l'action dans l'app, décor de saison sur l'affiche.
- **Les titres** : Zilla Slab dans l'app, Lato dans le bon, l'espace guide et la vitrine, Londrina Solid sur l'affiche.
- **Le nom** : « Balade EcoLogique », « Balade Écologique » (titre interne d'un e-mail), « Balade écologique » (affiche de l'Antipode), et « balade écologique » comme nom commun dans les e-mails.
- **Le rose et le bleu du logo** : présents dans le bon cadeau, absents de l'app hors de l'aperçu du bon.
- **Les guides** : Val Fortina n'est sur aucune affiche trouvée ; toutes datent d'avant son arrivée.

### Ce qui fait « généré » [Œ]

- **Les e-mails, surtout** : carte blanche sur gris, encarts à barre de couleur, titres centrés, émoji d'alerte. Rien ne dit qui écrit.
- **L'app, par endroits** : rangées de trois colonnes identiques, trois avantages à icône sur la page du bon, pastilles nombreuses, icônes Material d'origine (celles de tous les produits Google).
- **La vitrine et les affiches** ont le défaut inverse : faites à la main, donc vivantes, mais peu lisibles (texte serré, émojis collés aux dates, quatre polices).

### Contrastes mesurés [M]

| Où | Rapport | Seuil 4,5:1 (3:1 en gros) |
|---|---|---|
| E-mails : blanc sur bouton menthe | 2,4 | échoue |
| E-mails : nom en menthe sur gris | 2,2 | échoue |
| E-mails : blanc sur bouton orange | 2,6 | échoue |
| Vitrine : « Ravis de vous rencontrer » en jaune sur blanc | 1,7 | échoue |
| Logo : rouge sur l'ovale vert | 1,4 | hors seuil (un logo est exempté), mais explique l'illisibilité en petit |
| App : vert ombre sur blanc / encre sur jaune | 6,5 / 9,9 | passe |

## 2. Le logo

**Un seul original.** Le fichier du Drive, daté d'octobre 2020, est identique pixel pour pixel à ceux du site et de l'app [M] : PNG de 1392 × 971, fond transparent. La version horizontale vient d'un PNG de 1130 × 355. Aucun fichier vectoriel trouvé dans le Drive, sur le site ni dans les dépôts.

**Ce que montre le fichier**
- L'ovale est une vraie ellipse : 1,7 px d'écart au plus sur la partie haute dégagée [M]. Il se retrace sans rien changer au dessin. Son vert est grenu, avec un dégradé.
- « eco » est en trois aplats nets : `#FFCB00`, `#FFBAB6`, `#37DBFF`. « LOGIQUE » est un aplat `#FF1515` à bords arrachés.
- Le papillon est ombré, la fleur cernée de noir avec d'autres roses et un autre bleu : deux styles qui font penser à des images de banque [Œ]. **Leur licence est à vérifier** avant toute impression en nombre.
- Polices de « eco », « LOGIQUE » et « BALADE » : non identifiées.

**Ce qui manque**

| Besoin | Aujourd'hui | Constat |
|---|---|---|
| Grand format | 12 cm de large à 300 ppp, 24 cm à 150 | Insuffisant pour un panneau, juste pour une A3 |
| Tracé vectoriel | Aucun | Ovale et lettres : simples à retracer. Papillon : à simplifier ou à garder en image |
| Fond foncé | Aucun ; l'app pose le logo sur un cadre blanc | L'ovale et le papillon se perdent sur le vert ombre |
| Version horizontale | Du blanc opaque reste dans les lettres de « BALADE » et de « LOGIQUE » | Défaut visible sur tout fond non blanc |
| Une couleur | Aucune | Un simple seuil donne une tache : il faut un dessin prévu pour |
| Petite taille | La fleur sur un rond vert sert d'icône (`gestion/assets/icone-fleur.png`) | « LOGIQUE » illisible sous 48 px environ, l'ensemble se brouille à 32 px |

Retracer à l'identique est un travail de fichier. Simplifier le papillon ou dessiner la version une couleur touche au dessin : cela revient au noyau.

**Les personnages** : trois images en pixels, 870 à 953 px de haut dans l'API, soit environ 8 cm à 300 ppp. Pas de fichier vectoriel trouvé non plus.

## 3. Reconnaissance et clichés

Détail et sources : [annexe](annexe-reconnaissance.md).

**Ce qui fait reconnaître sans logo**

| Identité | Trait dominant | De l'écran à l'affiche |
|---|---|---|
| Material 3 | Formes arrondies, surfaces par tons, mouvement | Aucune règle d'impression trouvée |
| État (DSFR) | Bloc-marque en haut à gauche, police Marianne | Tout se calcule depuis la hauteur du bloc |
| National Park Service | Bandeau noir et nom en blanc | Même grille du dépliant au panneau ; logo absent du bandeau pendant 22 ans |
| Parcs nationaux | Spirale du vivant, une couleur par parc | Carré de couleur proportionnel au format |
| Muséum | Police propre, sceau, un jaune réservé à la billetterie | Couleurs web adaptées des couleurs imprimées |

Points communs : 3 à 5 traits dont un seul très visible, une place fixe, un couple de polices stable, une règle de proportion, un intérieur libre. Le DSFR est interdit hors de l'administration : on en regarde la méthode seulement.

**Ce qui rend interchangeable**, sur 17 sites choisis (pas un échantillon représentatif) : grande photo en tête (12), vert ou bleu-vert (11), police Google courante (10), boutons très arrondis (9), feuille ou arbre au logo (6), écriture manuscrite (6), fond crème (5), kraft (0). Destination Brocéliande et L'Herbe Vagabonde ont déjà un vert sapin.

**Ce que Balade EcoLogique a de distinctif** (comparé au premier écran des 17 accueils [Œ])

| Trait | Vu chez les 17 ? | Où chez nous |
|---|---|---|
| Personnages au trait noir | Non | App, bon cadeau |
| Ticket et souche | Non | App, bon cadeau |
| Bouton jaune à contour et ombre verte décalée | Non | App |
| Prix jaune penché dans l'ovale vert | Non, mais **l'ONF a un ovale vert pour logo** | App, bon cadeau |
| « eco » en jaune, rose et bleu | Non | Logo, bon cadeau |
| Titres en caractères à empattements carrés | Non, 3 sites ont d'autres empattements | App ; « BALADE » dans le logo |
| Courbe pleine couleur qui change avec la saison | Non | Affiches |
| Lato, Lora, photo en tête, fond clair, vert foncé | **Oui, courant** | Partout |

## 4. Les contraintes techniques

Détail, essais, prix et sources : [annexe](annexe-contraintes.md).

| Support | Par où passent nos valeurs | Limites qui pèsent |
|---|---|---|
| Vitrine | Réglages d'Astra, CSS additionnel, `theme.json` dans un thème enfant, ou petite extension | Blocs natifs, sans Elementor. Astra 3.7.10 alors que la 4.14.5 est sortie : mise à jour à tester sur une copie. Dépôt à la main |
| Newsletter | Modèle enregistré, importable en JSON (éditeur classique) | Pas de HTML libre. Lato et Lora oui, **Zilla Slab non** |
| E-mails | Valeurs écrites dans les gabarits Go | Six fichiers sans partie commune. Gmail et Outlook ignorent nos polices ; Outlook classique n'affiche ni dégradé, ni coins ronds, ni WebP. **Restent : aplats, mise en page, logo en PNG** |
| Bon cadeau | Constantes Go | Zilla Slab n'est pas embarquée |
| App | `charte.dart`, généré ou non | Aucune |
| Affiches par un agent | HTML, PDF, puis CMJN : essayé, polices incorporées | Ajouter les boîtes de coupe et forcer le noir pur. PDF/X non contrôlé, pas d'épreuve papier |
| Canva | Kit de marque saisi à la main | Un guide peut retoucher un PDF importé (polices parfois remplacées), pas le texte d'un SVG. Rien ne revient vers le fichier de l'agent |

**Source unique** : Style Dictionary, un petit générateur maison ou une copie contrôlée par un test. Go, WordPress et MailPoet demandent du sur-mesure dans tous les cas.

**À l'impression** (profil FOGRA39, papier couché, simulé [M]) : le jaune passe ; `#0B6D14`, `#12B515`, `#1ED45A` et `#FF1515` sortent des couleurs imprimables. Les deux verts du dégradé deviennent presque le même, le dégradé s'aplatit.

**Imprimeurs** : les deux consultés demandent 2 mm de fond perdu, pas 3, et n'ont pas les mêmes règles de polices ni de profil. Ce sont des réglages par imprimeur.

**Formats** : A3 en 3508 × 4961 px, A5 en 1748 × 2480 px, publication en 1080 × 1350 ou 1080 × 1440, story en 1080 × 1920, roll-up vers 85 × 206 cm selon l'imprimeur.

## 5. Ce qui manque

**Réponses de Victor, le 28/12/2026**
- **Logo** : fait par Vera, seule.
- **Personnages** : dessinés par Mathilde, qui a donné tous les droits au collectif. Victor n'a pas les fichiers d'origine.
- **Visuels plus récents** : on travaille avec ceux relevés ici.
- **Canva, MailPoet, imprimeur** : le collectif a ce qu'il faut. Les offres précises ne sont pas notées ici.

**Reste à demander, sans bloquer la suite**
- À Vera : l'outil employé, un éventuel fichier source, les polices, et si le papillon et la fleur viennent d'une banque d'images.
- À Mathilde : les fichiers d'origine des personnages, en grand ou en vectoriel, et un mot écrit sur les droits.

**Limites**
- Instagram n'a pas été relevé en ligne : les publications viennent du Drive et datent de 2024.
- Les clichés portent sur des accueils de sites, pas sur des affiches concurrentes.
- Les faits Canva viennent surtout d'extraits de recherche, le site refusant la lecture automatique. Aucun import n'a été essayé.

**Photos avec des personnes** : participants reconnaissables sur l'accueil de l'app (`captures/app/accueil-*`) et peut-être dans les sites comparés. À garder en interne tant que l'accord n'est pas vérifié.
