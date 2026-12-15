/* UE Systèmes d'Information & Bases de Données — fiches de cours (d'après les supports de F. Baune) */
UES.sibdd = {
  id: 'sibdd', court: 'SI & BDD', titre: 'Systèmes d\'Information & Bases de Données', prof: 'Cours de Florian Baune',
  intro: 'De la BDD relationnelle au SGBD, puis toute la démarche de conception : besoins → cas d\'utilisation → MCD → MLD → MPD → SQL.',
  sql: true,
  examNote: '<div class="box warn"><b>À l\'écrit, il y aura aussi un MCD à produire</b><p>Le quiz ne remplace pas la modélisation : entraîne-toi en parallèle sur les <a href="#/ue/sibdd/cas">études de cas</a> en temps limité (45 min par sujet).</p></div>',
  methode: [
    'Lis la fiche d\'un chapitre (15 min), puis fais son <b>quiz</b> jusqu\'à dépasser 80 %.',
    'Passe les <b>flashcards</b> du chapitre ; refais plus tard le mode « seulement celles à revoir ».',
    'Enchaîne sur l\'<b>entraînement aux cardinalités</b> : c\'est là que se perdent le plus de points au MCD.',
    'Fais au moins 2 <b>études de cas</b> en conditions réelles (45 min, sans regarder les indices au début).',
    'Termine par le <b>labo SQL</b> et un <b>examen blanc</b> la veille.'
  ],
  schemas: {},
  labs: [{ route: 'mld', label: '🔁 Convertisseur MCD → MLD' }],
  uc: {
    restaurant: { sys: 'Système de gestion du restaurant', w: 840, h: 350, box: [240, 20, 470, 320],
      actors: [{ id: 'emp', n: 'Employé', x: 55, y: 185 }, { id: 'srv', n: 'Serveur', x: 160, y: 90 }, { id: 'ger', n: 'Gérant', x: 160, y: 290 }, { id: 'bq', n: 'Banque', x: 785, y: 250, stereo: true }],
      cases: [{ id: 'cmd', n: 'Prendre une commande', x: 365, y: 90 }, { id: 'enc', n: 'Encaisser une table', x: 365, y: 255 }, { id: 'tab', n: 'Identifier la table', x: 590, y: 165 }, { id: 'rem', n: 'Appliquer une remise', x: 590, y: 300 }],
      links: [['srv', 'cmd'], ['srv', 'enc'], ['ger', 'enc'], ['bq', 'enc']],
      rels: [{ from: 'cmd', to: 'tab', t: 'include' }, { from: 'enc', to: 'tab', t: 'include' }, { from: 'rem', to: 'enc', t: 'extend', cond: 'client fidèle' }, { from: 'srv', to: 'emp', t: 'gen' }, { from: 'ger', to: 'emp', t: 'gen' }] },
    reservation: { sys: 'Portail de réservation', w: 700, h: 280, box: [150, 20, 380, 240],
      actors: [{ id: 'cli', n: 'Client', x: 65, y: 135 }, { id: 'bq', n: 'Banque', x: 625, y: 200, stereo: true }],
      cases: [{ id: 'res', n: 'Réserver un séjour', x: 340, y: 90 }, { id: 'pay', n: "Payer l'acompte", x: 340, y: 200 }],
      links: [['cli', 'res'], ['bq', 'pay']], rels: [{ from: 'res', to: 'pay', t: 'include' }] }
  },
  chapitres: []
};

(() => {
const S = UES.sibdd.schemas, C = UES.sibdd.chapitres;

/* ---------- schémas réutilisés dans les fiches ---------- */
S.animalEspece = { E: { Animal: { p: [0, 0], a: ['_idAnimal', 'nom', 'sexe'] }, Espece: { p: [2, 0], a: ['_idEspece', 'libelle'] } },
  A: [{ n: 'Appartient', p: [1, 0], l: [['Animal', '1,1'], ['Espece', '0,n']] }] };
S.clientCommande = { E: { Client: { p: [0, 0], a: ['_numClient', 'nom', 'prenom', 'mail'] }, Commande: { p: [2, 0], a: ['_numCommande', 'dateCommande'] } },
  A: [{ n: 'Passe', p: [1, 0], l: [['Client', '0,n'], ['Commande', '1,1']] }] };
S.joueurPartie = { E: { Joueur: { p: [0, 0], a: ['_idJoueur', 'pseudo', 'mail'] }, Partie: { p: [2, 0], a: ['_idPartie', 'nom', 'univers'] } },
  A: [{ n: 'Participe', p: [1, 0], a: ['score'], l: [['Joueur', '0,n'], ['Partie', '1,n']] }] };
S.ternaire = { E: { Utilisateur: { p: [0, 0], a: ['_pseudo', 'mail'] }, Espece: { p: [1, 1.2], a: ['_idEspece', 'nomEspece'] }, Zone: { p: [2, 0], a: ['_idZone', 'typeZone'] } },
  A: [{ n: 'Observation', p: [1, 0], a: ['dateHeure'], l: [['Utilisateur', '0,n'], ['Espece', '0,n'], ['Zone', '0,n']] }] };
S.double = { E: { Personne: { p: [0, 0], a: ['_idPersonne', 'nom'] }, Logement: { p: [2, 0], a: ['_idLogement', 'adresse'] } },
  A: [{ n: 'Habite', p: [1, -0.45], l: [['Personne', '1,1'], ['Logement', '0,n']] }, { n: 'Possede', p: [1, 0.45], l: [['Personne', '0,n'], ['Logement', '1,1']] }] };
S.relatif = { E: { Appartement: { p: [0, 0], a: ['_numAppartement', 'surface'] }, Immeuble: { p: [2, 0], a: ['_idImmeuble', 'nomImmeuble', 'adresse'] } },
  A: [{ n: 'Contient', p: [1, 0], l: [['Appartement', '1,1(R)'], ['Immeuble', '1,n']] }] };
S.fictive = { E: { Medecin: { p: [0, 0], a: ['_idMedecin', 'specialite'] }, '(Date)': { p: [1, 1], a: ['_dateVisite'] }, Patient: { p: [2, 0], a: ['_idPatient', 'nomPatient'] } },
  A: [{ n: 'Visite', p: [1, 0], l: [['Medecin', '0,n'], ['(Date)', '0,n'], ['Patient', '0,n']] }] };
S.reflexSym = { E: { Utilisateur: { p: [0, 0], a: ['_pseudo', 'mail'] } }, A: [{ n: 'EstAmiAvec', p: [1.3, 0], l: [['Utilisateur', '0,n'], ['Utilisateur', '0,n']] }] };
S.reflexAsym = { E: { Animal: { p: [0, 0], a: ['_idAnimal', 'nomAnimal', 'sexeAnimal'] } }, A: [{ n: 'GeniteurDe', p: [1.5, 0], l: [['Animal', '0,n', 'parent'], ['Animal', '2,2', 'enfant']] }] };
S.cif = { E: { Joueur: { p: [0, 0], a: ['_idJoueur', 'pseudo'] }, Message: { p: [1, 1.1], a: ['_idMessage', 'contenu'] }, Partie: { p: [2, 0], a: ['_idPartie', 'nom'] } },
  A: [{ n: 'Interaction', p: [1, 0], l: [['Joueur', '0,n'], ['Message', '0,n'], ['Partie', '0,n']] }], C: [{ t: 'CIF', p: [1.6, 0.6], l: ['Interaction', 'Partie'] }] };
S.inclusion = { E: { Joueur: { p: [0, 0.5], a: ['_idJoueur', 'pseudo'] }, Partie: { p: [2, 0.5], a: ['_idPartie', 'nom'] } },
  A: [{ n: 'EstMJPour', p: [1, 0], l: [['Joueur', '0,n'], ['Partie', '1,1']] }, { n: 'Participe', p: [1, 1], l: [['Joueur', '0,n'], ['Partie', '1,n']] }],
  C: [{ t: 'I', p: [1, 0.5], l: ['EstMJPour', 'Participe'] }] };
S.partition = { E: { Produit: { p: [0, 0.5], a: ['_idProduit', 'nomProduit'] }, Atelier: { p: [2, 0], a: ['_idAtelier', 'denomination'] }, SousTraitant: { p: [2, 1], a: ['_idSST', 'raisonSociale'] } },
  A: [{ n: 'Fabriquer', p: [1, 0], l: [['Produit', '0,n'], ['Atelier', '0,n']] }, { n: 'Acheter', p: [1, 1], l: [['Produit', '0,n'], ['SousTraitant', '0,n']] }],
  C: [{ t: 'XT', p: [1, 0.5], l: ['Fabriquer', 'Acheter'] }] };
S.heritage = { E: { Personnel: { p: [1, 0], a: ['_idPersonnel', 'nom', 'prenom', 'adresse'] }, Infirmier: { p: [0, 1.3], a: ['statut'] }, Docteur: { p: [2, 1.3], a: ['specialite'] } },
  H: [{ t: 'X', p: [1, 0.8], mere: 'Personnel', filles: ['Infirmier', 'Docteur'] }] };
S.naturaliste = { E: { Utilisateur: { p: [0, 0], a: ['_pseudo', 'mail', 'motDePasse', 'dateNaissance'] }, Espece: { p: [1, 1.3], a: ['_idEspece', 'nomEspece', 'familleEspece', 'rarete'] },
  Zone: { p: [2, 0], a: ['_idZone', 'typeZone', 'gpsLat', 'gpsLong'] }, Reserve: { p: [3.6, 0], a: ['_idReserve', 'nomReserve', 'surface', 'responsable'] } },
  A: [{ n: 'Observation', p: [1, 0], a: ['dateHeure'], l: [['Utilisateur', '0,n'], ['Espece', '0,n'], ['Zone', '0,n']] }, { n: 'Appartient', p: [2.8, 0.9], l: [['Zone', '1,1(R)'], ['Reserve', '1,n']] }] };
S.permis = { E: { Personne: { p: [0, 0.6], a: ['_idPersonne', 'nom'] }, Vehicule: { p: [2, 0], a: ['_immatriculation', 'categorie'] }, Permis: { p: [2, 1.4], a: ['_codePermis', 'libelle'] } },
  A: [{ n: 'Conduit', p: [1, 0], l: [['Personne', '0,n'], ['Vehicule', '0,n']] }, { n: 'Necessite', p: [2.9, 0.7], l: [['Vehicule', '1,1'], ['Permis', '0,n']] }, { n: 'Possede', p: [1, 1.4], a: ['dateObtention'], l: [['Personne', '0,n'], ['Permis', '0,n']] }],
  C: [{ t: 'I', p: [1.2, 0.7], l: ['Conduit', 'Possede', 'Necessite'] }] };
S.ucMcd = { E: { Serveur: { p: [0, 0], a: ['_idServeur', 'nom'] }, Commande: { p: [2, 0], a: ['_idCommande', 'dateCommande', 'service'] }, Plat: { p: [4, 0], a: ['_idPlat', 'nomPlat', 'prix'] } },
  A: [{ n: 'Prend', p: [1, 0], l: [['Serveur', '0,n'], ['Commande', '1,1']] }, { n: 'PorteSur', p: [3, 0], a: ['quantite'], l: [['Commande', '1,n'], ['Plat', '0,n']] }] };

const svgFlow = steps => `<div class="mcd-box"><svg viewBox="0 0 ${steps.length * 130} 70" width="${steps.length * 130}"><defs><marker id="arrf" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="currentColor"/></marker></defs>${steps.map((s, i) =>
  `<rect x="${i * 130 + 5}" y="12" width="110" height="44" rx="10" style="fill:${i % 2 ? 'var(--asso)' : 'var(--ent)'};stroke:var(--line)"/><text x="${i * 130 + 60}" y="39" text-anchor="middle" font-size="12.5" font-weight="700">${s}</text>${i < steps.length - 1 ? `<path d="M${i * 130 + 117} 34 h10" stroke="currentColor" stroke-width="2" marker-end="url(#arrf)"/>` : ''}`).join('')}</svg></div>`;

/* ================= 1. Introduction BDD & SGBD ================= */
C.push({ id: 'intro', icone: '🗄️', titre: 'Introduction aux BDD & SGBD', resume: 'Enjeux des données, qualité de l\'information, modèle relationnel, clés, intégrité, SGBD, ACID, NoSQL.', html: `
<h2>Pourquoi des bases de données ?</h2>
<p>Chaque action numérique (message, achat, like, capteur IoT…) produit des données qu'il faut <b>stocker, organiser et retrouver</b> : c'est le rôle d'une base de données.</p>
<table><tr><th>Unité</th><th>Ordre de grandeur</th></tr>
<tr><td>Ko (10³ o)</td><td>un court texte</td></tr><tr><td>Mo (10⁶ o)</td><td>une photo</td></tr><tr><td>Go (10⁹ o)</td><td>un film HD</td></tr>
<tr><td>To (10¹² o)</td><td>un disque dur perso</td></tr><tr><td>Po (10¹⁵ o)</td><td>un centre de données</td></tr><tr><td>Eo (10¹⁸ o)</td><td>—</td></tr><tr><td>Zo (10²¹ o)</td><td>les données mondiales (1 Zo ≈ 1 milliard de To)</td></tr></table>
<div class="box"><b>Chiffres du cours</b><p>≈ 129 Zo de données créées/répliquées en 2023 (IDC), ≈ 180 Zo estimés en 2025, ≈ 394 Zo prévus en 2028. Le volume double environ tous les 3–4 ans.</p></div>
<h3>Repères historiques</h3>
<ul><li><b>1968</b> : IBM met en production <b>IMS</b> (programme Apollo), un des premiers SGBD commerciaux.</li>
<li><b>1970</b> : <b>Edgar F. Codd</b> (IBM) propose le <b>modèle relationnel</b> : données sous forme de tables liées.</li>
<li><b>1979</b> : <b>Oracle V2</b>, souvent présenté comme le premier SGBD relationnel commercial utilisant SQL.</li>
<li><b>~2009</b> : le terme <b>NoSQL</b> (« Not Only SQL ») se popularise. Puis SGBD managés dans le cloud (AWS, Azure, GCP).</li></ul>
<h3>Enjeux actuels</h3>
<ul><li><b>Volume</b> : croissance exponentielle</li><li><b>Performance</b> : temps réel sur des flux massifs</li><li><b>Fiabilité</b> : cohérence, réplication, tolérance aux pannes</li><li><b>Sécurité</b> : données sensibles, cyberattaques, RGPD</li><li><b>Coût & énergie</b> : stockage, cloud, impact environnemental</li></ul>

<h2>Critères de qualité de l'information</h2>
<table><tr><th>Critère</th><th>Signification</th></tr>
<tr><td><b>Pertinence</b></td><td>données utiles, à jour, adaptées</td></tr>
<tr><td><b>Fiabilité</b></td><td>données exactes, dignes de confiance (ajouté dans la liste Merise)</td></tr>
<tr><td><b>Disponibilité</b></td><td>accès garanti (24/7, tolérance aux pannes)</td></tr>
<tr><td><b>Confidentialité</b></td><td>accès réservé aux acteurs autorisés</td></tr>
<tr><td><b>Efficience</b></td><td>bon rapport performances / ressources / coûts</td></tr>
<tr><td><b>Intégrité</b></td><td>pas d'altération, contraintes de cohérence respectées</td></tr>
<tr><td><b>Conformité</b></td><td>respect des lois et normes (RGPD, ISO…)</td></tr></table>
<div class="box warn"><b>Moyen mnémo</b><p><b>P F D C E I C</b> — « <i>Pour Faire Des Choses, Eviter les Incohérences Coûteuses</i> ».</p></div>

<h2>La BDD relationnelle</h2>
<ul><li>Données stockées dans des <b>tables</b> ; chaque table représente une <b>entité du monde réel</b> (Client, Produit…).</li>
<li>Les tables sont <b>liées</b> entre elles par des relations. Modèle basé sur les travaux de Codd (1970).</li></ul>
<table><tr><th>Terme</th><th>Synonyme</th><th>Définition</th></tr>
<tr><td>Table</td><td>relation</td><td>ensemble structuré de données</td></tr>
<tr><td>Colonne</td><td>attribut, champ</td><td>un type d'information (nom, prix, date…)</td></tr>
<tr><td>Ligne</td><td>tuple, enregistrement</td><td>un enregistrement complet ; toutes les lignes ont la même structure</td></tr></table>
<div class="two"><div class="card"><h3>🔑 Clé primaire (PK)</h3><p>Identifie <b>de façon unique</b> chaque ligne. <b>Jamais nulle</b>, <b>jamais dupliquée</b>. Souvent un identifiant numérique.</p></div>
<div class="card"><h3>🔗 Clé étrangère (FK)</h3><p>Colonne qui <b>fait référence à la clé primaire d'une autre table</b>. Lie deux tables et assure la cohérence (ex. : une commande liée à un client).</p></div></div>
<h3>Les 3 intégrités</h3>
<ul><li><b>Intégrité de domaine</b> : le type de la donnée est respecté (pas de texte dans un entier).</li>
<li><b>Intégrité d'entité</b> : la clé primaire est toujours valide (unique, non nulle).</li>
<li><b>Intégrité référentielle</b> : chaque clé étrangère pointe vers une ligne qui existe.</li></ul>
<h3>SQL</h3><p>Langage <b>déclaratif</b> : on décrit le <b>résultat attendu</b>, pas l'algorithme. Il sert à créer les tables, insérer / modifier / supprimer, et interroger. Standard de la plupart des SGBD relationnels.</p>
<div class="two"><div class="box ok"><b>Avantages du relationnel</b><p>Modèle simple et formellement défini · forte cohérence · standard (SQL) · très utilisé en gestion.</p></div>
<div class="box ko"><b>Limites</b><p>Moins adapté aux données très volumineuses, peu structurées ou fortement distribuées · scalabilité horizontale complexe · coût élevé à grande échelle.</p></div></div>

<h2>Le SGBD</h2>
<p><b>SGBD = Système de Gestion de Base de Données</b> : logiciel qui <b>stocke, organise, sécurise et interroge</b> les données. Il fait l'intermédiaire entre les <b>applications</b> et les <b>fichiers sur le disque</b>. On lui envoie une requête SQL : il l'<b>analyse</b>, l'<b>optimise</b>, l'<b>exécute</b> et renvoie le <b>résultat</b> (pas les données brutes).</p>
<h3>Architecture interne simplifiée</h3>
${svgFlow(['Parser', 'Optimiseur', 'Exécution', 'Stockage'])}
<ul><li><b>Analyseur (parser)</b> : comprend la requête</li><li><b>Optimiseur</b> : choisit la meilleure stratégie d'exécution</li><li><b>Moteur d'exécution</b> : parcourt les données</li><li><b>Gestionnaire de stockage</b> : lit/écrit sur le disque</li><li><b>Gestionnaire de transactions</b> : cohérence et concurrence</li></ul>
<p><b>Stockage</b> : fichiers binaires organisés en <b>pages</b> (blocs) et <b>index</b> ; le SGBD gère le cache en RAM, les accès disque et les écritures différées.</p>
<h3>Transactions : ACID</h3>
<table><tr><th>Lettre</th><th>Propriété</th><th>En clair</th></tr>
<tr><td><b>A</b></td><td>Atomicité</td><td>tout ou rien : une transaction est exécutée entièrement ou pas du tout</td></tr>
<tr><td><b>C</b></td><td>Cohérence</td><td>la base passe d'un état valide à un autre état valide</td></tr>
<tr><td><b>I</b></td><td>Isolation</td><td>les transactions simultanées ne se voient pas à moitié</td></tr>
<tr><td><b>D</b></td><td>Durabilité</td><td>une fois validée, la modification survit à une panne</td></tr></table>
<p><b>Sécurité</b> : gestion des utilisateurs, rôles et droits d'accès ; protection contre les accès non autorisés et modifications illégitimes ; sauvegardes et restaurations intégrées.</p>
<h3>Exemples de SGBD</h3>
<div class="two"><div class="card"><h3>Relationnels</h3><p><b>MySQL / MariaDB</b> (web) · <b>PostgreSQL</b> (open source avancé) · <b>Oracle</b> (entreprise) · <b>SQL Server</b> (Microsoft) · <b>SQLite</b> (embarqué, utilisé en TP)</p></div>
<div class="card"><h3>NoSQL</h3><p><b>MongoDB</b> : documents · <b>Redis</b> : clé-valeur en mémoire · <b>Cassandra</b> : grandes volumétries distribuées · <b>Neo4j</b> : graphes</p></div></div>
<table><tr><th></th><th>Relationnel</th><th>NoSQL</th></tr><tr><td>Schéma</td><td>strict</td><td>souple</td></tr><tr><td>Point fort</td><td>forte cohérence</td><td>très grande scalabilité</td></tr><tr><td>Langage / modèle</td><td>SQL</td><td>modèles variés (document, clé-valeur, graphe, colonnes)</td></tr></table>
<div class="box warn"><b>Attention</b><p>Les bases du SQL sont communes, mais chaque SGBD a ses spécificités de syntaxe (types, fonctions, contraintes).</p></div>
`});

/* ================= 2. Cas d'utilisation ================= */
C.push({ id: 'usecases', icone: '🎭', titre: 'Cas d\'utilisation', resume: 'Acteurs, cas, frontière, include / extend / généralisation, fiche descriptive, passage vers le MCD, pièges.', html: `
<h2>Pourquoi des cas d'utilisation ?</h2>
<p>Un cahier des charges en prose mélange besoins, contraintes et détails techniques ; rien n'y dit clairement <b>qui fait quoi</b> et deux lecteurs en tirent deux systèmes différents. Un cas d'utilisation :</p>
<ul><li><b>nomme un service</b> que le système rend à quelqu'un ;</li><li><b>se vérifie</b> : l'utilisateur confirme « oui, j'ai besoin de ça » ;</li><li><b>délimite le périmètre</b> : ce qui est dedans / dehors.</li></ul>
<p>C'est un <b>langage commun</b> : le diagramme tient sur une page, le client valide le périmètre <b>avant</b> le code, et les désaccords sortent en réunion plutôt qu'en recette.</p>
<h3>Place dans la démarche</h3>
${svgFlow(['Besoins', 'Cas d\'utilisation', 'Données', 'MCD', 'MLD', 'MPD'])}
<div class="box"><b>Idée clé</b><p>Une base de données <b>sert des traitements</b>, jamais l'inverse : ce que le système doit <b>faire</b> → ce qu'il doit <b>retenir</b>. Sans UC : MCD « complet » mais incapable de répondre à une question attendue, entités inutiles, manques découverts quand les tables existent déjà.</p></div>

<h2>Le formalisme (UML)</h2>
<table><tr><th>Élément</th><th>Représentation</th><th>Rôle</th></tr>
<tr><td><b>Acteur</b></td><td>bonhomme (ou rectangle «système»)</td><td>un <b>rôle</b> extérieur qui interagit avec le système</td></tr>
<tr><td><b>Cas d'utilisation</b></td><td>ellipse</td><td>un service rendu à un acteur</td></tr>
<tr><td><b>Association</b></td><td>trait plein</td><td>l'acteur participe au cas</td></tr>
<tr><td><b>Frontière</b></td><td>rectangle nommé</td><td>ce que l'on développe (dedans) vs l'extérieur</td></tr></table>
<h3>L'acteur</h3>
<ul><li>Un <b>rôle, jamais une personne nommée</b> : « Client », pas « Madame Durand ».</li><li>Une même personne peut tenir <b>plusieurs rôles</b>.</li><li>Un acteur peut être un <b>autre système</b> (banque, annuaire) → stéréotype «système».</li>
<li><b>Principal</b> : déclenche le cas et attend le résultat (à <b>gauche</b>). <b>Secondaire</b> : sollicité par le système pour aboutir (à <b>droite</b>).</li></ul>
<h3>Nommer un cas</h3>
<div class="two"><div class="box ok"><b>✔ Bon</b><p>Verbe à l'<b>infinitif + complément</b>, résultat observable : « Réserver un appartement », « Prendre une commande ».</p></div>
<div class="box ko"><b>✘ Mauvais</b><p>« Gestion des réservations », « Gérer », « Administrer » : un <b>module</b>, pas un service.</p></div></div>
<div data-uc="reservation"></div>
<h3>La frontière</h3><p>Le rectangle dit ce que le système prend en charge ; les acteurs sont <b>dehors</b> (on ne les développe pas). Ex. : <i>Portail de réservation</i> — dedans : Réserver un séjour, Payer l'acompte ; dehors : Client (principal) et Banque (secondaire, «système»). <b>Déplacer la frontière change le projet</b>, pas seulement le dessin.</p>

<h2>Un diagramme complet</h2>
<p>Le restaurant du cours : deux acteurs qui héritent d'Employé, un acteur secondaire «système», un «include» qui factorise et un «extend» conditionnel.</p>
<div data-uc="restaurant"></div>
<div class="two"><div class="box"><b>Comment lire</b><p>Trait plein : l'acteur participe. Pointillés «include» : toujours exécuté, vers l'inclus. Pointillés «extend» : sous condition, vers le cas de base. Triangle creux : généralisation vers le plus général.</p></div><div class="box warn"><b>Ce qu'on ne voit pas</b><p>L'ordre des étapes et les erreurs : c'est le rôle de la <b>fiche textuelle</b> du cas.</p></div></div>

<h2>Les relations</h2>
<table><tr><th>Question</th><th>«include»</th><th>«extend»</th></tr>
<tr><td>Toujours exécuté ?</td><td><b>Oui</b> (le cas inclus fait toujours partie du cas de base)</td><td><b>Non</b>, seulement sous <b>condition</b></td></tr>
<tr><td>Sens de la flèche (pointillée)</td><td>du cas de base <b>vers l'inclus</b></td><td>du cas optionnel <b>vers le cas de base</b></td></tr>
<tr><td>Usage</td><td>factoriser un comportement commun à plusieurs cas</td><td>ajouter un comportement optionnel ; le cas de base reste complet sans lui</td></tr>
<tr><td>Exemple</td><td>« Prendre une commande » ⟶ «include» « Identifier la table »</td><td>« Appliquer une remise » ⟶ «extend» « Encaisser une table » (condition : client fidèle)</td></tr></table>
<div class="box"><b>Moyen mnémotechnique</b><p><b>include</b> = « j'ai besoin de lui, je pointe vers lui ». <b>extend</b> = « je suis un bonus, je pointe vers celui que je complète ».</p></div>
<p><b>Généralisation</b> : un acteur (ou un cas) en spécialise un autre et <b>hérite de ses cas</b>. Trait plein, <b>pointe triangulaire creuse vers le plus général</b>. Ex. : Serveur et Gérant héritent d'Employé. C'est l'héritage du MCD appliqué aux rôles.</p>

<h2>Décrire un cas : la fiche</h2>
<ul><li><b>Acteur principal et déclencheur</b></li><li><b>Préconditions</b> : ce qui doit être vrai avant</li><li><b>Scénario nominal</b> : les étapes quand tout va bien</li><li><b>Scénarios alternatifs</b> : écarts et erreurs (numérotés 2a, 5a…)</li><li><b>Postconditions</b> : l'état du système après</li></ul>
<div class="card"><h3>Exemple — Réserver un séjour</h3><ol><li>Le client choisit des dates et un type d'appartement</li><li>Le système affiche les appartements disponibles</li><li>Le client en sélectionne un</li><li>Le système calcule le montant et l'acompte</li><li>Le système enregistre la réservation et renvoie son numéro</li></ol>
<p><b>2a</b>. Aucun appartement disponible : le système propose d'autres dates. <b>5a</b>. Le paiement échoue : la réservation reste <b>en attente</b> → un <b>état</b> à stocker !</p></div>
<p><b>Granularité</b> : trop fin (« Saisir le nom ») ≠ service ; trop gros (« Gérer le restaurant ») ≠ vérifiable. Repère : <b>l'acteur repart avec quelque chose d'utile</b>.</p>

<h2>Des cas d'utilisation au MCD</h2>
<table><tr><th>Dans le cas…</th><th>…devient dans le MCD</th></tr><tr><td>les <b>noms</b> manipulés</td><td>entités candidates</td></tr><tr><td>les <b>verbes</b> qui les relient</td><td>associations candidates</td></tr><tr><td>les <b>informations saisies / affichées</b></td><td>attributs</td></tr></table>
<p>« Le <u>serveur</u> <i>prend</i> une <u>commande</u> qui <i>porte sur</i> des <u>plats</u> » :</p><div data-mcd="ucMcd"></div>
<p><b>3 questions par cas</b> : de quelles infos a-t-il besoin ? lesquelles crée-t-il / modifie-t-il ? lesquelles affiche-t-il ?</p>
<p><b>Test de couverture</b> : chaque cas trouve toutes ses données dans le MCD, et chaque entité sert au moins un cas (sinon : à questionner). Un cas révèle souvent un <b>historique</b>, un <b>état</b> (en attente / confirmée / annulée) ou une <b>date</b> oubliée.</p>

<h2>Les pièges</h2>
<ul><li><b>Décrire l'écran</b> : « Cliquer sur Valider » n'est pas un cas. Un bon cas survit au changement d'interface.</li>
<li><b>Le cas fourre-tout</b> : « Gérer les clients » cache création, recherche, modification, suppression → à séparer.</li>
<li><b>Les relations partout</b> : include/extend servent à factoriser, pas à décorer. Lisible &gt; exhaustif.</li>
<li><b>Oublier les acteurs secondaires</b> : banque (paiement), service de messagerie (notification)… qui amènent des données à conserver.</li></ul>
`});

/* ================= 3. MCD bases ================= */
C.push({ id: 'mcd', icone: '🧱', titre: 'MCD Merise : les bases', resume: 'Entité, attribut, association, contrainte, identifiant, cardinalités, ternaires, double association, règles de Merise.', html: `
<h2>Pourquoi modéliser ?</h2>
<ul><li>Avoir un <b>schéma clair et résumé</b> des éléments de la BDD et de leurs interactions.</li><li>Se <b>poser les bonnes questions</b> pour mieux comprendre le sujet.</li><li><b>Déduire les tables SQL</b>, leurs relations et contraintes.</li></ul>
<p>Il existe d'autres langages (UML, ER/EER) ; on utilise <b>Merise</b> (méthode française), qui modélise à trois niveaux :</p>
<table><tr><th>Niveau</th><th>Question</th><th>Livrable</th></tr>
<tr><td><b>MCD</b> conceptuel</td><td>Quoi ? quelles données, quels liens</td><td>entités, associations, cardinalités</td></tr>
<tr><td><b>MLD</b> logique</td><td>Comment, logiquement ?</td><td>TABLE(<u>clé</u>, attributs, #cléEtrangère)</td></tr>
<tr><td><b>MPD</b> physique</td><td>Comment, sur <b>ce</b> SGBD ?</td><td>tables réelles, types, index, optimisations</td></tr></table>
<p>Démarche : cahier des charges → informations utiles (« qu'est-ce qui doit être sauvegardé ? ») → <b>MCD</b> → <b>MLD</b> déduit → SQL.</p>

<h2>Les 4 types d'information</h2>
<div class="two">
<div class="card"><h3>Entité</h3><p>« Il existe des Utilisateurs ». Chaque occurrence est <b>identifiable</b>, <b>unique</b> et <b>indépendante</b> (n'a pas besoin d'un autre concept pour exister).</p></div>
<div class="card"><h3>Attribut</h3><p>« Un utilisateur possède un nom ». Une seule valeur par occurrence, de <b>type élémentaire</b> (texte, nombre, date). Seul, il n'a pas de sens : il est rattaché à une entité ou une association.</p></div>
<div class="card"><h3>Association</h3><p>Lien entre entités, souvent « <b>sujet verbe objet</b> » : « un Animal <i>appartient à</i> une Espèce ».</p></div>
<div class="card"><h3>Contrainte</h3><p>Précise une association ou la cohérence entre plusieurs : « pour procréer, deux animaux doivent être de la même espèce ».</p></div></div>
<div data-mcd="animalEspece"></div>

<h2>Les éléments graphiques</h2>
<ul><li><b>Entité</b> : rectangle avec son nom en haut, ses attributs, l'identifiant <b>souligné</b>.</li><li><b>Association</b> : ovale (« bulle ») avec un <b>verbe</b> ; elle peut porter des attributs.</li><li><b>Cardinalités</b> : sur chaque patte, au format <b>min,max</b>.</li></ul>
<p>Exemple du cours (observations naturalistes) : une ternaire <i>Observation</i> porte la date-heure, et une zone n'existe qu'à l'intérieur de sa réserve.</p><div data-mcd="naturaliste"></div>
<p>Lecture : « une Zone appartient à <b>une et une seule</b> Réserve » → 1,1 ; « une Réserve contient <b>au moins une</b> Zone » → 1,n.</p>

<h2>L'identifiant</h2>
<p>Chaque entité doit être identifiée <b>de manière unique</b> : soit par un de ses attributs (s'il est vraiment unique pour chaque occurrence), soit par un attribut créé pour l'occasion, souvent nommé <code>idNomEntite</code>. Il est <b>souligné</b> dans le schéma.</p>

<h2>Les cardinalités</h2>
<p>Pour chaque patte d'une association on écrit <b>min,max</b> à côté de l'entité. On se pose deux questions :</p>
<ul><li>Pour <b>un</b> A, combien de B au minimum / maximum ? → s'écrit <b>côté A</b></li><li>Pour <b>un</b> B, combien de A au minimum / maximum ? → s'écrit <b>côté B</b></li></ul>
<table><tr><th>Cardinalité</th><th>Lecture</th><th>Exemple (côté Commande)</th></tr>
<tr><td><b>0,1</b></td><td>au plus une fois, facultatif</td><td>une commande a 0 ou 1 code promo</td></tr>
<tr><td><b>1,1</b></td><td>exactement une fois, obligatoire</td><td>une commande est passée par 1 et 1 seul client</td></tr>
<tr><td><b>0,n</b></td><td>de zéro à plusieurs</td><td>un client a passé 0 à n commandes</td></tr>
<tr><td><b>1,n</b></td><td>au moins une fois</td><td>une commande contient au moins 1 produit</td></tr></table>
<p><b>Minimum</b> : 0 = participation facultative, 1 = obligatoire. <b>Maximum</b> : 1 = au plus une fois, n = plusieurs fois. On peut aussi mettre un nombre précis (ex. <b>2,2</b> : un animal a exactement 2 parents).</p>
<div data-mcd="clientCommande"></div>
<div class="box warn"><b>Piège classique</b><p>On lit les cardinalités « à l'envers » par rapport à UML. Ici « 0,n » côté Client = un client participe 0 à n fois à <i>Passe</i>, donc a 0 à n commandes. Pour te vérifier, <b>lis toujours dans les deux sens</b> : « un client passe 0 à n commandes » / « une commande est passée par 1 et 1 seul client ».</p></div>
<p>Une association peut porter des <b>attributs</b> (ex. <i>score</i>, <i>quantité</i>) quand l'information dépend du <b>couple</b> d'entités.</p><div data-mcd="joueurPartie"></div>

<h2>Associations binaires, ternaires, n-aires</h2>
<p>Binaire = 2 entités. <b>Ternaire</b> = 3 entités, au-delà <b>n-aire</b> (à éviter). À partir de trois entités, <b>toutes les cardinalités sont à 0,n</b> : on les contraint autrement (ex. avec une <b>CIF</b>).</p><div data-mcd="ternaire"></div>
<h3>Double association</h3><p>On peut créer <b>plusieurs associations</b> entre deux mêmes entités pour exprimer des <b>rôles différents</b>.</p><div data-mcd="double"></div><p>Autre exemple du cours : Joueur — <i>EstMJPour</i> — Partie (une partie a un seul maître du jeu : 1,1 côté Partie) et Joueur — <i>Participe</i> — Partie (au moins un participant : 1,n). Voir le schéma de l'inclusion dans le chapitre suivant.</p>

<h2>Règles de Merise</h2>
<ul><li><b>Entité</b> et <b>Association</b> en <b>UpperCamelCase</b>, <b>attribut</b> en <b>lowerCamelCase</b>.</li>
<li>Chaque entité possède un <b>identifiant</b>.</li><li><b>Pas deux fois le même nom d'attribut</b> dans le schéma.</li><li>Une même propriété n'est modélisée <b>qu'une seule fois</b>.</li></ul>
<div class="two"><div class="card"><h3>Atomicité</h3><p>Un attribut ne doit pas être composé de deux autres : <code>NomPrenom</code> → <code>nom</code> + <code>prenom</code> ; <code>adresse</code> → <code>numeroVoie</code>, <code>libelleVoie</code>, <code>codePostal</code>, <code>ville</code>…</p></div>
<div class="card"><h3>Pas d'attribut calculé</h3><p>On n'ajoute pas ce qui se calcule (âge ← date de naissance). Ex. du cours : <code>totalLigne</code> (= qtyLigne × tarifUnitaire) et <code>totalFacture</code> (= somme des lignes) sont à <b>supprimer</b>. Principe : <b>non-redondance, intégrité</b>.</p></div>
<div class="card"><h3>Pas de redondance indirecte</h3><p>On n'ajoute pas un attribut retrouvable via une autre association Ex. du cours : <code>adresseAppartement</code> est à supprimer si Appartement est lié à Immeuble qui porte <code>adresseImmeuble</code>.</p></div></div>
`});

/* ================= 4. MCD avancé ================= */
C.push({ id: 'mcd-avance', icone: '🧩', titre: 'MCD : compléments & contraintes', resume: 'Identifiant relatif, CIF, entité fictive, réflexives, inclusion & pivot, simultanéité, contraintes ensemblistes, héritage.', html: `
<h2>Identifiant relatif</h2>
<p>Devant une cardinalité <b>1,1</b>, pose-toi la question : <b>« si l'entité forte disparaît, l'entité faible disparaît-elle aussi ? »</b> et <b>« l'entité faible est-elle identifiée seulement à l'intérieur de la forte ? »</b> Si oui → <b>identifiant relatif</b>, noté <b>1,1(R)</b>. Ex. : l'appartement n°12 n'est unique qu'au sein de son immeuble.</p>
<div data-mcd="relatif"></div>
<p>Au MLD, la clé primaire de la faible devient <b>composée</b> : <span class="mld">Appartement(<u>#idImmeuble, numAppartement</u>, surface)</span></p>

<h2>CIF : contrainte d'intégrité fonctionnelle (ternaire)</h2>
<p>Une ternaire n'a que des 0,n, mais on veut parfois exprimer une <b>unicité</b>. On se pose les 3 questions :</p>
<ul><li>Pour un couple (A, B), combien de C ?</li><li>Pour un couple (A, C), combien de B ?</li><li>Pour un couple (B, C), combien de A ?</li></ul>
<p>Si au moins une réponse est <b>« un seul »</b>, on pose une <b>CIF</b> dont la flèche pointe vers l'entité « unique » (la <b>cible</b>).</p>
<div data-mcd="cif"></div>
<p>Ici : pour un joueur et un message donnés, il n'y a qu'<b>une seule</b> partie. Au MLD la cible sort de la clé primaire : <span class="mld">Interaction(<u>#idJoueur, #idMessage</u>, #idPartie)</span></p>

<h2>Entité fictive</h2>
<p>Souvent pour une <b>date</b> : on la représente comme une entité (entre parenthèses) pour participer à une association, mais elle <b>ne donne pas de table SQL</b> ; elle devient une colonne de la clé.</p><div data-mcd="fictive"></div>

<h2>Associations réflexives</h2>
<p>Une entité associée <b>à elle-même</b>.</p>
<div class="two"><div><h3>Symétrique</h3><p>La relation marche dans les deux sens (A→B ⇔ B→A), ex. <i>EstAmiAvec</i>.</p><div data-mcd="reflexSym"></div></div>
<div><h3>Asymétrique</h3><p>Sens différent selon la patte : on ajoute un <b>libellé de rôle</b> sur chaque branche (parent / enfant).</p><div data-mcd="reflexAsym"></div></div></div>
<p>Au MLD : <span class="mld">GeniteurDe(<u>#idParent, #idEnfant</u>)</span> — deux clés étrangères vers la même table, renommées selon le rôle.</p>

<h2>Contraintes entre associations</h2>
<p>Elles se dessinent sur le MCD (cercle ou triangle relié en <b>pointillés</b> aux associations et aux entités pivots) et <b>ne se traduisent pas automatiquement</b> au MLD : on les ajoute à la main (triggers, CHECK, règles applicatives).</p>
<h3>Inclusion (I)</h3>
<p>Les occurrences d'une association sont <b>incluses</b> dans celles d'une autre. Flèche vers l'association « englobante ». Ex. : pour être maître du jeu d'une partie, il faut y participer.</p><div data-mcd="inclusion"></div>
<p><b>Pivot</b> : l'entité (ou les entités) commune(s) aux deux associations, reliée(s) par des traits pointillés à la contrainte. <i>On met toujours les pivots autour de l'inclusion.</i></p>
<p>Autres exemples du cours :</p><ul><li><b>Responsable ⊂ Auteur</b> (Enseignant, Cours, Publication) : la contrainte lie les couples.</li><li><b>Inscrit ⊂ Demandeur</b> (Personne, Stage) : on n'est inscrit à un stage que si on l'a demandé.</li>
<li><b>Permis de conduire</b> : <i>Conduit</i>(Personne, Véhicule) combiné à <i>Nécessite</i>(Véhicule, Permis) ⊂ <i>Possède</i>(Personne, Permis) : on ne conduit un véhicule que si on a le permis requis. Pivots : <b>Personne</b> et <b>Permis</b>.</li></ul><div data-mcd="permis"></div>
<h3>Simultanéité (S)</h3><p>Si une occurrence participe à l'une des associations, elle participe <b>forcément</b> à l'autre, et réciproquement (ex. un salarié qui <i>suit</i> une formation <i>est dans</i> un service).</p>
<h3>Contraintes ensemblistes</h3>
<table><tr><th>Symbole</th><th>Nom</th><th>Signification</th></tr>
<tr><td><b>(vide)</b></td><td>non couverture, non exclusion</td><td>les ensembles peuvent se recouvrir, et un élément peut n'être dans aucun</td></tr>
<tr><td><b>X</b></td><td>Exclusion</td><td>une occurrence participe à <b>au plus une</b> des associations</td></tr>
<tr><td><b>T</b></td><td>Totalité (couverture)</td><td>une occurrence participe à <b>au moins une</b> des associations</td></tr>
<tr><td><b>XT</b> (ou P)</td><td>Partition</td><td>une occurrence participe à <b>exactement une</b> des associations</td></tr></table>
<p>Pense à un <b>diagramme de Venn</b> : X = intersection vide, T = pas d'élément hors des deux ensembles. Ex. <b>X</b> : on ne peut pas être <i>formateur</i> et <i>stagiaire</i> du même stage. Ex. <b>XT</b> : un produit est soit fabriqué en atelier, soit acheté à un sous-traitant, jamais les deux et toujours l'un des deux → <b>XT</b>.</p><div data-mcd="partition"></div>

<h2>Héritage (spécialisation)</h2>
<p>Triangle avec flèche vers l'entité <b>générale</b>. Une entité <b>mère</b> porte les attributs communs ; les entités <b>filles</b> portent leurs attributs spécifiques et héritent de l'identifiant. Le triangle peut porter une contrainte : <b>X</b> (on est l'un ou l'autre, pas les deux), <b>T</b> (on est forcément au moins l'un), <b>XT</b> (exactement un).</p>
<div data-mcd="heritage"></div>
<div class="mld">Personnel(<u>idPersonnel</u>, nom, prenom, adresse)<br>Infirmier(<u>#idPersonnel</u>, statut)<br>Docteur(<u>#idPersonnel</u>, specialite)</div>
`});

/* ================= 5. MCD → MLD ================= */
C.push({ id: 'mld', icone: '🔁', titre: 'Passage MCD → MLD', resume: 'Les 3 règles de base, identifiant relatif, réflexive, ternaire, CIF, héritage, entité fictive.', html: `
<p>Une fois le MCD complet, le MLD se <b>déduit automatiquement</b>. Il décrit la structure des tables relationnelles. Pour obtenir le SQL, on complète avec la syntaxe et les types ; certaines contraintes s'ajoutent à la main.</p>
<div data-widget="mcd2mld:joueurPartie"></div>
<div class="box"><b>Notation</b><p><span class="mld" style="padding:2px 6px">Table(<u>cléPrimaire</u>, attribut, #cléEtrangère)</span> — <b>souligné</b> = clé primaire, <b>#</b> = clé étrangère.</p></div>

<h2>Règle n°1 — Entité → table</h2>
<p>Chaque entité devient une table ; son identifiant devient la clé primaire.</p><div class="mld">Utilisateur(<u>pseudo</u>, mail, motDePasse, dateNaissance)</div>

<h2>Règle n°2 — Association x,n / x,1 (« père-fils »)</h2>
<p>L'association <b>disparaît</b> : on ajoute une <b>clé étrangère dans la table côté 1,1 (ou 0,1)</b>, qui pointe vers l'autre. Les éventuels attributs de l'association suivent la clé étrangère.</p>
<div data-mcd="clientCommande"></div>
<div class="mld">Client(<u>numClient</u>, nom, prenom, mail)<br>Commande(<u>numCommande</u>, dateCommande, #numClient)</div>
<div class="box warn"><b>Côté 0,1 vs 1,1</b><p>1,1 → la FK est <b>NOT NULL</b>. 0,1 → la FK peut être <b>NULL</b>.</p></div>

<h2>Règle n°3 — Association x,n / x,n (« plusieurs à plusieurs »)</h2>
<p>L'association devient une <b>table</b> dont la clé primaire est <b>composée des deux clés étrangères</b>. Ses attributs deviennent des colonnes.</p>
<div data-mcd="joueurPartie"></div>
<div class="mld">Joueur(<u>idJoueur</u>, pseudo, mail)<br>Partie(<u>idPartie</u>, nom, univers)<br>Participe(<u>#idJoueur, #idPartie</u>, score)</div>

<h2>Cas particuliers</h2>
<table><tr><th>Cas</th><th>Traduction</th><th>Exemple</th></tr>
<tr><td><b>Association 1,1 / 1,1</b> ou 0,1 / 1,1</td><td>FK placée d'un seul côté (celui qui dépend), avec contrainte d'unicité</td><td>Personne(<u>id</u>…), Passeport(<u>num</u>, #idPersonne UNIQUE)</td></tr>
<tr><td><b>Identifiant relatif</b></td><td>FK de l'entité forte <b>dans la clé primaire</b> de la faible</td><td>Appartement(<u>#idImmeuble, numAppartement</u>, surface)</td></tr>
<tr><td><b>Réflexive n,n</b></td><td>table avec deux FK vers la même table, renommées par rôle</td><td>GeniteurDe(<u>#idParent, #idEnfant</u>)</td></tr>
<tr><td><b>Réflexive x,1</b></td><td>FK vers elle-même dans la table</td><td>Medecin(<u>matricule</u>, nom, #matriculeReferent)</td></tr>
<tr><td><b>Ternaire</b></td><td>table, PK = les 3 FK</td><td>Observation(<u>#pseudo, #idEspece, #idZone</u>, dateHeure)</td></tr>
<tr><td><b>Ternaire + CIF</b></td><td>la <b>cible</b> de la CIF sort de la PK (reste FK simple)</td><td>Interaction(<u>#idJoueur, #idMessage</u>, #idPartie)</td></tr>
<tr><td><b>Entité fictive</b> (Date)</td><td>pas de table ; la date devient une colonne de la PK</td><td>Visite(<u>#idMedecin, #idPatient, dateVisite</u>)</td></tr>
<tr><td><b>Héritage</b></td><td>tables filles avec PK = FK vers la mère</td><td>Docteur(<u>#idPersonnel</u>, specialite)</td></tr></table>
<div class="box ko"><b>Ce que le MLD ne traduit pas tout seul</b><p>Inclusions, exclusions, partitions, « jamais plus de 3 », cohabitations… deviennent des <b>contraintes CHECK, triggers</b> ou contrôles à ajouter au MPD (cf. correction SigeanSud : « triggers à programmer : les deux inclusions, la partition, la contrainte des 3 soignants »).</p></div>

<div class="box warn"><b>CIF : attention à la convention</b><p>Sur le support, la PK affichée pour Interaction semble inclure les trois clés ; la théorie de la CIF fait sortir la clé déterminée de la PK. <b>Suis la convention des corrigés de ton enseignant.</b></p></div>
<p>Autres traductions du cours : <span class="mld">EstAmiAvec(<u>#pseudo1, #pseudo2</u>)</span> (réflexive symétrique) ; pour une ternaire, si on veut l'historique de plusieurs observations identiques à des dates différentes, <b>la date doit entrer dans la clé</b> (entité fictive).</p>
<h2>Tableau récapitulatif</h2>
<table><tr><th>Situation dans le MCD</th><th>Résultat dans le MLD</th></tr>
<tr><td>Entité</td><td>une table, PK = identifiant</td></tr><tr><td>Association avec un côté max 1</td><td>FK dans la table du côté max 1 (pas de nouvelle table)</td></tr>
<tr><td>Association n,n</td><td>nouvelle table, PK = les 2 FK (+ attributs)</td></tr><tr><td>1,1 avec (R)</td><td>FK dans la PK de l'entité faible</td></tr>
<tr><td>Réflexive n,n</td><td>table, 2 FK vers la même table, nommées par les rôles</td></tr><tr><td>Ternaire</td><td>table, PK = 3 FK (+ attributs)</td></tr>
<tr><td>Entité fictive (Date)</td><td>pas de table ; la date entre dans la PK de l'association</td></tr><tr><td>CIF</td><td>FK déterminée hors de la PK</td></tr><tr><td>Héritage</td><td>table enfant : PK = FK vers le parent</td></tr></table>

<h2>Méthode express (examen)</h2>
<ol><li>Une table par entité (sauf entités fictives).</li><li>Pour chaque association : repérer les max des pattes.<ul><li>un max à 1 → FK côté 1 (règle 2)</li><li>tous les max à n → nouvelle table (règle 3)</li></ul></li><li>Identifiants relatifs → PK composée.</li><li>CIF → sortir la cible de la PK.</li><li>Lister les contraintes non traduites (à gérer par trigger / CHECK).</li></ol>
`});

/* ================= Méthode pour l'écrit ================= */
C.push({ id: 'methode', icone: '📝', titre: 'Méthode pour le devoir écrit', resume: 'Construire un MCD à partir d\'un texte en 7 étapes, compléter un MCD à trous, passer au MLD sans rien oublier.', html: `
<h2>Construire un MCD à partir d'un texte (7 étapes)</h2>
<ol><li><b>Lire</b> le texte une fois, puis le relire en surlignant : les <b>noms</b> (entités ou attributs candidats), les <b>verbes</b> (associations candidates), les <b>quantités</b> (« plusieurs », « au moins un », « un seul », « chaque ») qui donnent les cardinalités.</li>
<li><b>Lister les entités</b>. Test : « peut-il exister seul et a-t-il plusieurs occurrences ? ». Un nom qui n'a qu'une valeur simple (nom, date, prix) est un <b>attribut</b>.</li>
<li>Donner un <b>identifiant</b> à chaque entité (<code>idXxx</code>, ou un identifiant naturel comme <code>pseudo</code> si le texte dit qu'il est unique).</li>
<li><b>Placer les attributs</b> sur la bonne entité : atomicité, pas de calculé, pas de redondance indirecte.</li>
<li>Créer les <b>associations</b> (verbe, UpperCamelCase) et poser les <b>cardinalités</b> en lisant dans les deux sens.</li>
<li>Chercher les <b>cas spéciaux</b> : date nécessaire (entité fictive), ternaire, réflexive, identifiant relatif (R), héritage, contraintes (I, X, T, XT, S, CIF).</li>
<li><b>Vérifier</b> : chaque attribut apparaît une seule fois, chaque entité a un identifiant, chaque phrase du texte est représentée, aucune information en double.</li></ol>
<h2>Compléter un MCD à trous</h2>
<table><tr><th>Ce qui manque</th><th>Comment faire</th></tr>
<tr><td>Cardinalités</td><td>lecture dans les deux sens avec l'énoncé</td></tr><tr><td>Identifiants</td><td>chaque entité doit en avoir un, souligné</td></tr>
<tr><td>Attributs</td><td>relire les « données à gérer » ; placer chaque attribut sur l'entité qu'il décrit</td></tr><tr><td>Associations</td><td>chercher les verbes de l'énoncé pas encore représentés</td></tr></table>
<div class="box ko"><b>Erreurs à repérer</b><p>Attribut calculé, attribut composé, attribut en doublon, entité sans identifiant, redondance via une association.</p></div>
<h2>Passer du MCD au MLD (procédure)</h2>
<ol><li>Chaque entité → une table, PK = identifiant.</li><li>Parcourir <b>chaque association</b> :<ul><li>un côté max 1 → FK dans la table de ce côté (nullable si min 0) ;</li><li>n,n → table d'association (PK = FK + FK, + attributs) ;</li><li>ternaire → table avec les 3 FK ;</li><li>(R) → FK dans la PK ;</li><li>réflexive → 2 FK vers la même table, nommées par les rôles ;</li><li>entité fictive (Date) → colonne date dans la PK ;</li><li>CIF → FK déterminée hors PK ;</li><li>héritage → PK enfant = FK parent.</li></ul></li>
<li>Noter à la main (commentaire) les contraintes non traduites : inclusion, exclusion, simultanéité, totalité.</li><li>Vérifier la notation : PK <u>soulignée</u>, FK précédée de <b>#</b>, aucun attribut d'association oublié.</li></ol>
<div class="box ok"><b>Pour t'entraîner</b><p>Applique la méthode en temps limité sur les <a href="#/ue/sibdd/cas">études de cas</a>.</p></div>
`});

/* ================= 6. MPD / production ================= */
C.push({ id: 'mpd', icone: '🚀', titre: 'Vers la production (MPD)', resume: 'Types, contraintes, suppression (refus/cascade/détacher), héritage physique, clés naturelles/techniques, redondance, index, attributs calculés.', html: `
<h2>Du MLD au MPD</h2>
<p><b>MCD et MLD sont indépendants du SGBD</b> ; le <b>MPD</b> est lié à un SGBD, une machine, un usage réel.</p>
<div class="box"><b>Le MPD en une phrase</b><p>Le MPD, c'est le MLD <b>plus les décisions qui dépendent du SGBD et de l'usage</b>.</p></div>
<p>Deux objectifs : <b>décrire</b> la base telle qu'elle existera (types, contraintes) et <b>optimiser</b> les traitements (index, redondance volontaire, triggers).</p>

<h2>Décrire la base : 3 décisions</h2>
<h3>1. Le type de chaque donnée</h3>
<p>Le type est un <b>engagement</b> : il décide de ce qui peut entrer. Les noms des types changent selon le SGBD.</p>
<table><tr><th>Piège</th><th>Conséquence</th><th>Bon choix</th></tr>
<tr><td>Montant en <b>flottant</b></td><td>arrondis qui faussent les totaux</td><td><code>DECIMAL(10,2)</code></td></tr>
<tr><td>Texte <b>trop court</b></td><td>donnée tronquée ou refusée</td><td>dimensionner <code>VARCHAR(n)</code></td></tr>
<tr><td>Code postal en <b>entier</b></td><td>01000 perd son zéro</td><td><code>CHAR(5)</code></td></tr>
<tr><td>Date en <b>texte</b></td><td>plus de tri ni de calcul de durée</td><td><code>DATE</code> / <code>DATETIME</code></td></tr></table>
<h3>2. Les contraintes</h3>
<p>Elles traduisent les règles de gestion du MCD : cardinalité min 1 → lien <b>obligatoire</b> (<code>NOT NULL</code>) ; identifiant alternatif → <b>unicité</b> (<code>UNIQUE</code>) ; règle sur une valeur → <b>contrôle</b> (<code>CHECK</code>).</p>
<div class="box ko"><b>Les contraintes sont obligatoires</b><p>Première ligne de défense de l'intégrité : <b>on ne les délègue pas au code applicatif</b>.</p></div>
<h3>3. Que faire si la ligne référencée est supprimée ?</h3>
<table><tr><th>Option</th><th>SQL</th><th>Quand ?</th></tr>
<tr><td>Refuser la suppression</td><td><code>ON DELETE RESTRICT</code> / <code>NO ACTION</code></td><td>un produit déjà commandé</td></tr>
<tr><td>Supprimer en cascade</td><td><code>ON DELETE CASCADE</code></td><td>une commande et ses lignes</td></tr>
<tr><td>Détacher (lien à vide)</td><td><code>ON DELETE SET NULL</code></td><td>lien facultatif, cardinalité min 0</td></tr></table>
<p>C'est un <b>choix métier</b>, pas technique : il découle des règles de gestion.</p>
<h3>Liste fermée : table ou contrôle ?</h3><p><b>Table dédiée</b> si la liste évolue ou porte des infos ; simple <b>CHECK</b> (<code>statut IN ('attente','confirmée','annulée')</code>) si elle est stable et courte.</p>
<h3>Héritage : 3 stratégies physiques</h3>
<table><tr><th>Stratégie</th><th>Jointures</th><th>Inconvénient</th></tr>
<tr><td>Garder mère + filles</td><td>systématiques</td><td>—</td></tr><tr><td>Mère seule + colonne de type</td><td>aucune</td><td>colonnes vides (NULL)</td></tr><tr><td>Filles seules</td><td>aucune</td><td>attributs communs recopiés</td></tr></table>
<p>Toutes les tables du MLD ne sont pas forcément nécessaires au MPD : on choisit selon les <b>requêtes les plus fréquentes</b>.</p>
<h3>Clé naturelle ou clé technique ?</h3>
<table><tr><th>Critère</th><th>Naturelle (n° sécu, ISBN, email)</th><th>Technique (id auto)</th></tr>
<tr><td>Stabilité</td><td>peut changer</td><td>ne change jamais</td></tr><tr><td>Taille</td><td>longue, parfois composée</td><td>un entier</td></tr>
<tr><td>Jointures</td><td>plus lourdes</td><td>rapides</td></tr><tr><td>Confidentialité</td><td>peut exposer</td><td>neutre</td></tr></table>
<p>Bonne pratique : <b>clé technique comme PK</b> + <b>UNIQUE</b> sur la clé naturelle.</p>

<h2>Optimiser : les principes</h2>
<p>Optimiser = concevoir un MPD qui modifie le MLD pour <b>accélérer certains traitements</b>. Ça dépend de l'usage (lectures ou écritures ?), du SGBD, du matériel, du volume. Beaucoup de lectures, peu de créations → index, attributs calculés.</p>
<h3>Redondance volontaire</h3>
<p>Interdite au MCD, elle peut être <b>réintroduite volontairement</b> au MPD pour accélérer les consultations. Coûts : risque d'<b>incohérence</b> et écritures plus lentes.</p>
<div class="box ko"><b>Règles d'or</b><p>Toute redondance doit être <b>tenue</b> (triggers/contraintes), sinon elle finit incohérente. Elle se justifie par des <b>mesures</b> (nb de lignes, d'utilisateurs, fréquence, temps de réponse) — <b>jamais par le confort du développeur</b> (« ça m'évite une jointure »).</p></div>

<h2>L'indexation</h2>
<p>Un index est une structure construite à partir d'un attribut et de la clé primaire, <b>triée et maintenue triée</b> sur cet attribut.</p>
<table><tr><th></th><th>Sans index</th><th>Avec index</th></tr><tr><td>Méthode</td><td>parcours complet</td><td>recherche dichotomique</td></tr><tr><td>Coût</td><td>~ n lectures</td><td>~ log₂(n) lectures</td></tr><tr><td>1 million de lignes</td><td>1 000 000 lectures</td><td>≈ 20 lectures</td></tr></table>
<ul><li><b>Déjà indexé</b> : clés primaires et colonnes UNIQUE (auto). FK : pas toujours, selon le SGBD.</li>
<li><b>Bons candidats</b> : colonnes de filtre / jointure / tri, clés étrangères, colonnes <b>sélectives</b>.</li>
<li><b>Mauvais candidats</b> : petites tables, colonnes peu sélectives (booléen), tables très souvent modifiées.</li></ul>
<div class="box warn"><b>Un index inutile coûte</b><p>Il est mis à jour à chaque écriture et occupe de la place.</p></div>

<h2>Attributs calculés</h2>
<p>Valeur déduite d'autres attributs (ex. montant d'une commande = Σ quantité × prix des lignes) ; il duplique une information.</p>
<table><tr><th>Critère</th><th>Vue</th><th>Colonne stockée</th></tr><tr><td>Réalité</td><td>virtuelle</td><td>physique</td></tr><tr><td>Cohérence</td><td>toujours à jour</td><td>à garantir</td></tr><tr><td>Lecture</td><td>coût du calcul</td><td>immédiate</td></tr><tr><td>Écriture</td><td>rien à faire</td><td>triggers à tenir</td></tr></table>
<p><b>Essayer la vue en premier</b> (aucune redondance). Si on stocke : <b>lister tous les événements</b> qui modifient les sources, chacun demande un trigger (ex. le prix d'un produit change → le total stocké est faux).</p>
<div class="box"><b>La vraie réponse est métier</b><p>Les anciennes commandes doivent-elles changer de montant ? Non : on <b>copie le prix au moment de la commande</b>. Ce n'est plus de l'optimisation, c'est de l'<b>historisation</b>.</p></div>

<h2>Liens directs et duplication</h2>
<p><b>Lien direct</b> : FK reliant deux tables <b>déjà reliées</b> via des tables intermédiaires. Avec A(<u>a</u>, ax, #b), B(<u>b</u>, bx, #c), C(<u>c</u>, cx) → on ajoute <b>#c</b> dans A. Intérêt : moins de jointures. Coût : rester cohérent avec le chemin → trigger à chaque modification du chemin. Si on ne met pas à jour les lignes existantes, ce n'est plus un raccourci mais une <b>donnée à part entière</b>.</p>
<p><b>Duplication</b> : recopier un attribut d'une table dans une autre (fusion partielle). Intérêt : afficher sans jointure. Coût : 2 événements à couvrir (création du lien, modification de la source). Modifier une source peut mettre à jour des <b>milliers de lignes</b>.</p>
`});

/* ================= 7. SQL ================= */
C.push({ id: 'sql', icone: '🧪', titre: 'SQL (SQLite)', resume: 'Types SQLite, CREATE / ALTER / DROP, CRUD, SELECT, filtres, agrégats, GROUP BY / HAVING, jointures, sous-requêtes.', html: `
<p>En TP : <b>DB Browser for SQLite</b> avec la base <code>france.db</code> (tables <code>villes_france_free</code>, <code>departement</code>). Entraîne-toi dans le <a href="#/ue/sibdd/sql">Labo SQL</a> du site, qui reproduit ce schéma.</p>
<h2>Les 5 classes de stockage SQLite</h2>
<table><tr><th>Classe</th><th>Contenu</th></tr><tr><td><code>NULL</code></td><td>valeur absente</td></tr><tr><td><code>INTEGER</code></td><td>entier signé (1 à 8 octets)</td></tr><tr><td><code>REAL</code></td><td>virgule flottante</td></tr><tr><td><code>TEXT</code></td><td>chaîne de caractères</td></tr><tr><td><code>BLOB</code></td><td>binaire (image, fichier)</td></tr></table>
<h2>Définir les tables (LDD)</h2>
<pre><code>CREATE TABLE client (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,
  nom   TEXT NOT NULL,
  email TEXT UNIQUE,
  age   INTEGER CHECK (age >= 0)
);
CREATE TABLE commande (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  date_cmd  TEXT NOT NULL,
  client_id INTEGER NOT NULL,
  FOREIGN KEY (client_id) REFERENCES client(id) ON DELETE CASCADE
);
-- table d'association (règle 3) : PK composée
CREATE TABLE ligne (
  commande_id INTEGER REFERENCES commande(id),
  produit_id  INTEGER REFERENCES produit(id),
  quantite    INTEGER NOT NULL,
  PRIMARY KEY (commande_id, produit_id)
);
PRAGMA foreign_keys = ON;   -- ⚠️ à activer à chaque connexion SQLite
ALTER TABLE client ADD COLUMN tel TEXT;
ALTER TABLE client RENAME TO clients;
DROP TABLE IF EXISTS ligne;</code></pre>
<div class="box warn"><b>Limites SQLite</b><p>Pas de suppression de colonne ni d'ajout de clé étrangère après coup (dans les versions du TP) → il faut recréer la table.</p></div>
<h2>Manipuler les données (CRUD)</h2>
<pre><code>INSERT INTO client (nom, age) VALUES ('Alice', 22), ('Bob', 30);
UPDATE client SET age = 23 WHERE nom = 'Alice';   -- ⚠️ sans WHERE : toutes les lignes !
DELETE FROM client WHERE nom = 'Bob';</code></pre>
<h2>Interroger : SELECT</h2>
<p>Ordre d'écriture : <b>SELECT → FROM → JOIN → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT</b>.<br>Ordre d'exécution logique : FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.</p>
<pre><code>SELECT ville_nom, ville_population_2012
FROM villes_france_free
WHERE ville_population_2012 BETWEEN 100000 AND 200000
ORDER BY ville_population_2012 DESC
LIMIT 10;</code></pre>
<table><tr><th>Besoin</th><th>Syntaxe</th></tr>
<tr><td>Comparaisons</td><td><code>= &lt;&gt; &lt; &gt;= BETWEEN a AND b IN (…)</code></td></tr>
<tr><td>Motif</td><td><code>LIKE 'Saint%'</code> (% = n caractères, _ = 1 caractère)</td></tr>
<tr><td>Valeur absente</td><td><code>IS NULL</code> / <code>IS NOT NULL</code> (jamais <code>= NULL</code>)</td></tr>
<tr><td>Sans doublons</td><td><code>SELECT DISTINCT …</code></td></tr>
<tr><td>Texte</td><td><code>LENGTH(x)</code>, <code>UPPER</code>, <code>SUBSTR(x, debut, n)</code>, <code>REPLACE(x,'a','b')</code>, concat <code>||</code></td></tr>
<tr><td>Nombres</td><td><code>ROUND(x, 2)</code>, <code>ABS</code>, opérations <code>+ - * /</code> (⚠️ division entière entre entiers : multiplier par 1.0)</td></tr>
<tr><td>Alias</td><td><code>SELECT x AS nom … FROM table t</code></td></tr></table>
<h2>Agrégats et regroupements</h2>
<pre><code>SELECT ville_departement, COUNT(*) AS nb, SUM(ville_population_2012) AS pop
FROM villes_france_free
GROUP BY ville_departement
HAVING SUM(ville_population_2012) > 2000000
ORDER BY pop DESC;</code></pre>
<p>Fonctions : <code>COUNT(*)</code>, <code>COUNT(col)</code> (ignore les NULL), <code>SUM</code>, <code>AVG</code>, <code>MIN</code>, <code>MAX</code>.</p>
<div class="box"><b>WHERE vs HAVING</b><p><b>WHERE</b> filtre les <b>lignes</b> avant regroupement ; <b>HAVING</b> filtre les <b>groupes</b> après (et peut utiliser un agrégat).</p></div>
<h2>Jointures</h2>
<pre><code>SELECT v.ville_nom, d.departement_nom
FROM villes_france_free v
JOIN departement d ON d.departement_code = v.ville_departement
ORDER BY v.ville_population_2012 DESC LIMIT 10;</code></pre>
<p><code>JOIN</code> (= INNER) : seulement les lignes qui correspondent des deux côtés. <code>LEFT JOIN</code> : toutes les lignes de gauche, NULL à droite si pas de correspondance (utile pour « ceux qui n'ont pas de… »).</p>
<h2>Sous-requêtes</h2>
<pre><code>-- villes plus grandes que la superficie moyenne
SELECT ville_nom, ville_surface FROM villes_france_free
WHERE ville_surface > (SELECT AVG(ville_surface) FROM villes_france_free);

-- nombre de villes des départements du Centre-Val de Loire
SELECT COUNT(*) FROM villes_france_free
WHERE ville_departement IN ('18','28','36','37','41','45');</code></pre>
`});
})();
