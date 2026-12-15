# Révisions — Licence Informatique

Site de révision statique (HTML/CSS/JS, sans build) pour les UE de la licence informatique.

**UE disponibles :**
- Systèmes d'Information & Bases de Données (cours de F. Baune)
- Principes fondamentaux des Systèmes d'exploitation — USSI79 (cours de P. Sweid, séquences 1 à 4 ; cours en cours) : simulateur d'ordonnancement (FIFO, SJF, SRT, tourniquet, priorités) et simulateur mémoire (remplacement de pages, traduction d'adresses)

### SI & BDD

- 📘 7 fiches de cours : BDD & SGBD, cas d'utilisation, MCD Merise, contraintes avancées, passage MCD → MLD, MPD, SQL
- ❓ Quiz par chapitre (~120 questions corrigées et expliquées)
- 🃏 Flashcards avec suivi « je savais / à revoir »
- 🔢 Entraînement aux cardinalités
- 🧪 Labo SQL : SQLite tourne dans le navigateur (sql.js), 22 exercices auto-corrigés sur une version simplifiée de `france.db` + exercice de création de base
- 📂 11 études de cas avec règles de gestion, indices, MCD dessinés et MLD (corrigés officiels ou propositions)
- ⏱️ Examen blanc chronométré (30 questions / 25 min)

La progression est enregistrée dans le `localStorage` du navigateur.

## Utilisation

- En ligne : GitHub Pages (Settings → Pages → branche `main`, dossier `/`).
- En local : ouvrir `index.html` dans un navigateur (aucun serveur nécessaire).

## Ajouter une UE

1. Ajouter une entrée dans `window.UE_LIST` (`index.html`).
2. Créer `ues/<id>/` avec les fichiers de données sur le modèle de `ues/sibdd/` (`cours.js`, `entrainement.js`, `cas.js`, éventuellement `sql-lab.js`).
3. Les inclure avec une balise `<script>` dans `index.html`.

## Structure

```
index.html                 point d'entrée + liste des UE
assets/css/style.css       thème clair / sombre
assets/js/app.js           routeur, quiz, flashcards, cardinalités, études de cas, rendu MCD en SVG
assets/js/sql-engine.js    labo SQL (correction automatique)
assets/vendor/sql-asm.js   sql.js 1.10.3 (MIT) — SQLite compilé en JS
ues/sibdd/                 contenu de l'UE SI & BDD
```

Les études de cas reformulent les sujets de TD ; les données du labo SQL sont un extrait simplifié et approximatif, uniquement pour l'entraînement.
