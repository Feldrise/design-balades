# Les contraintes techniques (volet 4 de l'issue design-balades#2)

Consultation : **28/12/2026** pour toutes les URL. Aucun choix n'est fait ici : options, limites et coûts seulement.

- **[M]** mesuré : lu dans le HTML public, dans le dépôt, ou obtenu par un essai local.
- **[D]** documenté : lu sur la page officielle citée.
- **[E]** extrait : page officielle vue seulement par l'extrait d'un moteur de recherche (canva.com et l'aide Instagram refusent la lecture automatique). À rouvrir dans un navigateur avant de s'y fier.
- **[T]** source tierce. **[NV]** non vérifié.

## 1. Site vitrine (baladeecologique.com)

### Ce qui est en place [M]

| Élément | Constat (page d'accueil) | Dernière version publiée (api.wordpress.org) |
|---|---|---|
| WordPress | 7.2 | non comparée |
| Thème | **Astra 3.7.10**, thème « classique », sans thème enfant visible | 4.14.5 (16/12/2026) |
| Constructeur | aucun : blocs natifs (Gutenberg). Pas d'Elementor | |
| MailPoet | 5.47.0 | 5.48.0 |
| Booking Calendar | 10.0 | 12.1.1 |
| Booking Activities | 1.16.5 | 1.19.11 |

Une extension qui n'écrit rien sur l'accueil reste invisible ; le plugin `balade-newsletter` (ADR 0005) n'a pas été cherché.

**Couleurs** : elles viennent de la palette globale d'Astra (`--ast-global-color-0` à `8`), reprise par l'éditeur de blocs.
Valeurs : `#0170B9` (liens, boutons), `#3a3a3a`, `#3a3a3a`, `#4B4F58` (texte), `#F5F5F5`, `#FFFFFF`… Un bleu et des gris : **aucune couleur de la charte n'est dans les réglages du thème**.

**Polices** : réglage typographique d'Astra. Corps en Lora 400, titres en Lato 700, chargées depuis Google Fonts. Pas de Zilla Slab.

**CSS additionnel** : aucun bloc `wp-custom-css` dans la page. **Poids caché** : MailPoet ajoute trois feuilles Google Fonts (62 familles) pour son formulaire. Un filtre officiel les coupe : `mailpoet_display_custom_fonts` ([MailPoet](https://kb.mailpoet.com/article/332-how-to-disable-google-fonts)) [D].

### Par où donner nos valeurs

| Voie | Ce qu'elle porte | Limites et coût |
|---|---|---|
| **Personnaliser > Global (Astra)** | Palette, polices, boutons ; passe aux blocs par les variables | Saisie à la main. Palette globale depuis Astra 3.7.0 [E, [doc Astra](https://wpastra.com/docs/astra-global-color-palette-settings/)]. Zilla Slab dans la liste de la 3.7.10 : NV |
| **Fichier de réglages Astra** | Export / import de tous les réglages ([extension officielle](https://wordpress.org/plugins/astra-import-export/)) [D] | Gratuit, une extension de plus. Remplace des réglages en bloc ; un avis signale des oublis (barre latérale). Compatibilité de sa version actuelle avec Astra 3.7.10 : NV |
| **CSS additionnel** | Tout ce que le CSS sait faire | Gratuit, survit aux mises à jour, mais **lié au thème actif** ([WordPress](https://developer.wordpress.org/advanced-administration/wordpress/css/)) [D]. Hors Git, copie à la main |
| **theme.json** | Couleurs, tailles et polices, dans l'éditeur aussi. Marche avec les thèmes classiques ([WordPress](https://developer.wordpress.org/themes/global-settings-and-styles/introduction-to-theme-json/)) [D] | À la racine du thème, donc **un thème enfant** ; sinon écrasé. Conflit possible avec la palette d'Astra : NV |
| **Petite extension maison** | Même contenu, via le filtre [`wp_theme_json_data_theme`](https://developer.wordpress.org/reference/hooks/wp_theme_json_data_theme/) et une feuille CSS [D] | Survit à un changement de thème ; peut servir les polices depuis le site et couper celles de MailPoet. Code à installer et suivre à la main, comme `balade-newsletter` |
| **Styles globaux (interface)** | Réglage visuel | Pensée pour les thèmes à blocs ; accès avec Astra 3.7.10 : NV |

L'écart Astra 3.7.10 → 4.14.5 est grand. Une mise à jour peut changer le rendu ; elle se teste sur une copie. Les deux extensions de réservation ont leurs propres feuilles (dont un Bootstrap), que la palette d'Astra ne couvre pas forcément (NV).

## 2. MailPoet (newsletter écrite à la main par les guides)

### Deux éditeurs, sans passerelle [D]

| | Éditeur classique | Éditeur à blocs (**bêta**) |
|---|---|---|
| Couleurs | Textes, liens, titres 1 à 3, fonds ([Styles](https://kb.mailpoet.com/article/289-styles)) | Par bloc, et dans le modèle partagé |
| Polices | Liste fermée | Texte, polices et couleurs du modèle modifiables ; liste exacte NV |
| Modèle | Enregistré, **exporté et importé en `.json`** ([modèles](https://kb.mailpoet.com/article/142-mailpoet-email-templates)) | Ni export ni import. En-tête et pied partagés : les changer touche tous les e-mails du modèle |
| HTML libre | **Non** : retiré au rendu ([FAQ](https://kb.mailpoet.com/article/302-does-mailpoet-support-custom-html-templates)) | Liste fermée de blocs, sans bloc HTML |

Un e-mail fait dans l'un ne s'ouvre pas dans l'autre, et la bêta peut changer ([guide](https://kb.mailpoet.com/article/how-to-use-the-new-block-based-email-editor-alpha)). Piège cité : modifier « Titre du site » ou « Logo du site » dans un e-mail les change **sur tout le site**.

**Polices du classique** ([liste](https://kb.mailpoet.com/article/176-which-fonts-can-be-used-in-mailpoet)) : Arial, Comic Sans MS, Courier New, Georgia, Lucida, Tahoma, Times New Roman, Trebuchet MS, Verdana ; et en police web Arvo, **Lato**, **Lora**, Merriweather, Open Sans, Playfair Display, Roboto… **Pas de Zilla Slab** : MailPoet propose alors une image, avec le risque d'images bloquées. Arvo est aussi une police à empattements carrés.

**Images** : pas de WebP pour Outlook, et pas d'image de fond affichée par Outlook ([problèmes connus](https://kb.mailpoet.com/article/186-known-issues-in-email-rendering)).

### Ce qu'un agent peut y faire
- **API PHP** : c'est la seule voie d'intégration officiellement soutenue. Elle gère abonnés, listes et étiquettes, **pas les newsletters** ([doc](https://github.com/mailpoet/mailpoet/blob/trunk/doc/Readme.md)) [D].
- **Modèle JSON classique** : un agent peut le préparer, un guide l'importe. Format non documenté comme contrat [NV].
- **« Abilities » pour agents (MCP)** : lecture ajoutée en octobre et novembre 2026. Créer, relire, modifier un brouillon et envoyer un test : ouvert sans option expérimentale par la [PR 7555](https://github.com/mailpoet/mailpoet/pull/7555), **fusionnée le 18/12/2026, donc après la 5.48.0 (08/12)** [D]. Droit requis : `manage_emails`. Éditeur à blocs seulement, extension MCP Adapter à installer. Le site est en 5.47.0 : pas disponible sans option expérimentale.
- **Filtres PHP** de rendu (`mailpoet_rendering_post_process`…) [D, [liste](https://kb.mailpoet.com/article/274-list-of-filters-and-actions)] : retouche du HTML à l'envoi, invisible dans l'éditeur du guide.

### Gratuit ou payant [D]
- Gratuit (Starter) : **500 abonnés et 5 000 e-mails par mois** avec l'envoi MailPoet, **marque MailPoet dans l'e-mail** ([tarifs](https://account.mailpoet.com/)). Abonnés non confirmés, inactifs et comptes WordPress comptent ; au-delà, l'envoi s'arrête ([FAQ](https://kb.mailpoet.com/article/134-the-500-subscriber-limit)).
- Discordance : la fiche wordpress.org parle de 1 000 abonnés avec son propre envoi. À vérifier selon l'offre du compte.
- Payant (Business, Creator, Agency) : retrait de la marque, segments, statistiques détaillées. Prix calculés à l'écran selon le nombre d'abonnés : non relevés. Offre et nombre d'abonnés du collectif : inconnus.

## 3. E-mails transactionnels (API Go)

### L'existant [M] (`origin/main:emails/`, 6 gabarits, 8 à 16 Ko)
- Tableaux HTML et styles en ligne ; `'Lato', Helvetica, Arial, sans-serif` ; coins de 2 à 4 px ; fond `#f4f4f4`.
- Couleur principale **`#5ABA84`, absente de la charte de l'app** ; aussi `#ed8936`, `#f56565`, `#c53030`.
- Lato vient d'un `@import` Google Fonts, **que Gmail retire**.
- Deux gabarits (connexion, bon cadeau) contiennent encore l'image du logo stockée sur le site vitrine, suivie d'une fin de commentaire (`-->`) : elle semble désactivée.
- Rendu par `text/template`, sans variables CSS ni partie commune : une valeur se change dans six fichiers. Ce moteur n'échappe pas le HTML : le bon cadeau le fait à la main (`{{html …}}`), mais **pas les prénoms, noms et titres des autres gabarits** (échappement en amont : NV).
- Loin de la coupure de Gmail, tant que les images ne sont pas incluses en base64.

### Ce que les messageries acceptent
Sources : [Gmail, doc officielle](https://developers.google.com/workspace/gmail/design/css) [D] et [caniemail](https://www.caniemail.com/) [T] (données du 16/09/2026 ; la date de chaque test est souvent plus ancienne). « Outlook Word » = Outlook classique pour Windows, qui utilise le moteur de Word ([Microsoft](https://learn.microsoft.com/en-us/dynamics365/customer-insights/journeys/email-troubleshoot-rendering)) [E].

| Trait | Gmail | Outlook Word | Outlook web et mobile | Apple Mail | Test |
|---|---|---|---|---|---|
| Police web (`@font-face`) | non | non (police distante ignorée) | non | **oui** | 2023 |
| SVG dans le HTML | non | non | non | iOS oui, macOS avec défaut | 2020-24 |
| SVG en `<img>` | oui, converti en PNG | oui | oui | oui | 09/2026 |
| WebP | converti en JPG | **non** | oui | oui | 2021-24 |
| Dégradé linéaire | oui (défaut sur Android) | non (sauf VML) | non | oui | 2021-25 |
| Coins arrondis | oui | non (sauf VML) | oui | oui | 2019-21 |
| Ombre | non | non | oui | oui | 2023 |
| Variables CSS | non | non | non | oui | 2019-24 |
| `prefers-color-scheme` | non | non | oui | oui | 2022-23 |

- **SVG en `<img>`** : tableau à prendre avec prudence pour Outlook Word ; un PNG reste le plus petit commun dénominateur.
- **Gmail** : 16 384 caractères de `<style>` au plus ; sur l'application avec un compte non Google, `<style>` disparaît ; flex et grid retirés. Les styles essentiels vont donc en ligne [D].
- **Mode sombre Gmail** : l'application mobile assombrit elle-même les fonds clairs. `<meta name="color-scheme" content="light only">` demande de garder le clair, pour les comptes Google [D]. Outlook recolore aussi ; pas de règle officielle trouvée.
- **Coupure de Gmail** : environ **102 Ko** de HTML, images liées non comptées. Chiffre des outils d'envoi ([Mailjet](https://www.mailjet.com/blog/email-best-practices/how-to-prevent-gmail-from-clipping-your-email/)) [T] ; Google confirme la coupure, sans chiffre.
- **Orange, Yahoo, SFR, La Poste** : aucune police web. Orange, Yahoo : pas de dégradé. Orange : pas de coins arrondis [T].

### Polices de secours

| Police | Suites possibles | Ce qu'on perd |
|---|---|---|
| Lato | `Lato, Helvetica, Arial, sans-serif` ; ou `'Trebuchet MS'`, plus ronde | Peu : en mesure, Arial (via Arimo, mêmes chasses) est 2 % plus large, avec une hauteur d'x 4 % plus grande [M] |
| Lora | `Lora, Georgia, 'Times New Roman', serif` | Times (via Tinos) est 14 % plus étroite que Lora [M]. Georgia, d'allure plus proche, n'est pas installée ici : non mesurée |
| Zilla Slab | `'Zilla Slab', Rockwell, Georgia, serif` | **Le caractère du titre.** Rockwell n'est pas partout (NV) ; sinon titre en image (texte alternatif obligatoire) ou Georgia grasse |

Conséquence : dans la plupart des messageries, la reconnaissance tient aux couleurs pleines, à la mise en page et au logo PNG, pas aux polices.

## 4. Une source unique de valeurs

Le format **DTCG 2025.10** est « stable » depuis le 28/10/2025 ([spécification](https://www.designtokens.org/tr/2025.10/format/)) [D]. C'est un JSON ; un rapport de groupe W3C, pas une norme W3C.

| Option | Sorties | Limites et coûts |
|---|---|---|
| **Style Dictionary 5.8.1** (Apache 2.0, Node ≥ 22) | CSS, SCSS, JSON et **`flutter/class.dart`** fournis ([formats](https://styledictionary.com/reference/hooks/formats/predefined/)) [D] | 2025.10 **pas encore entièrement pris en charge** ([état](https://styledictionary.com/info/dtcg/)). Go, theme.json, Astra, MailPoet : formats à écrire. Ajoute Node à des dépôts Go et Flutter |
| **Générateur maison**, JSON au format DTCG | Uniquement ce qui sert : Dart, CSS, constantes Go, theme.json, JSON Astra | Petit, sans dépendance ; à maintenir et tester. Méthode voisine possible en Dart, Go ou Python |
| **JSON lu directement** | Go peut l'embarquer (`go:embed`) | Flutter veut des constantes : génération quand même |
| **Copie à la main + test d'écart** | Toutes | Aucun outil ; ne couvre que ce que le test sait lire |

| Support | Façon de recevoir les valeurs |
|---|---|
| App Flutter | Remplacer `charte.dart` par un fichier généré et versionné |
| E-mails Go | Valeurs écrites en dur à la génération, ou passées au gabarit. Pas de variables CSS |
| PDF du bon (`pkg/giftvouchers/pdf.go`) | Constantes Go. Le code utilise `gopdf`, avec Lato et Lora embarquées ; **Zilla Slab n'y est pas** [M] |
| Site vitrine | Fichier Astra, theme.json ou CSS ; dépôt manuel, car pas de déploiement connu |
| MailPoet | Aucune lecture automatique. Modèle réglé une fois, puis vérifié à l'œil |
| Affiches, publications | CSS généré, lu directement par le HTML |
| Canva | Kit de marque saisi à la main ; aucune écriture du kit dans la liste des outils MCP |

Le contrat entre dépôts (copie versionnée, paquet, sous-module) est un choix à part. Seuls les deux premiers Supports peuvent être contrôlés en CI ; site, MailPoet et Canva peuvent dériver sans alerte.

## 5. Affiches et publications par un agent

### Outils

| Voie | Points forts | Limites |
|---|---|---|
| **HTML → Chromium** | Mise en page CSS, polices, PNG aux pixels près, PDF vectoriel | PDF en RVB, sans TrimBox ni BleedBox ; CMJN par une seconde étape [M] |
| **SVG → Inkscape 1.4.4** (installé) | Tracés, logo | Pas de retour à la ligne aussi souple ; chaîne CMJN non testée |
| **Typst** (pas installé) | [`bleed` de page](https://typst.app/docs/reference/layout/page/), [CMJN et tons directs](https://typst.app/docs/reference/visualize/color/) natifs [D] | La [page PDF](https://typst.app/docs/reference/pdf/) cite PDF/A et PDF/UA, **pas PDF/X**. Nouveau langage. Non testé |
| **Ghostscript 10.06** (installé) | CMJN, PDF/X-1a, X-3, X-4 ([doc](https://ghostscript.readthedocs.io/en/latest/VectorDevices.html)) | Sert à convertir, pas à dessiner. Licence AGPL ou commerciale (NV ici) |

### Essai réel [M] : A3 + 3 mm, traits de coupe, trois polices, photo, dégradé
Fichiers dans `essais-impression/` : `affiche-a3.html` → `affiche-rvb.pdf` (Chrome 159, 1 s) → `preparer.py` → `convertir.sh` → `affiche-x4.pdf`.

1. **Format** : page de 323 × 446 mm respectée, traits de coupe dessinés en HTML.
2. **Polices** : Zilla Slab, Lato et Lora incorporées en sous-ensemble avant et après conversion.
3. **Boîtes** : Chrome n'en écrit pas. `preparer.py` les ajoute ; bonnes en X-4 et X-3, **perdues en X-1a** par Ghostscript.
4. **CMJN** : fonds, photo et dégradé convertis avec FOGRA39 ; profil inclus. Le fichier se déclare PDF/X-4. **Conformité non validée** : aucun contrôleur (Acrobat, callas) sur la machine.
5. **Noir** : sans précaution, `#000` devient **C79 M70 J53 N98** (300 % d'encre), mauvais pour un petit texte. `preparer.py` passe les gris neutres en gris, d'où **N100 seul**. Les options toutes faites sont dangereuses : `-dBlackText` rend aussi noir un texte rouge, `-dBlackVector` noircit les fonds verts.
6. **Images** : non rééchantillonnées. La photo d'essai (1 500 px sur 303 mm) sort à 126 ppp : à contrôler à chaque affiche.
7. **PNG** : 1080 × 1350, 1080 × 1440 et 1080 × 1920 sortent exacts.
   Non testé : ombres, flous, transparences complexes, surimpression, épreuve papier.

### Nos couleurs en CMJN [M]
Profil : **`FOGRA39L_coated.icc`** (« FOGRA39L Coated », paquet colord), papier couché ; source sRGB ; littleCMS, colorimétrie relative. Hors gamut = écart ΔE2000 > 2 après aller-retour (seuil choisi ici). Script : `essais-impression/couleurs.py`.

| Écran | C M J N | Rendu simulé | ΔE2000 | Gamut |
|---|---|---|---|---|
| `#0B6D14` vert d'ombre | 77 0 100 46 | `#2D732F` | 4,3 | **hors**, écart modéré |
| `#12B515` accent haut | 74 0 99 0 | `#49AC3E` | 4,6 | **hors**, écart modéré |
| `#1ED45A` accent bas | 68 0 81 0 | `#5BB35E` | **9,5** | **hors, net** |
| `#FFCB00` jaune | 3 20 94 1 | `#F8C91D` | 1,6 | dedans |
| `#FF1515` rouge | 0 96 100 0 | `#E52B25` | 5,2 | **hors** |

- Les deux verts du dégradé du logo deviennent très proches (`#49AC3E` et `#5BB35E`) : **le dégradé s'aplatit à l'impression**.
- Papier non couché (`FOGRA47L_uncoated.icc`) : les cinq sortent du gamut, ΔE de 3,8 (jaune) à 13,7 (vert d'ombre, qui devient `#577E58`).
- Avec compensation du point noir (réglage de `convertir.sh`), les valeurs bougent de 1 à 2 points. FOGRA51 n'est pas sur la machine : valeurs non calculées. Un ton direct (Pantone) ou une épreuve sortent de ces limites, avec un surcoût non chiffré.

### Ce que demandent les imprimeurs [D]

| | Printoclock, [affiche](https://www.printoclock.com/technical-specs-html/66) | Onlineprinters, [affiche A3](https://www.onlineprinters.fr/p/affiches-electorales-1-face-a3) et [PDF](https://www.onlineprinters.fr/c/donnees-d-impression/creation-pdf) |
|---|---|---|
| Fichier A3 | 301 × 424 mm | 301 × 424 mm |
| Fond perdu | **2 mm** | **2 mm** |
| Marge intérieure | 2 mm | 4 mm |
| Résolution | 300 dpi | 200 dpi (règle générale : 300) |
| Couleur | CMJN de préférence, RVB accepté ; [FOGRA39 conseillé](https://www.printoclock.com/bien-realiser-son-fichier) | CMJN, **FOGRA51** couché, **FOGRA52** non couché |
| Format | PDF, JPG ou PNG | PDF/X-4:2010 |
| Polices | **à vectoriser** | incorporées ou vectorisées |
| Traits de coupe | **ne pas exporter** | non relevé |
| Encre | 300 % (page générale : 220 %) | non relevé |

Les 3 mm habituels ne sont donc pas universels, et mes traits de coupe seraient refusés par Printoclock : fond perdu, traits et profil doivent être des **réglages par imprimeur**. La vectorisation des polices n'a pas été testée.

### Formats

| Format | Taille finie | Pixels ou remarque |
|---|---|---|
| A3 | 297 × 420 mm | 3 508 × 4 961 px à 300 dpi |
| A5 | 148 × 210 mm | 1 748 × 2 480 px à 300 dpi |
| Publication Instagram | 1080 × 1350 (4:5) ou 1080 × 1440 (3:4) | Largeur gardée de 320 à 1080 px, ratio de 1,91:1 à **3:4** ([aide](https://help.instagram.com/1631821640426723)) [E]. L'API reste à 4:5 [E] ; grille du profil en 3:4 [T] |
| Story | 1080 × 1920 (9:16) | [T] ; haut et bas couverts par l'interface, marges officielles non trouvées |
| Roll-up 85 × 200 | fichier **85 × 206 cm**, 150 dpi, sans fond perdu ([Printoclock](https://www.printoclock.com/technical-specs-html/155)) [D] | 5 020 × 12 165 px. Un autre imprimeur demande 856 × 2 066 mm et 60 mm libres en bas ([Printsimple](https://printsimple.eu/files/u/faq/Bannieres-roll-up-85x200-FR-v1-printsimple.pdf)) [E] |

**Logo** : 1 392 px de large ne couvrent que 118 mm à 300 dpi, ou 236 mm à 150 dpi. Pas assez pour un roll-up, un peu juste pour une A3.

## 6. Canva

### Offres

| Offre | Prix | Kit de marque | Divers |
|---|---|---|---|
| Gratuit | 0 € | 1 kit, **3 couleurs** ([aide](https://www.canva.com/help/color-palettes/)) [E] | Pas de police importée [E] ; pas de PDF CMJN [E] |
| Pro | environ **110 € par an**, une personne [T, relevés de l'automne 2026]. La page officielle n'a montré qu'un prix en dollars | 5 kits [E] | Polices, PDF CMJN, autofill |
| Business / Pro+ | environ 170 € par an et par personne [T] | 100 kits [E] | Contrôles de marque [E]. Canva Teams fermé aux nouveaux inscrits [E] |
| Associations | **0 € jusqu'à 50 personnes**, puis −50 % ([tarifs](https://www.canva.com/fr_fr/tarification/)) [E] | Fonctions Pro | Sur dossier |

**Conditions associations** ([règles](https://www.canva.com/nonprofits/eligibility-guidelines/)) [E] : organisme non lucratif enregistré, mission d'intérêt public, contrôle par Goodstack, statuts et preuve d'enregistrement. Exclues : les structures qui servent d'abord leurs membres. Accord à la discrétion de Canva. Pour la France, des guides citent la loi 1901 et le Journal officiel [T] ; la liste officielle par pays n'a pas pu être lue. **Le collectif doit avoir une association déclarée** : statut non vérifié ici, et des guides indépendants seuls n'y répondent pas.

**Polices** : OTF, TTF ou WOFF, pas de police variable, licence permettant l'incorporation ; ajout par un administrateur du kit ([aide](https://www.canva.com/help/upload-fonts/)) [E]. Présence d'origine de Zilla Slab, Lato et Lora dans Canva : NV.

### Ce qu'un agent peut lire et écrire [D]
- **Serveur MCP officiel** ([outils](https://www.canva.dev/docs/apps/mcp/tools/), [accès](https://www.canva.dev/docs/apps/mcp/access/)) : chaque personne se connecte avec son compte.
  - Toutes offres : chercher, lire, créer, modifier par transactions, importer par URL, commenter, exporter (PDF, PNG, PPTX…).
  - **Pro et plus** : autofill, kits de marque (lecture), modèles de marque, redimensionnement.
- **API REST (Connect)** : mêmes familles, avec une application déclarée et OAuth.
- **Autofill** : réservé à Enterprise jusqu'au 21/09/2026, **ouvert depuis à Pro et Teams** ([journal](https://www.canva.dev/docs/apps/rest-apis/changelog/)), et à l'offre associations ([guide](https://www.canva.dev/docs/apps/rest-apis/autofill-guide/)). Il remplit des champs texte, image ou tableau, préparés à la main dans le modèle. Des limites d'usage sont annoncées, sans chiffre.
- **Import modifiable** ([formats](https://www.canva.dev/docs/apps/rest-apis/reference/design-imports/)) : PDF, PPTX, AI, PSD, ODP… **Pas de SVG ni de HTML** dans cette liste. Un SVG entre comme image.

### Un guide peut-il retoucher ce qu'un agent a produit ?
Oui, de trois façons. Rien n'a été essayé, faute de compte.

| Voie | Ce que le guide peut changer | Ce qui casse |
|---|---|---|
| **Modèle fait dans Canva + autofill** | Tout, avec de vrais blocs de texte | Rien à l'import. Modèle à construire à la main ; Pro ou associations |
| **Import PDF ou PPTX** | Texte lisible et images | Police absente **remplacée par une proche** ; texte aplati = image ; gros fichiers découpés ([aide](https://www.canva.com/help/pdf-import/)) [E]. Blocs de texte morcelés, dégradés, masques : NV |
| **Import SVG** | **Taille et couleurs seulement** ([aide](https://www.canva.com/help/add-edit-shapes/)) [E] | Texte, contours et formes figés. Bon pour un logo ou une illustration |

**Verrous** : on peut bloquer un élément, ou seulement sa position. Mais **toute personne qui peut modifier le design peut déverrouiller** ([aide](https://www.canva.com/help/lock-and-unlock-elements/)) [E]. C'est un garde-fou, pas une protection. Les modèles de marque ont des droits à part ; offre exacte pour leurs verrous : NV.

**Impression** : PDF avec traits et fond perdu fixe de 3,175 mm ; CMJN avec Pro ([aide](https://www.canva.com/help/margins-bleed-crop-marks/)) [E]. Profil ICC choisi et PDF/X : non trouvés. À comparer aux 2 mm de nos deux imprimeurs.

**Retour impossible** : une retouche faite dans Canva ne revient pas dans le fichier HTML de l'agent. Il faut décider, par type de visuel, où est l'original.

## 7. Ce qui reste à vérifier

- Par Victor ou un guide : offre MailPoet et nombre d'abonnés ; éditeur utilisé ; offre Canva actuelle ; association déclarée ou non ; imprimeur habituel.
- Avec un compte Canva : import réel de `affiche-rvb.pdf` (polices, dégradé), prix en euros, liste des pays de l'offre associations.
- Sur une copie du site : mise à jour d'Astra, puis theme.json ou fichier de réglages.
- Avant une première impression : contrôle PDF/X et épreuve papier du vert d'ombre et du dégradé.
