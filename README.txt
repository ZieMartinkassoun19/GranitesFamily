GRANITES FAMILY — VERSION AUTONOME BASE64
==========================================
Contenu du ZIP (tous les fichiers à déposer à la racine du dépôt) :
- index.html : structure, styles CSS, données JavaScript, application JavaScript
  et les 8 images encodées en Base64 directement dans le fichier.
- manifest.webmanifest : manifeste PWA avec icônes intégrées en Base64.
- sw.js : service worker autonome, données et icônes de notification intégrées.

Aucun dossier assets/, css/ ou js/ n'est nécessaire.
Ne supprimez pas manifest.webmanifest ni sw.js : ils restent indispensables
à l'installation PWA, au fonctionnement hors connexion et aux notifications.

Publication :
1. Décompressez le ZIP.
2. Téléversez directement les 3 fichiers à la racine du dépôt GitHub.
3. Activez GitHub Pages (branche main, dossier /(root)) et utilisez HTTPS.
4. Après publication, ouvrez l'application et rechargez-la. Le cache a été
   renouvelé avec l'identifiant granites-family-v3.

Remarque :
Les navigateurs doivent prendre en charge les icônes Base64 dans le manifeste
pour les afficher dans tous les écrans d'installation. Le fichier index.html
contient en plus toutes les images et les utilise sans dossier externe.
