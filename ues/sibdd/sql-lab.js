/* Labo SQL — extrait simplifié de france.db (valeurs approximatives, pour l'entraînement) */
(() => {
const deps = [
  ['01','Ain'],['02','Aisne'],['04','Alpes-de-Haute-Provence'],['05','Hautes-Alpes'],['06','Alpes-Maritimes'],['13','Bouches-du-Rhône'],['14','Calvados'],['17','Charente-Maritime'],['18','Cher'],
  ['21','Côte-d\'Or'],['22','Côtes-d\'Armor'],['23','Creuse'],['25','Doubs'],['26','Drôme'],['28','Eure-et-Loir'],['29','Finistère'],['2A','Corse-du-Sud'],['2B','Haute-Corse'],
  ['30','Gard'],['31','Haute-Garonne'],['33','Gironde'],['34','Hérault'],['35','Ille-et-Vilaine'],['36','Indre'],['37','Indre-et-Loire'],['38','Isère'],['39','Jura'],
  ['41','Loir-et-Cher'],['42','Loire'],['44','Loire-Atlantique'],['45','Loiret'],['49','Maine-et-Loire'],['50','Manche'],['51','Marne'],['54','Meurthe-et-Moselle'],
  ['57','Moselle'],['59','Nord'],['63','Puy-de-Dôme'],['66','Pyrénées-Orientales'],['67','Bas-Rhin'],['68','Haut-Rhin'],['69','Rhône'],['70','Haute-Saône'],['72','Sarthe'],
  ['73','Savoie'],['74','Haute-Savoie'],['75','Paris'],['76','Seine-Maritime'],['78','Yvelines'],['80','Somme'],['82','Tarn-et-Garonne'],['85','Vendée'],['83','Var'],['87','Haute-Vienne'],
  ['93','Seine-Saint-Denis'],['971','Guadeloupe'],['972','Martinique'],['973','Guyane'],['974','La Réunion'],['976','Mayotte']
];
// dep, nom, code postal, pop2010, pop2012, surface (km²), zmin, zmax
const villes = [
  ['75','Paris','75001',2243833,2240621,105.4,28,131],['13','Marseille','13001',850636,852516,240.62,0,640],['69','Lyon','69001',484344,496343,47.87,162,312],
  ['31','Toulouse','31000',441802,453317,118.3,115,263],['06','Nice','06000',343304,343629,71.92,0,520],['44','Nantes','44000',287845,291604,65.19,2,52],
  ['67','Strasbourg','67000',271708,274394,78.26,132,151],['34','Montpellier','34000',257351,268456,56.88,7,121],['33','Bordeaux','33000',239157,241287,49.36,1,42],
  ['59','Lille','59000',227560,228652,34.51,17,44],['35','Rennes','35000',207178,209860,50.39,20,74],['51','Reims','51100',179992,181893,46.9,75,135],
  ['76','Le Havre','76600',175497,173142,46.95,0,105],['42','Saint-Étienne','42000',171260,171483,79.97,422,1117],['83','Toulon','83000',164899,163760,42.84,0,589],
  ['38','Grenoble','38000',155637,158346,18.13,204,500],['21','Dijon','21000',151576,153003,40.41,220,410],['49','Angers','49000',147305,149017,42.7,12,61],
  ['30','Nîmes','30000',143468,146709,161.85,21,215],['69','Villeurbanne','69100',145034,147192,14.52,160,175],['72','Le Mans','72000',143813,143599,52.81,38,134],
  ['13','Aix-en-Provence','13090',141438,141545,186.08,103,467],['63','Clermont-Ferrand','63000',140957,141463,42.67,321,602],['29','Brest','29200',141315,139676,49.51,0,103],
  ['37','Tours','37000',134803,134978,34.36,44,108],['87','Limoges','87000',139150,137758,77.45,209,432],['80','Amiens','80000',133448,132699,49.46,14,106],
  ['66','Perpignan','66000',117419,118238,68.07,8,87],['57','Metz','57000',119551,118634,41.94,162,256],['25','Besançon','25000',117599,116914,65.05,235,617],
  ['45','Orléans','45000',114167,114375,27.48,90,124],['76','Rouen','76000',110618,111553,21.38,2,152],['68','Mulhouse','68100',111860,112063,22.18,233,332],
  ['14','Caen','14000',109312,107229,25.7,2,72],['54','Nancy','54000',105421,104321,15.01,188,353],['93','Saint-Denis','93200',105749,107762,12.36,23,46],
  ['974','Saint-Denis','97400',145022,145209,142.79,0,2276],['974','Saint-Paul','97460',103498,104332,241.28,0,2780],['974','Saint-Pierre','97410',77755,80181,95.99,0,1300],
  ['974','Sainte-Marie','97438',31407,31944,87.21,0,2290],['972','Fort-de-France','97200',87216,85433,44.21,0,1196],['971','Pointe-à-Pitre','97110',16427,16410,2.66,0,null],
  ['973','Cayenne','97300',55753,55817,23.6,0,233],['976','Mamoudzou','97600',53022,57281,41.94,0,null],['06','Saint-Paul','06570',3510,3469,7.33,103,520],
  ['18','Bourges','18000',67189,66602,68.74,116,167],['41','Blois','41000',46351,46390,37.46,63,133],['28','Chartres','28000',39159,38875,16.85,112,159],
  ['36','Châteauroux','36000',46386,45521,25.54,137,172],['37','Joué-lès-Tours','37300',36517,37126,33.71,52,104],['37','Amboise','37400',13052,13221,39.95,52,119],
  ['49','Cholet','49300',54121,54186,87.6,51,180],['49','Saumur','49400',28070,27486,66.25,24,110],['05','Briançon','05100',11841,11903,28.12,1167,2540],
  ['66','Font-Romeu-Odeillo-Via','66120',1968,2004,28.43,1508,2213],['73','Val-d\'Isère','73150',1683,1610,94.19,1785,3599],['73','Tignes','73320',2384,2447,81.24,1550,3656],
  ['74','Chamonix-Mont-Blanc','74400',9012,8906,116.53,995,4807],['38','Huez','38750',1349,1364,19.56,1060,3330],['05','Saint-Véran','05350',270,255,44.7,1756,3175],
  ['35','Saint-Malo','35400',46342,45980,36.58,0,51],['44','Saint-Nazaire','44600',67940,68616,46.79,0,50],['02','Saint-Quentin','02100',56569,56313,22.56,68,117],
  ['22','Saint-Brieuc','22000',46087,45879,21.85,0,126],['50','Saint-Lô','50000',19136,19192,23.19,6,133],['70','Saint-Loup-sur-Semouse','70800',3488,3384,17.41,222,289],
  ['23','Saint-Loup','23130',140,138,13.5,370,null],['39','Saint-Loup','39120',214,219,8.6,190,210],['34','Loupian','34140',2033,2083,12.3,0,113],
  ['78','Chanteloup-les-Vignes','78570',9842,10096,3.95,20,186],['66','Sainte-Marie','66470',4433,4528,8.34,0,16],['25','Sainte-Marie','25113',96,99,4.2,330,500],
  ['26','Valence','26000',64367,62481,36.69,106,210],['82','Valence','82400',5156,5242,21.84,55,160],['2A','Ajaccio','20000',66809,67507,82.03,0,790],
  ['2B','Bastia','20200',43577,43545,19.38,0,960],['33','Castelmoron-d\'Albret','33540',57,55,0.04,15,54],['22','Plessix-Balisson','22650',90,92,0.08,60,90],
  ['17','La Rochelle','17000',74707,74344,28.43,0,28],['01','Bourg-en-Bresse','01000',40196,40490,23.86,217,262],['59','Roubaix','59100',94713,95028,13.23,17,52],
  ['59','Tourcoing','59200',92389,93974,15.19,22,67]
];
const q = v => v === null ? 'NULL' : typeof v === 'number' ? v : `'${String(v).replace(/'/g, "''")}'`;
const setup = `
CREATE TABLE departement (departement_id INTEGER PRIMARY KEY, departement_code TEXT UNIQUE NOT NULL, departement_nom TEXT NOT NULL);
CREATE TABLE villes_france_free (ville_id INTEGER PRIMARY KEY, ville_departement TEXT REFERENCES departement(departement_code), ville_nom TEXT NOT NULL,
  ville_code_postal TEXT, ville_population_2010 INTEGER, ville_population_2012 INTEGER, ville_surface REAL, ville_zmin INTEGER, ville_zmax INTEGER);
INSERT INTO departement VALUES ${deps.map((d, i) => `(${i + 1},${q(d[0])},${q(d[1])})`).join(',')};
INSERT INTO villes_france_free VALUES ${villes.map((v, i) => `(${i + 1},${v.map(q).join(',')})`).join(',')};`;

const CENTRE = "('18','28','36','37','41','45')";
const exos = [
  // Exercice 1 — observation
  { g: 'Ex. 1 · Observation', t: 'Population de Tours en 2012', e: 'Affiche la population 2012 de la ville de Tours.', s: "SELECT ville_population_2012 FROM villes_france_free WHERE ville_nom = 'Tours';", h: 'Un simple WHERE sur ville_nom.' },
  { g: 'Ex. 1 · Observation', t: 'Les départements d\'une ville', e: 'Quel est le code et le nom du département de Cholet ?', s: "SELECT d.departement_code, d.departement_nom FROM villes_france_free v JOIN departement d ON d.departement_code = v.ville_departement WHERE v.ville_nom = 'Cholet';", h: 'ville_departement est une clé étrangère vers departement.departement_code.' },
  // Exercice 2 — SQL basique
  { g: 'Ex. 2 · SQL basique', t: '10 villes les plus peuplées (2012)', e: 'Liste des 10 villes les plus peuplées en 2012 (nom et population).', s: 'SELECT ville_nom, ville_population_2012 FROM villes_france_free ORDER BY ville_population_2012 DESC LIMIT 10;', o: true, h: 'ORDER BY … DESC puis LIMIT.' },
  { g: 'Ex. 2 · SQL basique', t: 'Plus faibles superficies', e: 'Les 10 villes ayant la plus faible superficie (nom, surface).', s: 'SELECT ville_nom, ville_surface FROM villes_france_free ORDER BY ville_surface ASC LIMIT 10;', o: true, h: 'Tri croissant sur ville_surface.' },
  { g: 'Ex. 2 · SQL basique', t: 'Altitude max non renseignée', e: 'Villes dont l\'altitude maximale (zmax) n\'est pas renseignée.', s: 'SELECT ville_nom FROM villes_france_free WHERE ville_zmax IS NULL;', h: 'On ne compare jamais avec = NULL.' },
  { g: 'Ex. 2 · SQL basique', t: 'Le nom le plus long', e: 'Le nom de la ville le plus long.', s: 'SELECT ville_nom FROM villes_france_free ORDER BY LENGTH(ville_nom) DESC LIMIT 1;', h: 'LENGTH() dans le ORDER BY.' },
  { g: 'Ex. 2 · SQL basique', t: 'Entre 100 000 et 200 000 habitants', e: 'Villes ayant une population 2012 entre 100 000 et 200 000.', s: 'SELECT ville_nom, ville_population_2012 FROM villes_france_free WHERE ville_population_2012 BETWEEN 100000 AND 200000;', h: 'BETWEEN est inclusif.' },
  { g: 'Ex. 2 · SQL basique', t: 'Montagne et croissance', e: 'Villes avec une altitude minimale (zmin) d\'au moins 1000 m et dont la population a augmenté entre 2010 et 2012.', s: 'SELECT ville_nom FROM villes_france_free WHERE ville_zmin >= 1000 AND ville_population_2012 > ville_population_2010;', h: 'Deux conditions avec AND ; on peut comparer deux colonnes.' },
  { g: 'Ex. 2 · SQL basique', t: 'Départements d\'outre-mer', e: 'Départements dont le code commence par « 97 ».', s: "SELECT departement_code, departement_nom FROM departement WHERE departement_code LIKE '97%';", h: "LIKE '97%'." },
  { g: 'Ex. 2 · SQL basique', t: 'Retirer « Saint- »', e: 'Villes qui commencent par « Saint- » (avec tiret), affichées sans ce préfixe.', s: "SELECT SUBSTR(ville_nom, 7) FROM villes_france_free WHERE ville_nom LIKE 'Saint-%';", h: "SUBSTR(ville_nom, 7) ou REPLACE(ville_nom, 'Saint-', '')." },
  { g: 'Ex. 2 · SQL basique', t: 'Noms contenant « loup »', e: 'Tous les noms distincts de villes contenant « loup ».', s: "SELECT DISTINCT ville_nom FROM villes_france_free WHERE ville_nom LIKE '%loup%';", h: 'DISTINCT + LIKE avec % des deux côtés (LIKE est insensible à la casse en SQLite).' },
  { g: 'Ex. 2 · SQL basique', t: 'Compter les « Saint… »', e: 'Nombre de villes dont le nom commence par « Saint » (Sainte compris).', s: "SELECT COUNT(*) FROM villes_france_free WHERE ville_nom LIKE 'Saint%';", h: 'COUNT(*).' },
  { g: 'Ex. 2 · SQL basique', t: 'Centre-Val de Loire', e: 'Nombre total de villes dans les départements de la région Centre-Val de Loire (18, 28, 36, 37, 41, 45).', s: `SELECT COUNT(*) FROM villes_france_free WHERE ville_departement IN ${CENTRE};`, h: 'IN (…).' },
  { g: 'Ex. 2 · SQL basique', t: 'Altitudes extrêmes par département', e: 'Pour chaque département : code, plus basse et plus haute altitude minimale (zmin) de ses villes.', s: 'SELECT ville_departement, MIN(ville_zmin), MAX(ville_zmin) FROM villes_france_free GROUP BY ville_departement;', h: 'GROUP BY ville_departement avec MIN et MAX.' },
  { g: 'Ex. 2 · SQL basique', t: 'Noms en doublon', e: 'Noms portés par plusieurs communes, avec le nombre de communes, les plus fréquents d\'abord.', s: 'SELECT ville_nom, COUNT(*) AS nb FROM villes_france_free GROUP BY ville_nom HAVING COUNT(*) > 1 ORDER BY nb DESC;', h: 'GROUP BY + HAVING COUNT(*) > 1.' },
  { g: 'Ex. 2 · SQL basique', t: 'Départements à plus de 2 M hab.', e: 'Départements (code) dont la somme des populations 2012 des villes dépasse 2 millions.', s: 'SELECT ville_departement, SUM(ville_population_2012) FROM villes_france_free GROUP BY ville_departement HAVING SUM(ville_population_2012) > 2000000;', h: 'Le filtre porte sur un agrégat → HAVING.' },
  { g: 'Ex. 2 · SQL basique', t: 'Densité moyenne', e: 'Les 5 départements dont les villes ont la plus grande densité moyenne (habitants 2012 / km²), arrondie à 2 décimales.', s: 'SELECT ville_departement, ROUND(AVG(ville_population_2012 / ville_surface), 2) AS densite FROM villes_france_free GROUP BY ville_departement ORDER BY densite DESC LIMIT 5;', o: true, h: 'AVG(pop / surface) puis ROUND(…, 2).' },
  // Exercice 3 — jointures
  { g: 'Ex. 3 · Jointures & sous-requêtes', t: 'Top 10 avec département', e: 'Nom des 10 villes les plus peuplées en 2012 et nom de leur département.', s: 'SELECT v.ville_nom, d.departement_nom FROM villes_france_free v JOIN departement d ON d.departement_code = v.ville_departement ORDER BY v.ville_population_2012 DESC LIMIT 10;', o: true, h: 'JOIN … ON d.departement_code = v.ville_departement.' },
  { g: 'Ex. 3 · Jointures & sous-requêtes', t: 'Communes par département', e: 'Pour chaque département : nom, code et nombre de communes, les départements avec le plus de communes en premier.', s: 'SELECT d.departement_nom, d.departement_code, COUNT(*) AS nb FROM departement d JOIN villes_france_free v ON v.ville_departement = d.departement_code GROUP BY d.departement_code ORDER BY nb DESC;', h: 'Jointure + GROUP BY + COUNT.' },
  { g: 'Ex. 3 · Jointures & sous-requêtes', t: 'Plus grands départements', e: 'Noms des 10 départements ayant la plus grande superficie cumulée de leurs villes.', s: 'SELECT d.departement_nom, SUM(v.ville_surface) AS s FROM departement d JOIN villes_france_free v ON v.ville_departement = d.departement_code GROUP BY d.departement_code ORDER BY s DESC LIMIT 10;', o: true, h: 'SUM(ville_surface) par département.' },
  { g: 'Ex. 3 · Jointures & sous-requêtes', t: 'Au-dessus de la moyenne', e: 'En une seule requête : villes dont la superficie est supérieure à la superficie moyenne.', s: 'SELECT ville_nom FROM villes_france_free WHERE ville_surface > (SELECT AVG(ville_surface) FROM villes_france_free);', h: 'Sous-requête dans le WHERE.' },
  { g: 'Ex. 3 · Jointures & sous-requêtes', t: 'Départements sans ville', e: 'Départements de la table departement qui n\'ont aucune ville dans villes_france_free (nom).', s: 'SELECT d.departement_nom FROM departement d LEFT JOIN villes_france_free v ON v.ville_departement = d.departement_code WHERE v.ville_id IS NULL;', h: 'LEFT JOIN + IS NULL, ou NOT IN (sous-requête). (Peut renvoyer 0 ligne : c\'est une réponse valable !)' }
];
SQL_LAB.sibdd = { setup, exos,
  schema: { departement: ['departement_id INTEGER PK', 'departement_code TEXT UNIQUE', 'departement_nom TEXT'],
    villes_france_free: ['ville_id INTEGER PK', 'ville_departement TEXT FK→departement_code', 'ville_nom TEXT', 'ville_code_postal TEXT', 'ville_population_2010 INTEGER', 'ville_population_2012 INTEGER', 'ville_surface REAL (km²)', 'ville_zmin INTEGER (m)', 'ville_zmax INTEGER (m)'] },
  creation: { titre: 'Ex. 4 · Créer la base biodiversité', enonce: `Des scientifiques veulent enregistrer : les <b>utilisateurs</b> (pseudo, mail, mot de passe, âge) ; les <b>espèces</b> (nom, famille, rareté) ; les <b>parcs/réserves</b> (nom, surface, entité responsable) ; les <b>zones</b> d'un parc (coordonnées GPS, type, accessibilité) ; chaque <b>observation</b> d'une espèce par un utilisateur dans une zone à une date-heure, confirmée par une photo. Puis on ajoute le <b>type d'utilisateur</b> (lambda, garde forestier, scientifique).`,
    correction: `PRAGMA foreign_keys = ON;
CREATE TABLE type_utilisateur (id INTEGER PRIMARY KEY AUTOINCREMENT, libelle TEXT NOT NULL UNIQUE);
CREATE TABLE utilisateur (
  pseudo TEXT PRIMARY KEY, mail TEXT NOT NULL UNIQUE, mot_de_passe TEXT NOT NULL,
  age INTEGER CHECK (age > 0),
  type_id INTEGER NOT NULL REFERENCES type_utilisateur(id));
CREATE TABLE espece (id INTEGER PRIMARY KEY AUTOINCREMENT, nom TEXT NOT NULL, famille TEXT, rarete TEXT);
CREATE TABLE parc (id INTEGER PRIMARY KEY AUTOINCREMENT, nom TEXT NOT NULL, surface REAL, responsable TEXT);
CREATE TABLE zone (
  id INTEGER PRIMARY KEY AUTOINCREMENT, latitude REAL, longitude REAL, type_zone TEXT,
  accessible INTEGER CHECK (accessible IN (0,1)),
  parc_id INTEGER NOT NULL REFERENCES parc(id) ON DELETE CASCADE);
CREATE TABLE observation (
  pseudo TEXT REFERENCES utilisateur(pseudo), espece_id INTEGER REFERENCES espece(id),
  zone_id INTEGER REFERENCES zone(id), date_heure TEXT NOT NULL, photo TEXT NOT NULL,
  PRIMARY KEY (pseudo, espece_id, zone_id, date_heure));

INSERT INTO type_utilisateur (libelle) VALUES ('lambda'), ('garde forestier'), ('scientifique');
INSERT INTO utilisateur VALUES ('tibo', 'tibo@mail.fr', 'hash', 20, 3);
INSERT INTO espece (nom, famille, rarete) VALUES ('Loutre d''Europe', 'Mustélidés', 'rare');
INSERT INTO parc (nom, surface, responsable) VALUES ('Parc de Brière', 550, 'PNR Brière');
INSERT INTO zone (latitude, longitude, type_zone, accessible, parc_id) VALUES (47.36, -2.19, 'point d''eau', 1, 1);
INSERT INTO observation VALUES ('tibo', 1, 1, '2026-12-14 08:30', 'loutre.jpg');
SELECT u.pseudo, t.libelle, e.nom, o.date_heure FROM observation o
JOIN utilisateur u ON u.pseudo = o.pseudo JOIN type_utilisateur t ON t.id = u.type_id
JOIN espece e ON e.id = o.espece_id;` }
};
})();
