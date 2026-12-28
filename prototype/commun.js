// PROTOTYPE. Contenus réels de l'app (dates décalées à 2027), réservations fictives.
const B=[
{j:'samedi',n:16,m:'janvier',mc:'janv',h:'14h30',t:'Les petits fruits du bocage',l:'Concoret',g:'Val',p:15,s:'8 places',e:'',img:'p116',cut:'cynorrhodon',alt:'Cynorrhodons rouges sur un églantier'},
{j:'samedi',n:23,m:'janvier',mc:'janv',h:'14h',t:'Initiation à la cueillette des champignons',l:'Forêt domaniale de Rennes',g:'Vera',p:20,s:'Plus que 3 places',e:'presque',img:'p75',cut:'chanterelle2',alt:'Chanterelles dans les feuilles mortes'},
{j:'dimanche',n:24,m:'janvier',mc:'janv',h:'9h',t:"L'opéra des oiseaux aux Gayeulles",l:'Parc des Gayeulles',g:'Valentin',p:7,s:'8 places',e:'',img:'p37',cut:'bergeronnette',alt:'Bergeronnette posée sur un poteau'},
{j:'samedi',n:30,m:'janvier',mc:'janv',h:'18h',t:'Les vrais monstres de la nuit',l:'Paimpont',g:'Val',p:15,s:'Complet',e:'complet',img:'p26',cut:'',alt:'Salamandre tachetée, de nuit'}];
const T={titre:'Sortez observer le vivant, tout près de chez vous',intro:'Des guides passionnés vous montrent la nature qui vous entoure : champignons, oiseaux, plantes sauvages… Partout, même juste à côté de chez vous.',
savoir:'On part en petits groupes de 8 à 10 personnes, dès 6 ans, pour 1h30 à 2h, à Rennes et en Brocéliande, toujours avec un guide naturaliste diplômé.',
desc:"La saison des chanterelles et des bolets touche à sa fin, profitez des dernières semaines de cueillette pour apprendre à reconnaître les champignons comestibles, éviter les confusions avec les toxiques, connaître les bons gestes pour cueillir proprement et limiter son impact sur l'environnement. Je vous accompagne dans cet apprentissage, en toute sécurité.",
prevoir:"Des vêtements longs et adaptés à la météo. Si vous en possédez : un panier à fond plat, un couteau à champignons, un guide d'identification, une loupe de poche.",
bon:'Les enfants restent sous la supervision des adultes. Vous pourrez rentrer avec votre cueillette, après vérification par Vera.',
paye:"Rien à payer aujourd'hui. Vous confirmez qui vient 3 jours avant la balade.",
vera:'Écologue, secrétaire de la Société Mycologique de Rennes. Balades, ateliers et conférences sur les champignons, les plantes et l’écologie.',
avis:'Excellente cueillette de champignons, une véritable immersion dans la forêt de Brocéliande ! Vera est passionnée et connaît parfaitement les champignons.',avisq:'Stefania P., avis Google'};
const R=[['Nadia Modèle',['Nadia Modèle','Hugo Modèle'],'Confirmée','Payé 50 €'],['Inès Fictive',['Inès Fictive','Paul Fictif'],'Confirmée','50 €'],['Claire Exemple',['Claire Exemple','Tom Exemple'],'À confirmer','50 €'],['Lucie Démo',['Lucie Démo','Marc Démo','Anna Test'],"Liste d'attente",'80 €'],['Louis Test',['Louis Test'],'Annulée','']];
const im=(n,a='',c='')=>`<img class="${c}" src="img/${n}" alt="${a}">`;
const cut=(n,a='',c='')=>im(n+'.webp',a,c);
const LOGO='<img class="logo" src="img/logo-h.png" alt="Balade EcoLogique">';
const DIR={};
