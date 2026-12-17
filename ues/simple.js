/* Encadrés « En clair » : l'idée de chaque chapitre en langage simple, affichés en haut des fiches */
window.SIMPLE = {
sibdd: {
  intro: {
    idee: 'Une base de données, c\'est un ensemble de <b>tableaux</b> (les tables) qui se répondent entre eux. Le <b>SGBD</b> (MySQL, SQLite…) est le logiciel qui range ces tableaux et répond à tes questions en SQL.',
    image: 'Un classeur Excel bien organisé : un onglet « Clients », un onglet « Commandes ». Dans chaque commande, on note le <b>numéro du client</b> au lieu de recopier son nom.',
    exemple: 'Table Client : (1, Alice) (2, Bob). Table Commande : (n°10, client 1). Le « 1 » est une <b>clé étrangère</b> : il renvoie à Alice. Le numéro de chaque ligne (1, 2, 10) est la <b>clé primaire</b> : unique, jamais vide.',
    piege: 'Ne confonds pas clé <b>primaire</b> (identifie la ligne dans SA table) et clé <b>étrangère</b> (pointe vers une ligne d\'une AUTRE table).'
  },
  usecases: {
    idee: 'Avant de faire la base, on liste <b>qui</b> utilise le logiciel et <b>ce qu\'il veut faire</b> avec. Chaque action utile = un cas d\'utilisation (une bulle). Chaque personne/rôle = un acteur (un bonhomme).',
    image: 'Le menu d\'un restaurant vu par chaque personne : le serveur « prend une commande », le gérant « encaisse ». Le dessin montre qui a accès à quoi.',
    exemple: '« Prendre une commande » inclut toujours « Identifier la table » → <b>include</b>. « Appliquer une remise » n\'arrive que si le client est fidèle → <b>extend</b>.',
    piege: 'Un cas = un <b>verbe + quelque chose</b> (« Réserver un séjour »), jamais « Gestion des réservations ».'
  },
  mcd: {
    idee: 'Le MCD est un <b>dessin</b> des données : des rectangles (les choses qu\'on garde : Client, Commande) reliés par des ovales (ce qui les lie : « passe »). Sur chaque trait, deux chiffres disent <b>combien de fois</b>.',
    image: 'Un plan d\'architecte avant de construire la maison : on décide quoi stocker avant de créer les tables.',
    exemple: 'Client <b>0,n</b> — Passe — <b>1,1</b> Commande. Lis toujours en partant de l\'entité : « UN client passe 0 ou plusieurs commandes », « UNE commande est passée par 1 seul client ».',
    piege: 'Le chiffre à côté de Client parle du client (combien de commandes il a), pas de la commande.'
  },
  'mcd-avance': {
    idee: 'Ce sont les cas un peu tordus qui tombent à l\'examen. Il faut surtout savoir les <b>reconnaître</b> dans l\'énoncé.',
    image: '(R) = un numéro d\'appartement n\'a de sens que dans SON immeuble. CIF = pour un service et un jour, il n\'y a qu\'UN médecin de garde. Réflexive = une entité liée à elle-même (un animal parent d\'un autre animal).',
    exemple: '« Les chambres sont numérotées dans chaque service » → <b>1,1(R)</b>. « Chaque jour, chaque service a un seul médecin de garde » → ternaire Médecin–Service–Jour + <b>CIF</b> vers Médecin.',
    piege: 'Une ternaire a toujours <b>0,n partout</b> : l\'unicité s\'exprime avec la CIF, pas avec un 1,1.'
  },
  mld: {
    idee: 'Le MLD transforme le dessin en <b>liste de tables</b>. Il y a 3 règles à appliquer mécaniquement : 1) chaque rectangle devient une table ; 2) si un côté a un max à 1, on ajoute juste une colonne (#) ; 3) si les deux côtés ont un max à n, on crée une table de liaison.',
    image: 'Un client a plusieurs commandes → on écrit le n° du client <b>dans</b> chaque commande. Un étudiant suit plusieurs cours ET un cours a plusieurs étudiants → il faut une table « Inscription » à part.',
    exemple: 'Client 0,n — Passe — 1,1 Commande → <code>Commande(numCommande, date, #numClient)</code>. Joueur 0,n — Participe — 1,n Partie → <code>Participe(#idJoueur, #idPartie, score)</code>.',
    piege: 'La clé étrangère va toujours du côté où il y a <b>1,1 (ou 0,1)</b>.'
  },
  methode: {
    idee: 'À l\'examen : surligne l\'énoncé, liste les entités, relie-les, mets les chiffres, puis vérifie. Pas besoin d\'être créatif : chaque phrase du sujet doit apparaître quelque part dans le schéma.',
    image: 'Comme une recette : noms = ingrédients (entités), verbes = étapes (associations), quantités = dosages (cardinalités).',
    exemple: '« Un adhérent emprunte des livres » → Adherent, Livre (noms) + Emprunte (verbe). « des » → n. « un adhérent peut ne rien emprunter » → 0.',
    piege: 'Les mots « total », « nombre de », « âge » dans le sujet sont des pièges : ça se calcule, on ne le stocke pas.'
  },
  mpd: {
    idee: 'Le MPD, c\'est le MLD prêt pour un vrai logiciel : on choisit les <b>types</b> (texte, nombre, date), on ajoute les <b>règles</b> (obligatoire, unique) et on accélère ce qui est lent (index).',
    image: 'Le MLD est le plan, le MPD c\'est le chantier : on choisit les matériaux exacts.',
    exemple: 'Code postal en texte <code>CHAR(5)</code> (sinon 01000 devient 1000). Prix en <code>DECIMAL(10,2)</code>. « Si je supprime une commande, ses lignes partent avec » → <code>ON DELETE CASCADE</code>.',
    piege: 'Un index accélère les recherches mais ralentit les écritures : on n\'en met pas partout.'
  },
  sql: {
    idee: 'SQL sert à <b>poser des questions</b> à la base. On dit ce qu\'on veut (pas comment le trouver) : quelles colonnes, dans quelle table, avec quel filtre.',
    image: 'SELECT = quelles colonnes je veux voir, FROM = dans quel tableau, WHERE = quelles lignes je garde.',
    exemple: '<code>SELECT nom FROM ville WHERE population > 100000 ORDER BY population DESC;</code> → les grandes villes, de la plus peuplée à la moins peuplée.',
    piege: 'WHERE filtre les lignes avant de regrouper, HAVING filtre les groupes après (avec COUNT, SUM…).'
  }
},
se: {
  ordinateur: {
    idee: 'Un ordinateur fait 3 choses : <b>calculer</b> (le processeur), <b>retenir</b> (la mémoire) et <b>communiquer</b> (les périphériques). Le système d\'exploitation est entre le matériel et tes logiciels.',
    image: 'Le processeur est le cuisinier, la RAM est le plan de travail (rapide mais vidé le soir), le disque est le frigo (garde tout).',
    exemple: '2 GHz = 2 milliards de « tops » d\'horloge par seconde. 1 Ko = 1024 octets, 1 octet = 8 bits.',
    piege: 'La RAM s\'efface quand on coupe le courant, le disque non.'
  },
  role: {
    idee: 'Le système d\'exploitation (Windows, Linux) a deux rôles : <b>rendre l\'ordinateur facile à utiliser</b> et <b>partager les ressources</b> (processeur, mémoire, périphériques) entre les programmes.',
    image: 'Un chef d\'orchestre : il décide qui joue quand, et chaque musicien n\'a pas à savoir comment marche la salle.',
    exemple: 'Ton programme appelle juste « écrire » ; c\'est le système qui sait parler à l\'imprimante ou au disque.',
    piege: '4 grandes fonctions à connaître : processeur, mémoire, entrées-sorties, fichiers.'
  },
  interruptions: {
    idee: 'Une <b>interruption</b> est un signal qui dit au processeur « arrête-toi deux secondes, il s\'est passé quelque chose » (fin d\'un transfert, touche appuyée…). Ça évite au processeur d\'attendre sans rien faire.',
    image: 'Au lieu de regarder ton four toutes les 10 secondes (scrutation), tu mets une minuterie qui sonne (interruption).',
    exemple: 'Le programme B tourne (CO = 1002). Le disque sonne → on note 1002, on va traiter l\'alerte (0017), puis on revient à 1002.',
    piege: 'Il faut sauvegarder le compteur ordinal (CO) pour savoir où reprendre.'
  },
  appels: {
    idee: 'Un programme normal n\'a pas le droit de tout faire. Quand il a besoin du système (ouvrir un fichier, lire), il fait un <b>appel système</b> : on passe en mode « superviseur » (tous les droits) le temps de la demande.',
    image: 'Tu ne rentres pas dans la réserve du magasin : tu demandes au vendeur, qui y va pour toi.',
    exemple: '<code>i = 3;</code> → mode utilisateur. <code>open("fichier")</code> → mode superviseur. <code>j = j / 0;</code> → erreur (trappe), le programme est arrêté.',
    piege: '3 façons de passer en mode superviseur : appel système, erreur (trappe), interruption matérielle.'
  },
  processus: {
    idee: 'Un <b>processus</b>, c\'est un programme <b>en train de tourner</b>. Il passe par des états : prêt (attend son tour), élu (il tourne), bloqué (attend quelque chose, comme un fichier).',
    image: 'La file d\'attente à la caisse : tu es « prêt » dans la file, « élu » quand c\'est ton tour, « bloqué » si tu dois retourner chercher un article.',
    exemple: 'Chrome ouvert deux fois = 2 processus du même programme.',
    piege: 'Bloqué → Prêt (pas directement Élu) : quand l\'attente est finie, on retourne dans la file.'
  },
  ordonnancement: {
    idee: 'L\'<b>ordonnanceur</b> choisit quel processus utilise le processeur, et pendant combien de temps. Chaque règle (FIFO, tourniquet, priorité…) donne un ordre différent.',
    image: 'FIFO = premier arrivé, premier servi. Tourniquet = chacun joue 2 minutes à la console puis passe la manette. Priorité = les urgences passent avant.',
    exemple: 'P1 = 24, P2 = 3, P3 = 3. En FIFO dans cet ordre, P3 attend 27 ! Si les courts passent d\'abord, l\'attente moyenne tombe de 17 à 3.',
    piege: 'Temps de séjour = fin − arrivée. Temps d\'attente = séjour − temps de calcul. Et lis bien si « petit chiffre = plus prioritaire » ou l\'inverse.'
  },
  'linux-proc': {
    idee: 'Sous Linux, les processus forment un <b>arbre</b> : chacun a un père (sauf le premier). <code>fork()</code> <b>photocopie</b> le processus : après, le père et le fils continuent tous les deux. <code>exec()</code> remplace le programme par un autre. <code>wait()</code> permet au père d\'attendre la fin de son fils.',
    image: 'fork = tu te clones : le clone a les mêmes souvenirs, puis chacun vit sa vie. Le fils qui a fini mais que le père n\'a pas « attendu » est un <b>zombie</b>. Le fils dont le père est mort est <b>orphelin</b> et adopté par init (PID 1).',
    exemple: 'Après <code>fork()</code>, le fils reçoit <b>0</b> et le père reçoit le <b>PID du fils</b>. a = 20 ; le fils fait +10 (30), le père +100 (120) : chacun a sa copie. Un printf avant le fork s\'affiche 1 fois, un printf après s\'affiche 2 fois.',
    piege: 'L\'ordre des affichages père/fils n\'est <b>pas garanti</b> (c\'est l\'ordonnanceur qui décide). Seul <code>wait()</code> force le père à attendre le fils.'
  },
  synchro: {
    idee: 'Quand deux processus touchent la même donnée en même temps, ça peut casser le résultat. Le <b>sémaphore</b> est un compteur qui fait attendre les processus quand ce n\'est pas leur tour.',
    image: 'La clé des toilettes d\'un café : une seule clé (mutex = 1). Si quelqu\'un l\'a, tu attends ; quand il la rend, le suivant la prend.',
    exemple: '<code>wait(S)</code> = « je prends la clé (ou j\'attends) ». <code>signal(S)</code> = « je rends la clé ».',
    piege: 'Exclusion mutuelle → initialiser à 1. « Attendre que l\'autre ait fini » → initialiser à 0.'
  },
  'synchro-classiques': {
    idee: 'Deux problèmes types : un producteur remplit une boîte pendant qu\'un consommateur la vide (producteur/consommateur), et plusieurs lecteurs peuvent lire en même temps mais un seul rédacteur peut écrire (lecteurs/rédacteurs).',
    image: 'Producteur/consommateur = un cuisinier qui pose des assiettes sur un passe-plat de 3 places et un serveur qui les prend.',
    exemple: 'VIDE = 3 places libres, PLEIN = 0 assiette au départ. Le cuisinier attend une place libre, le serveur attend une assiette.',
    piege: 'Le producteur attend VIDE <b>avant</b> de prendre le mutex, sinon tout peut se bloquer.'
  },
  memoire: {
    idee: 'Chaque programme croit avoir sa propre mémoire qui commence à 0 (adresses <b>logiques</b>). La <b>MMU</b> traduit ces adresses en vraies adresses dans la RAM (adresses <b>physiques</b>).',
    image: 'Chaque appartement a ses pièces « 1, 2, 3 », mais la poste a besoin de l\'adresse complète de l\'immeuble.',
    exemple: 'Deux programmes peuvent tous les deux utiliser « l\'adresse 100 » sans se gêner : la MMU les envoie à des endroits différents.',
    piege: 'La mémoire virtuelle permet d\'avoir des programmes plus gros que la RAM : on ne charge que ce qui sert.'
  },
  pagination: {
    idee: 'On découpe les programmes en morceaux de même taille (<b>pages</b>) et la RAM en cases de la même taille (<b>cadres</b>). Une page peut aller dans n\'importe quel cadre libre.',
    image: 'Un livre découpé en chapitres rangés n\'importe où dans une bibliothèque, avec un sommaire (la table des pages) qui dit où est chaque chapitre.',
    exemple: 'Pages de 4 octets, adresse 13 : page = 13 ÷ 4 = 3, reste 1. La page 3 est dans le cadre 2 → adresse réelle = 2 × 4 + 1 = 9.',
    piege: 'FIFO enlève la page <b>chargée</b> depuis le plus longtemps, même si on vient de s\'en servir.'
  },
  'mmu-tlb': {
    idee: 'Pour traduire une adresse, la MMU regarde d\'abord dans un petit carnet rapide (la <b>TLB</b>). Si elle ne trouve pas, elle regarde la table des pages. Si la page n\'est pas en RAM, c\'est un <b>défaut de page</b> : il faut aller la chercher sur le disque.',
    image: 'TLB = tes contacts favoris. Table des pages = tout ton répertoire. Défaut de page = le numéro n\'est même pas dans ton téléphone, il faut le demander à quelqu\'un.',
    exemple: 'Page 5, décalage 120, cadre 12, pages de 4096 : adresse réelle = 12 × 4096 + 120 = 49 272.',
    piege: 'Ne pas trouver dans la TLB (miss) ne veut <b>pas</b> dire que la page est absente de la RAM.'
  }
}
};
/* d'autres exemples de la vie réelle */
(() => {
  const add = (ue, id, list) => { if (SIMPLE[ue][id]) SIMPLE[ue][id].encore = list; };
  add('sibdd', 'intro', ['Ta carte vitale : ton numéro de sécu est une <b>clé primaire</b> (unique, jamais vide).', 'Sur un ticket de caisse, le n° de carte fidélité renvoie à ta fiche client : c\'est une <b>clé étrangère</b>.', 'ACID au distributeur de billets : soit l\'argent sort ET le compte est débité, soit rien ne se passe (Atomicité).']);
  add('sibdd', 'usecases', ['Netflix : acteur « Abonné », cas « Regarder un film », « Changer d\'abonnement ». Acteur secondaire : la banque pour le paiement.', 'Distributeur de billets : « Retirer de l\'argent » <b>inclut</b> toujours « Saisir son code » ; « Imprimer un ticket » <b>étend</b> le retrait (seulement si tu le demandes).', 'Uber : « Commander une course » (client), « Accepter une course » (chauffeur).']);
  add('sibdd', 'mcd', ['Une personne <b>0,n</b> — Possède — <b>1,1</b> Voiture (carte grise) : une personne peut n\'avoir aucune voiture ou plusieurs ; une voiture a un seul propriétaire.', 'Élève <b>1,1</b> — Appartient — <b>1,n</b> Classe : un élève est dans une seule classe, une classe a au moins un élève.', 'Acteur <b>1,n</b> — Joue — <b>1,n</b> Film, avec le rôle comme attribut de « Joue » (le rôle dépend de l\'acteur ET du film).']);
  add('sibdd', 'mcd-avance', ['(R) : la place 12 n\'a de sens que dans SA salle de cinéma ; le siège 14B dans SON avion.', 'CIF : pour un vol et un siège donnés, il n\'y a qu\'<b>un seul passager</b> → ternaire Vol–Siège–Passager avec CIF vers Passager.', 'Réflexive : « est ami avec » sur Facebook (symétrique), « suit » sur Instagram (asymétrique : je te suis, toi pas forcément).', 'Héritage XT : un véhicule est soit une voiture, soit une moto, jamais les deux.']);
  add('sibdd', 'mld', ['Spotify : Utilisateur ↔ Playlist en n,n → table <code>Abonnement(#idUser, #idPlaylist)</code>.', 'Un livre a un seul éditeur → <code>Livre(isbn, titre, #idEditeur)</code>, pas de table en plus.', 'Ta liste de courses : Courses ↔ Produit en n,n avec une quantité → <code>Ligne(#idCourses, #idProduit, quantite)</code>.']);
  add('sibdd', 'sql', ['« Les restos d\'Angers notés plus de 4 » : <code>SELECT nom FROM resto WHERE ville = \'Angers\' AND note > 4;</code>', '« Combien de films par réalisateur » : <code>SELECT realisateur, COUNT(*) FROM film GROUP BY realisateur;</code>', '« Les clients qui n\'ont jamais commandé » : LEFT JOIN + IS NULL.']);
  add('se', 'ordonnancement', ['FIFO = la file à la boulangerie.', 'Tourniquet = le temps de parole dans une réunion : 2 minutes chacun, puis on passe au suivant.', 'Priorité = les urgences à l\'hôpital ; la famine = le patient avec un petit bobo qui attend toute la nuit.', 'SJF = laisser passer devant toi la personne qui n\'a qu\'un article à la caisse.']);
  add('se', 'linux-proc', ['pere.c : « Bonjour » 1 fois, « Fin » 2 fois. Les PID changent à chaque exécution, et l\'invite > peut s\'afficher avant le message du fils.', 'Zombie = un salarié parti dont le dossier reste ouvert tant que les RH (le père, avec wait) n\'ont pas signé.', 'Orphelin = l\'enfant recueilli par l\'orphelinat : init (PID 1). C\'est pour ça que chaine.c sans boucles affiche « avec pere 1 ».', 'fork + exec = cloner quelqu\'un puis lui faire changer complètement de métier, en gardant son numéro (PID).']);
  add('se', 'processus', ['Prêt = tu attends le bus à l\'arrêt. Élu = tu es dans le bus. Bloqué = le bus t\'a déposé et tu attends une correspondance qui n\'est pas encore là.', 'Préemption = le prof te reprend la parole pour la donner à quelqu\'un d\'autre.']);
  add('se', 'synchro', ['Deux personnes qui retirent 50 € en même temps sur un compte à 60 € : sans protection, les deux retraits passent (section critique).', 'Le parking avec un panneau « 12 places libres » : c\'est un sémaphore initialisé à 12. Chaque voiture qui entre fait wait, chaque voiture qui sort fait signal.']);
  add('se', 'pagination', ['Une bibliothèque : peu importe où est rangé le livre, le catalogue (table des pages) te dit dans quel rayon (cadre).', 'FIFO = vider ton frigo en jetant le produit acheté en premier, même si tu viens d\'en manger hier.', 'Défaut de page = le livre n\'est pas en rayon, il faut le faire venir de la réserve (le disque).']);
  add('se', 'mmu-tlb', ['TLB = les numéros que tu connais par cœur. Table des pages = ton répertoire. Défaut de page = demander le numéro à un ami.', 'TLB miss sans défaut de page = le numéro n\'est pas dans ta tête, mais il est bien dans ton répertoire.']);
})();
