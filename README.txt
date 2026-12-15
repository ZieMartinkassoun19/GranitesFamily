GRANITES FAMILY — VERSION 5 (PWA installable, images en Base64)
================================================================
Tous les fichiers sont à déposer à la racine du dépôt (aucun dossier) :
- index.html            : HTML + CSS + JavaScript + toutes les images en Base64
- manifest.webmanifest  : manifeste PWA
- sw.js                 : service worker (hors connexion, notifications, rappels)
- icon-192.png, icon-512.png, maskable-192.png, maskable-512.png : icônes d'installation
- apple-touch-icon.png  : icône iPhone
- badge-96.png          : petite icône des notifications

Les icônes d'installation doivent rester des fichiers séparés : c'est ce qui
permet à Chrome d'installer réellement l'application.

Publication : téléversez les 9 fichiers sur GitHub, activez GitHub Pages
(branche main, /(root)), ouvrez le site dans Chrome puis touchez
« Télécharger l'application ». Cache renouvelé : granites-family-v4.
