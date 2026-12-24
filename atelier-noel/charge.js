/* Les gros fichiers de lourd/ (moteur physique, modèles et lutins, 8 Mo) : écrits dans la page d'ici plutôt qu'en <script src>, pour ne pas être
   dans FILES de sw.js : ils seraient téléchargés sur tous les téléphones à chaque version. Le service worker les garde après la première partie. */
'use strict';
for (const f of ['rapier3d', 'modeles', 'modeles2', 'lutins']) document.write(`<script src="lourd/${f}.js"></` + 'script>');
