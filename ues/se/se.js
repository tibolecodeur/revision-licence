/* UE USSI79 — Principes fondamentaux des Systèmes d'exploitation (cours de P. Sweid) — Séquence 01 */
(() => {
const flow = steps => `<div class="mcd-box"><svg viewBox="0 0 ${steps.length * 150} 74" width="${steps.length * 150}"><defs><marker id="arrse" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="currentColor"/></marker></defs>${steps.map((s, i) =>
  `<rect x="${i * 150 + 5}" y="10" width="125" height="52" rx="10" style="fill:${i % 2 ? 'var(--asso)' : 'var(--ent)'};stroke:var(--line)"/><text x="${i * 150 + 67}" y="${s.includes('|') ? 32 : 41}" text-anchor="middle" font-size="12" font-weight="700">${s.split('|')[0]}</text>${s.includes('|') ? `<text x="${i * 150 + 67}" y="49" text-anchor="middle" font-size="11">${s.split('|')[1]}</text>` : ''}${i < steps.length - 1 ? `<path d="M${i * 150 + 132} 36 h14" stroke="currentColor" stroke-width="2" marker-end="url(#arrse)"/>` : ''}`).join('')}</svg></div>`;
const couches = `<div class="mcd-box"><svg viewBox="0 0 420 200" width="420">${[['Logiciels utilisateurs (software)', 'var(--asso)'], ['Système d\'exploitation', 'var(--ent)'], ['Matériel (hardware) : CPU, mémoire, périphériques, bus', 'var(--surface-2)']]
  .map(([t, c], i) => `<rect x="10" y="${10 + i * 62}" width="400" height="52" rx="10" style="fill:${c};stroke:var(--line)"/><text x="210" y="${41 + i * 62}" text-anchor="middle" font-size="13" font-weight="700">${t}</text>`).join('')}</svg></div>`;

const U = UES.se = {
  id: 'se', court: 'Systèmes d\'exploitation', titre: 'Principes fondamentaux des Systèmes d\'exploitation', prof: 'USSI79 · Cours de Pierre Sweid',
  intro: 'Séquence 01 : structure de l\'ordinateur, rôle du système d\'exploitation, interruptions, appels système et modes d\'exécution. <b>Cours en cours</b> : le site s\'enrichira avec les prochaines séquences.',
  methode: [
    'Lis les fiches dans l\'ordre : chaque chapitre s\'appuie sur le précédent.',
    'Apprends par cœur la <b>séquence de prise en compte d\'une interruption</b> (6 étapes) et la <b>commutation de contexte</b> (3 étapes) : ce sont des questions de cours typiques.',
    'Fais les <b>exercices</b> (calculs d\'unités, d\'horloge, chronogrammes mono/multiprogrammation) sans regarder la correction.',
    'Quiz et flashcards jusqu\'à 80 %, puis un examen blanc.'
  ],
  casLabel: 'Exercices', casRegles: 'Énoncé',
  casIntro: 'La slide « Exercices » du cours est vide pour l\'instant : voici des exercices d\'application construits sur la séquence 01.',
  groupesCas: ['Séquence 01'],
  chapitres: [], quiz: [], flash: [], cas: []
};
const C = U.chapitres;

/* ===== 1. Structure de base de l'ordinateur ===== */
C.push({ id: 'ordinateur', icone: '🖥️', titre: 'Structure de base de l\'ordinateur', resume: 'Les 3 couches, les fonctions de l\'ordinateur, processeur et horloge, mémoires et unités, périphériques, bus.', html: `
<h2>Les 3 niveaux de la machine informatique</h2>${couches}
<ul><li><b>Logiciels utilisateurs</b> (software) : programmes qui permettent à l'utilisateur de réaliser ses tâches.</li>
<li><b>Système d'exploitation</b> (OS) : ensemble de programmes placé à l'<b>interface entre le matériel et les logiciels applicatifs</b> ; il leur permet d'utiliser les ressources matérielles. Ex. : Linux, Windows, macOS, Unix.</li>
<li><b>Matériel</b> (hardware) : la machine physique (processeur, mémoire centrale, périphériques) dont les éléments communiquent par un <b>bus</b>.</li></ul>
<h2>Fonctions → composants</h2>
<table><tr><th>Fonction de l'ordinateur</th><th>Composant</th></tr>
<tr><td><b>Calculer</b> / exécuter les instructions</td><td>le <b>processeur</b> (CPU)</td></tr>
<tr><td><b>Stocker</b> des données</td><td>les <b>mémoires</b></td></tr>
<tr><td><b>Communiquer</b> avec l'être humain</td><td>les <b>périphériques</b></td></tr>
<tr><td>Faire communiquer les composants entre eux</td><td>les <b>bus</b></td></tr></table>

<h2>Le processeur (CPU)</h2>
<ul><li><b>CPU</b> = Central Processing Unit : le « cerveau » ; il manipule données et instructions codées en <b>binaire</b>.</li>
<li>Circuit électronique de <b>millions de transistors</b> dans un boîtier avec connecteurs d'entrée-sortie : un <b>circuit intégré</b> (puce), surmonté d'un refroidisseur.</li>
<li>Cadencé par une <b>horloge interne</b> qui envoie des impulsions (« tops »). La <b>fréquence</b> = nombre d'impulsions par seconde, en <b>Hertz</b> (Hz).</li></ul>
<div class="box"><b>Exemple du cours</b><p>200 MHz = 200 000 000 battements par seconde. Période d'un top = 1 / f = 1 / (200·10⁶) = <b>5 ns</b>.</p></div>

<h2>Les mémoires</h2>
<p>Une <b>mémoire</b> est un composant électronique capable de stocker des informations ; elle est caractérisée par sa <b>capacité</b> (volume d'information qu'elle peut stocker).</p>
<p>L'information est codée en <b>binaire</b> : un <b>bit</b> (Binary Digit) est la plus petite information manipulable. <b>8 bits = 1 octet</b>. La capacité s'exprime en multiples d'octets :</p>
<table><tr><th>Unité</th><th>Puissance de 2</th><th>Octets</th></tr>
<tr><td>1 Ko</td><td>2¹⁰</td><td>1 024</td></tr><tr><td>1 Mo = 1 024 Ko</td><td>2²⁰</td><td>1 048 576</td></tr>
<tr><td>1 Go = 1 024 Mo</td><td>2³⁰</td><td>1 073 741 824</td></tr><tr><td>1 To = 1 024 Go</td><td>2⁴⁰</td><td>1 099 511 627 776</td></tr></table>
<div class="box warn"><b>Attention</b><p>Ce cours compte en <b>puissances de 2</b> (1 Ko = 1 024 o). En normalisation stricte on écrit Kio/Mio pour 2¹⁰/2²⁰ et ko = 1 000 o, mais suis la convention du cours à l'examen.</p></div>
<div class="two"><div class="card"><h3>Mémoire vive (RAM)</h3><p>= <b>mémoire centrale</b>, mémoire de travail : contient les <b>programmes en cours d'exécution</b>. <b>Volatile</b> : perdue sans alimentation électrique.</p></div>
<div class="card"><h3>Mémoire de masse</h3><p>= mémoire <b>permanente</b> : conserve l'information après l'arrêt (disque dur, SSD, clé USB…).</p></div></div>

<h2>Les périphériques</h2>
<p>Matériel raccordé à l'ordinateur via une <b>interface d'entrée-sortie</b> (VGA, HDMI, USB, RJ45…). Cette interface est pilotée par un <b>driver</b> (pilote d'entrées-sorties).</p>
<table><tr><th>Catégorie</th><th>Sens</th><th>Exemples</th></tr>
<tr><td>Entrée</td><td>vers l'ordinateur uniquement</td><td>clavier, souris</td></tr>
<tr><td>Sortie</td><td>de l'ordinateur vers l'extérieur</td><td>écran, imprimante</td></tr>
<tr><td>Entrée-sortie</td><td>dans les deux sens</td><td>modem, disque dur</td></tr></table>

<h2>Complément : architecture de von Neumann</h2>
<p>Annoncée dans le sommaire du cours (sans détail pour l'instant) : modèle où <b>programme et données sont stockés dans la même mémoire</b>, et où l'ordinateur se compose d'une <b>unité de commande</b>, d'une <b>unité arithmétique et logique</b> (UAL), d'une <b>mémoire</b> et d'<b>entrées-sorties</b>, reliées par des bus. Le processeur exécute en boucle : <i>chercher l'instruction</i> (adresse dans le <b>compteur ordinal</b>) → <i>décoder</i> → <i>exécuter</i>.</p>
`});

/* ===== 2. Rôle du SE ===== */
C.push({ id: 'role', icone: '⚙️', titre: 'C\'est quoi un système d\'exploitation ?', resume: 'Définition, double objectif, partage des ressources, machine virtuelle et primitives, les 4 grandes fonctions.', html: `
<h2>Définition</h2>
<p>Un <b>système d'exploitation</b> (SE / OS) est un <b>ensemble de programmes qui réalisent l'interface entre le matériel et les utilisateurs</b>. Il « exploite » la machine pour en faciliter l'<b>accès</b>, le <b>partage</b> et pour l'<b>optimiser</b>.</p>
<div class="two"><div class="box"><b>Objectif 1 : machine virtuelle</b><p>Construire au-dessus du matériel une machine <b>plus facile d'emploi et plus conviviale</b>.</p></div>
<div class="box"><b>Objectif 2 : gestion des ressources</b><p>Prendre en charge la gestion de plus en plus complexe des ressources et leur <b>partage</b>.</p></div></div>

<h2>Le SE pour partager la machine physique</h2>
<ul><li><b>Optimiser</b> l'utilisation des ressources pour maximiser les performances.</li><li>Assurer l'<b>équité</b> d'accès aux ressources.</li><li>Assurer que les accès sont <b>licites</b> → <b>protection</b> des ressources.</li><li><b>Contrôler</b> l'exécution : céder le contrôle aux programmes utilisateurs et le <b>reprendre</b> correctement (il « dit » au CPU quand exécuter tel programme).</li></ul>
<table><tr><th>Ressource partagée</th><th>Questions que le SE doit résoudre</th></tr>
<tr><td><b>Processeur</b></td><td>Parmi les programmes chargés en mémoire centrale, lequel s'exécute ?</td></tr>
<tr><td><b>Mémoire centrale</b></td><td>Comment l'allouer ? Comment avoir assez de mémoire pour un bon taux d'utilisation du CPU ? Comment <b>protéger</b> chaque programme (pas d'accès à la zone d'un autre) ?</td></tr>
<tr><td><b>Périphériques</b></td><td>Dans quel ordre traiter les requêtes d'E/S pour optimiser les transferts ?</td></tr></table>
<p>Avec plusieurs programmes en mémoire centrale, le <b>DMA</b> gère les entrées-sorties pendant que le <b>CPU</b> fait les calculs (UE = unité d'échange, contrôleur de périphérique).</p>

<h2>Le SE pour faciliter l'accès à la machine</h2>
<p>Le SE fournit une <b>interface de haut niveau</b> : un ensemble de <b>primitives</b> (fonctions) qui gèrent les caractéristiques matérielles et offrent un service. Ces services sont accessibles par des <b>appels système</b> et des <b>commandes</b>.</p>
${flow(['Utilisateur|ECRIRE(données)', 'SE|appels / commandes', 'Matériel|CPU, MC, UE, DMA'])}
<div class="box ok"><b>Exemple de la primitive ECRIRE</b><p>L'utilisateur appelle la même primitive <code>ECRIRE(données)</code> <b>quel que soit le périphérique</b>. C'est la fonction de gestion des E/S du SE qui fait le lien avec le matériel (initialiser le DMA, gérer l'interruption…).</p></div>
<p><b>Finalement</b> : les services du SE, appelés par les applications, interagissent avec le matériel et en <b>cachent les détails</b> ; ensemble, ils forment une <b>machine virtuelle</b> plus simple d'utilisation.</p>

<h2>Les 4 grandes fonctions du SE</h2>
<table><tr><th>Fonction</th><th>Ce qu'elle fait</th></tr>
<tr><td>1. <b>Gestion du processeur</b></td><td>Allocation du CPU aux programmes par un <b>algorithme d'ordonnancement</b> ; ses objectifs dépendent du type de SE. États : <b>élu</b>, <b>prêt</b> (attente CPU), <b>attente E/S</b>.</td></tr>
<tr><td>2. <b>Gestion de la mémoire</b></td><td>Allocation de la mémoire centrale (<b>pagination / segmentation</b>). La MC étant trop petite, on utilise la <b>mémoire virtuelle</b> : seules les parties de code et de données utiles sont chargées. Problèmes : correspondance adresses virtuelles ↔ physiques, gestion de la mémoire physique, partage d'information et <b>protection mutuelle</b>.</td></tr>
<tr><td>3. <b>Gestion des entrées-sorties</b></td><td>Accès aux périphériques : mécanismes CPU ↔ contrôleurs (<b>interruptions, scrutation, DMA</b>). Le <b>pilote</b> (driver) fait le lien entre l'appel de haut niveau (<code>getchar()</code>, <code>read()</code>) et les opérations de bas niveau sur l'UE.</td></tr>
<tr><td>4. <b>Gestion des objets externes</b></td><td>La MC est volatile : les données à conserver vont sur une mémoire de masse. Allocation et accès reposent sur la notion de <b>fichier</b> et le <b>système de gestion de fichiers (SGF)</b>.</td></tr></table>
<h3>Déroulement d'une lecture avec pilote</h3>
<ol><li>Le code utilisateur appelle <code>read()</code> → appel au noyau.</li><li>La procédure d'E/S construit une <b>requête</b> ; le <b>pilote</b> envoie la commande au périphérique (carte d'interface).</li><li>Le processus est <b>suspendu</b> pendant le transfert.</li><li>Fin du transfert → <b>interruption</b> → le pilote complète l'opération → <b>réveil</b> du processus.</li></ol>
`});

/* ===== 3. Parallélisme et interruptions ===== */
C.push({ id: 'interruptions', icone: '⚡', titre: 'Parallélisme et interruptions', resume: 'Calcul vs E/S, mode programmé (scrutation), DMA, interruptions et leur séquence, mono vs multiprogrammation.', html: `
<h2>Calculs et entrées-sorties</h2>
<p>Un programme en exécution fait soit du <b>calcul</b> (il utilise le CPU), soit des <b>entrées-sorties</b>. Sur les machines actuelles, ce n'est pas le CPU qui gère les E/S mais un processeur spécialisé : le <b>DMA</b> (Direct Memory Access). À un instant t, le CPU peut calculer pour le programme A pendant que le DMA fait une E/S pour le programme C → <b>parallélisme</b>.</p>
<h2>Les 3 façons de traiter les entrées-sorties</h2>
<table><tr><th>Mode</th><th>Fonctionnement</th><th>Inconvénient / intérêt</th></tr>
<tr><td><b>Programmé</b> (scrutation / polling)</td><td>Un seul programme en MC ; le CPU <b>interroge en boucle</b> l'UE (« tant que UE non prête, attendre ») puis transfère chaque donnée dans le registre de données.</td><td>Le CPU est monopolisé par l'attente.</td></tr>
<tr><td><b>Interruptions</b></td><td>L'UE délivre une <b>interruption</b> pour signaler qu'elle est prête : le CPU ne fait plus de scrutation.</td><td>Le CPU peut travailler en attendant.</td></tr>
<tr><td><b>DMA</b></td><td>Le CPU <b>initialise</b> le DMA (nb d'octets, adresse périphérique, sens, adresse mémoire) ; le DMA fait le transfert ; il signale la fin par une <b>IT</b>.</td><td>Le CPU est libre pendant tout le transfert.</td></tr></table>
<pre><code>// mode programmé (scrutation)
tant que toutes les données ne sont pas transférées
    tant que UE non prête
        attendre
    fin tant que
    transférer donnée suivante dans RD
fin tant que</code></pre>

<h2>Prise en compte d'une interruption (6 étapes)</h2>
${flow(['1. Prog B|s\'exécute (CO=1002)', '2. IRQ|levée (ex. IRQ 3)', '3. Sauvegarde CO|+ table des vecteurs', '4. CO = 0017|routine d\'IT', '5. CO = 1002|restauré', '6. Prog B|reprend'])}
<ol><li>Le programme utilisateur B a le processeur ; le <b>compteur ordinal (CO)</b> contient l'adresse de la prochaine instruction (1002).</li>
<li>Un périphérique <b>lève une interruption</b> (ici IRQ 3, pour le compte du programme A).</li>
<li>Le contenu du CO est <b>sauvegardé</b> (pour reprendre B plus tard). Le <b>numéro de l'interruption</b> permet de trouver l'adresse du programme de traitement dans la <b>table des vecteurs d'interruptions</b>.</li>
<li>Le CO est chargé avec l'adresse de la <b>routine de traitement</b> (0017), qui s'exécute.</li>
<li>Le CO est <b>rechargé</b> avec l'adresse sauvegardée (1002).</li><li>Le programme B <b>reprend</b> son exécution.</li></ol>
<div class="box"><b>Annexe : côté processeur</b><p>Avant chaque nouvelle instruction, l'unité de contrôle vérifie si une interruption est arrivée. Si oui : (1) elle lit l'entrée i de la table des vecteurs (adresse de la table dans un registre) pour obtenir l'adresse du gestionnaire ; (2) elle vérifie que la source est <b>autorisée</b> ; (3) elle passe en <b>mode superviseur</b> si nécessaire et change de pile. Plusieurs périphériques peuvent partager le même IRQ, via le <b>contrôleur d'interruptions</b>.</p></div>

<h2>Monoprogrammation vs multiprogrammation</h2>
<div class="two"><div class="card"><h3>Monoprogrammé</h3><p>Un seul programme : pendant que A fait une E/S, il est <b>bloqué</b> et le <b>CPU est inactif</b>. « On peut faire mieux ! »</p></div>
<div class="card"><h3>Multiprogrammé</h3><p>Plusieurs programmes en MC : quand A lance une E/S, le CPU passe à <b>B</b>. À la fin de l'E/S, une <b>interruption</b> réveille A → <b>vrai parallélisme</b> CPU / E/S.</p></div></div>
<p>Entraîne-toi avec l'exercice <a href="#/ue/se/cas/chronogramme">chronogramme</a>.</p>
`});

/* ===== 4. Appels système ===== */
C.push({ id: 'appels', icone: '🔐', titre: 'Appels système, modes et commutation de contexte', resume: 'Noyau Linux, appels système vs commandes, shell, mode utilisateur / superviseur, commutation de contexte, trappes, vecteurs d\'interruption.', html: `
<h2>Le noyau Linux</h2>
<p>Linux est un <b>noyau monolithique</b> découpé en 4 grandes fonctions :</p>
<ol><li><b>Gestion des processus</b> : le <b>processus</b> est l'<b>image dynamique de l'exécution d'un programme</b>.</li><li><b>Gestion de la mémoire</b>.</li><li><b>Gestion des fichiers</b> de haut niveau : le <b>VFS</b> (Virtual File System), qui s'interface avec des gestionnaires spécifiques (Unix, DOS…) puis les contrôleurs de disques.</li><li><b>Gestion du réseau</b> : gestionnaire de protocoles puis contrôleur de la carte réseau.</li></ol>
<h2>Appels système et commandes</h2>
<p>Le SE s'interface avec les programmes utilisateurs par des <b>routines système</b>, points d'entrée de ses fonctionnalités. Un processus utilisateur les appelle :</p>
<ul><li>soit par un <b>appel système</b> (dans le code : <code>open()</code>, <code>read()</code>…) ;</li><li>soit par une <b>commande</b> du langage de commandes.</li></ul>
<p>Les routines système s'exécutent en <b>mode privilégié</b> (mode <b>superviseur</b>).</p>
<p>L'<b>interpréteur de commandes</b> est un outil de niveau utilisateur qui accepte les commandes, les analyse et lance la routine système associée : le <b>shell</b> sous Linux, <b>cmd</b> sous Windows.</p>

<h2>Les modes d'exécution</h2>
<pre><code>main() {
  int i, j, fd;
  i = 3;                        // mode utilisateur
  fd = open("fichier", "wr");   // → mode superviseur (exécution de open)
  read(fd, j, 1);               // → mode superviseur (exécution de read)
  j = j / i;                    // mode utilisateur
}</code></pre>
<p>Le mode <b>superviseur</b> (noyau) a un <b>privilège supérieur</b> : il protège le système. Le code applicatif tourne en mode <b>utilisateur</b>.</p>
<h2>Commutation de contexte</h2>
<p>Le passage d'un processus du mode utilisateur au mode superviseur est une <b>commutation de contexte</b> :</p>
<ol><li><b>Sauvegarde du contexte utilisateur</b> : registres du processeur (compteur ordinal, registre d'état) sur la <b>pile noyau</b>.</li><li><b>Chargement d'un contexte noyau</b> : CO = adresse de la fonction noyau à exécuter, registre d'état en <b>mode superviseur</b>.</li><li>À la fin de la fonction système, nouvelle commutation : <b>restauration du contexte utilisateur</b> et reprise juste après l'appel.</li></ol>
<h2>Les 3 causes du passage en mode superviseur</h2>
<table><tr><th>Cause</th><th>Nature</th><th>Conséquence</th></tr>
<tr><td><b>Appel système</b></td><td>demande <b>explicite</b> du processus</td><td>exécution de la fonction noyau puis retour</td></tr>
<tr><td><b>Trappe / exception</b></td><td>opération <b>illicite</b> : division par 0, instruction interdite, violation mémoire</td><td>exécution du processus <b>arrêtée</b> (signal)</td></tr>
<tr><td><b>Interruption matérielle</b> (IRQ)</td><td>événement d'un périphérique</td><td>processus stoppé, routine d'interruption exécutée en mode superviseur</td></tr></table>

<h2>Vecteurs d'interruption sous Linux</h2>
<p>Chaque interruption (matérielle ou logicielle) est identifiée par un entier sur <b>8 bits</b> : le <b>vecteur d'interruption</b>, de <b>0 à 255</b>.</p>
<table><tr><th>Vecteurs</th><th>Usage</th></tr><tr><td>0 – 31</td><td>interruptions <b>non masquables</b> et <b>exceptions</b></td></tr>
<tr><td>32 – 47</td><td>interruptions <b>masquables</b> levées par les périphériques (IRQ)</td></tr><tr><td>48 – 255</td><td>autres types de trappes (logicielles)</td></tr>
<tr><td><b>128 (0x80)</b></td><td>implantation des <b>appels système</b></td></tr></table>
<p>La table (256 entrées, <code>idt_table</code>) est placée en mémoire centrale au <b>boot</b> ; chaque entrée contient l'adresse du <b>gestionnaire</b> de l'interruption.</p>
<h3>Gestion d'une exception (trappe)</h3>
<p>Une trappe est caractérisée par le couple <b>{numéro, gestionnaire}</b>. Exemples du cours : division par 0 → trappe 0, débordement → trappe 4, instruction interdite → trappe 6, accès mémoire interdit → trappe 10. Le traitement <b>envoie un signal au processus fautif</b> (<code>do_divide_error()</code>…) ; par défaut, le processus est <b>arrêté</b>.</p>
${flow(['Sauvegarde|registres généraux', 'do_handler()|signal au processus', 'Restitution|registres', 'ret_from_exception|traitement du signal'])}
`});

/* ===== QUIZ ===== */
const Q = (chap, q, choix, rep, expl, code) => U.quiz.push({ chap, q, choix, rep, expl, code });
Q('ordinateur', 'Quelles sont les 3 couches d\'une machine informatique ?', ['Logiciels utilisateurs, système d\'exploitation, matériel', 'BIOS, noyau, shell', 'CPU, RAM, disque', 'Réseau, système, application'], 0, 'Le SE est l\'interface entre le matériel et les logiciels applicatifs.');
Q('ordinateur', 'Les 3 fonctions de l\'ordinateur sont…', ['calculer, stocker, communiquer', 'lire, écrire, exécuter', 'compiler, lier, charger', 'afficher, imprimer, saisir'], 0, 'Calcul → CPU, stockage → mémoires, communication → périphériques (+ bus entre composants).');
Q('ordinateur', 'Quel composant permet aux autres composants de communiquer entre eux ?', ['Le bus', 'Le DMA', 'Le pilote', 'L\'horloge'], 0, 'Processeur, mémoire et périphériques communiquent par les bus.');
Q('ordinateur', 'La fréquence d\'horloge d\'un processeur s\'exprime en…', ['Hertz', 'octets par seconde', 'MIPS', 'bauds'], 0, 'Nombre d\'impulsions (« tops ») par seconde.');
Q('ordinateur', 'Un processeur à 200 MHz reçoit…', ['200 000 000 impulsions par seconde', '200 000 impulsions par seconde', '2 000 000 impulsions par seconde', '200 impulsions par seconde'], 0, '1 MHz = 10⁶ Hz.');
Q('ordinateur', 'Quelle est la période d\'horloge d\'un processeur à 2 GHz ?', ['0,5 ns', '2 ns', '0,5 µs', '5 ns'], 0, 'T = 1/f = 1/(2·10⁹) = 0,5·10⁻⁹ s.');
Q('ordinateur', 'Un octet vaut…', ['8 bits', '4 bits', '16 bits', '1 024 bits'], 0, 'Le bit est la plus petite information manipulable.');
Q('ordinateur', 'Selon le cours, 1 Mo vaut…', ['2²⁰ octets = 1 048 576 octets', '10⁶ octets', '1 000 Ko', '2¹⁰ octets'], 0, 'Le cours compte en puissances de 2 : 1 Mo = 1 024 Ko.');
Q('ordinateur', 'Combien d\'octets dans 1 Go (convention du cours) ?', ['2³⁰ = 1 073 741 824', '10⁹', '2²⁰', '2⁴⁰'], 0, '1 Go = 1 024 Mo = 2³⁰ o.');
Q('ordinateur', 'La mémoire vive (RAM) est…', ['volatile : elle perd son contenu sans alimentation', 'permanente', 'une mémoire de masse', 'uniquement en lecture'], 0, 'Elle contient les programmes en cours d\'exécution.');
Q('ordinateur', 'Lequel est une mémoire de masse ?', ['Une clé USB', 'La RAM', 'Un registre', 'Le cache L1'], 0, 'Mémoire permanente : disque dur, clé USB…');
Q('ordinateur', 'Un clavier est un périphérique…', ['d\'entrée', 'de sortie', 'd\'entrée-sortie', 'de stockage'], 0, 'Il envoie seulement des informations à l\'ordinateur.');
Q('ordinateur', 'Selon le cours, un disque dur est un périphérique…', ['d\'entrée-sortie', 'd\'entrée', 'de sortie', 'interne non périphérique'], 0, 'Il envoie et reçoit des informations (comme le modem).');
Q('ordinateur', 'Qui pilote l\'interface d\'entrée-sortie d\'un périphérique ?', ['Le driver (pilote)', 'Le BIOS uniquement', 'L\'utilisateur', 'Le compilateur'], 0, 'Pilote d\'entrées-sorties.');
Q('ordinateur', 'Dans l\'architecture de von Neumann…', ['programme et données partagent la même mémoire', 'le programme est stocké sur un support séparé des données', 'il n\'y a pas d\'UAL', 'le CPU n\'a pas de compteur ordinal'], 0, 'Complément : unité de commande, UAL, mémoire unique, E/S.');
Q('role', 'Un système d\'exploitation est…', ['un ensemble de programmes faisant l\'interface entre le matériel et les utilisateurs', 'un composant matériel', 'un logiciel de bureautique', 'le BIOS'], 0, 'Définition du cours.');
Q('role', 'Les deux objectifs principaux d\'un SE sont…', ['offrir une machine virtuelle conviviale et gérer/partager les ressources', 'compiler et exécuter', 'sécuriser et sauvegarder', 'afficher et imprimer'], 0, 'Machine virtuelle + gestion des ressources.');
Q('role', 'Veiller à ce qu\'un programme n\'accède pas à la zone mémoire d\'un autre relève de…', ['la protection', 'l\'équité', 'l\'ordonnancement', 'la pagination seule'], 0, 'Les accès doivent être licites.');
Q('role', '« Parmi les programmes chargés en mémoire, lequel s\'exécute ? » concerne le partage…', ['du processeur', 'de la mémoire', 'des périphériques', 'des fichiers'], 0, 'C\'est le rôle de l\'ordonnancement.');
Q('role', 'L\'intérêt de la primitive ECRIRE(données) est que…', ['elle est la même quel que soit le périphérique', 'elle écrit directement sur le disque sans SE', 'elle évite les interruptions', 'elle remplace le pilote'], 0, 'Le SE masque les caractéristiques matérielles.');
Q('role', 'L\'utilisateur accède aux services du SE par…', ['des appels système et des commandes', 'des interruptions masquables', 'le DMA', 'le BIOS'], 0, 'Interface de haut niveau.');
Q('role', 'L\'allocation du processeur aux programmes se fait via…', ['un algorithme d\'ordonnancement', 'la pagination', 'le SGF', 'le DMA'], 0, 'Ses objectifs dépendent du type de SE.');
Q('role', 'Pagination et segmentation concernent la gestion…', ['de la mémoire', 'du processeur', 'des E/S', 'du réseau'], 0, 'Allocation de la mémoire centrale.');
Q('role', 'Le principe de la mémoire virtuelle :', ['seules les parties utiles du code et des données sont chargées en MC', 'tout le programme est toujours en MC', 'la RAM est remplacée par le disque', 'chaque programme a son propre CPU'], 0, 'La mémoire physique est souvent trop petite.');
Q('role', 'Qui fait le lien entre getchar() et les opérations de bas niveau sur l\'UE clavier ?', ['Le pilote (driver)', 'Le compilateur', 'Le shell', 'Le SGF'], 0, 'Gestion des entrées-sorties.');
Q('role', 'Pourquoi un système de gestion de fichiers (SGF) ?', ['Parce que la MC est volatile : les données à conserver vont sur mémoire de masse', 'Pour accélérer le CPU', 'Pour gérer les interruptions', 'Pour ordonnancer les processus'], 0, 'Gestion des objets externes.');
Q('role', 'Un processus qui attend la fin d\'une E/S est dans l\'état…', ['en attente (bloqué)', 'élu', 'prêt', 'terminé'], 0, 'Prêt = attend le CPU ; élu = a le CPU.');
Q('role', 'Un processus qui pourrait s\'exécuter mais attend le processeur est…', ['prêt', 'élu', 'bloqué', 'zombie'], 0, 'Il est dans la file d\'attente du CPU.');
Q('interruptions', 'Que signifie DMA ?', ['Direct Memory Access', 'Dynamic Memory Allocation', 'Data Management Agent', 'Direct Machine Access'], 0, 'Processeur spécialisé qui gère les E/S.');
Q('interruptions', 'En mode programmé, le CPU…', ['scrute l\'UE en boucle jusqu\'à ce qu\'elle soit prête', 'est libre pendant l\'E/S', 'délègue au DMA', 'reçoit une IT à chaque donnée'], 0, 'Scrutation (polling) : le CPU attend activement.');
Q('interruptions', 'Avec le DMA, comment le CPU apprend-il que le transfert est fini ?', ['Par une interruption', 'Par scrutation', 'Par un appel système', 'Il ne le sait pas'], 0, 'Le DMA signale la fin par une IT.');
Q('interruptions', 'Pour initialiser le DMA, le CPU lui donne notamment…', ['le nombre de données, l\'adresse périphérique, le sens et l\'adresse mémoire', 'uniquement le nom du fichier', 'le code du programme', 'la priorité du processus'], 0, 'nb, @p, sens, @m sur le schéma du cours.');
Q('interruptions', 'Pourquoi sauvegarde-t-on le compteur ordinal lors d\'une interruption ?', ['Pour reprendre ensuite le programme interrompu', 'Pour trouver la routine d\'IT', 'Pour libérer la mémoire', 'Pour passer en mode utilisateur'], 0, 'Étape 3 de la séquence.');
Q('interruptions', 'Comment trouve-t-on l\'adresse de la routine de traitement d\'une IT ?', ['Avec son numéro, dans la table des vecteurs d\'interruptions', 'Dans le compteur ordinal', 'Par le shell', 'Dans le SGF'], 0, 'Le numéro sert d\'index dans la table.');
Q('interruptions', 'Dans l\'exemple du cours, après traitement de l\'IRQ 3, le CO vaut…', ['1002', '0017', '0', '0x80'], 0, '0017 est l\'adresse de la routine ; on recharge 1002 pour reprendre B.');
Q('interruptions', 'Quand l\'unité de contrôle vérifie-t-elle si une interruption est arrivée ?', ['Avant de commencer chaque nouvelle instruction machine', 'Toutes les secondes', 'Au milieu de chaque instruction', 'Uniquement au démarrage'], 0, 'Annexe du cours.');
Q('interruptions', 'En monoprogrammation, pendant qu\'un programme fait une E/S…', ['le CPU est inactif', 'un autre programme s\'exécute', 'le DMA calcule', 'le programme continue de calculer'], 0, 'D\'où l\'intérêt de la multiprogrammation.');
Q('interruptions', 'En multiprogrammation, quand A lance une E/S…', ['le CPU passe à B, et une IT signalera la fin de l\'E/S de A', 'tout s\'arrête', 'A garde le CPU', 'B est détruit'], 0, 'Vrai parallélisme CPU / E/S.');
Q('interruptions', 'Plusieurs périphériques peuvent-ils partager le même IRQ ?', ['Oui, via le contrôleur d\'interruptions', 'Non, jamais', 'Seulement en mode programmé', 'Seulement pour les disques'], 0, 'Annexe « Linux : interruptions matérielles ».');
Q('appels', 'Linux est un noyau…', ['monolithique', 'micro-noyau', 'exonoyau', 'hybride uniquement'], 0, 'Découpé en 4 fonctions : processus, mémoire, fichiers (VFS), réseau.');
Q('appels', 'Un processus est…', ['l\'image dynamique de l\'exécution d\'un programme', 'un fichier exécutable sur le disque', 'un thread du noyau', 'une commande shell'], 0, 'Le programme est statique, le processus est son exécution.');
Q('appels', 'Que signifie VFS ?', ['Virtual File System', 'Volatile File Storage', 'Verified File Service', 'Virtual Frame Segment'], 0, 'Gestion des fichiers de haut niveau sous Linux.');
Q('appels', 'Les deux façons d\'appeler les services du noyau sont…', ['l\'appel système et la commande', 'l\'interruption et la trappe', 'le DMA et la scrutation', 'le shell et cmd'], 0, 'Les routines système sont les points d\'entrée.');
Q('appels', 'Le shell Linux est…', ['un interpréteur de commandes de niveau utilisateur', 'une partie du noyau en mode superviseur', 'un pilote', 'un gestionnaire de mémoire'], 0, 'Équivalent Windows : cmd.');
Q('appels', 'Dans j = j / i;, le processus est en mode…', ['utilisateur', 'superviseur', 'noyau', 'interruption'], 0, 'Simple calcul, pas d\'appel système.');
Q('appels', 'Lors de open("fichier", ...), le code de open s\'exécute en mode…', ['superviseur', 'utilisateur', 'DMA', 'protégé utilisateur'], 0, 'Routine système = mode privilégié.');
Q('appels', 'Où est sauvegardé le contexte utilisateur lors d\'une commutation ?', ['Sur la pile noyau', 'Sur le disque', 'Dans le compteur ordinal', 'Dans la table des vecteurs'], 0, 'CO et registre d\'état.');
Q('appels', 'Laquelle n\'est PAS une cause de passage en mode superviseur ?', ['Une affectation i = 3', 'Un appel système', 'Une division par zéro', 'Une IRQ'], 0, 'Les 3 causes : appel système, trappe, interruption.');
Q('appels', 'Une division par zéro provoque…', ['une trappe (exception)', 'une IRQ', 'un appel système', 'rien'], 0, 'Trappe 0 sous Linux ; le processus reçoit un signal.');
Q('appels', 'Sur combien de bits est codé un vecteur d\'interruption sous Linux ?', ['8 bits (0 à 255)', '16 bits', '4 bits', '32 bits'], 0, '256 entrées dans la table.');
Q('appels', 'Quelle entrée sert aux appels système sous Linux ?', ['128 (0x80)', '0', '32', '255'], 0, 'int 0x80.');
Q('appels', 'Les vecteurs 32 à 47 correspondent à…', ['des interruptions masquables des périphériques (IRQ)', 'des exceptions', 'des appels système', 'rien'], 0, '0–31 : non masquables et exceptions.');
Q('appels', 'Par défaut, que se passe-t-il pour un processus qui fait une division par zéro ?', ['Il reçoit un signal qui l\'arrête', 'Le résultat vaut 0', 'Le système redémarre', 'L\'instruction est ignorée'], 0, 'do_divide_error() envoie un signal au processus fautif.');
Q('appels', 'Quand la table des vecteurs (idt_table) est-elle placée en mémoire ?', ['Au boot de la machine', 'À chaque appel système', 'À chaque interruption', 'Jamais'], 0, 'Chaque entrée contient l\'adresse d\'un gestionnaire.');

/* ===== FLASHCARDS ===== */
const F = (chap, recto, verso) => U.flash.push({ chap, recto, verso });
F('ordinateur', 'Les 3 couches de la machine', 'Logiciels utilisateurs · système d\'exploitation · matériel.');
F('ordinateur', 'Fonctions → composants', 'Calculer → CPU · stocker → mémoires · communiquer → périphériques · relier → bus.');
F('ordinateur', 'Fréquence d\'horloge', 'Nombre d\'impulsions (« tops ») par seconde, en Hz. Période T = 1/f.');
F('ordinateur', '1 Ko, 1 Mo, 1 Go (cours)', '2¹⁰ = 1 024 o · 2²⁰ = 1 048 576 o · 2³⁰ = 1 073 741 824 o.');
F('ordinateur', 'RAM vs mémoire de masse', 'RAM : mémoire centrale, volatile, programmes en cours. Masse : permanente (disque, clé USB).');
F('ordinateur', 'Périphériques : 3 catégories', 'Entrée (clavier, souris) · sortie (écran, imprimante) · entrée-sortie (modem, disque dur).');
F('role', 'Définition d\'un SE', 'Ensemble de programmes réalisant l\'interface entre le matériel et les utilisateurs.');
F('role', 'Les 2 objectifs du SE', 'Machine virtuelle plus simple et conviviale · gestion et partage des ressources.');
F('role', 'Ressources partagées par le SE', 'Processeur, mémoire centrale, périphériques d\'E/S.');
F('role', 'Les 4 grandes fonctions du SE', 'Gestion du processeur · de la mémoire · des E/S · des objets externes (fichiers, SGF).');
F('role', 'Mémoire virtuelle', 'Seules les parties de code et de données utiles sont chargées en mémoire centrale.');
F('role', 'États d\'un programme', 'Élu (a le CPU) · prêt (attend le CPU) · en attente / bloqué (attend une E/S).');
F('interruptions', 'Les 3 modes de traitement des E/S', 'Programmé (scrutation) · interruptions · DMA.');
F('interruptions', 'Rôle du DMA', 'Processeur spécialisé qui fait les transferts d\'E/S ; le CPU l\'initialise puis est libre ; fin signalée par IT.');
F('interruptions', 'Séquence d\'une interruption', '1 prog B en cours · 2 IRQ levée · 3 sauvegarde du CO + table des vecteurs · 4 CO = routine · 5 CO restauré · 6 B reprend.');
F('interruptions', 'Compteur ordinal (CO)', 'Registre contenant l\'adresse de la prochaine instruction à exécuter.');
F('interruptions', 'Mono vs multiprogrammation', 'Mono : CPU inactif pendant les E/S. Multi : un autre programme prend le CPU → parallélisme.');
F('appels', 'Les 4 fonctions du noyau Linux', 'Processus · mémoire · fichiers (VFS) · réseau.');
F('appels', 'Processus', 'Image dynamique de l\'exécution d\'un programme.');
F('appels', 'Appel système vs commande', 'Appel système : depuis le code (open, read). Commande : via l\'interpréteur (shell, cmd).');
F('appels', 'Commutation de contexte (3 étapes)', 'Sauvegarde du contexte utilisateur (CO, registre d\'état) sur la pile noyau · chargement du contexte noyau · restauration et reprise après l\'appel.');
F('appels', '3 causes du passage en mode superviseur', 'Appel système (explicite) · trappe/exception (opération illicite) · interruption matérielle (IRQ).');
F('appels', 'Vecteurs d\'interruption Linux', '8 bits (0–255) : 0–31 exceptions/non masquables · 32–47 IRQ masquables · 48–255 autres · 128 (0x80) appels système.');
F('appels', 'Trappes du cours', 'Division par 0 → 0 · débordement → 4 · instruction interdite → 6 · accès mémoire interdit → 10.');

/* ===== EXERCICES ===== */
const X = c => U.cas.push({ groupe: 'Séquence 01', officielle: null, ...c });
X({ id: 'unites', titre: 'Unités de mémoire', source: 'Chap. 1', niveau: 1, pitch: 'Conversions bits / octets / Ko / Mo / Go en puissances de 2.',
  regles: `<p>Avec la convention du cours (1 Ko = 2¹⁰ o) :</p><ol><li>Combien de bits dans 2 Ko ?</li><li>Une RAM de 8 Go : combien d'octets (en puissance de 2) ?</li><li>Combien de fichiers de 512 Ko tiennent dans 1 Go ?</li><li>Une clé de 16 Go est pleine à 75 % : combien de Mo restent libres ?</li><li>Combien de valeurs différentes peut-on coder sur 1 octet ?</li></ol>`,
  indices: ['1 Ko = 2¹⁰ o, 1 Mo = 2²⁰ o, 1 Go = 2³⁰ o, et 1 o = 8 bits.', 'Pour une division, écris tout en puissances de 2 et soustrais les exposants.'],
  correction: `<ol><li>2 Ko = 2 × 1 024 = 2 048 o = <b>16 384 bits</b>.</li><li>8 Go = 2³ × 2³⁰ = <b>2³³ o</b> = 8 589 934 592 o.</li><li>1 Go / 512 Ko = 2³⁰ / 2¹⁹ = 2¹¹ = <b>2 048 fichiers</b>.</li><li>Libre = 25 % de 16 Go = 4 Go = 4 × 1 024 = <b>4 096 Mo</b>.</li><li>8 bits → 2⁸ = <b>256 valeurs</b> (0 à 255 — d'où les 256 vecteurs d'interruption).</li></ol>` });
X({ id: 'horloge', titre: 'Fréquence et période d\'horloge', source: 'Chap. 1', niveau: 1, pitch: 'Calculer des périodes et des nombres de tops.',
  regles: `<ol><li>Quelle est la période d'horloge d'un processeur à 200 MHz ? à 3 GHz ?</li><li>Un processeur à 2,5 GHz : combien de tops en 4 ms ?</li><li>Une instruction prend 4 cycles sur un processeur à 1 GHz : combien d'instructions par seconde au maximum ?</li></ol>`,
  indices: ['T = 1 / f. 1 MHz = 10⁶ Hz, 1 GHz = 10⁹ Hz.', 'Nombre de tops = f × durée.'],
  correction: `<ol><li>200 MHz : T = 1/(2·10⁸) = <b>5 ns</b>. 3 GHz : T = 1/(3·10⁹) ≈ <b>0,33 ns</b>.</li><li>2,5·10⁹ × 4·10⁻³ = <b>10⁷ tops</b> (10 millions).</li><li>10⁹ / 4 = <b>250 millions d'instructions par seconde</b>.</li></ol>` });
X({ id: 'peripheriques', titre: 'Classer les périphériques', source: 'Chap. 1', niveau: 1, pitch: 'Entrée, sortie ou entrée-sortie ?',
  regles: `<p>Classe chaque périphérique : <b>clavier, écran, imprimante, souris, disque dur, modem, webcam, haut-parleur, écran tactile, clé USB, scanner, carte réseau</b>.</p>`,
  indices: ['Demande-toi dans quel(s) sens circule l\'information par rapport à l\'ordinateur.'],
  correction: `<table><tr><th>Entrée</th><th>Sortie</th><th>Entrée-sortie</th></tr><tr><td>clavier, souris, webcam, scanner</td><td>écran, imprimante, haut-parleur</td><td>disque dur, modem, écran tactile, clé USB, carte réseau</td></tr></table>` });
X({ id: 'sequence-it', titre: 'Séquence d\'une interruption', source: 'Chap. 3', niveau: 2, pitch: 'Remettre les étapes dans l\'ordre et suivre le compteur ordinal.',
  regles: `<p>Le programme C s'exécute ; son CO vaut <b>2040</b>. Le disque lève l'<b>IRQ 5</b> ; la table des vecteurs indique que la routine de traitement de l'IRQ 5 est à l'adresse <b>0420</b>.</p><ol><li>Remets dans l'ordre : (a) le CO est chargé avec 0420 ; (b) C reprend ; (c) l'IRQ 5 est levée ; (d) le CO 2040 est sauvegardé et la table des vecteurs consultée ; (e) le CO est rechargé ; (f) C s'exécute.</li><li>Quelle valeur prend le CO à l'étape (e) ?</li><li>Que vérifie l'unité de contrôle avant de passer à la routine ?</li></ol>`,
  indices: ['C\'est exactement la séquence du cours (programme B, IRQ 3, 1002 → 0017).'],
  correction: `<ol><li><b>f → c → d → a → e → b</b>.</li><li>Le CO reprend la valeur sauvegardée : <b>2040</b>.</li><li>Que l'interruption vient d'une <b>source autorisée</b> ; puis elle passe en mode <b>superviseur</b> si nécessaire et change de pile.</li></ol>` });
X({ id: 'chronogramme', titre: 'Chronogramme mono / multiprogrammation', source: 'Chap. 3', niveau: 3, pitch: 'Calculer le temps total et le taux d\'utilisation du CPU.',
  regles: `<p>Deux programmes (le DMA gère les E/S, une seule E/S à la fois) :</p><ul><li><b>A</b> : calcul 10 ms → E/S 20 ms → calcul 10 ms</li><li><b>B</b> : calcul 15 ms → E/S 10 ms → calcul 5 ms</li></ul><ol><li>En <b>monoprogrammation</b> (A puis B) : temps total et taux d'utilisation du CPU ?</li><li>En <b>multiprogrammation</b> (A commence ; quand un programme lance une E/S, le CPU passe à l'autre s'il est prêt ; pas de préemption) : dessine le chronogramme, donne le temps total et le taux d'utilisation du CPU.</li></ol>`,
  indices: ['Taux d\'utilisation = temps où le CPU calcule / temps total.', 'En multiprogrammation, regarde à chaque instant qui est prêt et si le DMA est libre.'],
  correction: `<h3>1. Monoprogrammation</h3><p>Total = (10+20+10) + (15+10+5) = <b>70 ms</b>. CPU occupé = 10+10+15+5 = 40 ms → <b>≈ 57 %</b>.</p>
  <h3>2. Multiprogrammation</h3><table><tr><th>Intervalle (ms)</th><th>CPU</th><th>DMA (E/S)</th></tr><tr><td>0 – 10</td><td>A calcule</td><td>—</td></tr><tr><td>10 – 25</td><td>B calcule</td><td>E/S de A</td></tr><tr><td>25 – 30</td><td><i>inactif</i> (A attend son E/S, B attend le DMA)</td><td>E/S de A</td></tr><tr><td>30 – 40</td><td>A calcule</td><td>E/S de B</td></tr><tr><td>40 – 45</td><td>B calcule</td><td>—</td></tr></table>
  <p>Total = <b>45 ms</b> (au lieu de 70). CPU occupé = 40 ms → <b>≈ 89 %</b>. C'est tout l'intérêt de la multiprogrammation : recouvrir les E/S par du calcul.</p>` });
X({ id: 'modes', titre: 'Mode utilisateur ou superviseur ?', source: 'Chap. 4', niveau: 2, pitch: 'Analyser un programme C ligne par ligne.',
  regles: `<pre><code>int main() {
  int i, j = 0, fd;
  char tab[10];
  i = 3;                              // (1)
  fd = open("fichier", O_RDWR);      // (2)
  if (fd == -1) { perror("..."); exit(1); }
  read(fd, tab, 10);                  // (3)
  printf("lus : %s\\n", tab);          // (4)
  i = i / j;                          // (5)
  close(fd);                          // (6)
}</code></pre><ol><li>Pour chaque ligne numérotée, dans quel mode s'exécute-t-elle (ou bascule-t-elle) ?</li><li>Que se passe-t-il exactement à la ligne (5) ?</li><li>La ligne (6) est-elle exécutée ?</li></ol>`,
  indices: ['open, read, close sont des appels système. printf finit par appeler write.', 'j vaut 0…'],
  correction: `<ol><li>(1) utilisateur · (2) appel système → <b>superviseur</b> puis retour · (3) superviseur · (4) printf s'exécute en utilisateur puis fait un appel système <code>write</code> → superviseur · (5) utilisateur, mais déclenche une <b>trappe</b> · (6) aurait été un appel système.</li>
  <li>Division par 0 → <b>trappe 0</b> : passage en mode superviseur, sauvegarde des registres, <code>do_divide_error()</code> envoie un <b>signal</b> au processus, restitution des registres, <code>ret_from_exception</code>, puis traitement du signal : <b>arrêt du processus</b> par défaut.</li><li><b>Non</b> : le processus est arrêté avant.</li></ol>` });
X({ id: 'causes', titre: 'Quelle cause de passage en mode superviseur ?', source: 'Chap. 4', niveau: 1, pitch: 'Appel système, trappe ou interruption ?',
  regles: `<p>Pour chaque événement, indique la cause : <b>appel système</b>, <b>trappe/exception</b> ou <b>interruption matérielle</b>.</p><ol><li>Le programme appelle <code>read()</code>.</li><li>Fin d'un transfert DMA.</li><li>Accès à une adresse mémoire interdite.</li><li>Appui sur une touche du clavier.</li><li>Exécution d'une instruction privilégiée en mode utilisateur.</li><li>Le programme appelle <code>fork()</code>.</li><li>Débordement arithmétique.</li><li>Tick de l'horloge (timer).</li></ol>`,
  indices: ['Explicite = appel système ; erreur du programme = trappe ; événement extérieur au programme = interruption.'],
  correction: `<ol><li>Appel système</li><li>Interruption</li><li>Trappe (10 selon le cours)</li><li>Interruption</li><li>Trappe (instruction interdite, 6)</li><li>Appel système</li><li>Trappe (débordement, 4)</li><li>Interruption</li></ol>` });
})();
