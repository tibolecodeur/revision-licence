/* UE SI & BDD — études de cas (règles reformulées à partir des sujets de TD) */
(() => {
const U = UES.sibdd, S = U.schemas;
U.groupesCas = ['Sujets complets', 'Partie II — Premières contraintes', 'Partie I — Énoncés courts'];
const ul = a => '<ul>' + a.map(x => `<li>${x}</li>`).join('') + '</ul>';
const mld = a => '<div class="mld">' + a.join('<br>') + '</div>';
U.cas = [];
const add = c => U.cas.push(c);

/* =================== RESTAURATEUR (corrigé officiel) =================== */
S.resto = { E: {
  Diplome: { p: [0, 0], a: ['_idDiplome', 'libelle'] }, Employe: { p: [2, 0], a: ['_idEmploye', 'nom', 'prenom', 'adresse', 'telephone'] },
  Tables: { p: [3.4, 0], a: ['_idTable'] }, Service: { p: [4.7, 0.3], a: ['_idService', 'libelle'] }, Boissons: { p: [0, 1.3], a: ['_idBoisson', 'libelle', 'pxVente'] },
  TypePlat: { p: [5.3, 1.3], a: ['_idTypePlat', 'libelleType'] }, Commande: { p: [2.6, 2.1], a: ['_idCommande', 'dateCommande'] },
  Vin: { p: [0, 3], a: ['_idVin', 'cru', 'millesime', 'pxVente'] }, Plats: { p: [5, 3], a: ['_idPlat', 'nomPlat', 'prixPlat'] },
  Menu: { p: [2.6, 4], a: ['_idMenu', 'libelle', 'prix'] }, Bouteille: { p: [0, 5], a: ['_idBouteille', 'pxAchat', 'dateAchat'] },
  Viticulteur: { p: [2.4, 5], a: ['_idViticulteur', 'nom', 'prenom', 'adresse', 'telephone'] } },
  A: [
  { n: 'EstQualifie', p: [1, 0], l: [['Diplome', '0,n'], ['Employe', '0,n']] }, { n: 'Prend', p: [2, 1.1], l: [['Employe', '0,n'], ['Commande', '1,1']] },
  { n: 'Passe', p: [3.3, 1.1], l: [['Tables', '0,n'], ['Commande', '1,1']] }, { n: 'PorteSur', p: [4.4, 1.3], l: [['Service', '0,n'], ['Commande', '1,1']] },
  { n: 'ConstitueB', p: [1, 1.6], a: ['qte'], l: [['Boissons', '0,n'], ['Commande', '0,n']] }, { n: 'ConstitueV', p: [1, 2.6], a: ['qte'], l: [['Vin', '0,n'], ['Commande', '0,n']] },
  { n: 'ConstitueM', p: [2, 3.2], a: ['qte'], l: [['Menu', '0,n'], ['Commande', '0,n']] }, { n: 'ConstitueP', p: [4, 2.5], a: ['qte'], l: [['Plats', '0,n'], ['Commande', '0,n']] },
  { n: 'Assemblage', p: [4, 4], l: [['Menu', '1,n'], ['Plats', '0,n']] }, { n: 'DeType', p: [5.3, 2.2], l: [['Plats', '1,1'], ['TypePlat', '0,n']] },
  { n: 'Correspondre', p: [0, 4], l: [['Vin', '0,n'], ['Bouteille', '1,1(R)']] }, { n: 'Fournir', p: [1.2, 5], l: [['Bouteille', '1,1'], ['Viticulteur', '0,n']] }] };
add({ id: 'restaurateur', groupe: 'Sujets complets', titre: 'Le restaurateur', source: 'TD utc504 03-01', niveau: 1, officielle: true,
  pitch: 'Gestion des commandes d\'un restaurant : employés, tables, plats, menus, vins en cave.',
  regles: ul(['On gère les <b>employés</b> : nom, prénom, adresse complète, téléphone et <b>diplômes</b>.', 'Une <b>commande</b> est datée et porte sur le service du <b>midi</b> ou du <b>soir</b>.',
    'On veut savoir quelle <b>table</b> a passé la commande et quel <b>serveur</b> l\'a prise.', 'La carte propose des <b>plats</b> (entrées, plats principaux, desserts) ; les <b>menus</b> sont des assemblages de plats.',
    'La carte des <b>vins</b> : pour chaque <b>bouteille</b>, millésime, date et prix d\'achat, prix de vente (remplace l\'étiquette posée sur chaque goulot).', 'Pour chaque cru, on connaît le <b>viticulteur</b> (nom, prénom, adresse, téléphone).',
    'Les autres <b>boissons</b> (apéritifs, sodas, cafés…) : juste un libellé et un prix de vente.']),
  indices: ['« Midi ou soir » et « entrée / plat / dessert » sont des listes fermées : dans la correction, ce sont des entités <b>Service</b> et <b>TypePlat</b>.',
    'Une commande peut contenir des boissons, des vins, des plats et des menus, chacun avec une <b>quantité</b> → 4 associations porteuses de <b>qte</b>.',
    'La bouteille dépend de son vin : pense à l\'<b>identifiant relatif</b>. Le prix/date d\'achat concerne la bouteille, pas le vin.'],
  correction: `<p>MCD du corrigé (reproduit) :</p><div data-mcd="resto"></div>
  <h3>MLD déduit</h3>${mld(['Diplome(<u>idDiplome</u>, libelle)', 'Employe(<u>idEmploye</u>, nom, prenom, adresse, telephone)', 'EstQualifie(<u>#idDiplome, #idEmploye</u>)', 'Tables(<u>idTable</u>)', 'Service(<u>idService</u>, libelle)',
    'Commande(<u>idCommande</u>, dateCommande, #idEmploye, #idTable, #idService)', 'Boissons(<u>idBoisson</u>, libelle, pxVente)', 'ConstitueB(<u>#idBoisson, #idCommande</u>, qte)',
    'Vin(<u>idVin</u>, cru, millesime, pxVente)', 'ConstitueV(<u>#idVin, #idCommande</u>, qte)', 'Bouteille(<u>#idVin, idBouteille</u>, pxAchat, dateAchat, #idViticulteur)', 'Viticulteur(<u>idViticulteur</u>, nom, prenom, adresse, telephone)',
    'TypePlat(<u>idTypePlat</u>, libelleType)', 'Plats(<u>idPlat</u>, nomPlat, prixPlat, #idTypePlat)', 'Menu(<u>idMenu</u>, libelle, prix)', 'Assemblage(<u>#idMenu, #idPlat</u>)', 'ConstitueP(<u>#idPlat, #idCommande</u>, qte)', 'ConstitueM(<u>#idMenu, #idCommande</u>, qte)'])}
  <div class="box"><b>À retenir</b><p>L'exemple du ticket du corrigé (« 20 bouteilles de médoc 2003 : 12 achetées 10 € chez X, 8 achetées 12 € chez Z ») justifie l'entité Bouteille distincte du Vin.</p></div>` });

/* =================== LOCAMONTAGNE (corrigé officiel) =================== */
S.loca = { E: {
  Proprietaire: { p: [0, 0], a: ['_noProp', 'nomProp', 'adresseProp'] }, Contrat: { p: [2, 0], a: ['_noContrat', 'montantLoc', 'caution'] },
  Client: { p: [4.2, 0], a: ['_noCli', 'nomCli', 'adresseCli', 'codePostal', 'localite', 'telephone', 'noCarteBancaire'] },
  Appartement: { p: [0, 2], a: ['_noAppart', 'tarifDeBase'] }, Reservation: { p: [3, 2], a: ['_noReservation', 'dateDebut', 'dateFin', 'acompte', 'dateConfirmation'] },
  Immeuble: { p: [0, 4], a: ['_noImm', 'adresseImm'] }, TypeAppart: { p: [2, 4], a: ['_noType', 'libelleType'] }, Saison: { p: [4, 4], a: ['_codeSaison', 'libelleSaison'] } },
  A: [{ n: 'Appartient', p: [0, 1], l: [['Proprietaire', '1,n'], ['Appartement', '1,1']] }, { n: 'CorrespondA', p: [1, 1], l: [['Contrat', '0,n'], ['Appartement', '0,n']] },
  { n: 'Correspond', p: [2.6, 1], l: [['Contrat', '1,1'], ['Reservation', '0,1']] }, { n: 'Demande', p: [4, 1.1], l: [['Client', '1,n'], ['Reservation', '1,1']] },
  { n: 'EstSitue', p: [0, 3], l: [['Appartement', '1,1'], ['Immeuble', '1,n']] }, { n: 'AppartientA', p: [1, 3], l: [['Appartement', '1,1'], ['TypeAppart', '1,n']] },
  { n: 'Concerne', p: [2.6, 3], l: [['Reservation', '1,1'], ['TypeAppart', '0,n']] }, { n: 'Tarif', p: [3, 4.7], a: ['coefficient'], l: [['TypeAppart', '1,3'], ['Saison', '1,5']] }] };
add({ id: 'locamontagne', groupe: 'Sujets complets', titre: 'LocaMontagne', source: 'TD utc504 04-01', niveau: 2, officielle: true,
  pitch: 'Agence de location d\'appartements à la montagne : réservations, contrats, tarifs par saison.',
  regles: ul(['L\'agence gère des <b>appartements</b> (numéro, tarif de base) appartenant à des <b>propriétaires</b> (numéro, nom, adresse), situés dans des <b>immeubles</b> (numéro, adresse, CP, localité).',
    'Le prix dépend du <b>type d\'appartement</b> (5 types : numéro, libellé) et de la <b>saison</b> (3 saisons : code, libellé, dates de début/fin mises à jour chaque année) : le couple donne un <b>coefficient</b> appliqué au tarif de base.',
    'Un <b>client</b> (n°, nom, adresse, CP, localité, téléphone, n° de carte) <b>réserve</b> en donnant ses dates de séjour et le <b>type</b> d\'appartement voulu.',
    'L\'agence renvoie un n° de réservation, le montant de l\'acompte et une date limite de confirmation.', 'Sous 7 jours, contrat signé + acompte → la location est <b>confirmée</b>, sinon annulée : certaines réservations n\'aboutissent jamais à un <b>contrat</b>.',
    'Le contrat (n° unique) récapitule l\'appartement, son type, la réservation, le client, le coefficient ; il précise le montant de la location et de la caution.']),
  indices: ['Le coefficient dépend du couple (type, saison) → c\'est un <b>attribut d\'association</b> entre TypeAppart et Saison.', 'On réserve un <b>type</b>, pas un appartement précis ; l\'appartement n\'apparaît qu\'au contrat.',
    'Réservation → Contrat : « il existe des réservations sans contrat » → <b>0,1</b> côté Réservation.', 'Les infos du contrat (client, type, coefficient) sont retrouvables via les associations : ne les recopie pas (redondance).'],
  correction: `<div data-mcd="loca"></div>
  <div class="box warn"><b>Remarques sur le corrigé</b><p>Le corrigé affiche <b>0,n / 0,n</b> sur <i>CorrespondA</i> ; on peut discuter un <b>1,1</b> côté Contrat (un contrat porte sur un seul appartement), ce qui transformerait l'association en clé étrangère. Les cardinalités <b>1,3 / 1,5</b> de <i>Tarif</i> traduisent « 5 types et 3 saisons ». Les dates de début/fin de saison de l'énoncé ne figurent pas sur le schéma : pense à les ajouter dans Saison.</p></div>
  <h3>MLD déduit (avec CorrespondA en 1,1 côté Contrat)</h3>${mld(['Proprietaire(<u>noProp</u>, nomProp, adresseProp)', 'Immeuble(<u>noImm</u>, adresseImm, codePostal, localite)', 'TypeAppart(<u>noType</u>, libelleType)',
    'Appartement(<u>noAppart</u>, tarifDeBase, #noProp, #noImm, #noType)', 'Saison(<u>codeSaison</u>, libelleSaison, dateDebut, dateFin)', 'Tarif(<u>#noType, #codeSaison</u>, coefficient)',
    'Client(<u>noCli</u>, nomCli, adresseCli, codePostal, localite, telephone, noCarteBancaire)', 'Reservation(<u>noReservation</u>, dateDebut, dateFin, acompte, dateConfirmation, #noCli, #noType)',
    'Contrat(<u>noContrat</u>, montantLoc, caution, #noReservation UNIQUE, #noAppart)'])}` });

/* =================== MÉDIATHÈQUE =================== */
S.media = { E: {
  Livre: { p: [1, 0], a: ['_codeLivre', 'titre', 'isbn', 'dateParution', 'dateAchat'] }, Papier: { p: [0, 1.6], a: ['etat'] }, Numerique: { p: [2, 1.6], a: ['dateDebutAcces', 'dateFinAcces'] },
  Emprunt: { p: [0, 3.2], a: ['_codeEmprunt', 'dateEmprunt', 'dateRetour'] }, Adherent: { p: [2, 3.6], a: ['_codeAdherent', 'nom', 'prenom', 'adresse', 'telephone', 'mail', 'dateNaissance', 'dateAdhesion', 'dateEmissionCarte'] },
  '(Date)': { p: [3.5, 1.6], a: ['_dateChargement'] } },
  H: [{ t: 'XT', p: [1, 0.9], mere: 'Livre', filles: ['Papier', 'Numerique'] }],
  A: [{ n: 'Concerne', p: [0, 2.4], l: [['Emprunt', '1,1'], ['Papier', '0,n']] }, { n: 'Effectue', p: [1, 3.4], l: [['Adherent', '0,n'], ['Emprunt', '1,1']] },
  { n: 'Telecharge', p: [2.7, 2.5], l: [['Adherent', '0,n'], ['Numerique', '0,n'], ['(Date)', '0,n']] }, { n: 'EstReferentDe', p: [3.5, 3.6], l: [['Adherent', '0,n', 'référent'], ['Adherent', '0,1', 'mineur']] }] };
add({ id: 'mediatheque', groupe: 'Sujets complets', titre: 'Médiathèque de Cholet', source: 'Sujet médiathèque', niveau: 2, officielle: false,
  pitch: 'Fonds documentaire : livres papier et numériques, adhérents, emprunts, téléchargements.',
  regles: ul(['Un <b>livre</b> a un code (classification Dewey + rang d\'arrivée), un titre, un ISBN, une date de parution et une date d\'achat.', 'Un livre est soit un <b>exemplaire papier</b> (état : neuf, bon état, usagé — mis à jour au retour), soit <b>numérisé</b> (dates de début et de fin d\'accès au téléchargement).',
    'Quand un adhérent <b>télécharge</b> un livre numérisé, on enregistre la date de chargement.', 'Un <b>adhérent</b> : code (rang d\'inscription), nom, prénom, adresse, téléphone, mail, date de naissance, date d\'adhésion. Un <b>mineur</b> est rattaché à un adulte <b>référent</b>. La carte est valable un an à partir de son émission.',
    'Chaque sortie de livre est un <b>emprunt</b> (code, date d\'emprunt) ; un prêt dure 1 mois.', 'Traitements attendus : enregistrer livres/adhérents/emprunts, consulter les livres disponibles, lister chaque jour les emprunts non rendus 2 jours avant la date limite, recherche multicritère sur les adhérents.']),
  indices: ['Papier / numérique : c\'est un <b>héritage</b>, et un livre est forcément l\'un des deux, jamais les deux → <b>XT</b>.', 'Le référent est lui-même un adhérent → <b>association réflexive asymétrique</b>.',
    'La date limite de retour = date d\'emprunt + 1 mois : c\'est un <b>attribut calculé</b>, on ne le stocke pas. Mais il faut une <b>date de retour effective</b> pour savoir si le livre est rendu (cas d\'utilisation « emprunts non restitués »).', 'Un adhérent peut télécharger le même livre plusieurs fois → la date doit faire partie de l\'identifiant : <b>entité fictive (Date)</b>.'],
  correction: `<div data-mcd="media"></div>${mld(['Livre(<u>codeLivre</u>, titre, isbn, dateParution, dateAchat)', 'Papier(<u>#codeLivre</u>, etat)', 'Numerique(<u>#codeLivre</u>, dateDebutAcces, dateFinAcces)',
    'Adherent(<u>codeAdherent</u>, nom, prenom, adresse, telephone, mail, dateNaissance, dateAdhesion, dateEmissionCarte, #codeAdherentReferent)', 'Emprunt(<u>codeEmprunt</u>, dateEmprunt, dateRetour, #codeAdherent, #codeLivre)',
    'Telecharge(<u>#codeAdherent, #codeLivre, dateChargement</u>)'])}
  <div class="box"><b>Points de vigilance</b><p>« Livres disponibles » = papier sans emprunt en cours (dateRetour NULL). La FK <code>#codeLivre</code> d'Emprunt doit pointer vers <b>Papier</b> (contrainte). « Mineur » se calcule avec la date de naissance : pas d'attribut booléen.</p></div>` });

/* =================== LES PERSONNELS =================== */
S.perso = { E: {
  Categorie: { p: [0, 0], a: ['_codeCategorie', 'libelle'] }, Personnel: { p: [2, 0], a: ['_numPersonnel', 'nom', 'prenom', 'adresse', 'codePostal', 'localite', 'telephone'] },
  Titulaire: { p: [1, 2], a: ['dateEmbauche', 'salaireAnnuel'] }, Interimaire: { p: [3.4, 2], a: ['tauxHoraire', 'typeContrat'] },
  Service: { p: [0, 3.8], a: ['_numService', 'nomService'] }, Projet: { p: [2, 3.8], a: ['_codeProjet', 'nomProjet', 'budget'] },
  Agence: { p: [4.6, 1], a: ['_numAgence', 'nom', 'adresse', 'codePostal', 'localite', 'telephone'] }, Machine: { p: [3.2, 3.8], a: ['_numMachine', 'designation'] }, Stage: { p: [4.6, 3.8], a: ['_numStage', 'nom', 'duree'] } },
  H: [{ t: 'XT', p: [2, 1.2], mere: 'Personnel', filles: ['Titulaire', 'Interimaire'] }],
  A: [{ n: 'Appartient', p: [1, 0], l: [['Personnel', '1,1'], ['Categorie', '1,n']] },
  { n: 'EstMembre', p: [0, 2.6], l: [['Titulaire', '1,1'], ['Service', '1,n']] }, { n: 'Dirige', p: [0.6, 3.2], l: [['Titulaire', '0,1'], ['Service', '1,1']] },
  { n: 'Participe', p: [1.3, 3], a: ['dateDebut', 'dateFin', 'prime'], l: [['Titulaire', '0,n'], ['Projet', '1,n']] }, { n: 'EstChef', p: [2, 2.9], l: [['Titulaire', '0,n'], ['Projet', '1,1']] },
  { n: 'Depend', p: [4.4, 2], l: [['Interimaire', '1,1'], ['Agence', '0,n']] }, { n: 'TravailleSur', p: [3.2, 3], l: [['Interimaire', '0,n'], ['Machine', '0,n']] }, { n: 'Suit', p: [4.2, 3], l: [['Interimaire', '0,n'], ['Stage', '0,n']] }],
  C: [{ t: 'I', p: [0.2, 3.2], l: ['Dirige', 'EstMembre'] }, { t: 'I', p: [1.65, 2.5], l: ['EstChef', 'Participe'] }, { t: 'X', p: [1, 3.6], l: ['Dirige', 'EstChef'] }, { t: 'I', p: [3.7, 2.7], l: ['TravailleSur', 'Suit'] }] };
add({ id: 'personnels', groupe: 'Sujets complets', titre: 'Les personnels', source: 'Sujet « Les personnels »', niveau: 3, officielle: false,
  pitch: 'Titulaires et intérimaires, services, projets, agences d\'intérim, machines et stages : beaucoup de contraintes.',
  regles: ul(['Un <b>personnel</b> : numéro, nom, prénom, adresse, CP, localité, téléphone. Il est soit <b>titulaire</b> (date d\'embauche, salaire annuel), soit <b>intérimaire</b> (taux horaire, type de contrat).',
    'Chaque personnel a une <b>catégorie professionnelle</b> (code, libellé) ; <b>toutes</b> les catégories sont utilisées.', 'Un titulaire est rattaché à <b>un seul service</b> (numéro, nom). Un service est <b>dirigé</b> par un personnel qui doit en être <b>membre</b>.',
    'Les titulaires participent à des <b>projets</b> (code, nom, budget) : dates de début/fin et prime pour chaque participation.', 'Chaque projet a un <b>chef</b> qui doit <b>participer</b> au projet et qui <b>ne peut pas être chef de service</b>. Un personnel peut être chef de plusieurs projets.',
    'Un intérimaire dépend d\'une <b>agence</b> (numéro, nom, adresse, CP, localité, téléphone).', 'Certains intérimaires travaillent sur des <b>machines</b> (numéro, désignation) ; dans ce cas ils doivent <b>obligatoirement</b> suivre un <b>stage</b> (numéro, nom, durée).']),
  indices: ['Titulaire / intérimaire : héritage avec partition <b>XT</b>.', '« Le directeur doit être membre du service » et « le chef de projet doit participer au projet » : deux <b>inclusions</b>.', '« Le chef de projet ne peut pas être chef de service » : une <b>exclusion</b> entre Dirige et EstChef (pivot : Titulaire).', '« S\'il travaille sur une machine, il doit suivre un stage » : inclusion de TravailleSur dans Suit (pivot : Intérimaire).'],
  correction: `<div data-mcd="perso"></div>${mld(['Categorie(<u>codeCategorie</u>, libelle)', 'Personnel(<u>numPersonnel</u>, nom, prenom, adresse, codePostal, localite, telephone, #codeCategorie)', 'Service(<u>numService</u>, nomService, #numDirecteur UNIQUE)',
    'Titulaire(<u>#numPersonnel</u>, dateEmbauche, salaireAnnuel, #numService)', 'Projet(<u>codeProjet</u>, nomProjet, budget, #numChef)', 'Participe(<u>#numPersonnel, #codeProjet</u>, dateDebut, dateFin, prime)',
    'Agence(<u>numAgence</u>, nom, adresse, codePostal, localite, telephone)', 'Interimaire(<u>#numPersonnel</u>, tauxHoraire, typeContrat, #numAgence)', 'Machine(<u>numMachine</u>, designation)', 'Stage(<u>numStage</u>, nom, duree)',
    'TravailleSur(<u>#numPersonnel, #numMachine</u>)', 'Suit(<u>#numPersonnel, #numStage</u>)'])}
  <div class="box warn"><b>À programmer au MPD</b><p>Les 3 inclusions et l'exclusion ne se traduisent pas au MLD : triggers (ex. avant INSERT dans Projet, vérifier que le chef est dans Participe et ne dirige aucun service).</p></div>` });

/* =================== COMPAGNIE AÉRIENNE =================== */
S.aero = { E: {
  TypeAvion: { p: [0, 0], a: ['_codeType', 'libelle', 'nbPlacesAffaire', 'nbPlacesNormale'] }, Avion: { p: [0, 1.6], a: ['_idAvion', 'nom', 'nbHeuresVol'] },
  Equipage: { p: [2, 0], a: ['_numEquipage'] }, Navigant: { p: [5.6, 0.9], a: ['_idNavigant', 'nom', 'prenom', 'dateEmbauche'] }, Cabine: { p: [4, 0], a: [] }, Pilotage: { p: [4, 1.8], a: [] },
  Depart: { p: [1.4, 2.6], a: ['_numDepart', 'dateDepart', 'caracTechniques', 'planVol', 'meteo'] }, Vol: { p: [1.4, 4.3], a: ['_numVol', 'jourSemaine', 'heureDepart', 'heureArrivee'] },
  Liaison: { p: [3.2, 4.6], a: ['_numLiaison'] }, Aeroport: { p: [5, 3.4], a: ['_codeAeroport', 'nom'] }, Piste: { p: [6.3, 2.4], a: ['_numPiste', 'longueur', 'orientation'] }, Ville: { p: [6.3, 4.6], a: ['_numVille', 'nom'] },
  Reservation: { p: [0, 4.3], a: ['_numReservation', 'dateReservation', 'acompte', 'nbPlacesAffaire', 'nbPlacesNormale', 'confirmee'] },
  Client: { p: [0, 6], a: ['_numClient', 'nom', 'prenom', 'adresse', 'codePostal', 'localite', 'pays', 'telephone', 'refBancaires', 'dateNaissance'] }, Voyageur: { p: [1.7, 6], a: ['_numVoyageur', 'nom', 'prenom', 'dateNaissance'] } },
  H: [{ t: 'XT', p: [4.8, 0.9], mere: 'Navigant', filles: ['Cabine', 'Pilotage'] }],
  A: [{ n: 'EstDe', p: [0, 0.8], l: [['Avion', '1,1'], ['TypeAvion', '0,n']] }, { n: 'FormePour', p: [1, 0], l: [['Equipage', '1,1'], ['TypeAvion', '0,n']] },
  { n: 'CompCabine', p: [3, 0], l: [['Cabine', '1,n'], ['Equipage', '3,6']] }, { n: 'CompPilotage', p: [3, 1.1], l: [['Pilotage', '1,n'], ['Equipage', '2,3']] }, { n: 'Commandant', p: [3, 2.2], l: [['Pilotage', '0,n'], ['Equipage', '1,1']] },
  { n: 'EffectueAvec', p: [0.5, 2.3], l: [['Depart', '1,1'], ['Avion', '0,n']] }, { n: 'AssurePar', p: [1.8, 1.3], l: [['Depart', '1,1'], ['Equipage', '0,n']] }, { n: 'DuVol', p: [1.4, 3.5], l: [['Depart', '1,1'], ['Vol', '0,n']] },
  { n: 'Realise', p: [2.4, 4.3], l: [['Vol', '1,1'], ['Liaison', '1,n']] }, { n: 'Escale', p: [3.2, 3.4], a: ['numOrdre', 'heureArrivee', 'heureDepart', 'technique'], l: [['Vol', '0,n'], ['Aeroport', '0,n']] },
  { n: 'PartDe', p: [4.1, 3.7], l: [['Liaison', '1,1'], ['Aeroport', '0,n']] }, { n: 'ArriveA', p: [4.4, 4.6], l: [['Liaison', '1,1'], ['Aeroport', '0,n']] },
  { n: 'Possede', p: [6.3, 3.3], l: [['Piste', '1,1(R)'], ['Aeroport', '1,n']] }, { n: 'Proche', p: [5.6, 4.3], l: [['Aeroport', '1,1'], ['Ville', '1,n']] },
  { n: 'Pour', p: [0.4, 3.4], l: [['Reservation', '1,1'], ['Depart', '0,n']] }, { n: 'Effectue', p: [0, 5.2], l: [['Reservation', '1,1'], ['Client', '0,n']] }, { n: 'Voyage', p: [1, 5.2], l: [['Reservation', '0,n'], ['Voyageur', '1,n']] }],
  C: [{ t: 'I', p: [3.6, 1.6], l: ['Commandant', 'CompPilotage'] }] };
add({ id: 'aerien', groupe: 'Sujets complets', titre: 'Compagnie aérienne', source: 'Sujet Comp_Aer', niveau: 3, officielle: false,
  pitch: 'Avions, liaisons, vols, escales, départs, équipages et réservations : le gros sujet de synthèse.',
  regles: ul(['Un <b>avion</b> (id, nom, heures de vol) est d\'un <b>type</b> (A320, B747…) qui fixe le nombre de places en classe affaire et normale.', 'Une <b>liaison</b> (n°) relie un aéroport de <b>départ</b> et un aéroport d\'<b>arrivée</b>, forcément différents.',
    'Un <b>aéroport</b> (code, nom) possède des <b>pistes</b> (longueur, orientation) et est proche d\'une <b>ville</b> (n°, nom) ; on ne gère que les villes ayant un aéroport.', 'Un <b>vol</b> réalise une liaison ; une liaison peut être réalisée par plusieurs vols. Pour un vol : jour de la semaine, heures de départ et d\'arrivée.',
    'Un vol peut faire des <b>escales</b> : n° d\'ordre, heures d\'arrivée et de départ, indicateur d\'escale technique.', 'Un vol donne lieu à des <b>départs</b> (un par date) identifiés par un n° unique : caractéristiques techniques, plan de vol, météo. Chaque départ utilise un <b>avion</b> et un <b>équipage</b>.',
    'Un <b>équipage</b> (n°) est formé pour un type d\'avion : 3 à 6 personnels de <b>cabine</b> et 2 à 3 de <b>pilotage</b> (catégories exclusives). Un pilote joue le rôle de <b>commandant de bord</b>.', 'Un <b>personnel navigant</b> : identifiant, nom, prénom, date d\'embauche.',
    'Une <b>réservation</b> (n°, date, acompte, nombre de places par classe, confirmation) est faite par un <b>client</b> (qui paie) pour un départ. Si elle concerne d\'autres personnes, on enregistre chaque <b>voyageur</b> (n°, nom, prénom, date de naissance).']),
  indices: ['L\'escale est un aéroport sur l\'itinéraire d\'un vol, avec des données propres → association Vol–Aéroport porteuse d\'attributs.', 'Départ et arrivée d\'une liaison : <b>double association</b> Liaison–Aéroport. « Pas le même aéroport » : contrainte CHECK au MPD.',
    'Cabine / pilotage : <b>héritage XT</b>. Les bornes « 3 à 6 » et « 2 à 3 » sont des cardinalités côté Équipage.', 'Le commandant doit faire partie des pilotes de l\'équipage : <b>inclusion</b>.', 'Le départ est relatif au vol et à la date ; ici il a un n° unique, donc une entité avec une date suffit.'],
  correction: `<div data-mcd="aero"></div>${mld(['TypeAvion(<u>codeType</u>, libelle, nbPlacesAffaire, nbPlacesNormale)', 'Avion(<u>idAvion</u>, nom, nbHeuresVol, #codeType)', 'Equipage(<u>numEquipage</u>, #codeType, #idCommandant)',
    'Navigant(<u>idNavigant</u>, nom, prenom, dateEmbauche)', 'Cabine(<u>#idNavigant</u>)', 'Pilotage(<u>#idNavigant</u>)', 'CompCabine(<u>#idNavigant, #numEquipage</u>)', 'CompPilotage(<u>#idNavigant, #numEquipage</u>)',
    'Ville(<u>numVille</u>, nom)', 'Aeroport(<u>codeAeroport</u>, nom, #numVille)', 'Piste(<u>#codeAeroport, numPiste</u>, longueur, orientation)', 'Liaison(<u>numLiaison</u>, #codeAeroportDepart, #codeAeroportArrivee)',
    'Vol(<u>numVol</u>, jourSemaine, heureDepart, heureArrivee, #numLiaison)', 'Escale(<u>#numVol, #codeAeroport</u>, numOrdre, heureArrivee, heureDepart, technique)',
    'Depart(<u>numDepart</u>, dateDepart, caracTechniques, planVol, meteo, #numVol, #idAvion, #numEquipage)', 'Client(<u>numClient</u>, nom, prenom, adresse, codePostal, localite, pays, telephone, refBancaires, dateNaissance)',
    'Reservation(<u>numReservation</u>, dateReservation, acompte, nbPlacesAffaire, nbPlacesNormale, confirmee, #numDepart, #numClient)', 'Voyageur(<u>numVoyageur</u>, nom, prenom, dateNaissance)', 'Voyage(<u>#numReservation, #numVoyageur</u>)'])}
  <div class="box warn"><b>Contraintes à programmer</b><p>Départ ≠ arrivée (CHECK) ; 3–6 cabine et 2–3 pilotes par équipage ; commandant ∈ pilotes de l'équipage ; type de l'avion du départ = type de l'équipage. Le « numéro d'embarquement » de l'énoncé dépend du départ et du passager, pas du client : à discuter.</p></div>` });

/* =================== AGROCLIC =================== */
S.agro = { E: {
  Producteur: { p: [0, 0], a: ['_idProducteur', 'nom', 'telephone', 'mail'] }, Distributeur: { p: [2.4, 0], a: ['_idDistributeur', 'adresse', 'codePostal', 'ville', 'departement', 'latitude', 'longitude'] },
  Casier: { p: [2.4, 2], a: ['_numCasier'] }, Produit: { p: [0, 2], a: ['_idProduit', 'libelle', 'description', 'prixActuel', 'stock'] },
  Client: { p: [0, 4], a: ['_idClient', 'nom', 'prenom', 'mail', 'telephone', 'adherent'] }, Commande: { p: [2.4, 4], a: ['_idCommande', 'dateCommande', 'dateRetrait', 'plageHoraire', 'payeEnLigne', 'statut'] } },
  A: [{ n: 'Candidate', p: [1.2, -0.3], a: ['dateDepot', 'retenue'], l: [['Producteur', '0,n'], ['Distributeur', '0,n']] }, { n: 'Comporte', p: [2.4, 1], l: [['Casier', '1,1(R)'], ['Distributeur', '1,n']] },
  { n: 'Loue', p: [1.2, 0.9], a: ['annee', 'forfait'], l: [['Producteur', '0,n'], ['Casier', '0,n']] }, { n: 'Propose', p: [0, 1], l: [['Produit', '1,1'], ['Producteur', '0,n']] },
  { n: 'Contient', p: [1.2, 2], a: ['quantite'], l: [['Casier', '0,n'], ['Produit', '0,n']] }, { n: 'Passe', p: [1.2, 4], l: [['Client', '0,n'], ['Commande', '1,1']] },
  { n: 'Comprend', p: [1.2, 3], a: ['quantite', 'prixUnitaire'], l: [['Commande', '1,n'], ['Produit', '0,n']] }, { n: 'RetireeDans', p: [3.4, 3], l: [['Commande', '0,n'], ['Casier', '0,n']] }] };
add({ id: 'agroclic', groupe: 'Sujets complets', titre: 'AgroClic', source: 'Activity — Sujet AgroClick', niveau: 2, officielle: false,
  pitch: 'Distributeurs automatiques de produits fermiers et « Click and Case Collect ».',
  regles: ul(['La Chambre d\'Agriculture installe des <b>distributeurs</b> (emplacement choisi après étude de marché) et lance des <b>appels à candidature</b> auprès des <b>producteurs</b>.', 'Les candidatures retenues <b>louent des casiers</b> du distributeur ; un <b>forfait annuel</b> dépend du nombre de casiers loués. Tous les casiers doivent être approvisionnés.',
    'Chaque producteur gère sur le portail son catalogue de <b>produits</b>, ses stocks et ses prix (variables selon les saisons) ; il est notifié (SMS/mail) quand un casier est à réapprovisionner ou qu\'un panier est commandé.', 'Les consommateurs cherchent un distributeur par localisation, produits ou département.',
    'Les <b>clients adhérents</b> peuvent composer un <b>panier en ligne</b> (Click and Case Collect) en choisissant la date et la plage horaire de retrait ; paiement en ligne ou au distributeur.', 'Une fois la commande livrée, le client reçoit les <b>numéros des casiers</b> concernés.']),
  indices: ['Le casier n\'a de sens que dans son distributeur → <b>identifiant relatif</b>.', 'Candidature et location sont deux choses différentes : on candidate pour un distributeur, on loue des casiers.',
    'Le prix change avec les saisons : pour ne pas modifier les anciennes commandes, copie le prix dans la ligne de commande (<b>historisation</b>).', 'Seuls les adhérents commandent en ligne : contrainte (attribut adhérent, ou héritage Client / Adhérent).'],
  correction: `<div data-mcd="agro"></div>${mld(['Producteur(<u>idProducteur</u>, nom, telephone, mail)', 'Distributeur(<u>idDistributeur</u>, adresse, codePostal, ville, departement, latitude, longitude)', 'Candidate(<u>#idProducteur, #idDistributeur</u>, dateDepot, retenue)',
    'Casier(<u>#idDistributeur, numCasier</u>)', 'Loue(<u>#idProducteur, #idDistributeur, #numCasier</u>, annee, forfait)', 'Produit(<u>idProduit</u>, libelle, description, prixActuel, stock, #idProducteur)', 'Contient(<u>#idDistributeur, #numCasier, #idProduit</u>, quantite)',
    'Client(<u>idClient</u>, nom, prenom, mail, telephone, adherent)', 'Commande(<u>idCommande</u>, dateCommande, dateRetrait, plageHoraire, payeEnLigne, statut, #idClient)', 'Comprend(<u>#idCommande, #idProduit</u>, quantite, prixUnitaire)', 'RetireeDans(<u>#idCommande, #idDistributeur, #numCasier</u>)'])}
  <div class="box"><b>Variantes acceptables</b><p>Le forfait peut être calculé (nombre de casiers × tarif) plutôt que stocké ; la location peut porter une période (date début/fin) au lieu de l'année ; les notifications peuvent devenir une entité si on veut les historiser.</p></div>` });

/* =================== SIGEANSUD (corrigé officiel) =================== */
S.sigean = { E: {
  Soignant: { p: [0, 0], a: ['_matricule', 'nom', 'prenom', 'adresse', 'telephone'] }, Espece: { p: [2, 0], a: ['_codeEspece', 'libelle'] },
  MenuType: { p: [0, 1.6], a: ['_codeMenu', 'libelleAliment', 'qteRecommandee'] }, Animal: { p: [2, 2.2], a: ['_nomBapteme', 'sexe', 'dateNaissance', 'dateDeces'] },
  Enclos: { p: [4.2, 1.6], a: ['_codeEnclos', 'nom', 'superficie'] }, Objet: { p: [4.2, 3.6], a: ['_codeObjet', 'nomObjet'] }, Prete: { p: [3.5, 4.8], a: [] }, Achete: { p: [4.9, 4.8], a: [] },
  '(DateHeure)': { p: [0, 3.4], a: ['_dateHeureRepas'] }, '(Periode)': { p: [3, 3.4], a: ['_dateDebut'] } },
  H: [{ t: 'XT', p: [4.2, 4.3], mere: 'Objet', filles: ['Prete', 'Achete'] }],
  A: [{ n: 'PrendreSoin', p: [1, 0], l: [['Soignant', '1,3'], ['Espece', '0,n']] }, { n: 'Cohabiter', p: [3.2, 0], l: [['Espece', '0,n'], ['Espece', '0,n']] },
  { n: 'Specifique', p: [1, 1], l: [['MenuType', '1,1'], ['Espece', '0,n']] }, { n: 'Appartenir', p: [2, 1.1], l: [['Animal', '1,1(R)'], ['Espece', '0,n']] },
  { n: 'PouvoirVivre', p: [3.2, 1], l: [['Espece', '0,n'], ['Enclos', '1,n']] }, { n: 'Recevoir', p: [1, 2.6], a: ['qteReelle'], l: [['Animal', '0,n'], ['MenuType', '0,n'], ['(DateHeure)', '0,n']] },
  { n: 'Occuper', p: [3.2, 2.5], a: ['enCours'], l: [['Animal', '0,n'], ['Enclos', '0,n'], ['(Periode)', '0,n']] }, { n: 'Parents', p: [1.6, 3.5], l: [['Animal', '0,n', 'parent'], ['Animal', '0,2', 'enfant']] },
  { n: 'Contenir', p: [4.2, 2.6], a: ['qteObjet'], l: [['Enclos', '0,n'], ['Objet', '0,n']] }],
  C: [{ t: 'CIF', p: [3.8, 2.1], l: ['Occuper', 'Enclos'] }, { t: 'CIF', p: [0.5, 2.15], l: ['Recevoir', 'MenuType'] }, { t: 'I', p: [2.7, 1.6], l: ['PouvoirVivre', 'Occuper', 'Appartenir'] }, { t: 'I', p: [1.45, 1.6], l: ['Specifique', 'Recevoir', 'Appartenir'] }] };
add({ id: 'sigeansud', groupe: 'Sujets complets', titre: 'SigeanSud (parc animalier)', source: 'TD utc504 05-03 + correction 06-01', niveau: 3, officielle: true,
  pitch: 'Animaux, espèces, enclos, objets, repas, soignants : CIF, inclusions, partition, réflexives.',
  regles: ul(['Chaque <b>animal</b> reçoit un <b>nom de baptême</b> unique <b>au sein de son espèce</b> (jamais réutilisé, même après décès) : LEO le lion, TITI le canari, TITI le ouistiti. On connaît son sexe (reproduction).',
    'Un <b>enclos</b> a un code, un nom et une superficie. Pour chaque enclos on définit les <b>espèces qu\'il accepte</b>, et on connaît les espèces qui peuvent <b>cohabiter</b>.', 'On garde la <b>trace des passages</b> d\'un animal dans les enclos. Un animal ne peut occuper qu\'un enclos qui accepte son espèce.',
    'Les enclos contiennent des <b>objets</b> par catégorie (échelles, bassins, ballons…) : on veut le nombre par catégorie et par enclos. Une catégorie est soit entièrement <b>prêtée</b>, soit entièrement <b>achetée</b>.',
    'Chaque animal reçoit des <b>repas</b> selon un <b>menu type</b> propre à son espèce (quantité recommandée) ; on note date-heure et quantité réellement distribuée.', 'Les <b>soignants</b> (matricule, nom, prénom, adresse, téléphone) sont spécialisés dans des espèces, <b>jamais plus de 3</b>.']),
  indices: ['« Nom unique au sein de l\'espèce » → <b>identifiant relatif</b> Animal 1,1(R) Espèce.', 'Cohabitation entre espèces → <b>réflexive symétrique</b> sur Espèce. Liens de parenté → réflexive sur Animal.',
    'Occupation : ternaire Animal – Période – Enclos ; un animal à une date donnée n\'est que dans un enclos → <b>CIF</b> vers Enclos.', '« Il faut que l\'enclos accepte l\'espèce » et « le menu doit être celui de son espèce » → deux <b>inclusions</b> (deux « espaces fermés » dans le MCD).',
    'Objets prêtés / achetés jamais mélangés → <b>partition XT</b>.'],
  correction: `<p>MCD reconstitué à partir de la correction (MLD officiel ci-dessous) :</p><div data-mcd="sigean"></div>
  <h3>MLD officiel</h3>${mld(['ESPECE(<u>codeEspece</u>, libelle)', 'ANIMAL(<u>#codeEspece, nomBapteme</u>, sexe, dateNaissance, dateDeces)', 'ENCLOS(<u>codeEnclos</u>, nom, superficie)', 'OBJET(<u>codeObjet</u>, nomObjet)', 'PRETE(<u>#codeObjet</u>)', 'ACHETE(<u>#codeObjet</u>)',
    'MENUTYPE(<u>codeMenu</u>, libelleAliment, qteRecommandee, #codeEspece)', 'SOIGNANT(<u>matricule</u>, nom, prenom, tel)', 'cohabiter(<u>#codeEspece, #codeEspece_1</u>)', 'animalOccuperEnclos(<u>#(codeEspece, nomBapteme), dateDebut</u>, enCours, #codeEnclos)',
    'especePouvoirVivreEnclos(<u>#codeEspece, #codeEnclos</u>)', 'animalRecevoirMenu(<u>#(codeEspece, nomBapteme), dateHeureManger</u>, qteReelle, #codeMenu)', 'prendreSoin(<u>#codeEspece, #matricule</u>)',
    'parents(<u>#(codeEspece, nomBapteme)_enfant, #(codeEspece, nomBapteme)_parent</u>)', 'contenir(<u>#codeEnclos, #codeObjet</u>, qteObjet)'])}
  <div class="box"><b>Explications de la correction</b><p><b>CIF sur l'occupation</b> : on ne gère que le <b>début</b> de période (le changement d'enclos) et on ajoute un booléen <b>enCours</b> (passe à 0 à la mort de l'animal). <b>CIF sur les repas</b> : un animal ne mange qu'un menu à une date-heure précise. Les entités fictives Période et DateHeure <b>ne deviennent pas des tables</b>.</p>
  <p><b>Triggers à programmer</b> : les deux inclusions, la partition prêté/acheté et la limite de 3 espèces par soignant.</p></div>` });

/* =================== PARTIE II =================== */
S.hopital = { E: {
  Patient: { p: [0, 1], a: ['_numDossier', 'nom', 'prenom', 'dateNaissance'] }, '(DateEntree)': { p: [1, 0], a: ['_dateEntree'] }, Chambre: { p: [2, 1], a: ['_numChambre', 'nbLits'] },
  Service: { p: [2, 3], a: ['_codeService', 'nom', 'etage'] }, Medecin: { p: [4.2, 3], a: ['_matricule', 'nom', 'specialite'] }, '(Jour)': { p: [3.1, 4.4], a: ['_jour'] } },
  A: [{ n: 'Hospitalise', p: [1, 1], a: ['dateSortiePrevue'], l: [['Patient', '0,n'], ['(DateEntree)', '0,n'], ['Chambre', '0,n']] }, { n: 'Communique', p: [3.3, 0.6], l: [['Chambre', '0,n'], ['Chambre', '0,n']] },
  { n: 'Situee', p: [2, 2], l: [['Chambre', '1,1(R)'], ['Service', '1,n']] }, { n: 'EstRattache', p: [3.1, 2.4], l: [['Medecin', '1,n'], ['Service', '1,n']] },
  { n: 'EstDeGarde', p: [3.1, 3.6], l: [['Medecin', '0,n'], ['Service', '0,n'], ['(Jour)', '0,n']] }, { n: 'Encadre', p: [5.3, 3], l: [['Medecin', '0,n', 'référent'], ['Medecin', '0,1', 'débutant']] }],
  C: [{ t: 'CIF', p: [1.6, 0.4], l: ['Hospitalise', 'Chambre'] }, { t: 'CIF', p: [2.4, 4.2], l: ['EstDeGarde', 'Medecin'] }, { t: 'I', p: [3.1, 3], l: ['EstRattache', 'EstDeGarde'] }] };
add({ id: 'hopital', groupe: 'Partie II — Premières contraintes', titre: 'Centre hospitalier', source: 'Activity Modélisation — Partie II.1', niveau: 2, officielle: false,
  pitch: 'Services, chambres numérotées par service, médecins de garde, hospitalisations.',
  regles: ul(['Un <b>service</b> : code, nom, étage. Les <b>chambres</b> sont numérotées <b>à l\'intérieur</b> de chaque service ; on connaît le nombre de lits. Certaines chambres <b>communiquent</b> entre elles.',
    'Un <b>médecin</b> : matricule, nom, spécialité ; rattaché à un ou plusieurs services. Un débutant est encadré par un <b>médecin référent</b> (qui peut en encadrer plusieurs).', 'Chaque jour, chaque service a un <b>unique médecin de garde</b>, qui doit être <b>rattaché</b> à ce service.',
    'Un <b>patient</b> : n° de dossier, nom, prénom, date de naissance ; il peut être hospitalisé plusieurs fois. Pour une hospitalisation : chambre, date d\'entrée, date de sortie prévue. Pour une date d\'entrée donnée, une seule chambre.']),
  indices: ['Chambre 12 de cardio ≠ chambre 12 de pédiatrie → <b>identifiant relatif</b>.', 'Chambres qui communiquent → <b>réflexive symétrique</b> ; référent → <b>réflexive asymétrique</b> (0,1 côté encadré).', 'Garde : ternaire Médecin – Service – (Jour) + <b>CIF</b> (un service et un jour → un seul médecin) + <b>inclusion</b> dans EstRattache.', 'Hospitalisation : ternaire Patient – (DateEntrée) – Chambre + CIF vers Chambre.'],
  correction: `<div data-mcd="hopital"></div>${mld(['Service(<u>codeService</u>, nom, etage)', 'Chambre(<u>#codeService, numChambre</u>, nbLits)', 'Communique(<u>#(codeService, numChambre)_1, #(codeService, numChambre)_2</u>)',
    'Medecin(<u>matricule</u>, nom, specialite, #matriculeReferent)', 'EstRattache(<u>#matricule, #codeService</u>)', 'EstDeGarde(<u>#codeService, jour</u>, #matricule)', 'Patient(<u>numDossier</u>, nom, prenom, dateNaissance)',
    'Hospitalise(<u>#numDossier, dateEntree</u>, #(codeService, numChambre), dateSortiePrevue)'])}` });

S.hand = { E: {
  Club: { p: [0, 0], a: ['_numAffiliation', 'nom', 'ville'] }, Equipe: { p: [0, 2], a: ['_categorie', 'niveau'] }, Gymnase: { p: [0, 3.6], a: ['_codeGymnase', 'adresse', 'capacite'] },
  Joueur: { p: [3, 2], a: ['_numLicence', 'nom', 'prenom', 'dateNaissance'] }, '(Saison)': { p: [2.4, 3.6], a: ['_saison'] } },
  A: [{ n: 'Partenariat', p: [1.3, 0], a: ['dateSignature'], l: [['Club', '0,n'], ['Club', '0,n']] }, { n: 'Possede', p: [0, 1], l: [['Equipe', '1,1(R)'], ['Club', '1,n']] },
  { n: 'JoueA', p: [0, 2.8], l: [['Equipe', '1,1'], ['Gymnase', '1,n']] }, { n: 'Licencie', p: [1.5, 1.3], a: ['numMaillot'], l: [['Joueur', '0,n'], ['Equipe', '0,n'], ['(Saison)', '0,n']] },
  { n: 'Capitaine', p: [1.5, 2.7], l: [['Joueur', '0,n'], ['Equipe', '0,n'], ['(Saison)', '0,n']] }, { n: 'Parraine', p: [4.2, 2], l: [['Joueur', '0,n', 'parrain'], ['Joueur', '0,1', 'filleul']] }],
  C: [{ t: 'CIF', p: [0.9, 1.1], l: ['Licencie', 'Equipe'] }, { t: 'CIF', p: [2.4, 2.8], l: ['Capitaine', 'Joueur'] }, { t: 'I', p: [1.2, 2], l: ['Capitaine', 'Licencie'] }] };
add({ id: 'handball', groupe: 'Partie II — Premières contraintes', titre: 'Ligue régionale de handball', source: 'Activity Modélisation — Partie II.2', niveau: 2, officielle: false,
  pitch: 'Clubs partenaires, équipes par catégorie, licences par saison, parrainage, capitaines.',
  regles: ul(['Un <b>club</b> : n° d\'affiliation, nom, ville. Des clubs signent des <b>accords de partenariat</b> (date de signature).', 'Dans un club, une <b>équipe</b> est désignée par sa <b>catégorie</b> (U13, U15, Seniors…) : deux clubs peuvent avoir chacun une équipe U15. On connaît son niveau.',
    'Chaque équipe joue à domicile dans un <b>gymnase</b> (code, adresse, capacité), qui peut accueillir plusieurs équipes.', 'Un <b>joueur</b> : n° de licence, nom, prénom, date de naissance. Pour chaque <b>saison</b>, il est licencié dans <b>une seule équipe</b> avec un n° de maillot ; il peut changer d\'une saison à l\'autre.',
    'Un nouveau joueur peut être <b>parrainé</b> par un joueur déjà licencié (un parrain peut avoir plusieurs filleuls).', 'Pour chaque saison, chaque équipe a un <b>capitaine</b>, obligatoirement licencié dans cette équipe pour cette saison.']),
  indices: ['Catégorie unique seulement dans le club → <b>identifiant relatif</b>.', 'Licence : ternaire Joueur – Équipe – (Saison) avec CIF (joueur, saison) → équipe.', 'Capitaine : ternaire avec CIF (équipe, saison) → joueur, et <b>inclusion</b> dans Licencie.'],
  correction: `<div data-mcd="hand"></div>${mld(['Club(<u>numAffiliation</u>, nom, ville)', 'Partenariat(<u>#numAffiliation_1, #numAffiliation_2</u>, dateSignature)', 'Gymnase(<u>codeGymnase</u>, adresse, capacite)', 'Equipe(<u>#numAffiliation, categorie</u>, niveau, #codeGymnase)',
    'Joueur(<u>numLicence</u>, nom, prenom, dateNaissance, #numLicenceParrain)', 'Licencie(<u>#numLicence, saison</u>, #(numAffiliation, categorie), numMaillot)', 'Capitaine(<u>#(numAffiliation, categorie), saison</u>, #numLicence)'])}` });

S.forma = { E: {
  Formation: { p: [1, 0], a: ['_codeFormation', 'intitule', 'nbHeuresTotal'] }, Module: { p: [3, 0], a: ['_numModule', 'titre', 'duree'] }, Formateur: { p: [0, 2.2], a: ['_matricule', 'nom', 'tarifHoraire'] },
  Session: { p: [2, 2.2], a: ['_dateDemarrage'] }, Apprenant: { p: [4, 2.2], a: ['_numApprenant', 'nom', 'mail'] } },
  A: [{ n: 'Equivalente', p: [0, 0], l: [['Formation', '0,n'], ['Formation', '0,n']] }, { n: 'Decoupee', p: [2, 0], l: [['Module', '1,1(R)'], ['Formation', '1,n']] }, { n: 'Prerequis', p: [4.1, 0], l: [['Module', '0,n', 'requis'], ['Module', '0,n', 'exige']] },
  { n: 'Habilite', p: [0.4, 1.1], a: ['dateHabilitation'], l: [['Formateur', '0,n'], ['Formation', '0,n']] }, { n: 'Ouverte', p: [1.6, 1.1], l: [['Session', '1,1(R)'], ['Formation', '0,n']] },
  { n: 'Responsable', p: [1, 2.2], l: [['Session', '1,1'], ['Formateur', '0,n']] }, { n: 'Inscrit', p: [3, 2.2], a: ['certifie'], l: [['Apprenant', '0,n'], ['Session', '0,n']] }],
  C: [{ t: 'I', p: [1, 1.6], l: ['Responsable', 'Habilite', 'Ouverte'] }] };
add({ id: 'formation', groupe: 'Partie II — Premières contraintes', titre: 'Organisme de formation', source: 'Activity Modélisation — Partie II.3', niveau: 2, officielle: false,
  pitch: 'Formations découpées en modules, prérequis, équivalences, sessions, habilitations.',
  regles: ul(['Une <b>formation</b> : code, intitulé, nombre total d\'heures. Elle est découpée en <b>modules</b> numérotés dans l\'ordre (titre, durée).', 'Certains modules sont <b>prérequis</b> d\'autres, y compris d\'une autre formation. Certaines formations sont déclarées <b>équivalentes</b> entre elles.',
    'Un <b>formateur</b> : matricule, nom, tarif horaire. Il est <b>habilité</b> à animer certaines formations (date d\'habilitation).', 'Une formation est ouverte plusieurs fois par an (dates de démarrage). Pour une formation et une date, <b>un seul formateur responsable</b>, qui doit être <b>habilité</b>.',
    'Un <b>apprenant</b> (n°, nom, mail) s\'inscrit à une formation pour une date de démarrage, à condition qu\'elle soit <b>ouverte</b> à cette date ; à la fin on note s\'il a obtenu la certification.']),
  indices: ['Module n°1, n°2… à l\'intérieur d\'une formation → identifiant relatif.', 'Prérequis : réflexive <b>asymétrique</b> ; équivalence : réflexive <b>symétrique</b>.',
    'Version proposée : une entité <b>Session</b> identifiée relativement à la formation (date de démarrage). L\'inscription « à une session ouverte » devient alors automatique.', 'Responsable habilité : <b>inclusion</b> de Responsable dans Habilite (via la formation de la session).'],
  correction: `<div data-mcd="forma"></div>${mld(['Formation(<u>codeFormation</u>, intitule, nbHeuresTotal)', 'Equivalente(<u>#codeFormation_1, #codeFormation_2</u>)', 'Module(<u>#codeFormation, numModule</u>, titre, duree)', 'Prerequis(<u>#(codeFormation, numModule)_requis, #(codeFormation, numModule)_exige</u>)',
    'Formateur(<u>matricule</u>, nom, tarifHoraire)', 'Habilite(<u>#matricule, #codeFormation</u>, dateHabilitation)', 'Session(<u>#codeFormation, dateDemarrage</u>, #matriculeResponsable)', 'Apprenant(<u>numApprenant</u>, nom, mail)', 'Inscrit(<u>#numApprenant, #(codeFormation, dateDemarrage)</u>, certifie)'])}
  <div class="box"><b>Variante « cours »</b><p>On peut aussi modéliser la session comme une ternaire Formation – (DateDémarrage) – Formateur avec une <b>CIF</b> vers Formateur, puis Inscrit comme ternaire Apprenant – Formation – (Date) avec une <b>inclusion</b> dans la session.</p></div>` });

/* =================== PARTIE I — énoncés courts =================== */
S.c1 = { E: { Etudiant: { p: [0, 0], a: ['_numEtudiant', 'nom'] }, Livre: { p: [2, 0], a: ['_codeLivre', 'titre', 'anneePublication'] }, Categorie: { p: [3.4, 0], a: ['_idCategorie', 'libelle'] }, '(Date)': { p: [1, 1], a: ['_dateDebut'] } },
  A: [{ n: 'Emprunte', p: [1, 0], a: ['dateRetourPrevue'], l: [['Etudiant', '0,n'], ['Livre', '0,n'], ['(Date)', '0,n']] }, { n: 'Classe', p: [2.7, 0.8], l: [['Livre', '1,1'], ['Categorie', '0,n']] }] };
S.c2 = { E: { Chauffeur: { p: [0, 0], a: ['_matricule', 'nom', 'numPermis'] }, Transport: { p: [2, 0], a: ['_idTransport', 'dateTransport', 'nbKm'] }, Camion: { p: [4, 0], a: ['_immatriculation', 'marque', 'capaciteCharge'] } },
  A: [{ n: 'Conduit', p: [1, 0], l: [['Chauffeur', '0,n'], ['Transport', '1,1']] }, { n: 'Utilise', p: [3, 0], l: [['Transport', '1,1'], ['Camion', '0,n']] }] };
S.c3 = { E: { Etudiant: { p: [0, 1], a: ['_numEtudiant', 'nom', 'prenom'] }, UE: { p: [2, 1], a: ['_codeUE', 'intitule'] }, Enseignant: { p: [4, 1], a: ['_numPersonnel', 'nom'] }, '(Semestre)': { p: [2, 0], a: ['_semestre'] } },
  A: [{ n: 'Inscrit', p: [1, 0.4], a: ['note'], l: [['Etudiant', '0,n'], ['UE', '0,n'], ['(Semestre)', '0,n']] }, { n: 'Assure', p: [3, 0.4], l: [['UE', '0,n'], ['Enseignant', '0,n'], ['(Semestre)', '0,n']] }],
  C: [{ t: 'CIF', p: [3.6, 0], l: ['Assure', 'Enseignant'] }] };
S.c4 = { E: { Client: { p: [0, 0], a: ['_idClient', 'nom', 'email'] }, Commande: { p: [2, 0], a: ['_numCommande', 'dateCommande'] }, Produit: { p: [4, 0], a: ['_reference', 'libelle', 'prix'] } },
  A: [{ n: 'Passe', p: [1, 0], l: [['Client', '0,n'], ['Commande', '1,1']] }, { n: 'Contient', p: [3, 0], a: ['quantite'], l: [['Commande', '1,n'], ['Produit', '0,n']] }] };
S.c5 = { E: { Client: { p: [0, 0], a: ['_numClient', 'nom', 'telephone'] }, Location: { p: [2, 0], a: ['_idLocation', 'dateDebut', 'dateFin'] }, Vehicule: { p: [4, 0], a: ['_numSerie', 'modele', 'tarifJournalier'] }, Agence: { p: [2, 1.4], a: ['_codeAgence', 'ville', 'adresse'] } },
  A: [{ n: 'Loue', p: [1, 0], l: [['Client', '0,n'], ['Location', '1,1']] }, { n: 'Concerne', p: [3, 0], l: [['Location', '1,1'], ['Vehicule', '0,n']] }, { n: 'RealiseeDans', p: [2.9, 0.8], l: [['Location', '1,1'], ['Agence', '0,n']] }] };
S.c6 = { E: { Eleve: { p: [0, 0], a: ['_numEleve', 'nom', 'prenom'] }, Classe: { p: [2, 0], a: ['_codeClasse', 'niveau'] }, Professeur: { p: [4, 0], a: ['_matricule', 'discipline'] } },
  A: [{ n: 'Appartient', p: [1, 0], l: [['Eleve', '1,1'], ['Classe', '1,n']] }, { n: 'Enseigne', p: [3, 0], a: ['volumeHoraire'], l: [['Classe', '1,n'], ['Professeur', '0,n']] }] };
S.c7 = { E: { Client: { p: [0, 0], a: ['_numClient', 'raisonSociale'] }, Projet: { p: [2, 0], a: ['_codeProjet', 'nom', 'dateDemarrage'] }, Employe: { p: [4, 0], a: ['_matricule', 'nom', 'fonction'] } },
  A: [{ n: 'RealisePour', p: [1, 0], l: [['Projet', '1,1'], ['Client', '0,n']] }, { n: 'Participe', p: [3, 0], a: ['role', 'nbHeures'], l: [['Projet', '1,n'], ['Employe', '0,n']] }] };
const courts = [
  ['Bibliothèque universitaire', 'Livre (code, titre, année, catégorie) ; un étudiant emprunte plusieurs livres ; chaque emprunt a une date de début et une date de retour prévue.', 'c1', 'Un même étudiant peut réemprunter le même livre → date dans l\'identifiant (entité fictive). La catégorie peut devenir une entité (liste réutilisée).', ['Etudiant(<u>numEtudiant</u>, nom)', 'Categorie(<u>idCategorie</u>, libelle)', 'Livre(<u>codeLivre</u>, titre, anneePublication, #idCategorie)', 'Emprunte(<u>#numEtudiant, #codeLivre, dateDebut</u>, dateRetourPrevue)']],
  ['Entreprise de transport', 'Chauffeur (matricule, nom, n° de permis), camion (immatriculation, marque, capacité) ; un chauffeur n\'est pas attaché à un camion ; chaque transport a une date et un kilométrage.', 'c2', 'Le transport a ses propres attributs → entité, reliée au chauffeur et au camion. (Une ternaire Chauffeur–Camion–(Date) est aussi défendable.)', ['Chauffeur(<u>matricule</u>, nom, numPermis)', 'Camion(<u>immatriculation</u>, marque, capaciteCharge)', 'Transport(<u>idTransport</u>, dateTransport, nbKm, #matricule, #immatriculation)']],
  ['Université', 'Étudiant, UE (code, intitulé), enseignant ; un étudiant s\'inscrit à plusieurs UE ; chaque UE est assurée par un enseignant pour chaque semestre ; l\'inscription donne une note.', 'c3', '« Pour chaque semestre, une UE → un enseignant » : ternaire avec CIF. La note dépend de l\'étudiant, de l\'UE et du semestre.', ['Etudiant(<u>numEtudiant</u>, nom, prenom)', 'UE(<u>codeUE</u>, intitule)', 'Enseignant(<u>numPersonnel</u>, nom)', 'Assure(<u>#codeUE, semestre</u>, #numPersonnel)', 'Inscrit(<u>#numEtudiant, #codeUE, semestre</u>, note)']],
  ['Commerce en ligne', 'Client, produit (référence, libellé, prix), commande (numéro, date, <i>montant total</i>) ; une commande concerne un client et plusieurs produits en quantité variable.', 'c4', 'Piège : le <b>montant total</b> est un attribut <b>calculé</b> (Σ quantité × prix) → on ne le met pas au MCD.', ['Client(<u>idClient</u>, nom, email)', 'Produit(<u>reference</u>, libelle, prix)', 'Commande(<u>numCommande</u>, dateCommande, #idClient)', 'Contient(<u>#numCommande, #reference</u>, quantite)']],
  ['Location de véhicules', 'Véhicule (n° de série, modèle, tarif journalier), agence (code, ville, adresse), client ; chaque location est faite dans une agence, avec dates de début et de fin.', 'c5', 'Un client peut louer le même véhicule plusieurs fois → une entité Location avec un identifiant propre évite le problème de clé.', ['Client(<u>numClient</u>, nom, telephone)', 'Vehicule(<u>numSerie</u>, modele, tarifJournalier)', 'Agence(<u>codeAgence</u>, ville, adresse)', 'Location(<u>idLocation</u>, dateDebut, dateFin, #numClient, #numSerie, #codeAgence)']],
  ['Établissement scolaire', 'Classe (code, niveau), élève, professeur (matricule, discipline) ; un élève est dans une seule classe ; dans chaque classe, chaque discipline est assurée par un professeur avec un volume horaire.', 'c6', 'Si la discipline était une entité, on aurait une ternaire Classe–Discipline–Professeur avec CIF (classe, discipline) → professeur.', ['Classe(<u>codeClasse</u>, niveau)', 'Eleve(<u>numEleve</u>, nom, prenom, #codeClasse)', 'Professeur(<u>matricule</u>, discipline)', 'Enseigne(<u>#codeClasse, #matricule</u>, volumeHoraire)']],
  ['Entreprise informatique', 'Projet (code, nom, date de démarrage), employé (matricule, nom, fonction), client (numéro, raison sociale) ; un projet pour un seul client, plusieurs employés ; pour chaque participation : rôle et heures.', 'c7', 'Rôle et heures dépendent du couple (employé, projet) → attributs de l\'association.', ['Client(<u>numClient</u>, raisonSociale)', 'Projet(<u>codeProjet</u>, nom, dateDemarrage, #numClient)', 'Employe(<u>matricule</u>, nom, fonction)', 'Participe(<u>#codeProjet, #matricule</u>, role, nbHeures)']]
];
add({ id: 'courts', groupe: 'Partie I — Énoncés courts', titre: '7 énoncés courts', source: 'Activity Modélisation — Partie I', niveau: 1, officielle: false,
  pitch: 'Bibliothèque, transport, université, e-commerce, location, école, ESN : idéal pour s\'échauffer.',
  regles: '<ol>' + courts.map(c => `<li><b>${c[0]}</b> — ${c[1]}</li>`).join('') + '</ol>',
  indices: ['Pour chaque énoncé, souligne les <b>noms</b> (entités / attributs) et les <b>verbes</b> (associations).', 'Repère les infos qui dépendent de <b>deux</b> entités à la fois : ce sont des attributs d\'association.', 'Attention aux attributs <b>calculés</b> glissés dans l\'énoncé (énoncé 4).'],
  correction: courts.map((c, i) => `<h3>${i + 1}. ${c[0]}</h3><div data-mcd="${c[2]}"></div><p>${c[3]}</p>${mld(c[4])}`).join('') });
})();
