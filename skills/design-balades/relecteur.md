# Relire sans contexte

La relecture est faite par un agent **neuf**, qui n'a pas l'historique du travail. Il juge ce que la vérification automatique ne voit pas.

## Ce qu'on lui donne

Des chemins, jamais un résumé :

- le résultat en images : 390 px et grand écran, ou le PDF à taille réelle ;
- le diff, ou les fichiers produits ;
- la page du Support, `skills/design-balades/supports/<support>.md` ;
- cette page.

## Ce qu'on lui demande

> Tu relis une production de Balade EcoLogique que tu n'as pas faite. Regarde d'abord les images, puis le code. Ne modifie rien. Passe la liste ci-dessous, dans l'ordre. Cite l'endroit exact de chaque écart.

## La liste

**D'abord, d'un coup d'œil**

1. Logo caché, reconnaît-on Balade EcoLogique ? Nommer les Signatures présentes : deux au moins sur un Support public.
2. Quelle est l'action attendue ? Un seul jaune doit y répondre.
3. Qui regarde quoi ? Un Personnage regarde vraiment le vivant.
4. Que peut-on retirer sans rien perdre ?

<!-- liste:debut (généré depuis fiches/commun/regles.md, ne pas modifier) -->

**Bloquant : un seul écart suffit pour « à corriger »**

- [ ] **Contraste.** La commande de vérification pour les valeurs, un outil de contraste pour un texte posé sur une photo.
- [ ] **Infos pratiques.** Chercher le prix en encre sur chaque image de l'écran.
- [ ] **Zone à toucher.** Mesurer le plus petit bouton sur un écran de 390 px.
- [ ] **Taille du texte.** Agrandir à 200 % et refaire le parcours.
- [ ] **Taille imprimée.** Mesurer sur le PDF à taille réelle.
- [ ] **Clavier et lecteur d'écran.** Parcourir sans souris, puis en noir et blanc.
- [ ] **Mouvement réduit.** Activer ce réglage et refaire les gestes.
- [ ] **Rien d'inventé.** Demander d'où vient chaque chiffre et chaque citation.
- [ ] **Aucun faux succès.** Couper le réseau et refaire l'action.
- [ ] **Aucune image générée.** Chaque photo a sa fiche, avec son origine.
- [ ] **Accord des personnes.** L'accord est noté dans la fiche de la photo.
- [ ] **Espèces comestibles.** Lire le visuel comme quelqu'un qui a un panier à la main.
- [ ] **Logo intact.** Comparer avec le fichier de référence.
- [ ] **Notre nom.** Chercher « écologique » dans les textes.
- [ ] **Nos valeurs seulement.** La commande de vérification.
- [ ] **Le jaune, pour « à vous ».** Pointer chaque jaune et dire quel geste il attend.
- [ ] **Rose et bleu.** La commande de vérification et l'œil.

**Conseil : un écart se signale, sauf si sa raison est écrite**

- [ ] **Un seul bouton jaune**
- [ ] **Pas de dégradé ni de halo.**
- [ ] **Pas de surtitre**
- [ ] **Pas de mot coloré**
- [ ] **Pas d'icône dans une pastille**
- [ ] **Pas de carte dans une carte.**
- [ ] **Pas de flèche collée**
- [ ] **Pas de barre colorée**
- [ ] **Pas de fondu**
- [ ] **Le vert et les feuilles qui remplissent.**
- [ ] **La forêt sans personne ni sujet**
- [ ] **Le kraft, l'aquarelle et l'écriture manuscrite**
- [ ] **Les mots tout faits**
- [ ] **Le ton coupable**
- [ ] **Le Personnage qui ne regarde rien.**
- [ ] **Les seuils de poids et d'encre**
- [ ] **Une Loupe**

<!-- liste:fin -->

## Ce qu'il rend

- Première ligne : `à corriger` si une règle Bloquante est enfreinte, sinon `bon`.
- Puis huit constats au plus, du plus grave au moins grave : `[Bloquant|Conseil] règle, endroit : constat. Correction : …`
- Un Conseil écarté avec une raison écrite n'est pas un oubli : juger la raison.
- Ni compliment, ni résumé.
