/* UE USSI79 — Séquences 2, 3, 4 : processus et ordonnancement, synchronisation, gestion de la mémoire centrale */
(() => {
const U = UES.se, C = U.chapitres;
C.forEach(c => c.seq ??= 'Séquence 1 · Introduction');
U.intro = 'Structure de l\'ordinateur, rôle du SE, interruptions et appels système (séq. 1) ; processus, ordonnancement, fork/threads Linux (séq. 2) ; synchronisation et sémaphores (séq. 3) ; mémoire centrale, pagination et remplacement de pages (séq. 4). <b>Cours en cours</b> : le site suivra les prochaines séquences.';
U.labs = [{ route: 'ordo', label: '⏱️ Simulateur d\'ordonnancement' }, { route: 'pagination', label: '🧠 Simulateur mémoire' }];
U.groupesCas = ['Séquence 1', 'Séquence 2 — ED1 Ordonnancement', 'Séquence 3 — Synchronisation', 'Séquence 4 — Mémoire'];
U.casIntro = 'Exercices dirigés du cours (ED1), étude de cas de la séquence 1 et exercices d\'application. Seul l\'exercice 1 de l\'ED1 a un corrigé officiel : les autres corrections sont calculées et vérifiées avec le simulateur du site.';
U.methode = [
  'Lis les fiches dans l\'ordre des séquences : chaque séquence réutilise la précédente.',
  'Par cœur : la séquence d\'une interruption, la commutation de contexte, le graphe à 5 états, les définitions séjour / attente.',
  'Entraîne-toi aux <b>chronogrammes</b> avec le <a href="#/ue/se/ordo">simulateur d\'ordonnancement</a> (mode entraînement) : c\'est l\'exercice type de l\'examen.',
  'Fais les conversions d\'adresses et les remplacements de pages dans le <a href="#/ue/se/pagination">simulateur mémoire</a>.',
  'Refais les exercices de l\'ED1 et l\'étude de cas sans regarder la correction, puis quiz et examen blanc.'
];
const graphe = `<div class="mcd-box"><svg viewBox="0 0 640 230" width="640"><defs><marker id="arr5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="currentColor"/></marker></defs>
<style>.st{fill:var(--ent);stroke:var(--ent-line);stroke-width:1.5}.tr{stroke:currentColor;stroke-width:1.6;fill:none}.lb{font-size:11px;fill:var(--accent)!important;font-weight:700}</style>
<rect class="st" x="10" y="40" width="100" height="40" rx="20"/><text x="60" y="65" text-anchor="middle" font-weight="700" font-size="13">Nouveau</text>
<rect class="st" x="180" y="40" width="100" height="40" rx="20"/><text x="230" y="65" text-anchor="middle" font-weight="700" font-size="13">Prêt</text>
<rect class="st" x="360" y="40" width="100" height="40" rx="20"/><text x="410" y="65" text-anchor="middle" font-weight="700" font-size="13">Élu</text>
<rect class="st" x="530" y="40" width="100" height="40" rx="20"/><text x="580" y="65" text-anchor="middle" font-weight="700" font-size="13">Terminé</text>
<rect class="st" x="270" y="170" width="100" height="40" rx="20"/><text x="320" y="195" text-anchor="middle" font-weight="700" font-size="13">Bloqué</text>
<path class="tr" d="M110 60H178" marker-end="url(#arr5)"/><text class="lb" x="144" y="52" text-anchor="middle">admission</text>
<path class="tr" d="M280 52H358" marker-end="url(#arr5)"/><text class="lb" x="320" y="44" text-anchor="middle">élection</text>
<path class="tr" d="M360 70H282" marker-end="url(#arr5)"/><text class="lb" x="320" y="88" text-anchor="middle">préemption</text>
<path class="tr" d="M460 60H528" marker-end="url(#arr5)"/><text class="lb" x="494" y="52" text-anchor="middle">fin</text>
<path class="tr" d="M405 80L350 168" marker-end="url(#arr5)"/><text class="lb" x="420" y="130">blocage (E/S, événement)</text>
<path class="tr" d="M290 168L240 82" marker-end="url(#arr5)"/><text class="lb" x="160" y="130">réveil / déblocage</text></svg></div>`;

/* ===================== SÉQUENCE 2 ===================== */
C.push({ id: 'processus', seq: 'Séquence 2 · Processus et ordonnancement', icone: '🧬', titre: 'Gestion des processus', resume: 'Chaîne de production, programme vs processus, modèles à 2 et 5 états, files d\'attente, swapping, PCB et commutation.', html: `
<h2>Pourquoi la notion de processus ?</h2>
<p>Les systèmes actuels chargent <b>plusieurs programmes en mémoire</b> pour les exécuter de façon concurrente. Il faut donc un contrôle plus ferme, plus de séparation, et pouvoir distinguer un programme en cours d'exécution d'un autre en attente : c'est le <b>processus</b>. La plupart des exigences d'un SE s'expriment par rapport aux processus :</p>
<ul><li><b>commuter</b> les processus pour maximiser l'utilisation du CPU tout en gardant un temps de réponse acceptable ;</li><li><b>allouer les ressources</b> selon la politique choisie (priorités…) en évitant l'<b>interblocage</b> (deadlock) ;</li><li>supporter la <b>communication entre processus (IPC)</b> et leur création par l'utilisateur.</li></ul>
<h2>Chaîne de production d'un programme (exemple Linux)</h2>
<table><tr><th>Étape</th><th>Commande</th><th>Résultat</th></tr>
<tr><td>1. Saisie du source</td><td><code>vi toto.c</code></td><td>fichier source</td></tr>
<tr><td>2. Compilation</td><td><code>cc -c toto.c</code></td><td>vérifie la syntaxe, produit le <b>module objet</b> <code>toto.o</code></td></tr>
<tr><td>3. Édition de liens</td><td><code>ld -o toto toto.o</code></td><td>résout les <b>références externes</b> (bibliothèques, autres modules) → <b>exécutable</b></td></tr>
<tr><td>4. Chargement / exécution</td><td><code>toto</code></td><td>l'exécutable est monté en mémoire centrale : création du <b>processus</b></td></tr></table>
<p><b>Programme réentrant</b> : si plusieurs utilisateurs lancent le même programme, une seule copie du code est en mémoire ; il peut exister <b>plusieurs processus</b> du même programme en même temps.</p>
<h2>Processus ≠ programme</h2>
<p>Un <b>processus</b> est un <b>programme en cours d'exécution</b> associé à un <b>environnement processeur</b> (CO, PSW, registres) et un <b>environnement mémoire</b> : son <b>contexte</b>. C'est l'<b>instance dynamique</b> d'un programme, son fil d'exécution dans un espace d'adressage protégé. Le programme, lui, est un objet <b>inerte</b> qui peut être exécuté plusieurs fois.</p>
<p>Le processus doit connaître à chaque instant : le code, le pointeur d'instruction, l'état de la pile, les variables…</p>
<div class="box"><b>Exemple : <code>cat Chapitre1 Chapitre2 Chapitre3 | grep arbre</code></b><p>Deux processus : <code>cat</code> concatène les fichiers, <code>grep</code> lit sa sortie. <code>grep</code> peut devoir attendre les données de <code>cat</code> : un processus passe par des <b>états</b> différents selon la disponibilité des ressources.</p></div>
<h2>Modèle à deux états</h2>
<p>À chaque instant, un processus est <b>en exécution</b> (Running) ou <b>non</b> (Not Running). Un nouveau processus est placé dans l'état Not Running. Le <b>dispatcher</b> (ordonnanceur) bascule le processus en cours dans la file d'attente, enlève ceux qui ont fini, et sélectionne le suivant. Le SE doit représenter chaque processus (état, position en mémoire).</p>
<p><b>Création</b> d'un processus : soumission d'un travail par lots, connexion d'un utilisateur, ou création par le SE pour une application. <b>Terminaison</b> : instruction Halt d'un batch, déconnexion, fin d'application, erreur/faute — une interruption prévient le SE.</p>
<h2>Modèle à cinq états</h2>${graphe}<div data-widget="etats"></div>
<table><tr><th>État</th><th>Signification</th></tr>
<tr><td><b>Nouveau</b></td><td>le SE a créé l'identifiant et les tables, mais n'a pas encore admis le processus ni alloué de ressources</td></tr>
<tr><td><b>Prêt</b></td><td>attend d'être affecté au processeur</td></tr><tr><td><b>Élu</b></td><td>en cours d'exécution</td></tr>
<tr><td><b>Bloqué</b></td><td>attend un événement extérieur (E/S, ressource, réponse d'un autre processus)</td></tr>
<tr><td><b>Terminé</b></td><td>plus exécutable, mais ses données sont encore utiles au SE (comptabilité…)</td></tr></table>
<div class="two"><div class="box"><b>Non préemptif</b><p>L'élu ne quitte le CPU que s'il <b>se termine</b> ou <b>se bloque</b>. Jamais de transition Élu → Prêt.</p></div>
<div class="box"><b>Préemptif</b><p>L'élu peut aussi perdre le CPU s'il est <b>réquisitionné</b> pour un autre processus : transition <b>Élu → Prêt</b> (préemption).</p></div></div>
<h2>Deux files d'attente</h2>
<ol><li>Un processus admis va dans la <b>file des prêts</b>.</li><li>Pour élire, le SE prend un processus de cette file (FIFO par défaut).</li><li>Quand l'élu s'arrête, il devient : <b>terminé</b> ; <b>prêt</b> (time-out → retour dans la file des prêts) ; ou <b>bloqué</b> (→ file des bloqués).</li><li>Quand l'événement arrive, le processus bloqué passe dans la file des prêts.</li></ol>
<p>Variante : <b>une file de bloqués par type d'événement</b> (E/S 1, E/S 2…).</p>
<h2>Processus suspendus : le swapping</h2>
<p>Sans mémoire virtuelle, tout processus doit être <b>entièrement en mémoire</b>, y compris ceux des files d'attente. Ajouter de la RAM ne règle rien (on crée surtout des processus plus gros). Solution : <b>permuter (swapper)</b> tout ou partie d'un processus <b>bloqué</b> sur le disque pour libérer de la place → nouvel état <b>Suspendu</b>.</p>
<h2>Sauvegarde du contexte : le PCB</h2>
<p>En multiprogrammation, un processus s'exécute de façon intermittente ; quand il reprend le CPU il doit retrouver la même situation (même PSW…). On sauvegarde donc ses informations dans le <b>Bloc de Contrôle de Processus (PCB)</b>, entrée de la <b>table des processus</b> du noyau (les PCB sont rangés en listes chaînées). Le noyau a aussi des tables pour les fichiers, les périphériques et l'allocation mémoire.</p>
<h3>Commutation de P0 vers P1</h3><ol><li>Mettre à jour le PCB de P0.</li><li>Sauvegarder le PCB de P0.</li><li>Reprendre le PCB de P1 sauvegardé auparavant.</li><li>Remettre les registres, le CO… dans l'état décrit par le PCB de P1.</li></ol>
<div class="box warn"><b>Ne pas confondre</b><p>Changer de <b>mode</b> (utilisateur → superviseur lors d'un appel système) n'est pas changer de <b>processus</b> : le même processus exécute du code noyau.</p></div>
`});

C.push({ id: 'ordonnancement', seq: 'Séquence 2 · Processus et ordonnancement', icone: '⏱️', titre: 'Ordonnancement des processus', resume: 'Qui, combien de temps, quand ; préemption ; FIFO, SJF, SRT, tourniquet, priorités ; temps de séjour et d\'attente ; famine.', html: `
<p>Sur un monoprocesseur, un seul processus s'exécute à la fois. L'<b>ordonnanceur</b> choisit <b>quel</b> processus prêt exécuter et <b>combien de temps</b> lui allouer le processeur.</p>
<h2>Une politique d'ordonnancement répond à 3 questions</h2>
<ol><li><b>Qui</b> va être exécuté ?</li><li>Pour <b>combien de temps</b> ?</li><li><b>Quand</b> appeler l'ordonnanceur ? À la fin du processus élu, quand il se bloque, quand son quantum expire, quand un nouveau processus devient prêt (surtout s'il est prioritaire), à chaque interruption d'horloge.</li></ol>
<p>Principes : les processus <b>temps réel</b> ont la plus haute priorité ; on favorise les processus qui utilisent <b>peu le CPU</b> (souvent interactifs).</p>
<h3>Préemption ou non ?</h3>
<p>L'ordonnanceur décide quand la liste des prêts change : (1) un processus se termine, (2) l'élu se bloque — <b>pas de préemption</b> ; (3) l'élu repasse prêt, (4) un bloqué devient prêt — <b>préemption possible</b> (on retire le CPU à un processus qui pouvait continuer).</p>
<h2>Les mesures (définitions du corrigé ED1)</h2>
<div class="two"><div class="card"><h3>Temps de réponse (séjour)</h3><p><b>T séjour = date de fin − date d'arrivée</b>. Le cours l'appelle aussi « temps de traitement ».</p></div>
<div class="card"><h3>Temps d'attente</h3><p>Temps passé dans la file des <b>prêts</b>. Sans E/S : <b>T attente = T séjour − T CPU</b>. Avec E/S, on retire aussi les périodes bloquées.</p></div></div>
<p>Exemple : arrivée à 2 s, fin à 12 s, 6 s de CPU → séjour 10 s, attente 4 s.</p>
<h2>Les politiques</h2>
<table><tr><th>Politique</th><th>Sélection</th><th>Préemptif</th><th>Point de vigilance</th></tr>
<tr><td><b>FIFO / FCFS</b> (PAPS)</td><td>ordre d'arrivée dans la file des prêts</td><td>Non</td><td>l'attente dépend fortement de l'ordre et des durées</td></tr>
<tr><td><b>SJF</b> (plus court d'abord)</td><td>plus courte durée de calcul</td><td>Non</td><td>la durée doit être connue ou estimée</td></tr>
<tr><td><b>SRT</b> (plus court temps restant)</td><td>plus court temps <b>restant</b></td><td>Oui</td><td>une arrivée plus courte interrompt le processus courant</td></tr>
<tr><td><b>Tourniquet (RR)</b></td><td>file FIFO, au plus un <b>quantum</b>, puis retour en queue</td><td>Oui</td><td>quantum trop petit : trop de commutations ; trop grand : ≈ FIFO</td></tr>
<tr><td><b>Priorité</b></td><td>processus prêt le plus prioritaire ; à égalité, FIFO</td><td>avec ou sans</td><td>risque de <b>famine</b> → vieillissement</td></tr></table>
<h3>FIFO : l'ordre d'arrivée compte</h3>
<p>P1 = 24, P2 = 3, P3 = 3, tous à t = 0.</p>
<table><tr><th>Ordre</th><th>Chronogramme</th><th>Attentes</th><th>Moyenne</th></tr>
<tr><td>P1, P2, P3</td><td>P1 [0–24] P2 [24–27] P3 [27–30]</td><td>0, 24, 27</td><td><b>17</b></td></tr>
<tr><td>P2, P3, P1</td><td>P2 [0–3] P3 [3–6] P1 [6–30]</td><td>6, 0, 3</td><td><b>3</b></td></tr></table>
<p>FIFO n'est <b>pas optimal</b> et n'est <b>pas préemptif</b> : le processus garde le CPU jusqu'à sa fin ou une E/S.</p>
<h3>Tourniquet (Round Robin)</h3>
<p>Algorithme ancien, simple, fiable. File FIFO ; nouveaux processus en queue ; l'ordonnanceur prend la tête, arme une <b>minuterie</b> d'un quantum. Si le processus finit avant, il libère le CPU ; sinon la minuterie provoque une <b>interruption</b>, commutation de contexte, retour en <b>queue</b> de file. La commutation doit être bien plus courte que le quantum.</p>
<p>Exemple du cours (q = 4) : P1 = 20, P2 = 3, P3 = 7 → P1 [0–4] P2 [4–7] P3 [7–11] P1 [11–15] P3 [15–18] P1 [18–30]. Attentes : 10, 4, 11 → moyenne <b>8,33</b>.</p>
<h3>Priorités</h3>
<p>Chaque processus a une priorité (entier). Une file FIFO par niveau de priorité ; le CPU va au processus prêt le plus prioritaire. Attention au sens : <b>dans l'exemple du cours, 4 est la plus forte</b> ; <b>dans l'ED1, le plus petit chiffre est le plus fort</b>. Lis toujours l'énoncé.</p>
<p>Exemple du cours (P1 a5 d5 p3, P2 a3 d1 p1, P3 a2 d2 p3, P4 a1 d1 p4, P5 a0 d8 p2) :</p>
<table><tr><th></th><th>Chronogramme</th><th>Attente moyenne</th></tr>
<tr><td>Sans préemption</td><td>P5 [0–8] P4 [8–9] P3 [9–11] P1 [11–16] P2 [16–17] (à égalité P3/P1 : le premier arrivé)</td><td><b>6,6</b></td></tr>
<tr><td>Avec préemption</td><td>P5 [0–1] P4 [1–2] P3 [2–4] P5 [4–5] P1 [5–10] P5 [10–16] P2 [16–17]</td><td><b>4,2</b></td></tr></table>
<div class="box ko"><b>Famine</b><p>Les processus peu prioritaires risquent de ne jamais s'exécuter. Solution : le <b>vieillissement</b> (modifier la priorité selon l'âge et l'historique ; le processus change de file). Plus généralement : priorités dynamiques, files à rétroaction.</p></div>
<div class="box ok"><b>À toi de jouer</b><p>Tous ces exemples sont préchargés dans le <a href="#/ue/se/ordo">simulateur d'ordonnancement</a>.</p></div>
`});

C.push({ id: 'linux-proc', seq: 'Séquence 2 · Processus et ordonnancement', icone: '🐧', titre: 'Processus et threads sous Linux', resume: 'Processus UNIX, table des processus, hiérarchie (init, getty, shell), getpid/getppid, fork, ce dont le fils n\'hérite pas, chaîne de processus, orphelins, exec, exit, zombie, wait/waitpid, threads POSIX.', html: `
<h2>Un processus UNIX</h2>
<p>Un <b>processus UNIX</b> est un <b>programme en cours d'exécution</b>. Il est caractérisé par :</p>
<ul><li>un <b>numéro d'identification unique</b> : le <b>PID</b> ;</li>
<li>un <b>espace d'adressage</b> : code, données, piles d'exécution ;</li>
<li>un <b>état principal</b> : prêt, en cours d'exécution, bloqué… ;</li>
<li>l'<b>état des registres</b> lors de la dernière suspension (CO, PSW, sommet de pile…) ;</li>
<li>une <b>priorité</b> ;</li>
<li>les <b>ressources allouées</b> : fichiers ouverts, mémoire, périphériques… ;</li>
<li>les <b>signaux</b> à capturer, masquer ou ignorer, et les actions associées ;</li>
<li>d'autres infos : son <b>père</b>, ses <b>fils</b>, son groupe, ses variables d'environnement, ses statistiques et limites d'utilisation des ressources.</li></ul>
<p>Le SE garde tout ça dans la <b>table des processus</b> : <b>une entrée par processus (le PCB)</b>. Elle lui permet de <b>localiser et gérer</b> tous les processus.</p>

<h2>Table des processus dans UNIX</h2>
<p>Un processus UNIX se décompose en deux parties :</p>
<table><tr><th>Partie</th><th>Contenu</th><th>Visible par</th></tr>
<tr><td><b>Espace d'adressage</b></td><td>code, données, pile</td><td>l'utilisateur / le programmeur</td></tr>
<tr><td><b>Bloc de contrôle (BCP / PCB)</b></td><td>• une <b>entrée dans la table des processus</b> du noyau : <code>struct proc</code> (<code>&lt;sys/proc.h&gt;</code>)<br>• une <b>zone u</b> : <code>struct user</code> (<code>&lt;sys/user.h&gt;</code>)</td><td>interne au <b>noyau</b></td></tr></table>
<p>Les processus UNIX communiquent entre eux et avec le reste du monde grâce aux <b>appels système</b>.</p>

<h2>Hiérarchie des processus</h2>
<p>Tout UNIX repose sur un <b>arbre</b> de processus :</p>
<ol><li>Le <b>programme amorce</b> charge une partie du SE depuis le disque. Cette partie détermine les caractéristiques du matériel, fait des initialisations et crée le <b>processus 0</b> (PID 0, <b>swapper</b>, gestionnaire des pages).</li>
<li>Le processus 0 fait d'autres initialisations (ex. système de fichiers) puis crée 2 processus : <b>init (PID 1)</b> et le <b>démon des pages (PID 2)</b>.</li>
<li>Tous les autres processus sont créés à partir d'<b>init</b>.</li></ol>
<div class="mcd-box"><svg viewBox="0 0 560 300" width="560"><defs><marker id="arrlp" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="currentColor"/></marker></defs>
<g font-size="12" text-anchor="middle">
<rect x="205" y="6" width="150" height="38" rx="9" style="fill:var(--surface-2);stroke:var(--line)"/><text x="280" y="23" font-weight="700">Processus 0</text><text x="280" y="38" font-size="10">swapper</text>
<rect x="130" y="72" width="130" height="38" rx="9" style="fill:var(--ent);stroke:var(--line)"/><text x="195" y="89" font-weight="700">init (PID 1)</text><text x="195" y="103" font-size="10">ancêtre des autres</text>
<rect x="300" y="72" width="150" height="38" rx="9" style="fill:var(--surface-2);stroke:var(--line)"/><text x="375" y="95" font-weight="700">démon des pages (2)</text>
<rect x="10" y="140" width="110" height="34" rx="9" style="fill:var(--asso);stroke:var(--line)"/><text x="65" y="161" font-weight="700">getty</text>
<rect x="140" y="140" width="110" height="34" rx="9" style="fill:var(--asso);stroke:var(--line)"/><text x="195" y="161" font-weight="700">getty</text>
<rect x="270" y="140" width="110" height="34" rx="9" style="fill:var(--surface-2);stroke:var(--line)"/><text x="325" y="161" font-weight="700">démons (inetd…)</text>
<rect x="10" y="200" width="110" height="34" rx="9" style="fill:var(--asso);stroke:var(--line)"/><text x="65" y="215" font-weight="700">login</text><text x="65" y="228" font-size="10">/etc/passwd</text>
<rect x="10" y="258" width="110" height="34" rx="9" style="fill:var(--ent);stroke:var(--line)"/><text x="65" y="279" font-weight="700">shell</text>
<rect x="160" y="258" width="90" height="34" rx="9" style="fill:var(--surface-2);stroke:var(--line)"/><text x="205" y="279">ls -l</text>
<rect x="270" y="258" width="100" height="34" rx="9" style="fill:var(--surface-2);stroke:var(--line)"/><text x="320" y="279">prog.exe</text>
</g><g stroke="currentColor" stroke-width="1.6" fill="none">
<path d="M260 44 L205 70" marker-end="url(#arrlp)"/><path d="M300 44 L360 70" marker-end="url(#arrlp)"/>
<path d="M170 110 L75 138" marker-end="url(#arrlp)"/><path d="M195 110 L195 138" marker-end="url(#arrlp)"/><path d="M220 110 L315 138" marker-end="url(#arrlp)"/>
<path d="M65 174 L65 198" marker-end="url(#arrlp)"/><path d="M65 234 L65 256" marker-end="url(#arrlp)"/>
<path d="M120 275 L158 275" marker-end="url(#arrlp)"/><path d="M120 268 Q200 240 280 256" marker-end="url(#arrlp)"/></g></svg></div>
<ul><li><b>init</b> crée un processus <b>getty</b> pour chaque terminal reconnu (fichier <code>/etc/inittab</code>). getty attend une connexion (login + mot de passe).</li>
<li>Quand l'utilisateur est admis (vérifié avec <code>/etc/passwd</code>), getty est remplacé par un <b>shell</b>. Ce shell appartient à l'utilisateur : c'est l'<b>ancêtre de tous les processus</b> qu'il crée pendant sa session (<code>ls -l</code>, <code>prog.exe</code>…).</li></ul>

<h2>Relations père / fils</h2>
<table><tr><th>Appel</th><th>Rôle</th></tr>
<tr><td><code>getpid()</code></td><td>renvoie le <b>PID</b> du processus (unique)</td></tr>
<tr><td><code>getppid()</code></td><td>renvoie le PID de son <b>père</b></td></tr></table>
<ul><li>Chaque processus a un <b>père</b>, sauf le premier créé (structure en arbre).</li>
<li>S'il perd son père (le père se termine avant lui), il est <b>tout de suite adopté par init (PID 1)</b> : on dit qu'il est <b>orphelin</b>.</li>
<li>Le père s'exécute <b>en concurrence</b> avec ses fils (exécution <b>asynchrone</b>).</li>
<li>Un fils peut <b>partager</b> certaines ressources (mémoire, fichiers) avec son père ou avoir les siennes ; le père peut contrôler l'usage des ressources partagées.</li>
<li>Le père a une certaine <b>autorité</b> sur ses fils : il peut les <b>suspendre</b>, les <b>détruire</b> (<code>kill</code>), <b>attendre leur fin</b> (<code>wait</code>)… mais <b>pas les renier</b>.</li>
<li>Création = <b>duplication</b> de l'espace d'adressage et de certaines tables du créateur (<code>fork()</code>) : ça facilite la création et le partage, et le fils <b>hérite des résultats déjà calculés</b>. Un processus peut aussi <b>remplacer son code</b> par un autre (<code>exec()</code>).</li></ul>

<h2>fork() : créer par duplication</h2>
<p>L'appel système <code>fork()</code>, sous le contrôle du système :</p>
<ol><li>attribue un <b>PID</b> au fils ;</li><li>ajoute et initialise une <b>entrée dans la table des processus</b> (PCB) : descripteurs de fichiers ouverts, répertoire de travail courant… ;</li><li><b>duplique l'espace d'adressage</b> du processus qui appelle <code>fork()</code>.</li></ol>
<table><tr><th>Valeur de retour de fork()</th><th>Dans quel processus ?</th></tr>
<tr><td><b>0</b></td><td>le <b>fils</b> (processus créé)</td></tr>
<tr><td><b>PID du fils</b> (&gt; 0)</td><td>le <b>père</b> (créateur)</td></tr>
<tr><td><b>négative</b> (−1)</td><td><b>échec</b> : manque de mémoire ou nombre max de processus atteint</td></tr></table>
<ul><li>Au retour de <code>fork()</code>, père et fils <b>continuent tous les deux à l'instruction qui suit fork()</b>, en temps partagé et de façon <b>concurrente</b>.</li>
<li>Le fils exécute le <b>même programme</b> sur une <b>copie des données</b> du père au moment du fork (y compris une copie de la pile et du <b>compteur ordinal</b>).</li>
<li>Chacun a sa <b>propre image mémoire privée</b>, mais ils <b>partagent les fichiers ouverts</b> par le père avant le fork.</li>
<li><b>Un seul appel, deux retours</b> : tout se passe comme si les deux avaient appelé <code>fork()</code>, chacun reprend au même point… mais dans un processus différent.</li></ul>
<h3>Le premier exemple du cours (pere.c)</h3>
<pre><code>int main() {
  printf("Bonjour de %d\\n", getpid());
  fork();
  printf("Fin de , PID %d\\n", getpid());
}</code></pre>
<div class="two"><pre><code>&gt;pere
Bonjour de 14879
Fin de 14879
Fin de 14880
&gt;</code></pre><pre><code>&gt;pere
Bonjour de 15000
Fin de 15000
&gt;Fin de 15001</code></pre></div>
<p>« Bonjour » <b>1 fois</b> (avant le fork, un seul processus), « Fin » <b>2 fois</b> (père + fils). D'une exécution à l'autre : les <b>PID changent</b>, l'<b>ordre</b> des « Fin » peut changer (une 3ᵉ exécution du cours affiche 12298 avant 12297), et l'invite <code>&gt;</code> peut s'afficher <b>avant</b> le message du fils (le shell n'attend que le père).</p>
<h3>Distinguer le père du fils</h3>
<p>Pour que les deux ne fassent pas la même chose, on teste la <b>valeur de retour</b> de <code>fork()</code> :</p>
<pre><code>pid_t fils_pid = fork();
if (fils_pid == 0)      printf("Je suis le fils, PID %d\\n", getpid());
else if (fils_pid > 0)  printf("Je suis le père, PID %d\\n", getpid());
else                    printf("Erreur à la création du fils");</code></pre>

<h2>Génétique : ce dont le fils n'hérite pas</h2>
<p>Le fils hérite de presque tout. Il est plus simple de retenir ce dont il <b>n'hérite pas</b> :</p>
<ul><li>son <b>PID</b> (attribué par le système) ;</li><li>le <b>PID de son père</b> (son père, c'est le processus qui a fait fork) ;</li><li>ses <b>temps d'exécution</b> (statistiques remises à zéro) ;</li><li>les <b>verrous sur les fichiers</b> détenus par le père, qui restent à lui seul.</li></ul>

<h2>Exemple : la variable a (tfork.c)</h2>
<pre><code>int a = 20;
int main() {
  pid_t pid;
  switch (pid = fork()) {
    case -1: perror("le fork a échoué !"); break;
    case 0:  printf("ici processus fils, le PID %d.\\n", getpid()); a += 10;  break;
    default: printf("ici processus père, le PID %d.\\n", getpid()); a += 100;
  }
  printf("Fin du Process %d avec a = %d\\n", getpid(), a);   // les deux exécutent cette ligne
  return 0;
}</code></pre>
<pre><code>ici processus père, le PID 12339.
ici processus fils, le PID 12340.
Fin du Process 12340 avec a = 30.    ← a du fils
Fin du Process 12339 avec a = 120.   ← a du père</code></pre>
<p>Le fils a <b>30</b> (20 + 10), le père <b>120</b> (20 + 100) : chacun modifie <b>sa propre copie</b> de <code>a</code>. L'ordre des lignes varie d'une exécution à l'autre.</p>

<h2>Exemple : une chaîne de processus (chaine.c)</h2>
<pre><code>int main(void) {
  int i, j, k, n = 5;
  pid_t fils_pid;
  for (i = 1; i &lt; n; i++) {
    fils_pid = fork();
    if (fils_pid &gt; 0) break;      // le père sort de la boucle
    printf("Processus %d avec pere %d\\n", getpid(), getppid());
  }
  for (j = 1; j &lt; 100000; j++)    // pour faire perdre du temps
    for (k = 1; k &lt; 1000; k++);
}</code></pre>
<p>À chaque tour, le <b>père s'arrête</b> (break) et seul le <b>fils continue</b> la boucle et refait un fork : on obtient une <b>chaîne de n − 1 = 4 processus</b> créés (chacun est le fils du précédent).</p>
<pre><code>Processus 23707 avec pere 23706
Processus 23708 avec pere 23707
Processus 23709 avec pere 23708
Processus 23710 avec pere 23709</code></pre>
<div class="box warn"><b>Et si on enlève les boucles finales (chaine.c bis) ?</b><p>Chaque père se termine <b>tout de suite</b>, avant que son fils affiche son message. Le fils est donc <b>orphelin</b> et <b>adopté par init</b> : tous affichent <code>avec pere 1</code>.</p>
<pre><code>Processus 23778 avec pere 1
Processus 23779 avec pere 1
Processus 23780 avec pere 1
Processus 23781 avec pere 1</code></pre></div>

<h2>exec() : remplacer le programme</h2>
<p>Objectif : créer un processus qui <b>n'est pas une copie</b> du créateur. UNIX offre la famille <code>exec()</code> (<code>execve, execl, execv, execle, execlp, execvp</code>). Principe :</p>
<ol><li><b>efface l'image mémoire</b> du processus actuel ;</li><li><b>charge un autre programme</b> (passé en paramètre) ;</li><li>reconstruit l'entrée dans la table des processus en <b>gardant le PID</b>, les <b>fichiers ouverts</b> et les <b>mêmes fils</b>.</li></ol>
<ul><li>Pour lancer un autre programme dans un nouveau processus : <b><code>fork()</code> puis <code>exec()</code> dans le fils</b>. L'instruction exec est dans les deux images, mais seul le fils l'exécute.</li>
<li>Si <code>exec()</code> <b>réussit, il ne revient jamais</b> : l'ancien code n'existe plus.</li></ul>

<h2>Terminaison : exit, kill et zombie</h2>
<ul><li>Un processus se termine <b>lui-même</b> avec <code>exit(int valeur)</code> (par défaut, arriver à la dernière <code>}</code> du <code>main</code> vaut un exit). Convention : <code>EXIT_SUCCESS</code> = 0, <code>EXIT_FAILURE</code> = non nul. exit ferme tous les fichiers encore ouverts.</li>
<li>Un processus peut en <b>éliminer un autre</b> (sous conditions) : <code>kill(pid, SIGTERM)</code>. Si un processus est tué par kill, le signal est aussi envoyé à <b>tous ses fils</b>.</li></ul>
<p>Quand un <b>fils se termine</b> :</p>
<ol><li>son <b>état de terminaison</b> est enregistré dans son PCB ;</li><li>la plupart de ses ressources sont <b>libérées</b> (le système démantèle tout son contexte, sauf son entrée dans la table des processus) ;</li><li>il passe à l'état <b>zombie</b> (<code>&lt;defunct&gt;</code>) : son <b>PCB et son PID sont gardés</b> jusqu'à ce que le père récupère son état.</li></ol>
<div class="mcd-box"><svg viewBox="0 0 600 74" width="600"><defs><marker id="arrlz" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="currentColor"/></marker></defs><rect x="5" y="10" width="125" height="52" rx="10" style="fill:var(--ent);stroke:var(--line)"/><text x="67" y="32" text-anchor="middle" font-size="12" font-weight="700">Père : fork()</text><text x="67" y="49" text-anchor="middle" font-size="11">crée le fils</text><path d="M132 36 h14" stroke="currentColor" stroke-width="2" marker-end="url(#arrlz)"/><rect x="155" y="10" width="125" height="52" rx="10" style="fill:var(--asso);stroke:var(--line)"/><text x="217" y="32" text-anchor="middle" font-size="12" font-weight="700">Fils : exit()</text><text x="217" y="49" text-anchor="middle" font-size="11">terminaison</text><path d="M282 36 h14" stroke="currentColor" stroke-width="2" marker-end="url(#arrlz)"/><rect x="305" y="10" width="125" height="52" rx="10" style="fill:var(--ko-soft);stroke:var(--line)"/><text x="367" y="32" text-anchor="middle" font-size="12" font-weight="700">Fils ZOMBIE</text><text x="367" y="49" text-anchor="middle" font-size="11">PCB + PID gardés</text><path d="M432 36 h14" stroke="currentColor" stroke-width="2" marker-end="url(#arrlz)"/><rect x="455" y="10" width="140" height="52" rx="10" style="fill:var(--ent);stroke:var(--line)"/><text x="525" y="32" text-anchor="middle" font-size="12" font-weight="700">Père : wait()</text><text x="525" y="49" text-anchor="middle" font-size="11">le fils disparaît</text></svg></div>
<ul><li>Le système envoie automatiquement au père le signal <b>SIGCHLD</b> (« mort du fils »).</li>
<li>Par <code>wait</code>, le père <b>récupère la mort</b> de son fils, <b>cumule ses statistiques</b> avec les siennes et <b>détruit l'entrée</b> du fils dans la table des processus → le fils disparaît complètement.</li>
<li>Si le <b>père meurt avant</b> d'avoir récupéré ces infos : le fils est <b>adopté par init</b>, qui s'en charge.</li></ul>
<div class="box warn"><b>Attention</b><p>Mauvaise synchronisation (le père ne fait jamais wait) = des zombies s'accumulent = <b>saturation de la table des processus</b> = <b>blocage du système</b>.</p></div>

<h2>wait() et waitpid() : attendre la fin d'un fils</h2>
<pre><code>pid_t wait(int *status);
pid_t waitpid(pid_t pid, int *status, int options);</code></pre>
<p>Dans les deux cas, la valeur de retour est le <b>PID du fils qui vient de se terminer</b>.</p>
<table><tr><th>Situation du père</th><th>Ce que fait wait()</th></tr>
<tr><td><b>aucun fils</b></td><td>retourne <b>−1</b></td></tr>
<tr><td>au moins <b>un fils zombie</b></td><td>retourne le PID de l'un d'eux (<b>le système choisit lequel</b>) ; le zombie disparaît des tables. Si <code>status ≠ NULL</code>, on récupère comment il s'est terminé.</td></tr>
<tr><td>des fils, mais <b>aucun zombie</b></td><td>le père est <b>bloqué</b> jusqu'à ce qu'un fils devienne zombie, ou qu'un signal « non mortel » interrompe l'appel (retour −1)</td></tr></table>
<p><code>wait()</code> supprime donc <b>un</b> fils zombie, <b>sans pouvoir choisir lequel</b>. Pour lire <code>status</code>, on utilise des macros :</p>
<table><tr><th>Macro</th><th>Vraie / renvoie…</th></tr>
<tr><td><code>WIFEXITED(status)</code></td><td>fin <b>normale</b> avec exit</td></tr>
<tr><td><code>WIFSIGNALED(status)</code></td><td>tué par un <b>signal</b></td></tr>
<tr><td><code>WIFSTOPPED(status)</code></td><td><b>stoppé</b> temporairement</td></tr>
<tr><td><code>WEXITSTATUS(status)</code></td><td>la <b>valeur</b> passée à <code>exit(valeur)</code></td></tr></table>
<h3>waitpid : attendre un fils précis</h3>
<ul><li>Mêmes fonctions que <code>wait()</code>, mais on <b>choisit le fils</b> : 1ᵉʳ argument = PID attendu (<code>-1</code> ou <code>WAIT_ANY</code> = n'importe lequel, comme wait).</li>
<li>2ᵉ argument : <code>status</code>, même rôle que dans wait.</li>
<li>3ᵉ argument : options. <code>WNOHANG</code> = appel <b>non bloquant</b> : si le fils n'a pas fini, retourne <b>0</b> au lieu d'attendre.</li></ul>
<h3>Exemple du cours (wait.c)</h3>
<pre><code>pid_t fils_pid = fork();
if (fils_pid == 0)
  printf("Je suis le fils avec pid %d\\n", getpid());
else if (fils_pid &gt; 0) {
  printf("Je suis le pere avec pid %d.\\n", getpid());
  printf("J'attends que mon fils se termine\\n");
  wait(NULL);
} else printf("Erreur dans la creation du fils\\n");
exit(0);</code></pre>
<pre><code>&gt; ex_wait
Je suis le pere avec pid 2750.
J'attends que mon fils se termine
Je suis le fils avec pid 2767
&gt;</code></pre>
<p>Sans <code>wait</code> (programme affichage.c), le shell réaffichait <code>&gt;</code> <b>avant</b> le message du fils, car le père finissait le premier. Avec <code>wait(NULL)</code>, le père <b>attend la fin du fils</b> : l'invite revient seulement quand les deux ont fini.</p>
<h2>Les threads (processus légers)</h2>
<p>Processus classique (« lourd ») = un espace d'adressage + <b>un seul</b> fil d'exécution (un CO + une pile). Un processus multi-thread a <b>plusieurs fils d'exécution</b> dans le <b>même espace d'adressage</b>, chacun avec <b>son CO et sa pile privée</b>. Le conteneur s'appelle processus (ou acteur) ; chaque thread est une <b>entité ordonnançable</b>.</p>
<table><tr><th>Avantage</th><th>Pourquoi</th></tr>
<tr><td>Commutation plus légère</td><td>entre threads du même processus, on change seulement de pile et de CO, le contexte mémoire reste le même</td></tr>
<tr><td>Création plus légère</td><td>pas de duplication complète de l'espace d'adressage</td></tr>
<tr><td>Parallélisme</td><td>dans un même espace d'adressage, exploité sur multiprocesseur / multicœur</td></tr></table>
<pre><code>int pthread_create(pthread_t *thread, const pthread_attr_t *attr,
                   void *(*start_routine)(void *), void *arg);   // création
int pthread_join(pthread_t thread, void **value_ptr);           // attendre un thread
void pthread_exit(void *value_ptr);                              // terminer le thread</code></pre>
`});

/* ===================== SÉQUENCE 3 ===================== */
C.push({ id: 'synchro', seq: 'Séquence 3 · Synchronisation', icone: '🚦', titre: 'Synchronisation et sémaphores', resume: 'Entrelacement, section critique, exclusion mutuelle, propriétés attendues, attente active/passive, sémaphores, mutex, synchronisation.', html: `
<h2>Entrelacement</h2>
<p>Un programme est une <b>séquence d'instructions</b> (sa <b>trace</b>). Deux programmes en parallèle progressent à un rythme variable (mémoire virtuelle, accès disque…). S'ils sont <b>indépendants</b>, peu importe ; s'ils sont <b>dépendants</b>, l'exécution globale est un <b>entrelacement</b> des deux séquences et il faut considérer <b>tous les entrelacements possibles</b>.</p>
<p>Avec P1 = S1;S2 et P2 = S3;S4, il y a <b>6 entrelacements</b> : S1S2S3S4, S1S3S2S4, S1S3S4S2, S3S1S2S4, S3S1S4S2, S3S4S1S2.</p>
<h3>Exemple : la procédure echo()</h3>
<pre><code>static char a;          // variable PARTAGÉE
void echo() {
  cin >> a;   // saisie
  cout << a;  // affichage
}</code></pre>
<p>Si P1 est interrompu après <code>cin</code> et que P2 exécute <code>echo()</code> en entier, P1 affichera <b>le caractère lu par P2</b>. Le résultat dépend de l'entrelacement : c'est un conflit d'accès à une <b>ressource critique</b> (accès en lecture <b>et</b> écriture ; en lecture seule, pas de conflit).</p>
<h2>Définitions</h2>
<table><tr><th>Terme</th><th>Définition</th></tr>
<tr><td><b>Ressource</b></td><td>toute entité dont un processus a besoin : matérielle (CPU, périphérique) ou logicielle (variable). Caractérisée par un <b>état</b> (libre/occupée) et un <b>nombre de points d'accès</b>. Utilisation : <b>allocation → utilisation → restitution</b>.</td></tr>
<tr><td><b>Ressource critique</b></td><td>ne peut pas être accédée simultanément (un seul point d'accès) : imprimante, fichier, variable…</td></tr>
<tr><td><b>Section critique (SC)</b></td><td>partie d'un programme où se produit le conflit d'accès ; son exécution ne doit pas s'entrelacer avec celle d'autres processus</td></tr>
<tr><td><b>Exclusion mutuelle</b></td><td>empêcher les autres processus d'accéder à un objet partagé tant qu'il est utilisé par un processus</td></tr></table>
<h3>Protocole d'accès</h3>
<pre><code>repeat
  &lt;entrer_Section_Critique&gt;    // demande de permission (attente si SC occupée)
  &lt;Section_Critique&gt;
  &lt;quitter_Section_Critique&gt;
  section restante
forever</code></pre>
<p>Exemple : deux crédits concurrents sur le compte 1233 (lire solde, ajouter, écrire) doivent être en SC, sinon un crédit est perdu.</p>
<h2>Les 5 propriétés d'une bonne solution</h2>
<ol><li><b>Exclusion mutuelle</b> : au plus un processus en SC à tout instant.</li><li><b>Absence de blocage</b> : si des processus attendent et que la SC est libre, l'un d'eux entre en un temps fini.</li><li><b>Progression</b> : un processus hors SC et hors protocole n'empêche pas les autres d'entrer.</li><li><b>Absence de famine</b> : borne sur le nombre de passages des autres avant le sien (mesure de l'équité).</li><li><b>Code identique</b> pour tous les processus.</li></ol>
<div class="two"><div class="card"><h3>Attente active</h3><p>Boucle « tant que non(C) » qui teste des variables. Solutions <b>matérielles</b> : inhibition des interruptions, instruction <b>Test-and-Set</b>.</p></div>
<div class="card"><h3>Attente passive</h3><p>Le processus est <b>endormi</b> (mis en file) et <b>réveillé</b> quand il peut entrer : c'est le principe des <b>sémaphores</b>.</p></div></div>

<h2>Les sémaphores (Dijkstra, 1965)</h2>
<p>Type abstrait : un compteur + une file d'attente, accessible (après l'initialisation) uniquement par deux opérations <b>atomiques</b> et mutuellement exclusives :</p>
<table><tr><th>Opération</th><th>Autre nom</th><th>Effet</th></tr>
<tr><td><code>wait(S)</code></td><td>P(S), <i>Probeer</i></td><td>demande un élément : attend tant que S ≤ 0, puis S = S − 1</td></tr>
<tr><td><code>signal(S)</code></td><td>V(S), <i>Verhoog</i></td><td>libère un élément : S = S + 1 (réveille un processus en attente)</td></tr></table>
<h3>Mutex : exclusion mutuelle</h3>
<p>Un <b>mutex</b> est un sémaphore initialisé à <b>1</b> : un seul processus en SC. Pour autoriser N processus simultanés, initialiser à <b>N</b>.</p>
<pre><code>Semaphore exm = 1;
// chaque processus Pi
repeat
  wait(exm);      // le 1er passe (exm = 0), les suivants sont bloqués
  section critique
  signal(exm);    // exm = 1 : débloque UN processus en attente
  section restante
forever</code></pre>
<div data-widget="sema:mutex"></div>
<h3>Synchronisation : imposer un ordre</h3>
<p>S1 (dans P1) doit s'exécuter avant S2 (dans P2) : sémaphore <code>synch</code> initialisé à <b>0</b>.</p>
<pre><code>P1 : S1; signal(synch);        P2 : wait(synch); S2;</code></pre>
<p>Avec deux sémaphores a = b = 0, on peut réduire les 6 entrelacements à <b>une seule séquence</b>.</p>
<h3>Alternance forcée HI / HO</h3>
<pre><code>Semaphore S1 = 1, S2 = 0;
HI : loop { S1.wait(); printf("HI"); S2.signal(); }
HO : loop { S2.wait(); printf("HO"); S1.signal(); }
// affiche HI HO HI HO …</code></pre>
<div data-widget="sema:hiho"></div>
<div class="box warn"><b>Règle d'initialisation</b><p>Exclusion mutuelle → <b>1</b> (ou N). Synchronisation / « attendre que » → <b>0</b>. Ressources comptées → le <b>nombre disponible</b> au départ.</p></div>
`});

C.push({ id: 'synchro-classiques', seq: 'Séquence 3 · Synchronisation', icone: '🍽️', titre: 'Problèmes classiques de synchronisation', resume: 'Producteur / consommateur à tampon borné, lecteurs / rédacteurs (dîner des philosophes annoncé).', html: `
<p>Applications classiques des sémaphores : <b>tampon borné</b> (producteur-consommateur), <b>lecteurs-rédacteurs</b>, <b>dîner des philosophes</b> (annoncé, pas encore détaillé dans le cours).</p>
<h2>Producteur / consommateur</h2>
<p>Un tampon de <b>N cases</b> géré en <b>FIFO circulaire</b> : le producteur dépose en <code>b[i]</code>, le consommateur retire en <code>b[j]</code>, chacun repart à 0 après N−1.</p>
<ol><li>Ne pas produire si le tampon est <b>plein</b>.</li><li>Ne pas retirer si le tampon est <b>vide</b>.</li><li>Ne jamais travailler <b>dans la même case</b>.</li></ol>
<p>Deux types de ressources : les <b>cases vides</b> (consommées par le producteur) et les <b>cases pleines</b> (consommées par le consommateur) → un sémaphore pour chacune, initialisé au nombre disponible.</p>
<table><tr><th>Sémaphore</th><th>Init</th><th>Rôle</th></tr><tr><td><code>VIDE</code></td><td><b>N</b></td><td>nombre de cases libres</td></tr><tr><td><code>PLEIN</code></td><td><b>0</b></td><td>nombre de cases pleines</td></tr><tr><td><code>S</code> (mutex)</td><td><b>1</b></td><td>exclusion mutuelle sur l'accès au tampon (indices)</td></tr></table>
<pre><code>Producteur                       Consommateur
repeat                           repeat
  produire v;                      wait(PLEIN);
  wait(VIDE);                      wait(S);
  wait(S);                         w = take();   // w = b[out]; out = (out+1) mod N
  append(v);  // b[in] = v;        signal(S);
              // in = (in+1) mod N signal(VIDE);
  signal(S);                       consommer w;
  signal(PLEIN);                 forever
forever</code></pre>
<div data-widget="sema:prodcons"></div>
<p>VIDE et PLEIN <b>ne font pas l'exclusion mutuelle</b> : ils synchronisent sur le nombre de cases. C'est S qui protège les sections critiques <code>append</code> / <code>take</code>.</p>
<div class="box"><b>Trace avec N = 2</b><p>Le consommateur fait <code>wait(PLEIN)</code> avec PLEIN = 0 → <b>bloqué</b>. Le producteur : <code>wait(VIDE)</code> (VIDE = 1), dépôt, <code>signal(PLEIN)</code> → le consommateur est <b>débloqué</b>. Si le producteur dépose 2 fois sans retrait, VIDE = 0 : son 3ᵉ <code>wait(VIDE)</code> le bloque jusqu'au prochain <code>signal(VIDE)</code> du consommateur.</p></div>
<div class="box warn"><b>Piège classique</b><p>Inverser <code>wait(VIDE)</code> et <code>wait(S)</code> chez le producteur peut provoquer un <b>interblocage</b> : il prend S puis se bloque sur VIDE, et le consommateur ne peut plus prendre S pour libérer une case.</p></div>
<h2>Lecteurs / rédacteurs</h2>
<p>Un fichier (ou une BdD) est accédé en lecture et en écriture. Il faut : <b>une seule écriture</b> à la fois, <b>ou</b> une ou plusieurs <b>lectures</b> simultanées (lire ne modifie rien), et les lecteurs ne doivent pas lire une donnée en cours de modification.</p>
<ul><li>Un <b>rédacteur</b> exclut les rédacteurs <b>et</b> les lecteurs.</li><li>Un <b>lecteur</b> exclut les rédacteurs, <b>pas</b> les autres lecteurs.</li></ul>
<table><tr><th>Élément</th><th>Init</th><th>Rôle</th></tr><tr><td><code>n_lec</code> (entier)</td><td>0</td><td>nombre de lecteurs en cours</td></tr><tr><td><code>exm</code></td><td>1</td><td>protège la mise à jour de <code>n_lec</code></td></tr><tr><td><code>wrt</code></td><td>1</td><td>exclusion entre rédacteurs, et entre rédacteurs et lecteurs</td></tr></table>
<pre><code>Rédacteur              Lecteur
wait(wrt);             wait(exm);
  écriture               n_lec++;
signal(wrt);             if (n_lec == 1) wait(wrt);   // le 1er lecteur bloque les rédacteurs
                       signal(exm);
                         lecture
                       wait(exm);
                         n_lec--;
                         if (n_lec == 0) signal(wrt); // le dernier lecteur libère
                       signal(exm);</code></pre>
<div data-widget="sema:lr"></div>
<p>Pourquoi compter ? C'est la seule façon pour un lecteur de savoir s'il est <b>le premier</b> (il doit vérifier qu'aucun rédacteur n'écrit) ou <b>le dernier</b> (il doit réveiller un rédacteur).</p>
<div class="box"><b>Scénario du cours</b><p>Lecteur 1 entre (n_lec = 1, prend wrt). Rédacteur 1 fait <code>wait(wrt)</code> → bloqué. Lecteur 2 entre librement (n_lec = 2). Les lecteurs sortent : au dernier (n_lec = 0), <code>signal(wrt)</code> → Rédacteur 1 écrit. Un lecteur qui arrive pendant l'écriture se bloque sur wrt (et les lecteurs suivants sur exm).</p></div>
<div class="box warn"><b>Remarque</b><p>Cette solution favorise les lecteurs : un flot continu de lecteurs peut affamer les rédacteurs.</p></div>
`});

/* ===================== SÉQUENCE 4 ===================== */
C.push({ id: 'memoire', seq: 'Séquence 4 · Mémoire centrale', icone: '🧠', titre: 'Mémoire centrale et adressage', resume: 'Mono vs multiprogrammation, 3 problèmes du SE, espace d\'adressage, adresses logiques/physiques, MMU, liaison d\'adresses.', html: `
<h2>Pourquoi gérer la mémoire ?</h2>
<p><b>Monoprogrammé</b> : la MC est coupée en deux (système + un processus) ; quand le processus attend, le CPU ne fait rien. <b>Multiprogrammé</b> : la MC est découpée pour accueillir plusieurs processus candidats au CPU.</p>
<h3>Les 3 problèmes à résoudre</h3>
<ol><li><b>Définir un espace d'adresses par processus</b> : chacun reste indépendant, crée et détruit ses objets sans interférer.</li><li><b>Protéger les processus entre eux</b> : « chacun chez soi », interdire l'accès aux objets des autres.</li><li><b>Attribuer de la mémoire physique</b> et <b>traduire</b> les adresses de l'espace propre du processus en adresses physiques.</li></ol>
<h2>Espace d'adressage d'un processus</h2>
<p>Ensemble des adresses auxquelles il a accès : au moins le <b>code</b>, les <b>données</b>, la <b>pile</b> (variables locales) — et le <b>tas</b> (allocation dynamique). C'est l'espace d'adresses <b>logiques</b> ou <b>virtuelles</b>, indépendant de la mémoire physique.</p>
<p>Le source contient des adresses <b>symboliques</b>, relatives au processus, qu'il faut traduire : c'est le rôle de la <b>MMU</b> (Memory Management Unit, unité de gestion mémoire).</p>
<h2>Liaison d'adresses : quand traduire ?</h2>
<p>La translation logique → physique peut se faire <b>pendant la compilation</b>, <b>pendant le chargement</b>, <b>pendant l'exécution</b>, ou <b>dynamiquement</b> avec un matériel spécial. Deux problèmes à garder en tête : la <b>protection</b> et la <b>performance</b>.</p>
<table><tr><th>Moment</th><th>Principe</th><th>Conséquence</th></tr>
<tr><td><b>Compilation</b></td><td>on sait où résidera le processus → <b>code absolu</b></td><td>si l'adresse de début change, il faut <b>recompiler</b> (ex. .COM de MS-DOS)</td></tr>
<tr><td><b>Chargement</b></td><td>le compilateur produit du <b>code translatable</b> ; le chargeur fait la liaison</td><td>si l'adresse change, il suffit de <b>recharger</b></td></tr>
<tr><td><b>Exécution</b></td><td>le processus peut être <b>déplacé</b> pendant l'exécution</td><td>nécessite du <b>matériel</b> : la MMU traduit dynamiquement</td></tr></table>
<p>Rappel de la chaîne : compilateur → module objet → éditeur de liens → chargeur → mémoire.</p>
<h2>Mémoire virtuelle</h2>
<p>Contrainte : un processus doit pouvoir être <b>plus grand que la mémoire physique</b>. En <b>1961, J. Fotheringham</b> propose la <b>mémoire virtuelle</b> : le SE garde en MC les parties utilisées et stocke le reste sur disque. Elle se marie bien avec la multiprogrammation (un processus en attente peut quitter la MC).</p>
<p>Sans mémoire virtuelle : processus chargé à des adresses <b>contiguës</b>. Avec : chargé dans des <b>pages</b> (taille fixe) ou des <b>segments</b> (taille variable) <b>non contigus</b>. Certains systèmes combinent (<b>segmentation paginée</b>).</p>
<p>Sans mémoire virtuelle, l'adresse va directement sur le bus mémoire ; avec, l'adresse virtuelle passe par la <b>MMU</b> qui la traduit en adresse physique.</p>
<h3>Principe général de conversion</h3>
<p>Une adresse logique est un couple <b>(b, d)</b> : numéro de bloc, déplacement dans le bloc. Chaque processus a une <b>table des blocs</b> ; l'entrée b contient l'adresse physique <b>b'</b> du bloc. Adresse physique : <b>r = b' + d</b>.</p>
`});

C.push({ id: 'pagination', seq: 'Séquence 4 · Mémoire centrale', icone: '📄', titre: 'Pagination, TLB et remplacement de pages', resume: 'Pages et cadres, calcul p/d, défaut de page, fragmentation interne, partage/protection, TLB, localité, bits P/R/M, FIFO, Belady.', html: `
<h2>Pages et cadres</h2>
<p>L'espace logique est découpé en <b>pages</b> de taille fixe ; la mémoire physique en <b>cadres</b> (cases) de la <b>même taille</b>. Charger un programme = placer ses pages dans <b>n'importe quels cadres libres</b>. La <b>table des pages</b> (une par processus) donne, pour chaque page, son cadre.</p>
<h2>Traduire une adresse</h2>
<p>Pour une adresse logique <b>L</b> et une taille de page <b>c</b> :</p>
<div class="mld">p = L div c   (numéro de page, quotient)<br>d = L mod c   (déplacement, reste)<br>L = p·c + d<br>si la page p est dans le cadre y : <b>adresse physique = y·c + d</b></div>
<h3>Modèle de pagination (format de l'adresse)</h3>
<div class="mld">adresse logique = [ p : numéro de page — bits de poids fort ][ d : déplacement — n bits de poids faible ]<br>taille de page = 2ⁿ → <b>n bits</b> pour d ; le reste des bits de l'adresse donne p (indice dans la table des pages)</div>
<p>Le matériel découpe chaque adresse générée par l'UC en <b>(p, d)</b> : p sert d'<b>index</b> dans la table des pages, qui donne l'adresse de base du cadre ; on y combine d pour obtenir l'adresse physique envoyée à la mémoire.</p>
<p>Avec une taille de page en puissance de 2 (2ⁿ), la traduction est immédiate : les <b>n bits de poids faible</b> donnent d, les bits de poids fort donnent p. La taille est fixée par le matériel (de 512 o à 16 Mo).</p>
<div class="box"><b>Exemple 1 (pages de 4 octets, table : 0→5, 1→6, 2→1, 3→2)</b><p>L = 0 → p 0, d 0 → 5×4+0 = <b>20</b>. L = 3 → <b>23</b>. L = 4 → p 1, d 0 → 6×4 = <b>24</b>. L = 13 → p 3, d 1 → 2×4+1 = <b>9</b>.</p></div>
<div class="box"><b>Exemple 2 (pages de 4 Ko)</b><p>Adresse virtuelle 12292 = 3×4096 + 4 → page 3, déplacement 4. Page 3 → cadre 2 : 2×4096 + 4 = <b>8196</b>. Une adresse entre 8192 et 12287 (page 2, non mappée) provoque un <b>défaut de page</b>.</p></div>
<div data-widget="traduction"></div>
<h2>Défaut de page</h2>
<p>Accès à une page <b>non présente</b> en mémoire → la MMU provoque un <b>déroutement</b> (trap), le CPU est rendu au SE qui : (1) détermine la page à charger, (2) choisit une page à décharger pour libérer un cadre, (3) lit la page sur le disque, (4) met à jour la table des bits et la table des pages, puis relance le processus.</p>
<h2>Fragmentation</h2>
<p>La pagination est une forme de translation dynamique : <b>pas de fragmentation externe</b> (tout cadre libre est utilisable), mais <b>fragmentation interne</b> dans le dernier cadre.</p>
<div class="box warn"><b>Exemple</b><p>Pages de 2048 o, processus de 72 766 o = 35 pages + 1086 o → <b>36 cadres</b>, fragmentation interne = 2048 − 1086 = <b>962 octets</b>.</p></div>
<h2>Partage et protection</h2>
<p>Un éditeur de 30 Ko de code + 5 Ko de données pour 40 utilisateurs : sans partage 40 × 35 = <b>1400 Ko</b> ; en partageant le code : 30 + 40 × 5 = <b>230 Ko</b>. Partager une page = mettre le même numéro de cadre dans la table de plusieurs processus.</p>
<p>Exemple du cours : le cadre <b>3</b> apparaît dans les tables des processus 1, 2 et 3 → page partagée par les trois ; le cadre <b>1</b> est partagé par les processus 1 et 3.</p>
<p>Seul le code/données <b>non modifiables</b> (réentrants) se partagent, en lecture seule. Chaque entrée de table porte des <b>bits de protection</b> (r, w, x) ; une écriture interdite est détectée par le matériel → interruption.</p>
<div class="box"><b>Exemple partage + protection (pages de 4 Ko)</b><p>P1 (16 Ko = 4 pages) et P2 (7 Ko = 2 pages) partagent leur page 1 dans le cadre 2, en <b>lecture seule</b>.</p>
<div class="two"><table><tr><th colspan="3">Table des pages de P1</th></tr><tr><td>Page 1</td><td><code>r--</code></td><td>cadre 2</td></tr><tr><td>Page 2</td><td><code>rw-</code></td><td>cadre 6</td></tr><tr><td>Page 3</td><td><code>r-x</code></td><td>cadre 3</td></tr><tr><td>Page 4</td><td><code>r-x</code></td><td>cadre 7</td></tr></table>
<table><tr><th colspan="3">Table des pages de P2</th></tr><tr><td>Page 1</td><td><code>r--</code></td><td>cadre 2</td></tr><tr><td>Page 2</td><td><code>rw-</code></td><td>cadre 8</td></tr></table></div>
<p>La <b>table des cadres</b> (vue du SE) dit, pour chaque cadre, quelle page de quel processus il contient : cadre 2 → page 1 de P1 et P2, cadre 3 → page 3 de P1, cadre 6 → page 2 de P1, cadre 7 → page 4 de P1, cadre 8 → page 2 de P2, cadres 1, 4, 5 libres. Une écriture de P2 dans sa page 1 est refusée par le matériel (<code>r--</code>).</p></div>
<h2>Entrée de la table des pages : les bits de validité, protection, modifié, référencé</h2>
<p>Chaque ligne de la table des pages ne contient pas que le numéro de cadre : elle porte aussi des <b>petits drapeaux</b> (des bits à 0 ou 1) que la MMU et le système regardent à chaque accès.</p>
<div class="mld">[ Présence (V) | Référencé (R) | Modifié (M) | Protection (L/E/X) | N° de cadre ]</div>
<table><tr><th>Bit</th><th>Qui le met ?</th><th>Rôle</th><th>Comme dans la vraie vie</th></tr>
<tr><td><b>Présence / validité</b> (V)</td><td>le SE (au chargement / à l'éviction)</td><td><b>1 = valide</b> : la page est en RAM, l'entrée peut être utilisée.<br><b>0 = invalide</b> : page pas chargée → la MMU déclenche un <b>défaut de page</b> (déroutement vers le SE).</td><td>Le livre est-il en rayon (1) ou en réserve (0) ?</td></tr>
<tr><td><b>Protection</b> (L / E / X)</td><td>le SE (selon le type de page)</td><td>type d'accès <b>autorisé</b> : lecture, écriture, exécution. Accès non conforme → <b>défaut de protection</b> (exception).</td><td>Badge d'accès : « consultation seulement » ou « modification autorisée ».</td></tr>
<tr><td><b>Modifié</b> (M, dirty bit)</td><td>le <b>matériel</b>, à chaque <b>écriture</b></td><td>à l'éviction : <b>M = 1</b> → réécrire la page sur disque ; <b>M = 0</b> → simplement la retirer (la copie du disque est encore bonne).</td><td>Livre annoté : il faut le recopier avant de le rendre.</td></tr>
<tr><td><b>Référencé</b> (R)</td><td>le <b>matériel</b>, à chaque accès (lecture <b>ou</b> écriture)</td><td>dit si la page a servi récemment → aide l'algorithme de remplacement (NRU, LRU, horloge) à choisir la victime.</td><td>Le livre a-t-il été emprunté récemment ?</td></tr></table>

<h3>Le bit de validité en détail</h3>
<p>Grâce à la mémoire virtuelle, <b>toutes les pages d'un processus n'ont pas besoin d'être en mémoire</b> pendant l'exécution. Il faut donc, pour chaque entrée, un bit qui dit si elle est utilisable :</p>
<ul><li><b>Bit = 1 (valide)</b> : l'entrée est valide, la MMU recopie le numéro de cadre et calcule l'adresse physique.</li>
<li><b>Bit = 0 (invalide)</b> : la page n'est pas en mémoire → <b>exception (faute de page)</b>, traitée par le SE, qui vérifie d'abord que l'adresse est <b>légitime</b> (une entrée invalide peut aussi correspondre à une adresse qui n'appartient pas au processus → erreur).</li></ul>
<p><b>Bénéfices</b> : moins de mémoire par processus → <b>plus de processus</b> en mémoire en même temps, et des processus <b>plus grands que la RAM</b>.</p>

<h3>Les bits de protection en détail</h3>
<ul><li>Chaque entrée contient <b>un ou plusieurs bits de protection</b>, chacun associé à un <b>type d'accès</b> : lecture/écriture, lecture seule, exécution.</li>
<li>Ils sont vérifiés à <b>chaque accès</b>, que la traduction vienne de la <b>TLB</b> ou de la <b>table des pages</b>.</li>
<li>Les <b>pages partagées</b> (le code d'un éditeur utilisé par 40 personnes, par exemple) sont mises en <b>lecture seule</b> : on dit que le code est <b>réentrant</b>. Une tentative d'écriture → <b>exception de protection</b>. Ça empêche un processus de modifier des données lues par un autre.</li></ul>

<div class="box ok"><b>Exemple : que se passe-t-il ?</b>
<table><tr><th>Page</th><th>V</th><th>Protection</th><th>M</th><th>Cadre</th></tr>
<tr><td>0 (code)</td><td>1</td><td>L + X</td><td>0</td><td>5</td></tr>
<tr><td>1 (données)</td><td>1</td><td>L + E</td><td>1</td><td>2</td></tr>
<tr><td>2 (pile)</td><td>0</td><td>L + E</td><td>0</td><td>–</td></tr></table>
<ul><li><b>Lire</b> la page 0 → V = 1, lecture autorisée → OK, cadre 5.</li>
<li><b>Écrire</b> dans la page 0 → V = 1 mais pas de droit E → <b>défaut de protection</b>.</li>
<li><b>Lire</b> la page 2 → V = 0 → <b>défaut de page</b> : le SE charge la page.</li>
<li>Évincer la page 1 → M = 1 → il faut d'abord la <b>réécrire sur le disque</b>.</li></ul></div>
<div class="box warn"><b>Ne pas confondre</b><p><b>Défaut de page</b> = la page n'est pas en RAM (bit V = 0) → on la charge et on reprend. <b>Défaut de protection</b> = la page est là, mais l'accès est interdit (bits de protection) → exception, le processus est en général arrêté.</p></div>
<h2>TLB : la mémoire associative</h2>
<p>Pour accélérer la traduction, on garde les dernières correspondances <b>page → cadre</b> dans un petit cache de registres associatifs : le <b>TLB</b> (Translation Look-aside Buffer). Toutes les entrées sont comparées <b>en parallèle</b>.</p>
<ol><li>La MMU cherche la page dans le TLB. Trouvée et accès conforme → cadre pris directement. Trouvée mais accès non conforme → <b>défaut de protection</b>.</li><li>Sinon, la MMU consulte la table des pages.</li><li>Bit de présence à 1 → elle remplace une entrée du TLB par celle-ci.</li><li>Bit de présence à 0 → <b>défaut de page</b>.</li></ol>
<h3>Principe de localité</h3>
<p>Les références se regroupent : <b>dans le temps</b> (une adresse utilisée le sera bientôt : boucles, sous-programmes) et <b>dans l'espace</b> (adresses voisines : parcours de tableau). Conséquence : toutes les pages n'ont pas besoin d'être en mémoire (bit de validité) → moins de mémoire par processus, plus de processus, et des processus plus grands que la mémoire.</p>
<h2>Remplacement de pages</h2>
<p>Quand la RAM est pleine et qu'on a besoin d'une page absente :</p>
<ol><li>Trouver l'emplacement de la page souhaitée sur le disque.</li><li>Trouver un cadre libre : (a) s'il en existe un, l'utiliser ; (b) sinon, un <b>algorithme de remplacement</b> choisit un cadre <b>victime</b> ; (c) écrire la victime sur disque (si modifiée) et mettre à jour les tables de pages et de cadres.</li><li>Lire la page souhaitée dans le cadre libéré ; mettre à jour les tables.</li><li>Relancer le processus utilisateur.</li></ol>
<p>Le but d'un algorithme de remplacement : <b>minimiser le nombre de fautes de pages</b>. Quelle victime ? La page dont on n'aura plus besoin (impossible à savoir), une page peu utilisée, la page la plus ancienne… Le sommaire annonce <b>NRU, FIFO, LRU</b>.</p>
<p>Si aucun cadre n'est libre : choisir une <b>victime</b>, l'écrire sur disque si elle est modifiée, charger la page voulue, mettre à jour les tables, relancer le processus. Sans cadre libre, il faut <b>deux transferts</b> (le temps de traitement double) : d'où l'intérêt du <b>dirty bit</b>.</p>
<p>Un algorithme est évalué sur une <b>chaîne de références</b> en comptant les défauts pour un nombre de cadres donné. Chaîne du cours : <code>7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1</code>, 3 cadres.</p>
<h3>FIFO : premier entré, premier sorti</h3>
<ul><li>On associe à chaque page le moment où elle a été <b>chargée</b> ; on remplace la <b>plus ancienne</b>.</li><li>File FIFO de toutes les pages en mémoire : <b>tête</b> = plus anciennement chargée (la victime), <b>queue</b> = plus récemment chargée. Toute page chargée va en <b>queue</b>.</li></ul>
<div class="box warn"><b>Le piège n°1</b><p>L'ancienneté = l'<b>ordre de chargement</b>, pas la dernière utilisation. Un accès réussi (sans faute) <b>ne change pas la file</b>. À l'étape 5, la page 0 est utilisée… et c'est pourtant elle qui est remplacée à l'étape 6.</p></div>
<h3>Méthode pour construire le tableau</h3>
<ol><li>Identifier la page demandée ; est-elle déjà dans un cadre ?</li><li>Présente → recopier cadres et file <b>sans modification</b>, pas de faute (OK).</li><li>Absente → <b>faute</b>. Cadre libre s'il en reste, sinon retirer la page en <b>tête</b> de file et <b>réutiliser son cadre</b>.</li><li>Mettre la page chargée en <b>queue</b> de file, noter l'état des cadres.</li></ol>
<p>La file est un ordre logique : elle ne correspond pas à l'ordre des cadres physiques. Le numéro de cadre ne donne aucune priorité de remplacement.</p>
<div data-widget="fifoTable"></div>
<table><tr><th>Indicateur</th><th>Valeur</th></tr><tr><td>Références</td><td>20</td></tr><tr><td>Cadres</td><td>3</td></tr><tr><td>Fautes de pages</td><td><b>15</b> (taux 15/20 = <b>75 %</b>)</td></tr><tr><td>Accès sans faute</td><td>5 (25 %)</td></tr><tr><td>Chargements initiaux (cadres libres)</td><td>3</td></tr><tr><td>Remplacements effectifs</td><td><b>12</b> (= 15 − 3)</td></tr></table>
<div class="two"><div class="box ok"><b>Avantages</b><p>Simple à comprendre et à programmer · une simple file d'attente, faible coût · ordre de remplacement facile à déterminer.</p></div>
<div class="box ko"><b>Inconvénients</b><p>Ignore la fréquence et la dernière utilisation · peut évincer une page très utilisée (module d'initialisation vs variable sollicitée en permanence) · anomalie de Belady.</p></div></div>
<div class="box ko"><b>Anomalie de Belady</b><p>Avec FIFO, <b>plus de cadres peut donner plus de défauts</b>. Chaîne <code>1 2 3 4 1 2 5 1 2 3 4 5</code> : <b>9 défauts avec 3 cadres, 10 avec 4</b>.</p></div>
<div class="box"><b>Annoncés au sommaire (complément)</b><p><b>LRU</b> : remplacer la page la moins récemment utilisée (12 défauts sur la chaîne du cours). <b>Optimal</b> : remplacer celle qui servira le plus tard (9 défauts, référence théorique, impossible en pratique). <b>NRU</b> : utilise les bits R et M. Les <b>systèmes segmentés</b> et <b>combinés</b> sont aussi annoncés.</p></div>
<p>Rejoue tout ça dans le <a href="#/ue/se/pagination">simulateur mémoire</a>.</p>
`});

C.push({ id: 'mmu-tlb', seq: 'Séquence 4 · Mémoire centrale', icone: '🧭', titre: 'Conversion d\'adresses : MMU et TLB', resume: 'Composants, organigramme du cours en 7 étapes, TLB hit/miss, protection, défaut de page, les 4 situations, TLB miss ≠ défaut de page.', html: `
<h2>Les composants</h2>
<table><tr><th>Composant</th><th>Rôle</th></tr>
<tr><td><b>UCT (CPU)</b></td><td>génère l'adresse virtuelle demandée par une instruction</td></tr><tr><td><b>MMU</b></td><td>traduit les adresses et contrôle les droits d'accès</td></tr>
<tr><td><b>TLB</b></td><td>mémoire associative rapide : cache des traductions page → cadre</td></tr><tr><td><b>Table des pages</b></td><td>associe pages virtuelles et cadres, avec bits de présence et de protection</td></tr>
<tr><td><b>RAM</b></td><td>contient les pages résidentes</td></tr><tr><td><b>Disque</b></td><td>conserve les pages non résidentes</td></tr><tr><td><b>SE</b></td><td>traite les défauts de pages, charge et remplace les pages</td></tr></table>
<h2>L'organigramme du cours, étape par étape</h2>
<ol><li><b>Adresse virtuelle</b> : le CPU produit (p, d).</li>
<li><b>Recherche dans la TLB</b> (associative, toutes les entrées en parallèle). <b>Hit</b> : cadre obtenu directement, sans table des pages. <b>Miss</b> : il faut consulter la table des pages — ça ne veut <b>pas</b> dire que la page est absente de la RAM.</li>
<li><b>Vérification des bits de protection</b> (R, W, X), que la traduction vienne de la TLB ou de la table. Écrire dans une page en lecture seule → <b>exception de protection</b>.</li>
<li><b>Consultation de la table des pages</b> : bit de présence à 1 → récupérer le cadre et mémoriser la traduction dans la TLB ; à 0 → <b>défaut de page</b>, contrôle au SE (qui vérifie d'abord que l'adresse est légitime).</li>
<li><b>Traitement du défaut de page</b> (point A) : cadre libre → charger sans éviction ; RAM pleine → choisir une <b>victime</b> (FIFO, NRU, LRU…), la sauvegarder si modifiée, charger la page, mettre à jour la table des pages et <b>invalider les traductions TLB</b> devenues fausses.</li>
<li><b>Mise à jour de la TLB</b> : le prochain accès à la page évitera la table. Évincer une entrée de la TLB ne retire <b>pas</b> la page de la RAM.</li>
<li><b>Adresse physique</b> : le numéro de page est remplacé par le numéro de cadre, le <b>déplacement est conservé</b>. Après un défaut de page, l'instruction reprend.</li></ol>
<div data-widget="mmu"></div>
<h2>Exemple numérique</h2>
<div class="box"><b>Pages de 4 096 o, page virtuelle 5, déplacement 120, cadre 12</b><p>AV = 5 × 4096 + 120 = <b>20 600</b> → AP = 12 × 4096 + 120 = <b>49 272</b>. Seul le numéro de page/cadre change, les 120 octets de déplacement sont préservés.</p></div>
<h2>Les 4 situations</h2>
<table><tr><th>Cas</th><th>TLB</th><th>Page en RAM</th><th>Action</th></tr>
<tr><td>1</td><td>Hit</td><td>oui</td><td>traduction directe par la MMU</td></tr><tr><td>2</td><td>Miss</td><td>oui</td><td>consulter la table des pages, mettre à jour la TLB</td></tr>
<tr><td>3</td><td>Miss</td><td>non, cadre libre</td><td>défaut de page : charger dans un cadre disponible</td></tr><tr><td>4</td><td>Miss</td><td>non, RAM pleine</td><td>défaut de page : choisir une victime, remplacer, charger</td></tr></table>
<h2>TLB miss ou défaut de page ?</h2>
<table><tr><th></th><th>TLB miss</th><th>Défaut de page</th></tr>
<tr><td>Ce qui manque</td><td>la <b>traduction</b> dans la TLB</td><td>la <b>page</b> en mémoire centrale</td></tr><tr><td>Table des pages consultée</td><td>oui</td><td>oui</td></tr>
<tr><td>Lecture disque</td><td>pas nécessairement</td><td>oui si la page doit venir du disque</td></tr><tr><td>Remplacement de page</td><td>pas nécessairement</td><td>possible si aucun cadre libre</td></tr>
<tr><td>Coût</td><td>faible</td><td>potentiellement élevé (E/S disque)</td></tr></table>
<div class="box warn"><b>À retenir</b><p>Un TLB miss ne provoque <b>pas</b> systématiquement un défaut de page. Un défaut de page, lui, passe toujours par un miss.</p></div>
`});

/* ===================== QUIZ ===================== */
const Q = (chap, q, choix, rep, expl, code) => U.quiz.push({ chap, q, choix, rep, expl, code });
Q('linux-proc', 'Que renvoie fork() dans le processus fils ?', ['0', 'Le PID du fils', 'Le PID du père', '−1'], 0, 'Fils : 0. Père : PID du fils. Échec : valeur négative.');
Q('linux-proc', 'Que renvoie fork() dans le père ?', ['Le PID du fils', '0', 'Son propre PID', '1'], 0, 'C\'est grâce à cette différence (0 / PID du fils) qu\'on distingue les deux processus.');
Q('linux-proc', 'Quand fork() renvoie une valeur négative…', ['La création a échoué (mémoire ou nombre max de processus)', 'On est dans le fils', 'Le fils est zombie', 'Le père est mort'], 0, 'Causes du cours : manque d\'espace mémoire ou nombre maximal de créations atteint.');
Q('linux-proc', 'Après fork(), où reprennent le père et le fils ?', ['Tous les deux à l\'instruction qui suit fork()', 'Le fils au début du main', 'Le père seulement', 'Le fils à la fin du programme'], 0, 'Le fils a une copie du compteur ordinal : il repart au même endroit que le père.');
Q('linux-proc', 'De quoi le fils n\'hérite-t-il PAS ?', ['De son PID, du PID du père, des temps d\'exécution et des verrous de fichiers', 'Des variables du père', 'Des fichiers ouverts avant le fork', 'Du code du programme'], 0, 'Il a son propre PID, son père est le créateur, ses stats repartent de 0 et les verrous restent au père.');
Q('linux-proc', 'Que fait le processus 0 au démarrage ?', ['Il fait des initialisations puis crée init (PID 1) et le démon des pages (PID 2)', 'Il lance directement le shell', 'Il crée un getty par terminal', 'Il attend le login'], 0, 'Processus 0 = swapper. C\'est ensuite init qui crée les getty.');
Q('linux-proc', 'Un processus dont le père se termine avant lui…', ['Est adopté par init (PID 1)', 'Est détruit immédiatement', 'Devient zombie', 'Reprend le PID de son père'], 0, 'C\'est pour ça que chaine.c sans boucles affiche « avec pere 1 ».');
Q('linux-proc', 'Un fils a fait exit() mais son père n\'a pas encore fait wait(). Il est…', ['Zombie (<defunct>) : PCB et PID gardés', 'Orphelin', 'Prêt', 'Supprimé de la table'], 0, 'Il reste zombie tant que le père n\'a pas récupéré son état de terminaison.');
Q('linux-proc', 'Que renvoie wait() si le père n\'a aucun fils ?', ['−1', '0', 'Son propre PID', 'Il bloque pour toujours'], 0, 'Aucun fils → −1 tout de suite.');
Q('linux-proc', 'Le père a des fils mais aucun n\'est zombie. wait()…', ['Bloque le père jusqu\'à ce qu\'un fils devienne zombie', 'Renvoie −1', 'Renvoie 0', 'Tue les fils'], 0, 'Il attend (sauf interruption par un signal non mortel, qui renvoie −1).');
Q('linux-proc', 'Quelle est la différence entre wait() et waitpid() ?', ['waitpid permet de choisir le fils attendu (et peut être non bloquant avec WNOHANG)', 'wait est non bloquant', 'waitpid tue le fils', 'Aucune'], 0, 'Avec wait, c\'est le système qui choisit quel zombie est récupéré.');
Q('linux-proc', 'waitpid(pid, &status, WNOHANG) alors que le fils n\'a pas fini : résultat ?', ['Retourne 0 sans bloquer', 'Bloque le père', 'Retourne −1', 'Tue le fils'], 0, 'WNOHANG = appel non bloquant.');
Q('linux-proc', 'Quelle macro donne la valeur passée à exit() par le fils ?', ['WEXITSTATUS(status)', 'WIFEXITED(status)', 'WIFSIGNALED(status)', 'WIFSTOPPED(status)'], 0, 'WIFEXITED dit seulement si la fin est normale ; WEXITSTATUS donne la valeur.');
Q('linux-proc', 'Si exec() réussit…', ['Il ne revient jamais : l\'ancien code est effacé', 'Il renvoie 0', 'Il crée un nouveau PID', 'Le père est remplacé'], 0, 'exec garde le PID, les fichiers ouverts et les fils, mais remplace l\'image mémoire.');
Q('linux-proc', 'Comment lancer un autre programme dans un nouveau processus ?', ['fork() puis exec() dans le fils', 'exec() puis fork()', 'exec() seul', 'wait() puis exec()'], 0, 'exec seul remplacerait le processus courant au lieu d\'en créer un nouveau.');
Q('linux-proc', 'Quel signal le système envoie-t-il au père quand un fils meurt ?', ['SIGCHLD', 'SIGTERM', 'SIGKILL', 'SIGINT'], 0, 'Le père peut alors faire wait() pour récupérer la mort du fils.');
Q('linux-proc', 'Pourquoi un mauvais usage de wait peut-il bloquer le système ?', ['Les zombies s\'accumulent et saturent la table des processus', 'Les fils prennent tout le CPU', 'Le père devient zombie', 'La mémoire virtuelle est désactivée'], 0, 'Chaque zombie garde son entrée (PCB) dans la table des processus.');
Q('linux-proc', 'Dans pere.c (printf, fork, printf), combien de fois s\'affichent « Bonjour » et « Fin » ?', ['1 fois Bonjour, 2 fois Fin', '2 fois chacun', '1 fois chacun', '2 fois Bonjour, 1 fois Fin'], 0, 'Bonjour est avant le fork (1 processus), Fin après (2 processus).');
Q('linux-proc', 'Pourquoi l\'invite > s\'affiche parfois avant le message du fils ?', ['Le shell n\'attend que le père, qui a fini le premier', 'Le fils est zombie', 'fork a échoué', 'Le fils est bloqué par wait'], 0, 'Le père rend la main au shell avant que le fils affiche son message. wait() corrige ça.');

Q('pagination', 'Le bit de validité (présence) d\'une entrée vaut 0. Que se passe-t-il à l\'accès ?', ['Défaut de page : le SE charge la page', 'Défaut de protection', 'La MMU utilise le cadre 0', 'Rien, l\'accès continue'], 0, 'Bit à 0 = page pas en mémoire → la MMU déroute vers le SE (faute de page).');
Q('pagination', 'Un processus écrit dans une page présente mais marquée en lecture seule. Résultat ?', ['Défaut de protection (exception)', 'Défaut de page', 'Le bit M passe à 1 et c\'est tout', 'La page est rechargée'], 0, 'La page est là, mais le droit d\'écriture manque : ce sont les bits de protection qui bloquent.');
Q('pagination', 'Qui positionne le bit Modifié (M) ?', ['Le matériel, lors d\'une écriture dans la page', 'Le SE, au chargement', 'Le programmeur', 'La TLB, à chaque lecture'], 0, 'M est mis par le matériel quand la page est écrite ; à l\'éviction, M = 1 → réécrire sur disque.');
Q('pagination', 'Les bits de protection sont vérifiés…', ['À chaque accès, que la traduction vienne de la TLB ou de la table', 'Seulement en cas de TLB miss', 'Seulement au chargement de la page', 'Seulement pour les pages partagées'], 0, 'Même avec un TLB hit, un accès non conforme provoque un défaut de protection.');
Q('pagination', 'Pourquoi met-on les pages de code partagées en lecture seule ?', ['Pour qu\'aucun processus ne modifie ce que les autres utilisent', 'Pour accélérer la TLB', 'Pour éviter les défauts de page', 'Pour réduire la fragmentation interne'], 0, 'Code réentrant : une écriture déclenche une exception de protection.');
Q('mmu-tlb', 'Un TLB miss signifie…', ['que la traduction n\'est pas dans la TLB', 'que la page est absente de la RAM', 'un défaut de protection', 'une erreur fatale'], 0, 'La page peut très bien être en RAM : on consulte la table des pages.');
Q('mmu-tlb', 'Un TLB miss provoque-t-il toujours un défaut de page ?', ['Non', 'Oui', 'Seulement en écriture', 'Seulement si la TLB est pleine'], 0, 'Seulement si le bit de présence de la page est à 0.');
Q('mmu-tlb', 'Pages de 4096 o : page virtuelle 5, déplacement 120, cadre 12. Adresse physique ?', ['49 272', '20 600', '49 152', '12 120'], 0, '12 × 4096 + 120. L\'adresse virtuelle était 20 600.');
Q('mmu-tlb', 'Les bits de protection sont vérifiés…', ['que la traduction vienne de la TLB ou de la table des pages', 'seulement en cas de TLB miss', 'seulement en cas de défaut de page', 'par le SE uniquement'], 0, 'Étape 3 de l\'organigramme.');
Q('mmu-tlb', 'Une entrée évincée de la TLB…', ['ne retire pas la page de la RAM', 'retire la page de la RAM', 'provoque un défaut de page', 'met M à 1'], 0, 'La TLB n\'est qu\'un cache de traductions.');
Q('mmu-tlb', 'Après avoir remplacé une page victime, le SE doit aussi…', ['invalider les traductions TLB qui pointaient vers elle', 'vider toute la RAM', 'redémarrer le processus depuis le début', 'désactiver la MMU'], 0, 'Sinon la TLB donnerait un cadre qui contient désormais une autre page.');
Q('mmu-tlb', 'Cas « TLB miss, page en RAM » : action ?', ['consulter la table des pages et mettre à jour la TLB', 'charger la page depuis le disque', 'choisir une victime', 'défaut de protection'], 0, 'Cas 2 des 4 situations.');
Q('mmu-tlb', 'Cas « TLB miss, page absente, RAM pleine » : action ?', ['défaut de page, choix d\'une victime, remplacement, chargement', 'traduction directe', 'mise à jour de la TLB seulement', 'rien'], 0, 'Cas 4 : c\'est là qu\'intervient FIFO.');
Q('mmu-tlb', 'Qui traite un défaut de page ?', ['Le système d\'exploitation', 'La TLB', 'Le compilateur', 'Le DMA'], 0, 'Déroutement : la MMU rend la main au SE.');
Q('pagination', 'FIFO, chaîne du cours, 3 cadres : combien de remplacements effectifs ?', ['12', '15', '20', '3'], 0, '15 fautes − 3 chargements initiaux dans des cadres libres.');
Q('pagination', 'Taux de fautes de pages FIFO sur la chaîne du cours ?', ['75 %', '25 %', '60 %', '50 %'], 0, '15 / 20.');
Q('pagination', 'En FIFO, un accès réussi à une page…', ['ne modifie pas la file', 'la place en queue de file', 'la place en tête de file', 'remet son compteur à zéro'], 0, 'L\'ordre est celui du chargement, pas de l\'utilisation.');
Q('pagination', 'Chaîne du cours, étape 6 (page 3) en FIFO : quelle page est remplacée ?', ['0', '1', '2', '7'], 0, 'La file est 0 → 1 → 2 : la tête 0 sort, bien qu\'utilisée à l\'étape 5.');
Q('pagination', 'Dans un tableau FIFO, la page chargée prend…', ['le cadre de la page retirée', 'toujours le cadre 0', 'le cadre suivant le dernier utilisé', 'un nouveau cadre'], 0, 'On réutilise le cadre libéré ; la file reste un ordre logique.');
Q('pagination', 'Chaîne du cours en FIFO : combien d\'accès sans faute ?', ['5', '15', '3', '12'], 0, 'Étapes 5, 12, 13, 16 et 17.');
Q('processus', 'Un processus est…', ['un programme en cours d\'exécution avec son contexte', 'un fichier exécutable', 'une bibliothèque', 'un thread du noyau'], 0, 'Instance dynamique d\'un programme, avec un environnement processeur et mémoire.');
Q('processus', 'Quelle étape résout les références externes ?', ['L\'édition de liens', 'La compilation', 'Le chargement', 'La saisie'], 0, 'ld -o toto toto.o produit l\'exécutable.');
Q('processus', 'cc -c toto.c produit…', ['le module objet toto.o', 'l\'exécutable toto', 'un processus', 'le source'], 0, 'Compilation : vérification de syntaxe + module objet.');
Q('processus', 'Un programme réentrant…', ['peut être exécuté par plusieurs processus avec une seule copie en mémoire', 'ne peut être lancé qu\'une fois', 'est toujours un thread', 'se recompile à chaque exécution'], 0, 'Une seule copie du code, plusieurs processus.');
Q('processus', 'Le contexte d\'un processus comprend notamment…', ['le CO, le PSW, les registres, la pile', 'uniquement le code source', 'le nom de l\'utilisateur', 'la table des vecteurs'], 0, 'Environnement processeur + mémoire.');
Q('processus', 'Dans le modèle à 5 états, un processus qui attend une E/S est…', ['Bloqué', 'Prêt', 'Élu', 'Nouveau'], 0, 'Il attend un événement extérieur.');
Q('processus', 'La transition Élu → Prêt s\'appelle…', ['la préemption', 'l\'élection', 'le blocage', 'le réveil'], 0, 'Réquisition du processeur.');
Q('processus', 'La transition Bloqué → Prêt a lieu…', ['quand l\'événement attendu se produit', 'à l\'expiration du quantum', 'à la création', 'jamais'], 0, 'Réveil / déblocage.');
Q('processus', 'En ordonnancement non préemptif, l\'élu ne quitte le CPU que…', ['s\'il se termine ou se bloque', 'à chaque interruption d\'horloge', 'à la fin du quantum', 'si un processus plus prioritaire arrive'], 0, 'Jamais Élu → Prêt.');
Q('processus', 'Un processus « Nouveau »…', ['a ses tables créées mais n\'est pas encore admis', 'est en cours d\'exécution', 'est terminé', 'est sur le disque'], 0, 'Pas encore de ressources allouées.');
Q('processus', 'Un processus « Terminé » garde ses données pour…', ['la comptabilité du SE', 'pouvoir redémarrer', 'les threads', 'rien'], 0, 'Il n\'est plus exécutable.');
Q('processus', 'Le swapping consiste à…', ['déplacer sur disque un processus bloqué pour libérer de la mémoire', 'changer de processus élu', 'compresser la RAM', 'dupliquer un processus'], 0, 'Nouvel état : Suspendu.');
Q('processus', 'Que contient le PCB ?', ['Les informations de gestion du processus (état, registres, ressources…)', 'Le code source', 'La table des vecteurs', 'Les pages du disque'], 0, 'Bloc de Contrôle de Processus, une entrée de la table des processus.');
Q('processus', 'Lors d\'un time-out, l\'élu va dans…', ['la file des prêts', 'la file des bloqués', 'l\'état terminé', 'le swap'], 0, 'Il reste exécutable.');
Q('ordonnancement', 'Les 3 questions d\'une politique d\'ordonnancement sont…', ['Qui ? Combien de temps ? Quand ?', 'Où ? Comment ? Pourquoi ?', 'Quoi ? Qui ? Où ?', 'Combien ? Comment ? Qui ?'], 0, 'Qui exécuter, pour combien de temps, quand appeler l\'ordonnanceur.');
Q('ordonnancement', 'Temps de séjour (réponse) =', ['date de fin − date d\'arrivée', 'date de fin − temps CPU', 'temps CPU − attente', 'date de début − date d\'arrivée'], 0, 'Définition du corrigé ED1.');
Q('ordonnancement', 'Sans E/S, temps d\'attente =', ['temps de séjour − temps CPU', 'date de fin − date d\'arrivée', 'temps CPU', 'quantum × nombre de passages'], 0, 'Arrivée 2, fin 12, CPU 6 → attente 4.');
Q('ordonnancement', 'FCFS, P1=24, P2=3, P3=3 arrivés dans cet ordre : attente moyenne ?', ['17', '3', '8,33', '27'], 0, 'Attentes 0, 24, 27.');
Q('ordonnancement', 'Même processus, ordre P2, P3, P1 : attente moyenne ?', ['3', '17', '6', '9'], 0, 'Attentes 6, 0, 3 : l\'ordre compte beaucoup en FIFO.');
Q('ordonnancement', 'Quel algorithme est non préemptif ?', ['SJF', 'SRT', 'Tourniquet', 'Priorité préemptive'], 0, 'FIFO et SJF sont non préemptifs.');
Q('ordonnancement', 'SRT choisit…', ['le processus au plus court temps restant, avec préemption', 'le plus court travail, sans préemption', 'le premier arrivé', 'le plus prioritaire'], 0, 'Shortest Remaining Time.');
Q('ordonnancement', 'Avec un quantum trop petit, le tourniquet…', ['fait trop de commutations de contexte', 'se comporte comme FIFO', 'provoque une famine', 'devient non préemptif'], 0, 'L\'efficacité CPU baisse.');
Q('ordonnancement', 'Avec un quantum très grand, le tourniquet…', ['se rapproche de FIFO', 'fait trop de commutations', 'devient SJF', 'bloque les processus'], 0, 'Chacun finit avant l\'expiration.');
Q('ordonnancement', 'En tourniquet, un processus dont le quantum expire…', ['retourne en queue de file des prêts', 'passe en tête de file', 'est bloqué', 'est terminé'], 0, 'Après une interruption de la minuterie et une commutation.');
Q('ordonnancement', 'Exemple RR du cours (q=4 ; P1=20, P2=3, P3=7) : attente moyenne ?', ['8,33', '17', '10', '4'], 0, 'Attentes 10, 4, 11.');
Q('ordonnancement', 'Le risque principal des priorités statiques est…', ['la famine', 'l\'anomalie de Belady', 'la fragmentation', 'l\'interblocage obligatoire'], 0, 'Solution : le vieillissement.');
Q('ordonnancement', 'Le vieillissement consiste à…', ['augmenter la priorité d\'un processus qui attend longtemps', 'diminuer le quantum', 'supprimer les vieux processus', 'swapper les processus'], 0, 'Priorité dynamique selon l\'âge et l\'historique.');
Q('ordonnancement', 'Dans l\'ED1, la convention de priorité est…', ['plus petit chiffre = plus forte priorité', 'plus grand chiffre = plus forte priorité', 'aucune priorité', 'ordre alphabétique'], 0, 'Dans l\'exemple du cours, c\'était l\'inverse (4 = plus forte) : lis l\'énoncé.');
Q('ordonnancement', 'Priorité, à égalité de priorité, on départage par…', ['l\'ordre d\'arrivée (FIFO)', 'la durée la plus courte', 'le PID le plus grand', 'au hasard'], 0, 'Une file FIFO par niveau de priorité.');
Q('ordonnancement', 'ED1 Ex3 : P1 8, P2 8, P3 10, P4 4 en FIFO. Temps de réponse ?', ['8, 16, 26, 30', '8, 18, 28, 32', '4, 14, 22, 30', '30, 22, 10, 14'], 0, 'Dates de fin successives.');
Q('ordonnancement', 'ED1 Ex3 en tourniquet q=2 : temps de réponse de P1, P2, P3, P4 ?', ['24, 26, 30, 16', '16, 24, 26, 30', '24, 30, 18, 12', '8, 16, 26, 30'], 0, 'P4 (4 u) finit à 16, P1 à 24, P2 à 26, P3 à 30.');
Q('linux-proc', 'Valeur de retour de fork() dans le fils :', ['0', 'le PID du fils', 'le PID du père', '-1'], 0, 'Le père reçoit le PID du fils ; −1 en cas d\'échec.');
Q('linux-proc', 'Après fork(), père et fils reprennent…', ['à l\'instruction qui suit fork()', 'au début du main()', 'à la fin du programme', 'le fils au début, le père après'], 0, 'Chacun avec sa copie des données.');
Q('linux-proc', 'Programme tfork : a=20, le fils fait a+=10, le père a+=100. Valeurs affichées ?', ['fils 30, père 120', 'fils 130, père 130', 'fils 30, père 130', 'fils 20, père 120'], 0, 'Chacun modifie SA copie de a.');
Q('linux-proc', 'Combien de « Fin » affiche : printf("Bonjour"); fork(); printf("Fin");', ['2', '1', '3', '4'], 0, 'Un seul Bonjour (avant fork), deux Fin (père + fils).');
Q('linux-proc', 'Combien de processus après 3 appels fork() successifs (sans condition) ?', ['8', '3', '4', '6'], 0, 'Chaque fork double le nombre : 2³ = 8.');
Q('linux-proc', 'exec() réussi…', ['ne revient jamais', 'retourne 0', 'retourne le PID', 'crée un fils'], 0, 'Le code du processus est remplacé.');
Q('linux-proc', 'Pour lancer un autre programme dans un nouveau processus on fait…', ['fork() puis exec() dans le fils', 'exec() puis fork()', 'wait() puis exec()', 'exit() puis fork()'], 0, 'Principe utilisé par le shell.');
Q('linux-proc', 'Un processus terminé dont le père n\'a pas fait wait() est…', ['zombie', 'orphelin', 'bloqué', 'suspendu'], 0, '<defunct> : PCB et PID conservés.');
Q('linux-proc', 'Un processus dont le père se termine est adopté par…', ['init (PID 1)', 'le swapper (PID 0)', 'le shell', 'personne'], 0, 'Il change de père.');
Q('linux-proc', 'Le processus 0 sous UNIX est…', ['le swapper', 'init', 'getty', 'le shell'], 0, 'Il crée init (PID 1) et le démon des pages (PID 2).');
Q('linux-proc', 'getty est créé par init pour…', ['chaque terminal, et attend les connexions', 'chaque processus', 'gérer la mémoire', 'lancer les threads'], 0, 'Après connexion : login puis shell.');
Q('linux-proc', 'getppid() renvoie…', ['le PID du père', 'le PID du processus', 'le PID d\'init', 'le nombre de fils'], 0, 'getpid() renvoie le PID du processus lui-même.');
Q('linux-proc', 'Des threads d\'un même processus partagent…', ['l\'espace d\'adressage', 'leur pile', 'leur compteur ordinal', 'rien'], 0, 'Chaque thread a sa pile et son CO.');
Q('linux-proc', 'Pourquoi une commutation entre threads du même processus est-elle légère ?', ['On ne change que la pile et le CO, pas le contexte mémoire', 'Il n\'y a pas de CO', 'Les threads ne sont pas ordonnancés', 'Elle passe par le disque'], 0, 'Même espace d\'adressage.');
Q('linux-proc', 'Quelle primitive attend la fin d\'un thread ?', ['pthread_join', 'pthread_create', 'pthread_exit', 'wait'], 0, 'wait() concerne les processus fils.');
Q('synchro', 'Avec P1 = S1;S2 et P2 = S3;S4, combien d\'entrelacements ?', ['6', '4', '2', '24'], 0, 'Choisir 2 positions parmi 4 pour S1, S2 : C(4,2) = 6.');
Q('synchro', 'Une section critique est…', ['la partie de code où se produit le conflit d\'accès à une ressource partagée', 'une partie de code très rapide', 'le noyau', 'une interruption'], 0, 'Son exécution ne doit pas s\'entrelacer.');
Q('synchro', 'Deux processus qui ne font que LIRE une variable partagée…', ['ne créent pas de conflit', 'doivent être en exclusion mutuelle', 'provoquent un interblocage', 'sont interdits'], 0, 'Le conflit vient des écritures.');
Q('synchro', 'Les 3 étapes d\'utilisation d\'une ressource :', ['allocation, utilisation, restitution', 'lecture, écriture, fermeture', 'wait, signal, wait', 'création, élection, fin'], 0, 'Elles doivent respecter le nombre de points d\'accès.');
Q('synchro', 'Laquelle n\'est PAS une propriété attendue d\'une solution d\'exclusion mutuelle ?', ['Priorité au processus le plus rapide', 'Absence de blocage', 'Absence de famine', 'Progression'], 0, 'La solution doit être indépendante de la vitesse.');
Q('synchro', 'Test-and-Set est une solution…', ['matérielle à attente active', 'logicielle à attente passive', 'de pagination', 'd\'ordonnancement'], 0, 'Comme l\'inhibition des interruptions.');
Q('synchro', 'wait(S) correspond à…', ['P(S) : attendre que S > 0 puis décrémenter', 'V(S) : incrémenter', 'initialiser S', 'détruire S'], 0, 'P = Probeer.');
Q('synchro', 'Un mutex est un sémaphore initialisé à…', ['1', '0', 'N', '-1'], 0, 'Un seul processus en SC.');
Q('synchro', 'Pour que S1 (dans P1) précède S2 (dans P2), on utilise un sémaphore initialisé à…', ['0, avec signal après S1 et wait avant S2', '1, avec wait avant S1', 'N', '0, avec wait après S1'], 0, 'P2 est bloqué tant que P1 n\'a pas signalé.');
Q('synchro', 'Alternance HI/HO : S1 = 1, S2 = 0. Qui affiche en premier ?', ['HI', 'HO', 'Aucun (interblocage)', 'Au hasard'], 0, 'HI passe S1.wait(), HO est bloqué sur S2.');
Q('synchro', 'Pour autoriser 3 processus simultanément dans une zone, on initialise le sémaphore à…', ['3', '1', '0', '4'], 0, 'Initialiser à N.');
Q('synchro-classiques', 'Producteur/consommateur : valeurs initiales de VIDE, PLEIN, S ?', ['N, 0, 1', '0, N, 1', '1, 1, 0', 'N, N, 1'], 0, 'N cases vides, 0 pleine, mutex à 1.');
Q('synchro-classiques', 'Le producteur fait, dans l\'ordre…', ['wait(VIDE), wait(S), dépôt, signal(S), signal(PLEIN)', 'wait(PLEIN), dépôt, signal(VIDE)', 'wait(S), wait(VIDE), dépôt, signal(PLEIN), signal(S)', 'signal(VIDE), dépôt, wait(PLEIN)'], 0, 'Prendre une case vide, protéger le dépôt, signaler une case pleine.');
Q('synchro-classiques', 'Que se passe-t-il si le consommateur commence avec un tampon vide ?', ['Il se bloque sur wait(PLEIN)', 'Il lit une case vide', 'Il se bloque sur wait(VIDE)', 'Le producteur se bloque'], 0, 'PLEIN = 0.');
Q('synchro-classiques', 'VIDE et PLEIN assurent-ils l\'exclusion mutuelle sur le tampon ?', ['Non, c\'est le rôle du sémaphore S', 'Oui', 'Seulement PLEIN', 'Seulement VIDE'], 0, 'Ce sont des sémaphores de synchronisation.');
Q('synchro-classiques', 'Lecteurs/rédacteurs : un lecteur exclut…', ['les rédacteurs seulement', 'les lecteurs et les rédacteurs', 'personne', 'les autres lecteurs'], 0, 'Les lectures simultanées sont autorisées.');
Q('synchro-classiques', 'Pourquoi le lecteur incrémente-t-il n_lec ?', ['Pour savoir s\'il est le premier ou le dernier lecteur', 'Pour compter les rédacteurs', 'Pour la priorité', 'Pour le quantum'], 0, 'Le premier bloque les rédacteurs, le dernier les libère.');
Q('synchro-classiques', 'Que protège le sémaphore exm ?', ['La mise à jour de n_lec', 'L\'écriture dans le fichier', 'La lecture du fichier', 'Le tampon'], 0, 'wrt protège l\'accès à la ressource.');
Q('synchro-classiques', 'Un lecteur arrive pendant une écriture. Où se bloque-t-il (s\'il est le premier) ?', ['Sur wait(wrt)', 'Sur wait(exm) uniquement', 'Il lit quand même', 'Sur signal(wrt)'], 0, 'Il tient exm pendant ce temps : les lecteurs suivants se bloquent sur exm.');
Q('memoire', 'Les 3 problèmes de gestion mémoire en multiprogrammation :', ['espace d\'adresses par processus, protection, allocation physique + traduction', 'compilation, liaison, chargement', 'pagination, segmentation, swapping', 'cache, RAM, disque'], 0, 'Indépendance, « chacun chez soi », mémoire physique.');
Q('memoire', 'Qui traduit les adresses logiques en adresses physiques ?', ['La MMU', 'Le compilateur', 'Le DMA', 'Le TLB seul'], 0, 'Memory Management Unit (le TLB est un cache qui l\'aide).');
Q('memoire', 'Un code absolu généré à la compilation impose…', ['de recompiler si l\'adresse de début change', 'de recharger seulement', 'une MMU', 'rien'], 0, 'Ex. fichiers .COM MS-DOS.');
Q('memoire', 'Avec du code translatable lié au chargement, si l\'adresse change il faut…', ['recharger le programme', 'le recompiler', 'redémarrer', 'rien'], 0, 'La liaison est faite par le chargeur.');
Q('memoire', 'Déplacer un processus en mémoire pendant son exécution nécessite…', ['une liaison à l\'exécution avec une MMU', 'une liaison à la compilation', 'un code absolu', 'un sémaphore'], 0, 'Translation dynamique par le matériel.');
Q('memoire', 'Qui a proposé la mémoire virtuelle en 1961 ?', ['J. Fotheringham', 'E. Dijkstra', 'E. F. Codd', 'L. Belady'], 0, 'Dijkstra : sémaphores ; Codd : relationnel ; Belady : l\'anomalie.');
Q('memoire', 'Pages vs segments :', ['pages de taille fixe, segments de taille variable', 'segments fixes, pages variables', 'les deux fixes', 'les deux variables'], 0, 'La segmentation paginée combine les deux.');
Q('memoire', 'L\'espace d\'adressage d\'un processus contient au moins…', ['code, données, pile', 'le noyau', 'les autres processus', 'le disque'], 0, '+ le tas pour l\'allocation dynamique.');
Q('pagination', 'Pages de 4 octets, page 0 dans le cadre 5 : adresse physique de L = 3 ?', ['23', '20', '8', '15'], 0, '5 × 4 + 3.');
Q('pagination', 'Pages de 4 Ko : adresse virtuelle 12292, page 3 → cadre 2. Adresse physique ?', ['8196', '12292', '4100', '8192'], 0, '12292 = 3×4096 + 4 ; 2×4096 + 4 = 8196.');
Q('pagination', 'Pages de 1 Ko : numéro de page et déplacement de l\'adresse 5000 ?', ['p = 4, d = 904', 'p = 5, d = 0', 'p = 4, d = 1000', 'p = 5, d = 904'], 0, '5000 div 1024 = 4 ; 5000 − 4096 = 904.');
Q('pagination', 'La pagination provoque…', ['de la fragmentation interne, pas externe', 'de la fragmentation externe, pas interne', 'les deux', 'aucune'], 0, 'Seul le dernier cadre est partiellement rempli.');
Q('pagination', 'Pages de 2048 o, processus de 72 766 o : nombre de cadres ?', ['36', '35', '37', '72'], 0, '35 pages pleines + 1086 o → 36 cadres, 962 o perdus.');
Q('pagination', 'Un défaut de page survient quand…', ['on accède à une page absente de la mémoire', 'le TLB est plein', 'une page est modifiée', 'on écrit une page en lecture seule'], 0, 'Le dernier cas est un défaut de protection.');
Q('pagination', 'Le dirty bit (M) à 0 lors d\'une éviction signifie…', ['pas besoin de réécrire la page sur disque', 'la page doit être réécrite', 'la page est absente', 'la page est partagée'], 0, 'Sa copie disque est encore fidèle.');
Q('pagination', 'Le TLB est…', ['une mémoire associative qui cache les correspondances page → cadre', 'la table des pages complète', 'un disque rapide', 'le registre de base'], 0, 'Recherche en parallèle.');
Q('pagination', 'Page trouvée dans le TLB mais accès non conforme aux bits de protection :', ['défaut de protection', 'défaut de page', 'accès normal', 'mise à jour du TLB'], 0, 'Étape 1 de la conversion.');
Q('pagination', 'Le parcours d\'un tableau illustre surtout la localité…', ['spatiale', 'temporelle', 'aucune', 'des interruptions'], 0, 'Adresses consécutives. Les boucles illustrent la localité temporelle.');
Q('pagination', 'FIFO sur la chaîne du cours avec 3 cadres : combien de défauts ?', ['15', '12', '9', '20'], 0, 'LRU : 12, optimal : 9.');
Q('pagination', 'L\'anomalie de Belady :', ['avec FIFO, plus de cadres peut donner plus de défauts', 'LRU fait toujours moins de défauts', 'la TLB ralentit', 'les pages partagées sont modifiées'], 0, '1 2 3 4 1 2 5 1 2 3 4 5 : 9 défauts avec 3 cadres, 10 avec 4.');
Q('pagination', 'Partage du code d\'un éditeur (30 Ko de code + 5 Ko de données) entre 40 utilisateurs : mémoire nécessaire ?', ['230 Ko', '1400 Ko', '35 Ko', '200 Ko'], 0, '30 + 40 × 5.');

/* ===================== FLASHCARDS ===================== */
const F = (chap, recto, verso) => U.flash.push({ chap, recto, verso });
F('linux-proc', 'Valeurs de retour de fork()', '0 dans le fils · PID du fils dans le père · négatif si échec (mémoire, nombre max de processus).');
F('linux-proc', 'Ce que fait fork()', 'Attribue un PID au fils, crée son entrée (PCB) dans la table des processus, duplique l\'espace d\'adressage du père.');
F('linux-proc', 'Ce dont le fils n\'hérite pas', 'Son PID, le PID du père, les temps d\'exécution (remis à 0), les verrous de fichiers du père.');
F('linux-proc', 'Hiérarchie au démarrage', 'Amorce → processus 0 (swapper) → init (PID 1) + démon des pages (PID 2) → getty par terminal → shell après login.');
F('linux-proc', 'Processus orphelin', 'Son père s\'est terminé avant lui : il est adopté par init (PID 1).');
F('linux-proc', 'Processus zombie', 'Fils terminé (exit) dont le père n\'a pas encore fait wait : PCB et PID gardés, ressources libérées.');
F('linux-proc', 'exec()', 'Efface l\'image mémoire, charge un autre programme, garde PID, fichiers ouverts et fils. Ne revient jamais s\'il réussit.');
F('linux-proc', 'wait() : 3 cas', 'Aucun fils → −1 · un fils zombie → son PID (le système choisit) · fils mais pas de zombie → bloqué.');
F('linux-proc', 'waitpid()', 'Comme wait mais pour un fils précis (−1 = n\'importe lequel). WNOHANG = non bloquant, retourne 0 si pas fini.');
F('linux-proc', 'Macros de status', 'WIFEXITED : fin normale · WIFSIGNALED : tué par signal · WIFSTOPPED : stoppé · WEXITSTATUS : valeur de exit.');
F('linux-proc', 'getpid() / getppid()', 'getpid : mon PID · getppid : PID de mon père.');

F('pagination', 'Bit de présence / validité', '1 = page en RAM, entrée utilisable. 0 = page absente → défaut de page (le SE vérifie que l\'adresse est légitime puis charge la page).');
F('pagination', 'Bits de protection', 'Type d\'accès autorisé à la page : lecture / écriture / exécution. Vérifiés à chaque accès (TLB ou table). Accès non conforme → défaut de protection.');
F('pagination', 'Défaut de page vs défaut de protection', 'Défaut de page : page absente (V = 0), on la charge. Défaut de protection : page présente mais accès interdit (ex. écriture en lecture seule).');
F('pagination', 'Pages partagées et protection', 'Le code partagé est en lecture seule (code réentrant) : une écriture déclenche une exception de protection.');
F('mmu-tlb', 'Les 7 étapes de l\'organigramme MMU/TLB', 'Adresse virtuelle → TLB (hit/miss) → protection → table des pages (présence) → défaut de page (victime) → MAJ TLB → adresse physique.');
F('mmu-tlb', 'Les 4 situations', '1 hit · 2 miss + page en RAM · 3 miss + défaut, cadre libre · 4 miss + défaut, RAM pleine (victime).');
F('mmu-tlb', 'TLB miss vs défaut de page', 'Miss : traduction absente du cache, coût faible. Défaut : page absente de la RAM, E/S disque, remplacement possible.');
F('mmu-tlb', 'Exemple numérique MMU', '4096 o, page 5, d = 120, cadre 12 : AV 20 600 → AP 49 272.');
F('pagination', 'Bilan FIFO (chaîne du cours)', '20 références, 15 fautes (75 %), 5 OK, 3 chargements initiaux, 12 remplacements.');
F('pagination', 'Méthode du tableau FIFO', 'Présente → rien ne change · absente → faute, cadre libre ou tête de file, la nouvelle page va en queue.');
F('processus', 'Chaîne de production (Linux)', 'vi toto.c → cc -c (objet toto.o) → ld (exécutable, références externes) → chargement → processus.');
F('processus', 'Processus vs programme', 'Programme : objet inerte. Processus : instance dynamique en exécution avec son contexte (CO, PSW, registres, mémoire).');
F('processus', 'Les 5 états', 'Nouveau, Prêt, Élu, Bloqué, Terminé.');
F('processus', 'Les 6 transitions', 'Admission, élection, préemption, blocage, réveil, fin.');
F('processus', 'Préemptif vs non préemptif', 'Non : l\'élu ne sort qu\'en finissant ou en se bloquant. Préemptif : il peut aussi être réquisitionné (Élu → Prêt).');
F('processus', 'PCB', 'Bloc de Contrôle de Processus : entrée de la table des processus, sauvegarde le contexte pour reprendre plus tard.');
F('processus', 'Swapping', 'Déplacer un processus bloqué sur disque pour libérer la MC → état Suspendu.');
F('ordonnancement', 'Les 3 questions d\'une politique', 'Qui ? Pour combien de temps ? Quand appeler l\'ordonnanceur ?');
F('ordonnancement', 'Temps de séjour / attente', 'Séjour = fin − arrivée. Attente (sans E/S) = séjour − CPU.');
F('ordonnancement', 'FIFO, SJF, SRT, RR, Priorité', 'FIFO : arrivée, NP · SJF : plus court, NP · SRT : plus court restant, P · RR : quantum, P · Priorité : avec ou sans.');
F('ordonnancement', 'Choix du quantum', 'Trop petit : trop de commutations. Trop grand : comportement FIFO.');
F('ordonnancement', 'Famine et remède', 'Les moins prioritaires ne passent jamais → vieillissement (priorité dynamique).');
F('linux-proc', 'Retour de fork()', '0 dans le fils · PID du fils dans le père · négatif si échec.');
F('linux-proc', 'fork + exec', 'fork() duplique ; exec() remplace le code (ne revient jamais si succès).');
F('linux-proc', 'Zombie', 'Fils terminé dont le père n\'a pas fait wait() : PCB et PID conservés (<defunct>).');
F('linux-proc', 'Hiérarchie UNIX', 'Processus 0 (swapper) → init (PID 1) + démon des pages (PID 2) → getty → login → shell → commandes.');
F('linux-proc', 'Thread', 'Fil d\'exécution avec son CO et sa pile, partageant l\'espace d\'adressage du processus.');
F('linux-proc', 'Primitives pthread', 'pthread_create, pthread_join, pthread_exit.');
F('synchro', 'Section critique', 'Code où se produit le conflit d\'accès à une ressource partagée.');
F('synchro', 'Exclusion mutuelle', 'Un seul processus à la fois sur l\'objet partagé.');
F('synchro', '5 propriétés d\'une solution', 'Exclusion mutuelle, absence de blocage, progression, absence de famine, code identique.');
F('synchro', 'wait / signal', 'wait = P : attendre S > 0 puis S−−. signal = V : S++ (réveille un processus).');
F('synchro', 'Initialisation d\'un sémaphore', 'Mutex : 1 (ou N) · synchronisation : 0 · ressources : nombre disponible.');
F('synchro-classiques', 'Producteur / consommateur', 'VIDE = N, PLEIN = 0, S = 1. Prod : wait(VIDE) wait(S) dépôt signal(S) signal(PLEIN).');
F('synchro-classiques', 'Lecteurs / rédacteurs', 'n_lec = 0, exm = 1, wrt = 1. Le 1er lecteur fait wait(wrt), le dernier signal(wrt).');
F('memoire', 'MMU', 'Unité matérielle qui traduit adresses virtuelles → physiques.');
F('memoire', 'Liaison d\'adresses', 'Compilation (code absolu) · chargement (code translatable) · exécution (MMU, déplacement possible).');
F('memoire', 'Mémoire virtuelle', 'Fotheringham 1961 : seules les parties utiles en MC, le reste sur disque ; pages ou segments non contigus.');
F('pagination', 'Traduction paginée', 'p = L div c, d = L mod c, physique = cadre(p) × c + d.');
F('pagination', 'Fragmentation et pagination', 'Pas de fragmentation externe ; fragmentation interne dans le dernier cadre.');
F('pagination', 'Bits d\'une entrée de table des pages', 'Présence, protection (rwx), Modifié (dirty), Référencé.');
F('pagination', 'TLB', 'Cache associatif page → cadre, recherche en parallèle.');
F('pagination', 'Localité', 'Temporelle (boucles, sous-programmes) et spatiale (tableaux).');
F('pagination', 'FIFO et Belady', 'FIFO remplace la plus ancienne. Belady : plus de cadres peut donner plus de défauts.');

/* ===================== EXERCICES ===================== */
const X = c => U.cas.push({ officielle: false, ...c });
X({ groupe: 'Séquence 4 — Mémoire', id: 'bits-table', titre: 'Bits de validité et de protection', source: 'Séq. 4 — table des pages', niveau: 1,
  pitch: 'Lire une table des pages avec ses bits V, protection, M et dire ce qui se passe à chaque accès.',
  regles: '<p>Pages de 1 Ko. Table des pages du processus :</p><table><tr><th>Page</th><th>V</th><th>Protection</th><th>M</th><th>R</th><th>Cadre</th></tr><tr><td>0</td><td>1</td><td>L + X</td><td>0</td><td>1</td><td>4</td></tr><tr><td>1</td><td>1</td><td>L + E</td><td>1</td><td>1</td><td>7</td></tr><tr><td>2</td><td>0</td><td>L + E</td><td>0</td><td>0</td><td>–</td></tr><tr><td>3</td><td>1</td><td>L</td><td>0</td><td>0</td><td>1</td></tr></table><p>Pour chaque accès, dis ce qui se passe (adresse physique, défaut de page ou défaut de protection) :</p><ol><li>Lecture à l\'adresse 100.</li><li>Écriture à l\'adresse 1 030.</li><li>Lecture à l\'adresse 2 100.</li><li>Écriture à l\'adresse 3 200.</li><li>On doit libérer un cadre : vaut-il mieux évincer la page 1 ou la page 3 ? Pourquoi ?</li></ol>',
  indices: ['Page = adresse ÷ 1024, déplacement = reste. Regarde d\'abord V, puis la protection.', 'À l\'éviction, M = 1 oblige à réécrire la page sur le disque (plus coûteux). R = 0 veut dire « pas utilisée récemment ».'],
  correction: '<ol><li>100 → page 0, d = 100. V = 1, lecture autorisée → <b>4 × 1024 + 100 = 4 196</b>.</li><li>1 030 → page 1, d = 6. V = 1, écriture autorisée → <b>7 × 1024 + 6 = 7 174</b> (M reste à 1).</li><li>2 100 → page 2, d = 52. V = 0 → <b>défaut de page</b> : le SE charge la page puis l\'instruction reprend.</li><li>3 200 → page 3, d = 128. V = 1 mais protection = lecture seule → <b>défaut de protection</b> (exception).</li><li><b>Page 3</b> : R = 0 (pas utilisée récemment) et M = 0 (pas besoin de la réécrire, on la retire simplement). La page 1 est modifiée et récente.</li></ol>' });
const tbl = (head, rows) => `<table><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
// étude de cas séquence 1
X({ id: 'etude-cas-seq1', groupe: 'Séquence 1', titre: 'Étude de cas : station Linux du service administratif', source: 'USSI79 SEQ1 — Étude de cas', niveau: 3,
  pitch: 'Couches, périphériques, mémoire, DMA, chronogrammes, interruption et CO, appels système.',
  regles: `<p>Station Linux monocœur <b>2 GHz</b>, <b>8 Go</b> de RAM, SSD, clavier USB, écran HDMI, imprimante USB. Programme <b>A</b> lit des dossiers sur le SSD ; programme <b>B</b> calcule des statistiques. Système multiprogrammé. Conventions : 1 Go = 1024 Mo, etc.</p>
  <h3>1. Architecture</h3><ol><li>Nommer les 3 couches, leur rôle, et y placer A, B, Linux et les composants.</li><li>Classer clavier, écran, imprimante, SSD (entrée / sortie / E-S). Rôle du bus ?</li><li>Convertir 8 Go en Mo ; nombre de tops d'horloge par seconde ; pourquoi ce n'est pas le nombre d'instructions ?</li><li>Coupure de courant : un dossier est sur le SSD, un autre seulement en RAM. Que deviennent-ils ?</li></ol>
  <h3>2. Partage et protection (blocs de 1 Mo)</h3>${tbl(['Zone', 'Intervalle'], [['Noyau', '0–1023'], ['A', '1024–3071'], ['B', '3072–5119'], ['Libre', '5120–8191']])}
  <ol><li>Mémoire attribuée à A, à B, mémoire libre ?</li><li>Un programme C demande 4 Go résidents immédiatement : possible ? Intérêt de la mémoire virtuelle ?</li><li>A tente d'écrire dans le bloc 3500 : quelle protection et pourquoi ?</li><li>Associer à une fonction du SE : choisir B ; allouer une zone ; transmettre une commande au SSD ; retrouver un dossier.</li></ol>
  <h3>3. E/S et DMA (intervalle [0 ; 12 ms])</h3><p>A calcule 0–2 ms puis demande une lecture bloquante de <b>64 Ko</b> du SSD vers la RAM à <b>0x00400000</b> ; contrôleur SSD = <b>0x30</b>. DMA transfère 2–8 ms ; routine de fin d'E/S 8–9 ms. Monoprogrammation : A reprend 9–12. Multiprogrammation : B (prêt dès 2) s'exécute jusqu'à l'interruption puis reprend 9–12.</p>
  <ol><li>Comparer scrutation et interruption.</li><li>Les 4 paramètres du DMA ?</li><li>Compléter les chronogrammes ; période de parallélisme CPU/DMA ?</li><li>Taux d'occupation du CPU dans chaque configuration (routine comprise).</li></ol>
  <h3>4. Interruption et CO</h3><p>À t = 8 ms, B vient de finir une instruction, CO = <b>0x1008</b>. Le DMA signale la fin (vecteur <b>0x23</b>). Table : 0x21 → 0x2000, <b>0x23 → 0x2400</b>, 0x80 → 0x3000.</p>
  <ol><li>Gestionnaire à exécuter ? Rôle de la table des vecteurs ?</li><li>CO sauvegardé, CO chargé, CO restauré si B reprend ?</li><li>Étapes de prise en compte (modes, contexte).</li><li>A redevient prêt : doit-il être élu tout de suite ?</li></ol>
  <h3>5. Appels système, commandes, exceptions</h3><p>E1 : A appelle <code>read()</code> ; E2 : le DMA signale la fin ; E3 : B divise par zéro.</p>
  <ol><li>Classer E1, E2, E3 (origine, mode du gestionnaire).</li><li><code>cd</code> vs interpréteur vs <code>chdir()</code> (nature, utilisateur, exemple, rôle, exécution).</li><li>Pourquoi passer en mode superviseur ne signifie pas changer de processus ?</li></ol>`,
  indices: ['Q2 : un intervalle inclusif [a ; b] contient b − a + 1 blocs.', 'Q3.4 : en multiprogrammation le CPU ne s\'arrête jamais sur [0 ; 12].', 'Q4 : le CO sauvegardé est celui du programme interrompu (B), pas celui de A.'],
  correction: `<h3>1.1 Les couches</h3>${tbl(['Couche', 'Désignation', 'Rôle', 'Éléments'], [['3', 'Logiciels utilisateurs', 'réaliser les tâches de l\'utilisateur', 'programmes A et B'], ['2', 'Système d\'exploitation', 'interface matériel / logiciels, gestion et partage des ressources', 'Linux'], ['1', 'Matériel', 'machine physique', 'CPU 2 GHz, RAM 8 Go, SSD, clavier, écran, imprimante, bus']])}
  <p><b>1.2</b> Clavier : entrée · écran, imprimante : sortie · SSD : entrée-sortie. Le <b>bus</b> fait communiquer CPU, mémoire et périphériques.</p>
  <p><b>1.3</b> 8 Go = 8 × 1024 = <b>8192 Mo</b>. 2 GHz = <b>2·10⁹ tops/s</b>. Une instruction peut prendre plusieurs cycles, et le CPU attend parfois la mémoire ou les E/S : tops ≠ instructions.</p>
  <p><b>1.4</b> Le dossier sur SSD (mémoire de masse, permanente) est <b>conservé</b> ; celui en RAM (volatile) est <b>perdu</b>.</p>
  <p><b>2.1</b> A : 3071 − 1024 + 1 = <b>2048 Mo (2 Go)</b> · B : <b>2048 Mo</b> · Libre : 8191 − 5120 + 1 = <b>3072 Mo (3 Go)</b>.</p>
  <p><b>2.2</b> 4 Go = 4096 Mo &gt; 3072 Mo libres → <b>non</b> sans libérer de mémoire. La mémoire virtuelle ne charge que les parties utiles et garde le reste sur disque : elle permet d'exécuter C, mais ne garantit pas 4 Go <b>résidents</b> d'un coup.</p>
  <p><b>2.3</b> Le bloc 3500 appartient à <b>B</b>. La <b>protection mémoire</b> (MMU / contrôle des bornes) détecte l'accès illicite → <b>trappe</b> (violation mémoire) : signal envoyé à A, arrêté par défaut. Elle garantit que chacun reste « chez soi ».</p>
  <p><b>2.4</b> Choisir B → gestion du <b>processeur</b> (ordonnancement) · allouer une zone → gestion de la <b>mémoire</b> · commande au SSD → gestion des <b>E/S</b> (pilote) · retrouver un dossier → gestion des <b>objets externes</b> (SGF).</p>
  <p><b>3.1</b> Scrutation : le <b>CPU</b> interroge l'UE en boucle, il est occupé à attendre. Interruption : le <b>périphérique</b> signale qu'il est prêt, le CPU est libre entre-temps.</p>
  <p><b>3.2</b> Nombre d'octets : 64 Ko = <b>65 536 o</b> · adresse mémoire : <b>0x00400000</b> · périphérique : <b>0x30</b> · sens : <b>lecture</b> (SSD → RAM).</p>
  <p><b>3.3</b></p>${tbl(['Ressource', '0–2', '2–8', '8–9', '9–12'], [['CPU mono', 'A', '<i>inactif</i>', 'routine d\'IT', 'A'], ['CPU multi', 'A', 'B', 'routine d\'IT', 'B'], ['DMA', '—', 'transfert pour A', '—', '—']])}<p>Parallélisme CPU/DMA : <b>[2 ; 8 ms]</b> en multiprogrammation (B calcule pendant le transfert).</p>
  <p><b>3.4</b> Mono : (2 + 1 + 3) / 12 = <b>50 %</b>. Multi : 12 / 12 = <b>100 %</b>.</p>
  <p><b>4.1</b> Vecteur 0x23 → gestionnaire à <b>0x2400</b>. La table des vecteurs associe à chaque numéro d'interruption l'adresse de son gestionnaire.</p>
  <p><b>4.2</b> CO sauvegardé : <b>0x1008</b> (celui de B) · CO chargé : <b>0x2400</b> · CO restauré : <b>0x1008</b>.</p>
  <p><b>4.3</b> Le CPU termine l'instruction en cours de B, détecte l'IT, vérifie la source, passe en <b>mode superviseur</b>, sauvegarde le contexte de B (CO, registre d'état) sur la pile noyau, charge CO = 0x2400, exécute la routine (fin de l'E/S de A : A redevient prêt), restaure le contexte et repasse en mode utilisateur.</p>
  <p><b>4.4</b> <b>Non</b>. La routine traite l'événement (A passe Bloqué → Prêt) ; c'est l'<b>ordonnanceur</b> qui décide ensuite qui est élu. Ici B reprend de 9 à 12.</p>
  <p><b>5.1</b></p>${tbl(['Événement', 'Type', 'Origine', 'Mode du gestionnaire'], [['E1 read()', 'appel système', 'logicielle, explicite (A)', 'superviseur'], ['E2 fin DMA', 'interruption matérielle', 'externe (DMA)', 'superviseur'], ['E3 division par 0', 'exception (trappe)', 'instruction fautive de B', 'superviseur (signal à B)']])}
  <p><b>5.2</b></p>${tbl(['', 'cd', 'chdir()'], [['Nature', 'commande du langage de commandes', 'appel système'], ['Utilisateur', 'l\'utilisateur, dans le shell', 'un programme'], ['Exemple', '<code>cd /home</code>', '<code>chdir("/home")</code>'], ['Rôle', 'demander de changer de répertoire', 'changer le répertoire courant du processus'], ['Exécution', 'analysée par l\'interpréteur (mode utilisateur), qui appelle chdir()', 'routine système en mode superviseur']])}
  <p><b>5.3</b> Lors d'un appel système, c'est le <b>même processus</b> qui exécute le code noyau : on change de <b>mode</b> (et on sauvegarde le contexte utilisateur), pas de processus. Un changement de processus est une décision de l'ordonnanceur.</p>` });

// ED1
X({ id: 'ed1-ex1', groupe: 'Séquence 2 — ED1 Ordonnancement', titre: 'ED1 Ex. 1 : définitions de cours', source: 'ED1 + corrigé officiel', niveau: 1, officielle: true,
  pitch: 'Chaîne de production, processus, graphe d\'états, ordonnanceur, politiques, temps de réponse et d\'attente.',
  regles: '<p>Définir : chaîne de production de programmes ; processus ; graphe d\'états d\'un processus ; rôle de l\'ordonnanceur ; principales politiques d\'ordonnancement ; temps de réponse et temps d\'attente.</p>',
  indices: ['Pense à l\'exemple Linux du cours : toto.c → toto.o → toto → processus.', 'Le graphe a 5 états et 6 transitions.'],
  correction: tbl(['Notion', 'Définition attendue', 'Points clés'], [
    ['Chaîne de production', 'Étapes pour passer du source à un exécutable puis à un processus', 'saisie → compilation (objet) → édition de liens (références externes) → chargement → exécution'],
    ['Processus', 'Instance dynamique d\'un programme en cours d\'exécution, associée à un contexte processeur et un environnement mémoire', 'contexte : CO, PSW, registres, code, données, pile ; PCB ; deux exécutions = deux processus (PID distincts)'],
    ['Graphe d\'états', 'États successifs d\'un processus et événements de transition', 'nouveau, prêt, élu, bloqué, terminé ; admission, élection, préemption, blocage, réveil, fin'],
    ['Ordonnanceur', 'Composant du SE qui sélectionne un processus prêt et détermine l\'allocation du CPU', 'qui, combien de temps, quand réévaluer (fin, blocage, quantum, arrivée, horloge)'],
    ['Politiques', 'Règles de sélection et de durée d\'allocation', 'FIFO, SJF, SRT, RR (quantum), priorité avec ou sans préemption'],
    ['Temps de réponse', 'Durée entre l\'arrivée et la terminaison', 'T séjour = fin − arrivée (arrivée 2, fin 12 → 10 s)'],
    ['Temps d\'attente', 'Durée cumulée dans la file des prêts', 'sans E/S : séjour − CPU (10 − 6 = 4 s) ; avec E/S, retirer aussi les périodes bloquées']]) });
const gantt = segs => `<div class="mld">${segs}</div>`;
X({ id: 'ed1-ex2-q1', groupe: 'Séquence 2 — ED1 Ordonnancement', titre: 'ED1 Ex. 2 Q1 : FIFO, priorité, tourniquet', source: 'ED1', niveau: 2,
  pitch: '5 processus soumis quasi simultanément : comparer 3 politiques.',
  regles: `<p>A, B, C, D, E soumis dans cet ordre, quasi simultanément, sans E/S. Durées : <b>10, 6, 2, 4, 8 s</b>.</p><ol><li>Temps de réponse de chacun et moyenne en <b>FIFO</b>.</li><li>Idem avec <b>priorités</b> A=3, B=5, C=2, D=1, E=4 (<b>plus petit = plus fort</b>).</li><li>Idem en <b>tourniquet q = 2 s</b>, ordre initial FIFO.</li></ol>`,
  indices: ['Tous arrivent à t = 0 : temps de réponse = date de fin.', 'Tourniquet : A B C D E A B D E A B E A E A (C finit au 1er passage).'],
  correction: `<h3>FIFO</h3>${gantt('A [0–10] B [10–16] C [16–18] D [18–22] E [22–30]')}<p>Réponses : A 10, B 16, C 18, D 22, E 30 → moyenne <b>19,2 s</b>.</p>
  <h3>Priorité</h3>${gantt('D [0–4] C [4–6] A [6–16] E [16–24] B [24–30]')}<p>Réponses : A 16, B 30, C 6, D 4, E 24 → moyenne <b>16 s</b>.</p>
  <h3>Tourniquet q = 2</h3>${gantt('A [0–2] B [2–4] C [4–6] D [6–8] E [8–10] A [10–12] B [12–14] D [14–16] E [16–18] A [18–20] B [20–22] E [22–24] A [24–26] E [26–28] A [28–30]')}<p>Réponses : A 30, B 22, C 6, D 16, E 28 → moyenne <b>20,4 s</b>.</p>
  ${tbl(['Politique', 'A', 'B', 'C', 'D', 'E', 'Moyenne'], [['FIFO', 10, 16, 18, 22, 30, '19,2'], ['Priorité', 16, 30, 6, 4, 24, '16'], ['Tourniquet q=2', 30, 22, 6, 16, 28, '20,4']])}
  <p><a href="#/ue/se/ordo">Rejoue-le dans le simulateur</a> (préréglage « ED1 Ex. 2 Q1 »).</p>` });
X({ id: 'ed1-ex2-q2', groupe: 'Séquence 2 — ED1 Ordonnancement', titre: 'ED1 Ex. 2 Q2 : priorités avec arrivées décalées', source: 'ED1', niveau: 2,
  pitch: 'Priorité non préemptive puis préemptive.',
  regles: `<p>Mêmes processus : arrivées B 0, A 2, E 3, C 5, D 5 ; durées A 10, B 6, C 2, D 4, E 8 ; priorités A 3, B 5, C 2, D 1, E 4 (plus petit = plus fort). Tracer l'exécution en <b>non préemptif</b> puis en <b>préemptif</b>.</p>`,
  indices: ['Instants de décision non préemptif : 0, 6, 10, 12, 22.', 'Préemptif : à t = 2, A (3) est plus prioritaire que B (5) ; à t = 5, D (1) arrive.'],
  correction: `<h3>Non préemptif</h3>${gantt('B [0–6] D [6–10] C [10–12] A [12–22] E [22–30]')}
  ${tbl(['', 'A', 'B', 'C', 'D', 'E', 'Moy.'], [['Fin', 22, 6, 12, 10, 30, ''], ['Séjour', 20, 6, 7, 5, 27, '13'], ['Attente', 10, 0, 5, 1, 19, '7']])}
  <h3>Préemptif</h3>${gantt('B [0–2] A [2–5] D [5–9] C [9–11] A [11–18] E [18–26] B [26–30]')}
  ${tbl(['', 'A', 'B', 'C', 'D', 'E', 'Moy.'], [['Fin', 18, 30, 11, 9, 26, ''], ['Séjour', 16, 30, 6, 4, 23, '15,8'], ['Attente', 6, 24, 4, 0, 15, '9,8']])}
  <p>Décisions préemptives : t=2 A préempte B ; t=5 D préempte A ; t=9 C ; t=11 A reprend ; t=18 E ; t=26 B reprend. Le préemptif sert mieux les processus prioritaires (D, C) au prix de B, le moins prioritaire.</p>` });
X({ id: 'ed1-ex3', groupe: 'Séquence 2 — ED1 Ordonnancement', titre: 'ED1 Ex. 3 : QCM temps de réponse', source: 'ED1', niveau: 1,
  pitch: 'P1 8, P2 8, P3 10, P4 4 : FIFO, priorité, tourniquet.',
  regles: `<p>P1 (8 u, prio 4), P2 (8 u, prio 3), P3 (10 u, prio 1), P4 (4 u, prio 2), soumis dans cet ordre ; plus petite valeur = plus forte priorité.</p><ol><li>FIFO : (1) 8,16,26,30 (2) 8,18,28,32 (3) 4,14,22,30</li><li>Priorité : (1) 8,16,26,30 (2) 30,22,10,14 (3) 8,16,20,30</li><li>« Quantum de priorité » Q = 2, ordre FIFO : (1) 16,24,26,30 (2) 24,26,30,16 (3) 24,30,18,12</li></ol>`,
  indices: ['Le document du prof précise : pour Q3, on applique un tourniquet simple, les priorités ne sont pas utilisées.'],
  correction: `<p><b>Q1 → réponse 1</b> : P1 [0–8] P2 [8–16] P3 [16–26] P4 [26–30].</p><p><b>Q2 → réponse 2</b> : P3 [0–10] P4 [10–14] P2 [14–22] P1 [22–30] → 30, 22, 10, 14.</p>
  <p><b>Q3 → réponse 2</b> : tourniquet q = 2 → P4 finit à 16, P1 à 24, P2 à 26, P3 à 30 → <b>24, 26, 30, 16</b>.</p>
  <div class="box warn"><b>Remarque du prof</b><p>« Quantum de priorité » est ambigu : le corrigé correspond à un tourniquet sans priorité. Avec une priorité stricte (priorités toutes distinctes), on retrouverait les dates de la Q2.</p></div>` });
const etats = { E: ['Élu', 'var(--accent)', '#fff'], P: ['Prêt', 'var(--surface-2)', 'var(--ink)'], ES: ['En E/S', 'var(--ok)', '#fff'], AES: ['Att. E/S', 'var(--warn)', '#fff'], T: ['', 'transparent', 'var(--ink)'] };
const chrono = (rows, end, step) => { const n = end / step; return `<div class="res" style="max-height:none"><table><tr><th></th>${Array.from({ length: n }, (_, i) => `<th style="font-size:.7em;padding:3px">${i * step}</th>`).join('')}</tr>${rows.map(([name, segs]) => {
  const cells = []; segs.forEach(([s, e, st]) => { for (let t = s; t < e; t += step) cells.push(st); }); while (cells.length < n) cells.push('T');
  return `<tr><th>${name}</th>${cells.map(st => `<td title="${etats[st][0]}" style="background:${etats[st][1]};color:${etats[st][2]};font-size:.62em;padding:3px;text-align:center">${st === 'T' ? '' : st}</td>`).join('')}</tr>`; }).join('')}</table></div>
  <p class="muted">E = élu · P = prêt · ES = en E/S (disque) · AES = en attente d'E/S (disque occupé) · case vide = terminé.</p>`; };
X({ id: 'ed1-ex4', groupe: 'Séquence 2 — ED1 Ordonnancement', titre: 'ED1 Ex. 4 : SCHED_FIFO / SCHED_RR avec disque', source: 'ED1', niveau: 3,
  pitch: 'Chronogramme Linux à 4 processus, 2 classes et un disque partagé.',
  regles: `<p>Monoprocesseur Linux, un <b>disque</b> en accès exclusif non réquisitionnable (requêtes servies à l'ancienneté). États : exécution, attente d'E/S, en E/S, attente du processeur.</p>
  <ul><li>P1, P2 : <b>SCHED_FIFO</b> (CPU au plus prioritaire ; préemption par un processus de même classe plus prioritaire).</li><li>P3, P4 : <b>SCHED_RR</b>, quantum <b>10 ms</b>, tourniquet.</li><li>SCHED_FIFO toujours plus prioritaire que SCHED_RR. <b>Plus grande valeur = plus forte priorité</b>.</li></ul>
  ${tbl(['Processus', 'Classe', 'Prio', 'Phases (ms)'], [['P1', 'FIFO', 50, 'CPU 40 → Disque 50 → CPU 30 → Disque 40 → CPU 10'], ['P2', 'FIFO', 49, 'CPU 30 → Disque 80 → CPU 70 → Disque 20 → CPU 10'], ['P3', 'RR', 49, 'CPU 40 → Disque 40 → CPU 10'], ['P4', 'RR', 49, 'CPU 100']])}
  <p>Tous prêts à t = 0 ; P3 précède P4 dans la file du tourniquet ; commutations négligées. Établir le chronogramme (prêt, élu, attente d'E/S, en E/S).</p>`,
  indices: ['Tant qu\'un processus SCHED_FIFO est prêt, P3 et P4 ne passent pas.', 'À t = 70, P2 veut le disque mais P1 l\'occupe jusqu\'à 90 : P2 attend, le CPU va enfin au tourniquet.', 'À t = 210, P1 sort du disque et préempte P2 (50 > 49, même classe).'],
  correction: `<p>Proposition de correction (calculée pas à pas, à confronter au corrigé du prof) :</p>
  ${chrono([['P1', [[0, 40, 'E'], [40, 90, 'ES'], [90, 120, 'E'], [120, 170, 'AES'], [170, 210, 'ES'], [210, 220, 'E']]],
    ['P2', [[0, 40, 'P'], [40, 70, 'E'], [70, 90, 'AES'], [90, 170, 'ES'], [170, 210, 'E'], [210, 220, 'P'], [220, 250, 'E'], [250, 270, 'ES'], [270, 280, 'E']]],
    ['P3', [[0, 70, 'P'], [70, 80, 'E'], [80, 120, 'P'], [120, 130, 'E'], [130, 140, 'P'], [140, 150, 'E'], [150, 160, 'P'], [160, 170, 'E'], [170, 210, 'AES'], [210, 250, 'ES'], [250, 260, 'P'], [260, 270, 'E']]],
    ['P4', [[0, 80, 'P'], [80, 90, 'E'], [90, 130, 'P'], [130, 140, 'E'], [140, 150, 'P'], [150, 160, 'E'], [160, 250, 'P'], [250, 260, 'E'], [260, 280, 'P'], [280, 340, 'E']]]], 340, 10)}
  ${tbl(['t (ms)', 'Événement'], [['0', 'P1 (FIFO, 50) élu'], ['40', 'P1 → disque (40–90) ; P2 (FIFO) élu'], ['70', 'P2 veut le disque, occupé → attente ; tourniquet : P3 (70–80), P4 (80–90)'], ['90', 'P1 sort du disque → élu (90–120) ; disque à P2 (90–170)'], ['120', 'P1 veut le disque → attente ; tourniquet P3, P4, P3, P4, P3 (120–170) : P3 a fini ses 40 ms'],
    ['170', 'P2 sort du disque → élu ; disque à P1 (170–210) ; P3 attend le disque'], ['210', 'P1 sort du disque, préempte P2 → P1 finit à 220 ; disque à P3 (210–250)'], ['220', 'P2 reprend (30 ms restantes) → 250, puis disque (250–270)'], ['250', 'P3 prêt ; tourniquet : P4 (250–260), P3 (260–270, fin)'], ['270', 'P2 sort du disque → élu, fin à 280'], ['280', 'P4 seul : 60 ms restantes → fin à 340']])}
  <p><b>Fins</b> : P1 220 ms, P3 270 ms, P2 280 ms, P4 340 ms.</p>` });

// Séquence 3
X({ id: 'sem-ordre', groupe: 'Séquence 3 — Synchronisation', titre: 'Imposer un ordre avec des sémaphores', source: 'Exercice d\'application', niveau: 2,
  pitch: 'Réduire les entrelacements, alternance, ordre entre 3 processus.',
  regles: `<ol><li>P1 exécute S1 puis S2, P2 exécute S3 puis S4. Lister les entrelacements possibles.</li><li>Avec deux sémaphores, imposer l'ordre unique <b>S1 → S3 → S4 → S2</b>. Valeurs initiales et placement des wait/signal ?</li><li>Trois processus affichent « A », « B », « C » en boucle. Faire afficher <b>ABCABC…</b>.</li><li>Dans l'alternance HI/HO du cours, que se passe-t-il si on initialise S1 = 0 et S2 = 0 ?</li></ol>`,
  indices: ['Synchronisation → sémaphore initialisé à 0 : celui qui attend fait wait, celui qui autorise fait signal.', 'Pour ABC : un sémaphore par processus, un seul initialisé à 1.'],
  correction: `<p><b>1.</b> 6 entrelacements : S1S2S3S4, S1S3S2S4, S1S3S4S2, S3S1S2S4, S3S1S4S2, S3S4S1S2.</p>
  <p><b>2.</b> a = 0, b = 0 :</p><pre><code>P1 : S1; signal(a); wait(b); S2;
P2 : wait(a); S3; S4; signal(b);</code></pre>
  <div class="box"><b>Pourquoi les deux sémaphores sont à 0 ?</b><p>Ils ne protègent pas une ressource (ça, ce serait un mutex à 1) : ils servent à <b>imposer un ordre</b>. Règle du cours : un sémaphore de <b>synchronisation</b> (« attends que l'autre ait fini ») s'initialise <b>à 0</b>. Au départ, aucun feu vert n'a encore été donné : <code>a</code> = « S1 est fini » (faux au début), <code>b</code> = « S4 est fini » (faux au début).</p></div>
  <p><b>Déroulement</b> (quel que soit celui qui démarre) :</p>
  <ol><li>Si P2 passe en premier, <code>wait(a)</code> le bloque (a = 0) : impossible de faire S3 avant S1.</li><li>P1 fait <b>S1</b> puis <code>signal(a)</code> → a = 1, P2 est réveillé.</li><li>P1 fait <code>wait(b)</code> et se bloque (b = 0) : impossible de faire S2 tout de suite.</li><li>P2 fait <b>S3</b>, <b>S4</b>, puis <code>signal(b)</code> → P1 est réveillé.</li><li>P1 fait <b>S2</b>. Ordre obtenu : <b>S1 → S3 → S4 → S2</b>.</li></ol>
  <div class="box warn"><b>Pourquoi ça ne bloque pas, alors que la question 4 (deux sémaphores à 0) bloque ?</b><p>Ici, P1 <b>commence sans attendre</b> (S1 puis signal) : il débloque P2, qui le débloque ensuite. Dans HI/HO, les <b>deux</b> processus commencent par un <code>wait</code> : chacun attend le feu vert de l'autre → interblocage. 📚 Un relais : le premier coureur part sans attendre et passe le témoin. Si les deux attendent le témoin au départ, personne ne court.</p></div>
  <p><b>3.</b> sA = 1, sB = 0, sC = 0 :</p><pre><code>PA : loop { wait(sA); print("A"); signal(sB); }
PB : loop { wait(sB); print("B"); signal(sC); }
PC : loop { wait(sC); print("C"); signal(sA); }</code></pre>
  <p><b>4.</b> Les deux processus se bloquent dès leur premier wait : <b>interblocage</b>, rien ne s'affiche.</p>` });
X({ id: 'sem-prodcons', groupe: 'Séquence 3 — Synchronisation', titre: 'Trace producteur / consommateur', source: 'Exercice d\'application', niveau: 2,
  pitch: 'Suivre les valeurs de VIDE, PLEIN et S, repérer les blocages.',
  regles: `<p>Tampon de <b>N = 2</b> cases ; VIDE = 2, PLEIN = 0, S = 1. Le scénario : (1) le consommateur tente un retrait ; (2) le producteur dépose m1 ; (3) le producteur dépose m2 ; (4) le producteur tente de déposer m3 ; (5) le consommateur retire ; (6) le consommateur retire.</p><ol><li>Donner après chaque étape VIDE, PLEIN, et qui est bloqué.</li><li>Pourquoi l'ordre wait(VIDE) puis wait(S) est-il important pour le producteur ?</li></ol>`,
  indices: ['Un wait sur un sémaphore à 0 bloque ; un signal débloque un processus en attente (qui consomme alors l\'unité).'],
  correction: `${tbl(['Étape', 'VIDE', 'PLEIN', 'Qui est bloqué ?'], [['Départ', 2, 0, '—'], ['1. consommateur : wait(PLEIN)', 2, 0, '<b>consommateur bloqué</b> (PLEIN = 0)'], ['2. producteur : wait(VIDE), dépôt m1, signal(PLEIN)', 1, '0', 'le signal <b>réveille le consommateur</b> (il consomme l\'unité) ; il retire m1 et fait signal(VIDE) → VIDE = 2'], ['3. dépôt m2', 1, 1, 'personne'], ['4. dépôt m3', 0, 2, 'personne : tampon plein'], ['5. retrait', 1, 1, 'personne'], ['6. retrait', 2, 0, 'personne']])}
  <p class="muted">Variante si le consommateur ne retire pas à l'étape 2 : après m1 et m2, VIDE = 0 et un 3ᵉ dépôt bloque le producteur sur wait(VIDE) jusqu'au prochain retrait.</p>
  <p><b>2.</b> Si le producteur prend S puis se bloque sur VIDE (tampon plein), le consommateur ne peut plus prendre S pour libérer une case : <b>interblocage</b>. On attend toujours la ressource comptée <b>avant</b> le mutex.</p>` });
X({ id: 'sem-ordre-2', groupe: 'Séquence 3 — Synchronisation', titre: 'Sémaphores : nouveaux exercices d\'ordre', source: 'Entraînement (style du cours)', niveau: 2,
  pitch: 'Imposer un ordre, attendre deux processus, alterner, trouver l\'erreur, dérouler pas à pas.',
  regles: `<p>Rappel : <code>wait(S)</code> bloque si S = 0, sinon S − 1. <code>signal(S)</code> fait S + 1 et réveille un processus en attente. Sémaphore de synchronisation → initialisé à 0.</p>
<ol><li>Trois processus : P1 exécute <b>X</b>, P2 exécute <b>Y</b>, P3 exécute <b>Z</b>. Imposer l'ordre <b>X → Y → Z</b>. Combien de sémaphores, quelles valeurs initiales, où placer les wait/signal ?</li>
<li>P1 exécute <b>X</b>, P2 exécute <b>Y</b>. P3 exécute <b>Z</b>, mais seulement quand <b>X et Y sont tous les deux finis</b> (dans n'importe quel ordre). Proposer une solution avec <b>un seul</b> sémaphore.</li>
<li>P1 exécute <b>A puis B</b>, P2 exécute <b>C puis D</b>. Imposer l'ordre <b>A → C → B → D</b>.</li>
<li>Deux processus affichent « A » et « B » en boucle. Faire afficher <b>ABABAB…</b> (A en premier).</li>
<li>Un camarade a écrit pour la question 4 : <code>sA = 1, sB = 1</code>, <code>PA : loop { wait(sA); print("A"); signal(sB); }</code>, <code>PB : loop { wait(sB); print("B"); signal(sA); }</code>. Qu'est-ce qui ne va pas ? Donner un affichage possible qui est faux.</li>
<li>Pour protéger une section critique, un autre camarade écrit <code>mutex = 0</code> puis, dans chaque processus : <code>wait(mutex); section critique; signal(mutex);</code>. Que se passe-t-il ?</li>
<li>Avec ta solution de la question 1, déroule pas à pas (tableau : étape, processus, action, valeurs des sémaphores, bloqué/réveillé) le cas où <b>P3 démarre en premier, puis P2, puis P1</b>.</li></ol>`,
  indices: ['Q1 : un sémaphore par « passage de relais » (X fini → Y, Y fini → Z).', 'Q2 : P3 peut faire deux fois wait sur le même sémaphore. Chacun de P1 et P2 fait un signal.', 'Q3 : regarde les 2 contraintes en plus de l\'ordre naturel : C après A, et B après C. D vient de toute façon après C dans P2… mais il faut aussi D après B.', 'Q5 : avec deux sémaphores à 1, qui peut passer dès le début ?', 'Q6 : un sémaphore d\'exclusion mutuelle vaut le nombre de places libres au départ.'],
  correction: `<p><b>1.</b> 2 sémaphores, <b>s1 = 0, s2 = 0</b> (synchronisation) :</p><pre><code>P1 : X; signal(s1);
P2 : wait(s1); Y; signal(s2);
P3 : wait(s2); Z;</code></pre><p>s1 = « X est fini », s2 = « Y est fini ». 📚 Un relais à 3 coureurs : chacun attend le témoin du précédent.</p>
<p><b>2.</b> Un sémaphore <b>s = 0</b> :</p><pre><code>P1 : X; signal(s);
P2 : Y; signal(s);
P3 : wait(s); wait(s); Z;</code></pre><p>P3 doit récupérer <b>2 jetons</b> : un donné par P1, un donné par P2. Peu importe qui finit en premier. 📚 Un prof qui attend 2 copies avant de corriger.</p>
<p><b>3.</b> Il faut : C après A, B après C, D après B. Avec <b>s1 = 0, s2 = 0, s3 = 0</b> :</p><pre><code>P1 : A; signal(s1); wait(s2); B; signal(s3);
P2 : wait(s1); C; signal(s2); wait(s3); D;</code></pre><p>(Variante juste aussi : réutiliser s1 à la place de s3, car il est revenu à 0.)</p>
<p><b>4.</b> <b>sA = 1, sB = 0</b> (A a le droit de commencer) :</p><pre><code>PA : loop { wait(sA); print("A"); signal(sB); }
PB : loop { wait(sB); print("B"); signal(sA); }</code></pre><p>Chacun passe la main à l'autre : comme un ping-pong.</p>
<p><b>5.</b> Avec sA = 1 et sB = 1, <b>les deux peuvent passer dès le début</b> : l'ordre n'est plus imposé. Affichages faux possibles : <b>BA…</b> (B en premier), ou <b>ABB…</b> : PA affiche A et fait signal(sB) → sB = 2, donc PB peut afficher B deux fois de suite. Il faut sB = 0.</p>
<p><b>6.</b> Le premier <code>wait(mutex)</code> trouve 0 → il bloque, et tous les autres aussi. <b>Personne n'entre jamais</b> en section critique (blocage). Un mutex s'initialise à <b>1</b> (une place libre). 📚 Des toilettes dont la clé n'a jamais été posée sur le comptoir.</p>
<p><b>7.</b> Déroulement (s1 = 0, s2 = 0) :</p><table><tr><th>Étape</th><th>Qui</th><th>Action</th><th>s1</th><th>s2</th><th>Résultat</th></tr>
<tr><td>1</td><td>P3</td><td>wait(s2)</td><td>0</td><td>0</td><td>s2 = 0 → <b>P3 bloqué</b></td></tr>
<tr><td>2</td><td>P2</td><td>wait(s1)</td><td>0</td><td>0</td><td>s1 = 0 → <b>P2 bloqué</b></td></tr>
<tr><td>3</td><td>P1</td><td>X</td><td>0</td><td>0</td><td>X exécuté</td></tr>
<tr><td>4</td><td>P1</td><td>signal(s1)</td><td>1 → 0</td><td>0</td><td><b>P2 réveillé</b>, il consomme le jeton</td></tr>
<tr><td>5</td><td>P2</td><td>Y</td><td>0</td><td>0</td><td>Y exécuté</td></tr>
<tr><td>6</td><td>P2</td><td>signal(s2)</td><td>0</td><td>1 → 0</td><td><b>P3 réveillé</b></td></tr>
<tr><td>7</td><td>P3</td><td>Z</td><td>0</td><td>0</td><td>Z exécuté → ordre <b>X → Y → Z</b> ✔️</td></tr></table>` });
X({ id: 'proc-unix-cours', groupe: 'Séquence 2 — ED1 Ordonnancement', titre: 'Processus UNIX : les programmes du cours', source: 'USSI79 — Processus UNIX', niveau: 2, officielle: true,
  pitch: 'pere.c, affichage.c, tfork.c, chaine.c, wait.c : prédire les affichages et les expliquer.',
  regles: `<ol><li><b>pere.c</b> : <code>printf("Bonjour de %d\\n", getpid()); fork(); printf("Fin de , PID %d\\n", getpid());</code>. Combien de lignes s'affichent ? Pourquoi les résultats changent d'une exécution à l'autre ?</li>
<li><b>affichage.c</b> : <code>fils_pid = fork(); if (fils_pid == 0) printf("Je suis le fils…"); else if (fils_pid &gt; 0) printf("Je suis le père…"); else printf("Erreur…");</code>. Pourquoi l'invite <code>&gt;</code> du shell apparaît-elle parfois avant le message du fils ?</li>
<li><b>tfork.c</b> : <code>int a = 20;</code>, le fils fait <code>a += 10</code>, le père <code>a += 100</code>, puis les deux affichent a. Quelles valeurs ?</li>
<li><b>chaine.c</b> (n = 5) : <code>for (i = 1; i &lt; n; i++) { fils_pid = fork(); if (fils_pid &gt; 0) break; printf("Processus %d avec pere %d\\n", getpid(), getppid()); }</code> suivi de boucles pour perdre du temps. Combien de processus sont créés ? Dessine-les.</li>
<li><b>chaine.c bis</b> : on enlève les boucles finales. Pourquoi tous les processus affichent-ils « avec pere 1 » ?</li>
<li><b>wait.c</b> : même chose qu'affichage.c, mais le père fait <code>wait(NULL)</code> après ses printf. Qu'est-ce que ça change ?</li></ol>`,
  indices: ['Après fork, les deux processus exécutent la suite. Le fils reçoit 0, le père le PID du fils.', 'Le shell attend uniquement le processus qu\'il a lancé : le père.', 'Un processus dont le père est mort est adopté par init (PID 1).'],
  correction: `<ol><li><b>3 lignes</b> : « Bonjour » 1 fois (un seul processus avant le fork), « Fin » 2 fois (père et fils). Les PID changent à chaque exécution, l'ordre des deux « Fin » dépend de l'ordonnanceur, et l'invite <code>&gt;</code> peut s'intercaler : <code>Bonjour de 15000 / Fin de 15000 / &gt;Fin de 15001</code>.</li>
<li>Le père, lancé depuis la console, <b>se termine avant le fils</b> et rend la main au shell, qui réaffiche <code>&gt;</code> avant que le fils ait affiché son message : <code>Je suis le pere avec pid 4130 / &gt; Je suis le fils avec pid 4131</code>.</li>
<li>Fils : <b>a = 30</b>, père : <b>a = 120</b>. Chacun a sa propre copie de a (image mémoire privée). L'ordre des lignes peut varier.</li>
<li><b>4 processus créés</b> (n − 1), en <b>chaîne</b> : à chaque tour, le père fait break et seul le fils continue. <code>Processus 23707 avec pere 23706 / 23708 avec pere 23707 / 23709 avec pere 23708 / 23710 avec pere 23709</code>. Arbre : shell → 23706 → 23707 → 23708 → 23709 → 23710.</li>
<li>Sans les boucles, chaque père <b>se termine tout de suite</b>, avant que son fils affiche. Le fils devient <b>orphelin</b> et est <b>adopté par init (PID 1)</b> : quand il appelle getppid(), son père est déjà 1.</li>
<li>Le père <b>attend la fin du fils</b> : <code>Je suis le pere avec pid 2750. / J'attends que mon fils se termine / Je suis le fils avec pid 2767 / &gt;</code>. L'invite revient seulement à la fin, et le fils ne reste pas zombie.</li></ol>` });
X({ id: 'fork-exos', groupe: 'Séquence 2 — ED1 Ordonnancement', titre: 'fork() : compter les processus et les affichages', source: 'Exercice d\'application', niveau: 2,
  pitch: 'Prédire ce qu\'affichent des programmes avec fork().',
  regles: `<ol><li><code>printf("Bonjour"); fork(); printf("Fin");</code> : combien de « Fin » ?</li><li><code>fork(); fork(); fork(); printf("x");</code> : combien de « x » ?</li><li><code>if (fork() == 0) printf("A"); else printf("B");</code> : qu'affiche le programme ?</li><li>Programme tfork du cours (a = 20, fils a += 10, père a += 100) : valeurs finales affichées ?</li><li>Un fils se termine avant que le père fasse wait(). Dans quel état est-il ? Et si le père meurt sans faire wait() ?</li></ol>`,
  indices: ['Chaque fork() double le nombre de processus qui exécutent la suite.'],
  correction: `<ol><li><b>2</b> (père + fils) ; « Bonjour » une seule fois (avant le fork, si le tampon de sortie est vidé).</li><li>2³ = <b>8</b> processus → 8 « x ».</li><li>« A » (fils) et « B » (père), <b>dans un ordre non garanti</b>.</li><li>Fils : <b>30</b>, père : <b>120</b> — chacun modifie sa propre copie.</li><li><b>Zombie</b> jusqu'au wait du père ; si le père meurt, le fils est <b>adopté par init</b>, qui récupère son état.</li></ol>` });
// Séquence 4
X({ id: 'fifo-officiel', groupe: 'Séquence 4 — Mémoire', titre: 'Document du cours : FIFO pas à pas', source: 'USSI79 — Algorithme de remplacement FIFO', niveau: 2, officielle: true,
  pitch: 'Les 20 références du cours avec 3 cadres : remplir le tableau complet.',
  regles: '<p>Chaîne <code>7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1</code>, 3 cadres initialement vides, FIFO. Pour chaque référence : cadres 0 à 2, page retirée, file FIFO (tête → queue), faute ou OK, cumul. Puis donner le bilan (fautes, taux, remplacements effectifs).</p>',
  indices: ['Les 3 premières références sont des fautes sans remplacement.', 'Étape 6 : la page 0 est retirée alors qu\'elle vient d\'être utilisée.'],
  correction: '<div data-widget="fifoTable"></div><p><b>Bilan</b> : 15 fautes (75 %), 5 accès OK (25 %), 3 chargements initiaux, <b>12 remplacements effectifs</b>.</p>' });
X({ id: 'mmu-officiel', groupe: 'Séquence 4 — Mémoire', titre: 'Document du cours : conversion MMU / TLB', source: 'USSI79 — Conversion des adresses MMU et TLB', niveau: 2, officielle: true,
  pitch: 'Exemple numérique, les 4 situations, TLB miss vs défaut de page.',
  regles: '<ol><li>Pages de 4 096 o : la page virtuelle 5 est dans le cadre 12. Adresse virtuelle d\'un octet de déplacement 120 ? Adresse physique ?</li><li>Pour chaque cas, donner l\'action : (a) TLB hit ; (b) TLB miss, page en RAM ; (c) TLB miss, page absente, un cadre libre ; (d) TLB miss, page absente, RAM pleine.</li><li>Un TLB miss provoque-t-il toujours un défaut de page ? Comparer les deux (élément absent, lecture disque, remplacement, coût).</li><li>Après le remplacement d\'une page victime, que doit faire le SE vis-à-vis de la TLB ?</li></ol>',
  indices: ['Le déplacement ne change jamais pendant la traduction.'],
  correction: '<ol><li>AV = 5 × 4096 + 120 = <b>20 600</b> ; AP = 12 × 4096 + 120 = <b>49 272</b>.</li><li>(a) traduction directe ; (b) consulter la table des pages et mettre à jour la TLB ; (c) défaut de page, chargement dans le cadre libre ; (d) défaut de page, choix d\'une victime (FIFO…), sauvegarde si modifiée, remplacement, chargement.</li><li><b>Non</b>. Miss : la <i>traduction</i> manque, coût faible, pas forcément de disque. Défaut : la <i>page</i> manque en RAM, lecture disque, remplacement possible, coût élevé.</li><li><b>Invalider</b> les entrées TLB qui désignaient la page retirée (sinon la TLB donnerait un cadre qui contient une autre page), puis mettre à jour la table des pages.</li></ol>' });
X({ id: 'mem-traduction', groupe: 'Séquence 4 — Mémoire', titre: 'Traduire des adresses paginées', source: 'Exercice d\'application', niveau: 2,
  pitch: 'Calculer p, d et l\'adresse physique, repérer un défaut de page.',
  regles: `<p>Pages de <b>1 Ko</b> (1024 o). Table des pages : page 0 → cadre 7, page 1 → cadre 3, page 2 → <i>absente</i>, page 3 → cadre 0, page 4 → cadre 5.</p><ol><li>Traduire les adresses logiques <b>500</b>, <b>1024</b>, <b>3100</b>, <b>2500</b>, <b>4500</b>.</li><li>Combien de bits faut-il pour le déplacement ?</li><li>Un processus de 4 300 octets : nombre de pages et fragmentation interne ?</li></ol>`,
  indices: ['p = L div 1024, d = L mod 1024, physique = cadre × 1024 + d.'],
  correction: `${tbl(['L', 'p', 'd', 'Cadre', 'Adresse physique'], [[500, 0, 500, 7, '7×1024 + 500 = <b>7668</b>'], [1024, 1, 0, 3, '<b>3072</b>'], [3100, 3, 28, 0, '<b>28</b>'], [2500, 2, 452, '—', '<b>défaut de page</b> (page absente)'], [4500, 4, 404, 5, '5×1024 + 404 = <b>5524</b>']])}
  <p><b>2.</b> 1024 = 2¹⁰ → <b>10 bits</b> de déplacement.</p><p><b>3.</b> 4300 = 4×1024 + 204 → <b>5 pages</b>, fragmentation interne = 1024 − 204 = <b>820 octets</b>.</p>` });
X({ id: 'mem-remplacement', groupe: 'Séquence 4 — Mémoire', titre: 'Remplacement de pages FIFO', source: 'Exemples du cours + application', niveau: 2,
  pitch: 'Compter les défauts de page, vérifier l\'anomalie de Belady.',
  regles: `<ol><li>Chaîne du cours <code>7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1</code>, 3 cadres, FIFO : nombre de défauts ?</li><li>Chaîne <code>1 2 3 4 1 2 5 1 2 3 4 5</code> en FIFO avec 3 puis 4 cadres.</li><li>Chaîne <code>1 2 3 1 4 1 2 5</code>, 3 cadres : FIFO, puis LRU (complément).</li></ol>`,
  indices: ['FIFO : la victime est la page chargée depuis le plus longtemps (un accès réussi ne la rajeunit pas).', 'LRU : la victime est la moins récemment utilisée.'],
  correction: `<p><b>1.</b> <b>15</b> défauts (LRU : 12, optimal : 9).</p><p><b>2.</b> 3 cadres : <b>9</b> défauts ; 4 cadres : <b>10</b> défauts → <b>anomalie de Belady</b>.</p>
  <p><b>3.</b> FIFO : 1F 2F 3F 1 4F(remplace 1) 1F(remplace 2) 2F(remplace 3) 5F(remplace 4) → <b>7 défauts</b>. LRU : 1F 2F 3F 1 4F(remplace 2) 1 2F(remplace 3) 5F(remplace 4) → <b>6 défauts</b>.</p>
  <p>Vérifie chaque étape dans le <a href="#/ue/se/pagination">simulateur mémoire</a>.</p>` });
})();
