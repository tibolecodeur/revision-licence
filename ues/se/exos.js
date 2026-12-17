/* Nouveaux exercices SE (remplacent les anciens exercices d'entraînement ; les sujets du prof sont conservés) */
(() => {
const U = UES.se;
const S1 = 'Séquence 1', S2 = 'Séquence 2 — ED1 Ordonnancement', S3 = 'Séquence 3 — Synchronisation', S4 = 'Séquence 4 — Mémoire';
const nouveaux = [];
const X = c => nouveaux.push({ officielle: null, source: 'Entraînement', ...c });

/* ---------------- Séquence 1 ---------------- */
X({ groupe: S1, id: 'n-unites', titre: 'Unités et horloge', niveau: 1,
  pitch: 'Conversions en puissances de 2, période et nombre de tops d\'horloge.',
  regles: `<p>Convention du cours : 1 Ko = 2¹⁰ o, 1 o = 8 bits, T = 1 / f.</p><ol>
<li>Combien de bits dans 4 Ko ?</li>
<li>Une RAM de 16 Go : combien d'octets, en puissance de 2 ?</li>
<li>Combien de photos de 256 Ko tiennent dans 2 Go ?</li>
<li>Combien de valeurs différentes peut-on coder sur 4 bits ? Sur 1 octet ?</li>
<li>Quelle est la période d'horloge d'un processeur à 500 MHz ?</li>
<li>Un processeur à 1 GHz : combien de tops en 3 ms ?</li></ol>`,
  indices: ['Écris tout en puissances de 2, puis soustrais les exposants pour diviser.', 'Nombre de tops = fréquence × durée. 1 MHz = 10⁶ Hz, 1 GHz = 10⁹ Hz.'],
  correction: `<ol><li>4 Ko = 4 × 1 024 = 4 096 o → 4 096 × 8 = <b>32 768 bits</b>.</li>
<li>16 Go = 2⁴ × 2³⁰ = <b>2³⁴ octets</b>.</li>
<li>2 Go / 256 Ko = 2³¹ / 2¹⁸ = 2¹³ = <b>8 192 photos</b>.</li>
<li>4 bits → 2⁴ = <b>16 valeurs</b> ; 1 octet = 8 bits → 2⁸ = <b>256 valeurs</b>.</li>
<li>T = 1 / (500 × 10⁶) = <b>2 ns</b>.</li>
<li>10⁹ × 3 × 10⁻³ = <b>3 millions de tops</b>.</li></ol>` });

X({ groupe: S1, id: 'n-materiel', titre: 'Matériel et rôle du système', niveau: 1,
  pitch: 'Classer des périphériques, distinguer RAM et mémoire de masse, reconnaître les 4 fonctions du SE.',
  regles: `<ol><li>Classe en <b>entrée</b>, <b>sortie</b> ou <b>entrée-sortie</b> : micro, enceinte, SSD, manette qui vibre, imprimante multifonction (imprime + scanne), lecteur d'empreinte, vidéoprojecteur.</li>
<li>Tu écris un rapport et la batterie lâche avant d'enregistrer. Pourquoi tu perds ton travail ? Dans quelle mémoire était-il ?</li>
<li>Pour chaque situation, quelle fonction du SE intervient (processeur, mémoire, entrées-sorties, fichiers) ?
<br>a) Trois programmes veulent calculer en même temps.
<br>b) Un programme essaie d'écrire dans la zone mémoire d'un autre.
<br>c) Tu enregistres <code>rapport.docx</code> sur le disque.
<br>d) Tu lances une impression pendant que le scanner travaille.</li>
<li>Pourquoi le même appel <code>ECRIRE(données)</code> marche-t-il pour un disque, une clé USB ou une imprimante ?</li></ol>`,
  indices: ['Dans quel(s) sens circule l\'information par rapport à l\'ordinateur ?', 'Volatile = perdue sans courant.', 'Le pilote (driver) fait le lien.'],
  correction: `<ol><li>Entrée : <b>micro, lecteur d'empreinte</b>. Sortie : <b>enceinte, vidéoprojecteur</b>. Entrée-sortie : <b>SSD, manette qui vibre</b> (boutons en entrée, vibration en sortie), <b>imprimante multifonction</b> (scanne + imprime).</li>
<li>Le rapport était en <b>RAM</b> (mémoire centrale), qui est <b>volatile</b> : sans courant, elle s'efface. Seule la <b>mémoire de masse</b> (disque, SSD) garde l'information.</li>
<li>a) <b>gestion du processeur</b> (ordonnancement) · b) <b>gestion de la mémoire</b> (protection) · c) <b>gestion des fichiers</b> (SGF) · d) <b>gestion des entrées-sorties</b>.</li>
<li>Le SE offre une <b>primitive</b> de haut niveau (machine virtuelle) ; c'est le <b>pilote</b> de chaque périphérique qui traduit l'appel en opérations matérielles. Le programme n'a pas à connaître le matériel.</li></ol>` });

X({ groupe: S1, id: 'n-it', titre: 'Interruptions, scrutation et DMA', niveau: 2,
  pitch: 'Suivre le compteur ordinal pendant une interruption et choisir le bon mode d\'E/S.',
  regles: `<p>Le programme D s'exécute, son CO vaut <b>3500</b>. Le clavier lève l'<b>IRQ 7</b>. La table des vecteurs indique que la routine de l'IRQ 7 est à l'adresse <b>0800</b>.</p>
<ol><li>Remets dans l'ordre : (a) CO ← 0800 ; (b) le programme D reprend ; (c) on sauvegarde le CO (3500) ; (d) le clavier lève l'IRQ 7 ; (e) la routine de traitement s'exécute ; (f) CO ← 3500 ; (g) on lit l'entrée 7 de la table des vecteurs.</li>
<li>Pourquoi faut-il sauvegarder le CO ?</li>
<li>Pour chaque cas, quel mode d'E/S (scrutation, interruptions, DMA) et pourquoi ?
<br>a) Copier un film de 4 Go sur le disque.
<br>b) Une vieille machine avec un seul programme qui attend une touche.
<br>c) Être prévenu quand l'imprimante est prête, sans bloquer le CPU, pour quelques octets.</li></ol>`,
  indices: ['C\'est la séquence en 6 étapes du cours (programme B, IRQ 3, 1002 → 0017), avec la lecture de la table en plus.', 'Scrutation = le CPU attend en boucle. DMA = le CPU délègue tout le transfert.'],
  correction: `<ol><li><b>d → c → g → a → e → f → b</b>.</li>
<li>Pour que le programme D <b>reprenne exactement où il s'était arrêté</b> (instruction 3500). 📚 Le marque-page avant de répondre au téléphone.</li>
<li>a) <b>DMA</b> : gros transfert, le CPU l'initialise puis reste libre jusqu'à l'interruption de fin. b) <b>Scrutation</b> : un seul programme, attendre en boucle ne gêne personne (mais le CPU est monopolisé). c) <b>Interruptions</b> : le périphérique prévient quand il est prêt, le CPU travaille en attendant.</li></ol>` });

X({ groupe: S1, id: 'n-chrono', titre: 'Chronogramme : mono vs multiprogrammation', niveau: 3,
  pitch: 'Calculer le temps total et le taux d\'utilisation du CPU dans les deux cas.',
  regles: `<p>Deux programmes. Le DMA gère les E/S (une seule E/S à la fois). A démarre en premier.</p>
<ul><li><b>A</b> : calcul 20 ms → E/S 10 ms → calcul 10 ms</li><li><b>B</b> : calcul 10 ms → E/S 20 ms → calcul 10 ms</li></ul>
<ol><li>En <b>monoprogrammation</b> (A puis B) : temps total ? taux d'utilisation du CPU ?</li>
<li>En <b>multiprogrammation</b> : fais le chronogramme (qui calcule, qui fait une E/S, à chaque intervalle). Temps total ? taux d'utilisation ?</li>
<li>Y a-t-il un moment où le CPU ne fait rien en multiprogrammation ? Pourquoi ?</li></ol>`,
  indices: ['Taux = temps où le CPU calcule / temps total.', 'Quand A part en E/S, B peut prendre le CPU.'],
  correction: `<ol><li>Total = (20 + 10 + 10) + (10 + 20 + 10) = <b>80 ms</b>. CPU = 20 + 10 + 10 + 10 = 50 ms → <b>62,5 %</b>.</li>
<li><table><tr><th>Intervalle (ms)</th><th>CPU</th><th>DMA</th></tr><tr><td>0 – 20</td><td>A calcule</td><td>—</td></tr><tr><td>20 – 30</td><td>B calcule</td><td>E/S de A</td></tr><tr><td>30 – 40</td><td>A calcule (fin de A)</td><td>E/S de B</td></tr><tr><td>40 – 50</td><td><b>rien</b></td><td>E/S de B</td></tr><tr><td>50 – 60</td><td>B calcule (fin de B)</td><td>—</td></tr></table>
Total = <b>60 ms</b>. CPU = 50 ms → <b>≈ 83 %</b>.</li>
<li>Oui, de <b>40 à 50 ms</b> : A est terminé et B attend la fin de son E/S. Personne n'est prêt à calculer.</li></ol>` });

X({ groupe: S1, id: 'n-modes', titre: 'Modes d\'exécution et causes', niveau: 2,
  pitch: 'Utilisateur ou superviseur ? Appel système, trappe ou interruption ?',
  regles: `<pre><code>int main() {
  int a = 10, b = 0, fd;
  a = a + 5;                        // (1)
  fd = open("notes.txt", O_RDONLY); // (2)
  read(fd, &amp;b, 4);                  // (3)
  a = a / b;                        // (4)
  write(1, "ok", 2);                // (5)
}</code></pre>
<ol><li>Pour chaque ligne, dans quel mode s'exécute-t-elle ?</li>
<li>Si <code>read</code> met 0 dans b, que se passe-t-il à la ligne (4) ? La ligne (5) s'exécute-t-elle ?</li>
<li>Appel système, trappe ou interruption ?
<br>a) la souris bouge · b) <code>fork()</code> · c) accès à une adresse interdite · d) fin d'un transfert DMA · e) <code>exit(0)</code> · f) instruction interdite en mode utilisateur</li>
<li>Quel numéro de vecteur Linux utilise-t-on pour les appels système ?</li></ol>`,
  indices: ['open, read, write, fork, exit sont des appels système.', 'Erreur du programme = trappe. Événement extérieur = interruption.'],
  correction: `<ol><li>(1) <b>utilisateur</b> · (2) appel système → <b>superviseur</b> puis retour · (3) <b>superviseur</b> · (4) <b>utilisateur</b> · (5) <b>superviseur</b>.</li>
<li>Division par 0 → <b>trappe 0</b> : le noyau envoie un <b>signal</b> au processus, qui est <b>arrêté</b> par défaut. La ligne (5) <b>ne s'exécute pas</b>.</li>
<li>a) interruption · b) appel système · c) trappe (accès mémoire interdit, 10) · d) interruption · e) appel système · f) trappe (instruction interdite, 6).</li>
<li><b>128 (0x80)</b>.</li></ol>` });

/* ---------------- Séquence 2 ---------------- */
X({ groupe: S2, id: 'n-etats', titre: 'États d\'un processus', niveau: 1,
  pitch: 'Suivre un processus dans le modèle à 5 états et repérer les transitions impossibles.',
  regles: `<ol><li>Donne l'état du processus P après chaque événement : (a) P vient d'être créé, ressources pas encore allouées ; (b) P est admis ; (c) l'ordonnanceur choisit P ; (d) P demande à lire un fichier ; (e) la lecture est finie ; (f) P est rechoisi ; (g) son quantum expire ; (h) P est rechoisi et fait exit.</li>
<li>Ces transitions sont-elles possibles ? Bloqué → Élu ; Prêt → Bloqué ; Élu → Prêt ; Bloqué → Prêt.</li>
<li>Que contient le PCB et à quoi sert-il quand P reprend le processeur ?</li>
<li>Pourquoi swapper un processus bloqué sur le disque ? Quel nouvel état ça crée ?</li></ol>`,
  indices: ['5 états : nouveau, prêt, élu, bloqué, terminé.', 'Un processus bloqué ne retourne jamais directement sur le processeur.'],
  correction: `<ol><li>a) <b>Nouveau</b> · b) <b>Prêt</b> · c) <b>Élu</b> · d) <b>Bloqué</b> · e) <b>Prêt</b> · f) <b>Élu</b> · g) <b>Prêt</b> (time-out) · h) <b>Terminé</b>.</li>
<li>Bloqué → Élu : <b>non</b> (il repasse par Prêt). Prêt → Bloqué : <b>non</b> (il faut être élu pour demander une E/S). Élu → Prêt : <b>oui</b> (quantum ou préemption). Bloqué → Prêt : <b>oui</b> (événement arrivé).</li>
<li>Identité (PID), état, registres sauvegardés (CO, PSW, pile), priorité, ressources… Il permet de <b>reprendre exactement</b> où on en était. 📚 Le carnet de santé.</li>
<li>Pour <b>libérer de la mémoire</b> quand la RAM est pleine. Ça crée l'état <b>suspendu</b> (bloqué-suspendu / prêt-suspendu).</li></ol>` });

X({ groupe: S2, id: 'n-ordo', titre: 'Ordonnancement : 4 politiques', niveau: 3,
  pitch: 'FIFO, SJF, tourniquet et priorité préemptive sur le même jeu de processus.',
  regles: `<p>Plus petit chiffre = plus prioritaire. À égalité, l'ordre d'arrivée compte. Au tourniquet, un processus qui arrive entre dans la file <b>avant</b> celui qui vient d'être préempté.</p>
<table><tr><th>Processus</th><th>Arrivée</th><th>Durée CPU</th><th>Priorité</th></tr><tr><td>P1</td><td>0</td><td>6</td><td>3</td></tr><tr><td>P2</td><td>1</td><td>3</td><td>1</td></tr><tr><td>P3</td><td>2</td><td>8</td><td>4</td></tr><tr><td>P4</td><td>3</td><td>2</td><td>2</td></tr></table>
<ol><li><b>FIFO</b> : diagramme de Gantt, temps de séjour et d'attente de chaque processus, moyennes.</li>
<li><b>SJF</b> (non préemptif) : même chose.</li>
<li><b>Tourniquet, quantum = 2</b> : même chose.</li>
<li><b>Priorité préemptive</b> : même chose.</li>
<li>Quelle politique donne le meilleur temps d'attente moyen ici ? Quel risque a la priorité ?</li></ol>`,
  indices: ['Séjour = fin − arrivée. Attente = séjour − durée CPU.', 'Tourniquet : note la file à chaque fin de quantum.', 'Préemptif : quand un plus prioritaire arrive, il prend la place tout de suite.'],
  correction: `<p><b>1. FIFO</b> : P1 [0-6] · P2 [6-9] · P3 [9-17] · P4 [17-19]</p>
<table><tr><th></th><th>P1</th><th>P2</th><th>P3</th><th>P4</th><th>Moyenne</th></tr><tr><td>Séjour</td><td>6</td><td>8</td><td>15</td><td>16</td><td><b>11,25</b></td></tr><tr><td>Attente</td><td>0</td><td>5</td><td>7</td><td>14</td><td><b>6,5</b></td></tr></table>
<p><b>2. SJF</b> : P1 [0-6] (seul au départ) · P4 [6-8] · P2 [8-11] · P3 [11-19]</p>
<table><tr><th></th><th>P1</th><th>P2</th><th>P3</th><th>P4</th><th>Moyenne</th></tr><tr><td>Séjour</td><td>6</td><td>10</td><td>17</td><td>5</td><td><b>9,5</b></td></tr><tr><td>Attente</td><td>0</td><td>7</td><td>9</td><td>3</td><td><b>4,75</b></td></tr></table>
<p><b>3. Tourniquet q = 2</b> : P1 [0-2] · P2 [2-4] · P3 [4-6] · P1 [6-8] · P4 [8-10] · P2 [10-11] · P3 [11-13] · P1 [13-15] · P3 [15-19]</p>
<table><tr><th></th><th>P1</th><th>P2</th><th>P3</th><th>P4</th><th>Moyenne</th></tr><tr><td>Séjour</td><td>15</td><td>10</td><td>17</td><td>7</td><td><b>12,25</b></td></tr><tr><td>Attente</td><td>9</td><td>7</td><td>9</td><td>5</td><td><b>7,5</b></td></tr></table>
<p><b>4. Priorité préemptive</b> : P1 [0-1] · P2 [1-4] (prio 1, coupe P1) · P4 [4-6] (prio 2) · P1 [6-11] · P3 [11-19]</p>
<table><tr><th></th><th>P1</th><th>P2</th><th>P3</th><th>P4</th><th>Moyenne</th></tr><tr><td>Séjour</td><td>11</td><td>3</td><td>17</td><td>3</td><td><b>8,5</b></td></tr><tr><td>Attente</td><td>5</td><td>0</td><td>9</td><td>1</td><td><b>3,75</b></td></tr></table>
<p><b>5.</b> Ici, la <b>priorité préemptive</b> (3,75). Risque : la <b>famine</b> des processus peu prioritaires (P3 passe toujours en dernier) ; remède : le <b>vieillissement</b>.</p>` });

X({ groupe: S2, id: 'n-fork', titre: 'fork, exec et wait : prédire les affichages', niveau: 2,
  pitch: 'Compter les processus, suivre les variables, comprendre wait et exec.',
  regles: `<ol><li><code>fork(); fork(); printf("A\\n");</code> : combien de « A » ?</li>
<li><code>if (fork() == 0) fork(); printf("B\\n");</code> : combien de « B » ? Dessine l'arbre.</li>
<li><code>for (i = 0; i &lt; 3; i++) fork();</code> : combien de processus au total ? Combien ont été créés ?</li>
<li><code>int x = 5; pid = fork(); if (pid == 0) x = x * 2; else x = x + 1; printf("%d\\n", x);</code> : qu'affichent le père et le fils ?</li>
<li><code>printf("X\\n"); if (fork() == 0) { printf("Y\\n"); exit(0); } wait(NULL); printf("Z\\n");</code> : affichage et ordre ? Est-il garanti ?</li>
<li><code>if (fork() == 0) { execlp("ls", "ls", NULL); printf("après\\n"); }</code> : « après » s'affiche-t-il ?</li>
<li>Un fils fait exit pendant que son père dort 1 minute sans faire wait. État du fils ? Et si le père se termine sans jamais faire wait ?</li></ol>`,
  indices: ['Chaque fork double le nombre de processus qui exécutent la suite.', 'Seul le processus qui reçoit 0 (le fils) entre dans le if (fork() == 0).', 'Si exec réussit, il ne revient jamais.'],
  correction: `<ol><li>2 forks → 2² = <b>4 processus → 4 « A »</b>.</li>
<li>Le premier fork crée F1 ; seul F1 (qui reçoit 0) refait un fork et crée F2. <b>3 processus → 3 « B »</b>. Arbre : P → F1 → F2.</li>
<li>2³ = <b>8 processus</b> au total, dont <b>7 créés</b>.</li>
<li>Fils : <b>10</b>, père : <b>6</b> (chacun a sa propre copie de x).</li>
<li><b>X, Y, Z</b> dans cet ordre, <b>garanti</b> : X avant le fork, le fils affiche Y puis exit, et le père attend sa fin (wait) avant d'afficher Z. Le fils n'affiche pas Z (il est sorti avec exit).</li>
<li><b>Non</b> si exec réussit : le code du fils est remplacé par <code>ls</code>, il n'y a pas de retour. « après » s'affiche seulement si exec <b>échoue</b>.</li>
<li>Pendant la minute : <b>zombie</b> (PCB et PID gardés). Si le père se termine sans wait : le fils est <b>adopté par init (PID 1)</b>, qui récupère son état et le fait disparaître.</li></ol>` });

/* ---------------- Séquence 3 ---------------- */
X({ groupe: S3, id: 'n-sem-sc', titre: 'Section critique, mutex et producteur / consommateur', niveau: 2,
  pitch: 'Comprendre pourquoi on protège, choisir les valeurs initiales, dérouler un tampon.',
  regles: `<ol><li>Deux processus exécutent <code>compteur = compteur + 1;</code> (lire, ajouter 1, écrire). compteur vaut 5. Montre un entrelacement où le résultat final est 6 au lieu de 7. Comment s'appelle ce bout de code ?</li>
<li>Protège ce code avec un sémaphore : nom, valeur initiale, placement.</li>
<li>Un parking a <b>3 places</b>. Chaque voiture fait <code>wait(P); se garer; …; signal(P);</code>. Valeur initiale de P ? Que se passe-t-il pour la 4ᵉ voiture si 3 sont déjà garées ?</li>
<li>Producteur / consommateur avec un tampon de <b>2 cases</b> : valeurs initiales de VIDE, PLEIN et MUTEX ?</li>
<li>Avec ces valeurs, le producteur dépose 2 objets sans que le consommateur ne fasse rien. Valeurs de VIDE et PLEIN ? Que se passe-t-il s'il veut déposer un 3ᵉ objet ?</li>
<li>Pourquoi le producteur doit-il faire <code>wait(VIDE)</code> <b>avant</b> <code>wait(MUTEX)</code> ?</li></ol>`,
  indices: ['Exclusion mutuelle → 1. Synchronisation → 0. Ressource à N exemplaires → N.', 'VIDE = cases libres, PLEIN = cases occupées.'],
  correction: `<ol><li>P1 lit 5 · P2 lit 5 · P1 écrit 6 · P2 écrit 6 → <b>6</b> au lieu de 7 (une mise à jour perdue). C'est une <b>section critique</b> (accès à une ressource critique).</li>
<li><code>mutex = 1</code> ; chaque processus : <code>wait(mutex); compteur = compteur + 1; signal(mutex);</code>.</li>
<li><b>P = 3</b> (3 places libres). La 4ᵉ voiture fait wait(P) avec P = 0 → elle est <b>bloquée</b> jusqu'à ce qu'une voiture sorte (signal).</li>
<li><b>VIDE = 2, PLEIN = 0, MUTEX = 1</b>.</li>
<li>Après 2 dépôts : <b>VIDE = 0, PLEIN = 2</b>. Pour un 3ᵉ objet, wait(VIDE) avec VIDE = 0 → le producteur est <b>bloqué</b> jusqu'à ce que le consommateur retire un objet.</li>
<li>Si le producteur prenait le MUTEX puis se bloquait sur VIDE (tampon plein), il garderait le MUTEX : le consommateur ne pourrait jamais entrer pour vider → <b>interblocage</b>.</li></ol>` });

/* ---------------- Séquence 4 ---------------- */
X({ groupe: S4, id: 'n-traduction', titre: 'Traduction d\'adresses paginées', niveau: 2,
  pitch: 'Page, déplacement, cadre : calculer des adresses physiques et repérer les défauts de page.',
  regles: `<p>Pages de <b>2 Ko</b> (2 048 o). Table des pages : page 0 → cadre 3 · page 1 → <b>absente</b> · page 2 → cadre 0 · page 3 → cadre 5.</p>
<ol><li>Adresse logique <b>1 500</b> : page, déplacement, adresse physique ?</li>
<li>Adresse logique <b>4 100</b> ?</li>
<li>Adresse logique <b>2 500</b> ?</li>
<li>Adresse logique <b>6 200</b> ?</li>
<li>Pages de 4 Ko et adresses logiques sur 16 bits : combien de bits pour le déplacement ? pour le numéro de page ? combien de pages au maximum ?</li>
<li>Pages de 4 Ko : la page virtuelle 3 est dans le cadre 9. Adresse virtuelle et physique de l'octet de déplacement 200 ?</li></ol>`,
  indices: ['Page = adresse ÷ taille (quotient), déplacement = reste. Physique = cadre × taille + déplacement.', 'Multiples de 2 048 : 0, 2 048, 4 096, 6 144, 8 192.', '4 Ko = 2¹² → 12 bits de déplacement.'],
  correction: `<ol><li>1 500 < 2 048 → page <b>0</b>, d = <b>1 500</b> → cadre 3 → 3 × 2 048 + 1 500 = <b>7 644</b>.</li>
<li>4 100 − 4 096 = 4 → page <b>2</b>, d = <b>4</b> → cadre 0 → <b>4</b>.</li>
<li>2 500 − 2 048 = 452 → page <b>1</b>, d = 452 → page absente → <b>défaut de page</b>.</li>
<li>6 200 − 6 144 = 56 → page <b>3</b>, d = <b>56</b> → cadre 5 → 5 × 2 048 + 56 = <b>10 296</b>.</li>
<li>Déplacement : <b>12 bits</b> (2¹² = 4 096). Page : 16 − 12 = <b>4 bits</b> → 2⁴ = <b>16 pages</b>.</li>
<li>Virtuelle : 3 × 4 096 + 200 = <b>12 488</b>. Physique : 9 × 4 096 + 200 = <b>37 064</b>. Le déplacement 200 ne change pas.</li></ol>` });

X({ groupe: S4, id: 'n-remplacement', titre: 'Remplacement de pages : FIFO, LRU, optimal', niveau: 3,
  pitch: 'La même chaîne de références avec les trois algorithmes.',
  regles: `<p>Chaîne de références : <code>2, 3, 2, 1, 5, 2, 4, 5, 3, 2, 5, 2</code>. <b>3 cadres</b> initialement vides.</p>
<ol><li><b>FIFO</b> : tableau pas à pas (contenu des cadres, page retirée, faute ou non). Nombre de défauts de page ?</li>
<li><b>LRU</b> : même chose.</li>
<li><b>Optimal</b> : même chose.</li>
<li>Classe les trois algorithmes. Pourquoi l'optimal n'est-il pas utilisable en vrai ?</li></ol>`,
  indices: ['FIFO : on retire la page chargée depuis le plus longtemps, même si on vient de l\'utiliser.', 'LRU : on retire la page utilisée il y a le plus longtemps.', 'Optimal : on retire la page qui servira le plus tard (ou jamais).'],
  correction: `<p><b>1. FIFO → 9 défauts</b></p>
<table><tr><th>Réf.</th><th>2</th><th>3</th><th>2</th><th>1</th><th>5</th><th>2</th><th>4</th><th>5</th><th>3</th><th>2</th><th>5</th><th>2</th></tr>
<tr><td>Cadres</td><td>2</td><td>2 3</td><td>2 3</td><td>2 3 1</td><td>5 3 1</td><td>5 2 1</td><td>5 2 4</td><td>5 2 4</td><td>3 2 4</td><td>3 2 4</td><td>3 5 4</td><td>3 5 2</td></tr>
<tr><td>Retirée</td><td></td><td></td><td></td><td></td><td>2</td><td>3</td><td>1</td><td></td><td>5</td><td></td><td>2</td><td>4</td></tr>
<tr><td>Faute</td><td>F</td><td>F</td><td></td><td>F</td><td>F</td><td>F</td><td>F</td><td></td><td>F</td><td></td><td>F</td><td>F</td></tr></table>
<p><b>2. LRU → 7 défauts</b></p>
<table><tr><th>Réf.</th><th>2</th><th>3</th><th>2</th><th>1</th><th>5</th><th>2</th><th>4</th><th>5</th><th>3</th><th>2</th><th>5</th><th>2</th></tr>
<tr><td>Cadres</td><td>2</td><td>2 3</td><td>2 3</td><td>2 3 1</td><td>2 5 1</td><td>2 5 1</td><td>2 5 4</td><td>2 5 4</td><td>3 5 4</td><td>3 5 2</td><td>3 5 2</td><td>3 5 2</td></tr>
<tr><td>Retirée</td><td></td><td></td><td></td><td></td><td>3</td><td></td><td>1</td><td></td><td>2</td><td>4</td><td></td><td></td></tr>
<tr><td>Faute</td><td>F</td><td>F</td><td></td><td>F</td><td>F</td><td></td><td>F</td><td></td><td>F</td><td>F</td><td></td><td></td></tr></table>
<p><b>3. Optimal → 6 défauts</b></p>
<table><tr><th>Réf.</th><th>2</th><th>3</th><th>2</th><th>1</th><th>5</th><th>2</th><th>4</th><th>5</th><th>3</th><th>2</th><th>5</th><th>2</th></tr>
<tr><td>Cadres</td><td>2</td><td>2 3</td><td>2 3</td><td>2 3 1</td><td>2 3 5</td><td>2 3 5</td><td>4 3 5</td><td>4 3 5</td><td>4 3 5</td><td>2 3 5</td><td>2 3 5</td><td>2 3 5</td></tr>
<tr><td>Retirée</td><td></td><td></td><td></td><td></td><td>1</td><td></td><td>2</td><td></td><td></td><td>4</td><td></td><td></td></tr>
<tr><td>Faute</td><td>F</td><td>F</td><td></td><td>F</td><td>F</td><td></td><td>F</td><td></td><td></td><td>F</td><td></td><td></td></tr></table>
<p><b>4.</b> Optimal (6) &lt; LRU (7) &lt; FIFO (9). L'optimal a besoin de <b>connaître l'avenir</b> (les prochaines références) : il sert seulement de <b>référence</b> pour comparer.</p>` });

X({ groupe: S4, id: 'n-memoire', titre: 'Fragmentation, partage et TLB', niveau: 2,
  pitch: 'Calculer une fragmentation interne, un gain de partage, et classer des accès MMU/TLB.',
  regles: `<ol><li>Pages de 4 096 o, processus de 20 000 o : combien de cadres ? fragmentation interne ?</li>
<li>Un éditeur fait 20 Ko de code et 4 Ko de données, utilisé par 30 personnes. Mémoire nécessaire sans partage ? Avec partage du code ? Quels droits pour les pages de code partagées ?</li>
<li>Pour chaque accès, lequel des 4 cas du cours (TLB hit ; TLB miss + page en RAM ; défaut de page avec cadre libre ; défaut de page RAM pleine) et quelle action ?
<br>a) La traduction est dans la TLB.
<br>b) Pas dans la TLB, bit de présence = 1.
<br>c) Pas dans la TLB, bit de présence = 0, il reste un cadre libre.
<br>d) Pas dans la TLB, bit de présence = 0, aucun cadre libre, la victime a M = 1.</li>
<li>Vrai ou faux : « un TLB miss veut dire que la page n'est pas en RAM » ; « évincer une entrée de la TLB retire la page de la RAM ».</li></ol>`,
  indices: ['Nombre de cadres = arrondi au-dessus de taille / taille de page.', 'Partage : le code n\'est chargé qu\'une fois, les données une fois par utilisateur.'],
  correction: `<ol><li>20 000 / 4 096 = 4,88 → <b>5 cadres</b>. Les 4 premiers sont pleins (16 384 o), le 5ᵉ contient 3 616 o → fragmentation interne = 4 096 − 3 616 = <b>480 o</b>.</li>
<li>Sans partage : 30 × 24 = <b>720 Ko</b>. Avec partage : 20 + 30 × 4 = <b>140 Ko</b>. Code partagé en <b>lecture seule</b> (réentrant) : une écriture → exception de protection.</li>
<li>a) <b>Cas 1</b> : traduction directe (après vérification des droits). b) <b>Cas 2</b> : lire la table des pages, mettre à jour la TLB. c) <b>Cas 3</b> : défaut de page, charger la page dans le cadre libre, mettre à jour table + TLB. d) <b>Cas 4</b> : défaut de page, la victime a M = 1 donc <b>réécrire sur disque</b> d'abord, puis charger la page, mettre à jour la table et invalider l'ancienne traduction TLB.</li>
<li>Les deux sont <b>faux</b>. TLB miss = la traduction n'est pas dans le cache, la page peut très bien être en RAM. Évincer de la TLB n'enlève pas la page de la RAM.</li></ol>` });

const anciens = ['unites', 'horloge', 'peripheriques', 'sequence-it', 'chronogramme', 'modes', 'causes', 'sem-ordre', 'sem-prodcons', 'fork-exos', 'mem-traduction', 'mem-remplacement'];
U.cas = U.cas.filter(c => !anciens.includes(c.id)).concat(nouveaux);
const ordre = U.groupesCas;
U.cas.sort((a, b) => ordre.indexOf(a.groupe) - ordre.indexOf(b.groupe));
})();
