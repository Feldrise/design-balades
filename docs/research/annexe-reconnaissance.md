# Reconnaissance et clichés

Volet 3 de l'issue `design-balades#2`. Tout a été consulté le **28/12/2026**. Rien n'est tranché ici.

Chaque fait porte sa nature :
- **[mesuré]** : relevé dans le CSS calculé de la page ouverte, ou dans un fichier de code ;
- **[cité]** : écrit dans la source liée ;
- **[à l'œil]** : mon jugement sur une capture ou une page de charte.

## 1. Ce qui fait reconnaître sans logo

### 1.1 Material Design 3 et 3 Expressive

| Trait | Nature et source |
|---|---|
| Une couleur de départ, déclinée en plus de 26 rôles de couleur ; elle peut venir du fond d'écran | [cité] [m3, couleur](https://m3.material.io/styles/color/system/overview) |
| Des surfaces séparées par leur ton : depuis février 2023, il remplace les niveaux d'élévation +1 à +5 | [cité] même page |
| Des formes arrondies : « Material historically focused on rounded shapes » ; Expressive ajoute 35 formes et des coins de 20, 32 et 48 dp | [cité] [m3, formes](https://m3.material.io/styles/shape/overview-principles) |
| Des formes qui se transforment, avec un mouvement à ressorts | [cité] [m3, Expressive](https://m3.material.io/blog/building-with-m3-expressive) |
| Des titres « emphasized », plus gras et plus grands | [cité] même page |

- **Ce qu'Expressive corrige.** L'équipe est partie de la question « Why did all these apps look so similar? So boring? ». [cité] [design.google](https://design.google/library/expressive-material-design-google-research)
- **La limite posée par Google.** Une ou deux « hero moments » par produit au plus [cité, blog m3], et des formes abstraites employées avec retenue [cité, page des formes].
- **De l'écran à l'affiche.** Je n'ai trouvé aucune règle d'impression dans les pages lues. Deux traits, le mouvement et la couleur du fond d'écran, n'existent pas sur papier. [à l'œil]
- **Tirable.**
  - La reconnaissance vient d'une famille de formes et d'une logique de couleur, pas d'une teinte fixe.
  - L'app est en Flutter : ses composants Material par défaut font reconnaître Google, pas nous. [à l'œil]

### 1.2 État français : DSFR et marque de l'État

Sources : paquet officiel [`@gouvfr/dsfr` 1.15.4](https://www.npmjs.com/package/@gouvfr/dsfr) et [charte de la marque de l'État, PDF hébergé par l'ARS Normandie](https://www.normandie.ars.sante.fr/system/files/2021-03/01_Charte_Etat.pdf) (fichier de mars 2021, peut-être plus la dernière version).

| Trait | Nature et source |
|---|---|
| Le bloc-marque, « unique toujours en haut à gauche » | [cité] charte, p. 36-37 |
| La police Marianne, réservée à la « sphère étatique » ; Spectral en complément | [cité] charte, p. 41 et 44 ; [mesuré] les deux dans `dsfr.css` |
| Bleu France `#000091`, blanc, rouge Marianne | [cité] charte, p. 46 ; [mesuré] `#000091` dans `core.css` |
| Un cadre blanc commun autour d'une « zone d’expression » libre | [cité] charte, p. 33 et 36-37 |
| Des boutons à angles droits | [mesuré] aucun `border-radius` dans `button.main.css` ; les champs, badges et étiquettes, eux, ont des coins arrondis |

- **De l'écran à l'affiche.** C'est l'exemple le plus explicite.
  - Tout se calcule depuis X, la hauteur du bloc Marianne ; la même construction vaut pour « print et web ». [cité, p. 36-37]
  - Des gabarits cotés existent pour l'affiche 600 × 800 mm, l'affiche 4×3 et le flyer. [cité, p. 56-57 et 88-90]
  - Le cadre ne bouge pas, l’intérieur est libre. [cité, p. 33]
- **Interdit pour nous.** « Le DSFR ne doit pas être utilisé par des entités extérieures à l'administration » (`LICENSE.md`). Ses conditions du 20/07/2026 évoquent l'article 433-13 du code pénal en cas de confusion. [cité, paquet npm]
- **Tirable.** Un cadre fixe avec un contenu libre, et une unité de mesure unique pour tous les formats. À éviter : Marianne, et le trio bleu `#000091`, blanc et rouge.

### 1.3 National Park Service (États-Unis) : l'Unigrid

| Trait | Nature et source |
|---|---|
| Le bandeau noir en tête, avec le nom du parc en blanc | [cité] [NPCA](https://www.npca.org/articles/963-raising-the-bar), [histoire de l'identité NPS](https://www.npshistory.com/publications/interpretation/visual-id-history.pdf) |
| Deux polices : Helvetica et Times Roman à l'origine, Frutiger et NPS Rawlinson aujourd'hui | [cité] [NPS](https://www.nps.gov/subjects/hfc/a-brief-history-of-the-unigrid.htm) |
| Une grille à fortes horizontales et peu de formats : panneaux de 4 × 8¼ pouces, 10 formats de base | [cité] histoire NPS, page NPS, NPCA |
| De grandes images et des cartes dominantes | [cité] page NPS |

- **D'un support à l'autre.**
  - Conçue en 1977 avec Massimo Vignelli pour les dépliants [cité, NPS], elle vaut aussi pour les livres et les affiches, puis pour les panneaux extérieurs en 1990 [cité, histoire NPS].
  - À l'écran, la page [Yellowstone](https://www.nps.gov/yell/index.htm) garde un grand aplat noir et un nom en blanc, mais la police mesurée est Inter. [mesuré] C'est donc le bandeau qui tient le lien. [à l'œil]
- **Le revers.** Des parcs d'autres pays, dont l'Australie, ont repris le bandeau : il est devenu presque « a global signifier of "park" ». [cité, NPCA]
- **Le logo n'y est entré qu'en 1999.** La pointe de flèche apparaît dans le bandeau 22 ans après sa création [cité, NPS] : le système vivait sans elle.
- **Tirable.** Un seul geste, simple et toujours à la même place, suffit à relier des centaines de sujets. Le bandeau noir lui-même dit déjà « parc ».

### 1.4 Parcs nationaux de France

Source : [charte graphique des parcs nationaux, PDF du Parc des Écrins](https://www.ecrins-parcnational.fr/sites/ecrins/files/page/9241/chartegraphiquepnx.pdf) (76 pages, actualisation de 2011). Emblème de Pierre Bernard, [1991 selon l'AGI](https://a-g-i.org/design/french-national-parks-emblem).

| Trait | Nature et source |
|---|---|
| Une spirale faite de silhouettes du vivant, « indéformable », recadrable | [cité] p. 4 ; [à l'œil] pour les silhouettes |
| Une couleur propre à chaque parc : Écrins `#981D97`, Cévennes `#ED8B00`, Vanoise `#001489`, Guadeloupe `#E10098` | [cité] p. 5 |
| Un carré de cette couleur en haut à gauche, à bords perdus, spirale en réserve blanche | [cité] règles du logo « auto-productions » |
| Sabon pour les titres, Frutiger pour le texte, filets en pointillés | [cité] p. 42 et suivantes |

- **De l'écran à l'affiche.** La taille du carré se calcule sur le côté le plus long du document [cité]. À l'écran, l'emblème a une version simplifiée, « dessinée au pixel » [cité].
- **Le site actuel s'en écarte.** Le [portail national](https://parcsnationaux.fr/fr) affiche le bloc-marque de l'État, la police Marianne et des beiges `#D7C9B6` et `#F8F6F4`. [mesuré] La spirale y reste, en petit. [à l'œil]
- **Tirable.**
  - Une identité nature peut se passer de vert dominant : sur 10 parcs, seuls 3 ont une couleur verte (Pyrénées, Mercantour, La Réunion). [cité pour les codes, comptage à l'œil]
  - Un signe commun et une couleur par territoire : à rapprocher de nos guides ou de nos zones, sans conclure.

### 1.5 Muséum national d'Histoire naturelle

| Trait | Nature et source |
|---|---|
| Un sceau ancien redessiné pour être plus lisible | [cité] [agence c-album](https://c-album.fr/fr/project/museum) |
| Une police sur mesure, Buffon, avec de nombreuses ligatures | [cité] c-album et [design.mnhn.fr, polices](https://design.mnhn.fr/fr/fondamentaux/police) ; [mesuré] `BuffonStandard` sur [mnhn.fr](https://www.mnhn.fr/fr) |
| Un idéogramme par événement, dessiné avec les graisses de la police | [cité] c-album |
| Des neutres, une couleur par site (« épicéa » `#5D7B84` pour le Muséum), un jaune `#FBCF44` réservé à la billetterie | [cité] [design.mnhn.fr, couleurs](https://design.mnhn.fr/fr/fondamentaux/couleurs) ; [mesuré] les deux sur mnhn.fr |

- **De l'écran à l'affiche.** Les couleurs web sont déclinées de la palette imprimée, pour le contraste [cité]. L'agence montre le sceau en très grand, sur dégradé et silhouettes [à l'œil]. Je n'ai pas trouvé de gabarit d'affiche public.
- **Deux niveaux de conformité.** Le niveau minimal, pour les sites partagés avec des partenaires, garde quatre marqueurs : logos, couleurs, polices, boutons. [cité] [design.mnhn.fr](https://design.mnhn.fr/fr)
- **Tirable.** Une couleur réservée à une seule action (réserver), des dessins au trait accordés à la police, un niveau « minimal » pour les supports qu'on ne maîtrise pas.

### 1.6 Ce que ces identités ont en commun

- **Peu de traits, 3 à 5**, dont un seul très visible : bandeau, bloc-marque, spirale, sceau. [à l'œil]
- **Une place fixe** : en tête ou en haut à gauche pour l'État, le NPS et les parcs. [cité]
- **Une police propre ou un couple stable** : Marianne, Rawlinson et Frutiger, Sabon et Frutiger, Buffon. [cité]
- **Une règle de proportion** pour changer de format : X pour l'État, le côté le plus long pour les parcs, le panneau pour le NPS. [cité]
- **Un intérieur libre** : la constance est dans le cadre, pas dans l'image. [cité pour l'État et le NPS]

**Piste écartée faute de sources : La Hulotte.** Son [site](https://lahulotte.fr/) annonce « près de 500 dessins à la plume » pour 6 numéros [cité] et porte un jaune `#FEEC05` [mesuré], mais je n'ai trouvé aucune charte.

## 2. Les clichés : 17 sites mesurés

Méthode : page d'accueil ouverte avec Chromium sans écran, en 1440 × 900 et 390 × 844. Les couleurs sont pondérées par la surface des fonds et la longueur des textes, à 1440. Les photos ne comptent pas dans les couleurs. Captures : dossier [`cliches/`](cliches/), une paire `-1440` et `-390` par site.

Les couleurs, polices et boutons sont **[mesurés]** ; la dernière colonne est **[à l'œil]**.

| Site (capture) | Couleurs hors gris | Polices | Boutons | Image et signes |
|---|---|---|---|---|
| [LPO](https://www.lpo.fr/) (`lpo`) | orange `#F55F19`, bleu `#50AFE1`, crème `#F0F0EB` | LPO (propre) | 3-4 px | oiseau en gros plan, macareux |
| [Bretagne Vivante](https://www.bretagne-vivante.org/) (`bretagne-vivante`) | vert `#7AB51D`, bleu `#014495`, orange `#D77B0E` | Poppins | 3 à 40 px | lande, feuilles au logo |
| [FNE Bretagne](https://fne-bretagne.bzh/) (`fne-bretagne`) | rouge `#C80B0E` | Merriweather, Marcellus SC | 50 px | aplat rouge, visuels militants |
| [Eau & Rivières](https://www.eau-et-rivieres.org/home) (`eau-et-rivieres`) | jaune `#EFBB56`, rouge `#D33D30`, bleu clair | Montserrat | peu | vague au logo, pictos au trait |
| [FCPN](https://www.fcpn.org/) (`fcpn`) | verts `#2E411B`, `#AACC64`, `#5C7B1F` | Roboto, Caveat | 9-10 px | prairie, feuille et oiseau au logo |
| [ONF](https://www.onf.fr/) (`onf`) | vert `#009878`, pétrole `#145469`, orange | Marianne, Mosk, Crimson | 30 px | agents en forêt, arbre au logo |
| [Parcs nationaux](https://parcsnationaux.fr/fr) (`parcs-nationaux`) | taupe `#7A7164`, sable `#D7C9B6` | Marianne, Spectral | 4 px | randonneur de dos, montagne |
| [PNR Golfe du Morbihan](https://www.parc-golfe-morbihan.bzh/) (`pnr-golfe-morbihan`) | vert `#078157`, pétrole `#0E656A` | Roboto, Poppins | 0 | personnages plats tenant des feuilles |
| [Destination Rennes](https://www.tourisme-rennes.com/) (`destination-rennes`) | rouge `#EB212E`, noir | Lemon Milk, SF UI | 30 px | parc illuminé la nuit |
| [Destination Brocéliande](https://www.destination-broceliande.com/) (`destination-broceliande`) | vert `#006D62`, turquoise `#05A5AE` | DM Sans, Newake | 25 px | sous-bois vert plein écran |
| [Tourisme Bretagne](https://www.tourismebretagne.com/) (`tourisme-bretagne`) | pétrole `#325E6E`, jaune `#FBBC42` | Trebuchet | 30 px | phare, marin |
| [broceliande.guide](https://broceliande.guide/) (`broceliande-guide`) | brun `#702C14`, crème `#FAF7F3`, olive `#555D34` | Acme, Caveat | 32 px | forêt vue du ciel, courbes de niveau |
| [L'Herbe Vagabonde](https://www.lherbevagabonde.fr/) (`herbe-vagabonde`) | vert `#1F7464`, framboise `#BB2F55`, crème `#F9F9E5` | Montserrat Alternates, Amatic SC | 25 px | logo manuscrit |
| [Par Chemins](https://www.par-chemins.fr/) (`par-chemins`) | bleu-vert `#137C8B`, crème `#EDEAE4` | Figtree | arrondi total | plats, plantes, gens au travail |
| [Le Chemin de la Nature](https://www.lechemindelanature.com/) (`chemin-de-la-nature`) | verts `#36786E`, `#5E938B` | Montserrat, Open Sans | 0-5 px | cadres de plantes, logo manuscrit |
| [Guides naturalistes, Camargue](https://www.guide-nature.fr/) (`guides-naturalistes-camargue`) | presque aucune, gris `#333333` | Arial, Lato | 0 | flamants plein écran, arbre au logo |
| [Cuisine Sauvage](https://www.cuisinesauvage.org/), Belgique (`cuisine-sauvage`) | vert anis `#AFCB36`, taupe `#806E5C` | Roboto | 2 px | fruits dans la main, boîte en kraft |

### Comptages sur 17

| Ce qui revient | Nombre | Nature |
|---|---|---|
| Un vert ou un bleu-vert dans les couleurs de l'interface | **11** | [mesuré], trié à la main |
| dont vert feuille, anis ou olive : Bretagne Vivante, FCPN, Golfe, broceliande.guide, Cuisine Sauvage | 5 | [mesuré] |
| dont vert sapin, bleu-vert ou pétrole : ONF, Golfe, Dest. Brocéliande, Tourisme Bretagne, Herbe, Par Chemins, Chemin de la Nature | 7 (Golfe compte dans les deux) | [mesuré] |
| Une grande photo ou un carrousel de photos en tête de page | **12** | [à l'œil] |
| Une police courante de Google Fonts (Poppins, Montserrat, Roboto, DM Sans, Figtree, Lato, Open Sans) | **10** | [mesuré] |
| Des boutons très arrondis, 18 px ou plus | **9** | [mesuré] |
| Une feuille ou un arbre dans le logo : Bretagne Vivante, FCPN, ONF, Chemin de la Nature, Camargue, Cuisine Sauvage | 6 | [à l'œil] |
| De l'écriture manuscrite : police web sur 3 sites (FCPN, broceliande.guide, Herbe), logo ou slogan sur 3 autres (Chemin de la Nature, Camargue, Golfe) | 6 | 3 [mesuré], 3 [à l'œil] |
| Un fond crème ou beige : LPO, Parcs nationaux, broceliande.guide, Herbe, Par Chemins | 5 | [mesuré] |
| Une police à empattements dans les textes ou titres : FNE Bretagne, ONF, Parcs nationaux | 3 | [mesuré] |
| Un fond en papier kraft | **0** | [à l'œil] |

### Ce qu'on en lit, sans décider

- **Le vert sapin tirant sur le bleu est aussi courant que le vert feuille.** Il ne suffit donc pas à se distinguer, surtout ici : Destination Brocéliande (`#006D62`) et L'Herbe Vagabonde (`#1F7464`), nos voisins directs, l'emploient déjà.
- **Le kraft est moins présent qu'attendu.** Je n'ai vu qu'une photo de boîte en kraft (Cuisine Sauvage), des cartes cadeaux nouées d'un lien végétal (Chemin de la Nature) et un fond à courbes de niveau (broceliande.guide). Le crème uni, lui, est bien là.
- **Le cliché est surtout une combinaison** : photo plein écran, titre blanc centré ou posé dessus, bouton pilule, puis rangées de cartes avec photo. Destination Brocéliande et Destination Rennes ont la même structure avec des couleurs opposées. [à l'œil]
- **Les plus reconnaissables de l'échantillon évitent le vert** : LPO (orange, bleu, sa police) et FNE Bretagne (rouge). [à l'œil]
- **Le dessin est rare en tête de page** : un personnage plat générique (Golfe) et des cadres de plantes peintes (Chemin de la Nature). Aucun des 17 ne montre de personnages au trait. [à l'œil]

## 3. Limites

- **Échantillon choisi, pas tiré au sort** : 17 sites, dont 5 associations, 3 parcs ou forêts, 4 sites de tourisme, 5 guides ou écoles de plantes. Un seul est étranger. Les nombres décrivent cet échantillon, pas tout le secteur.
- **Pages d'accueil en période de Noël** : certaines images de tête sont saisonnières (Rennes, Cuisine Sauvage).
- **Pas pu ouvrir** :
  - [FNE national](https://fne.asso.fr/) : accès refusé aux robots, non contourné, donc hors comptage et sans capture ;
  - [PNR d'Armorique](https://www.pnr-armorique.fr/) : une réponse 429, puis une page sans mise en forme ; captures gardées comme trace, hors comptage ;
  - `info.gouv.fr` et `systeme-de-design.gouv.fr` : erreur 403, remplacés par le paquet npm et le PDF de l'ARS.
- **Capture incomplète** : L'Herbe Vagabonde s'affiche avec une partie seulement de sa mise en forme (grande flèche noire). Son en-tête est correct, ses couleurs et polices restent à confirmer.
- **Captures retouchées** : fenêtres de don, de newsletter ou de cookies refusées, fermées ou retirées sur plusieurs sites. Les couleurs de la page dessous ne changent pas.
- **Affiches** : je n'ai pas relevé d'affiches de sorties nature. Les clichés valent pour l'écran seulement ; reste à regarder des affiches réelles (offices de tourisme, mairies, réseaux sociaux).
- **`broceliande.guide`** : je n'ai pas identifié son éditeur ; ce n'est pas le site de Destination Brocéliande.
- **Droits** : captures de sites tiers, avec des visages (ONF par exemple). Pour l'étude interne, pas pour publication.
