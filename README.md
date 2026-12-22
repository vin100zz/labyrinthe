# Labyrinthe • Chasse aux trésors

[**Jouer sur GitHub Pages**](https://vin100zz.github.io/labyrinthe/)

**V1.2 solo.** Un joueur humain, de 1 à 3 IA locales et 24 trésors sur les tuiles. Le jeu fonctionne sans compte. Aucune ressource externe ne participe à une partie.

[Partie solo](apercus/v12-solo.png) · [Plateau sur téléphone](apercus/v12-mobile.png) · [Illustrations](apercus/illustrations.png)

## Nouveautés des versions 1.1 et 1.2

L’objectif est encadré de violet et d’or, même sur la tuile de réserve. Le chemin de chaque IA apparaît dans sa couleur avant le déplacement. Une animation et un accord accompagnent la collecte. Depuis les réglages de l’accueil ou la pause, on peut couper les bruitages et les vibrations, si le navigateur les prend en charge. Ces choix et la vitesse des IA restent enregistrés localement quand le navigateur le permet.

La partie **rapide** distribue trois objectifs à chacun, quel que soit le nombre d’adversaires. Les autres trésors restent sur le plateau. Le format **classique** distribue les 24 cartes. Dans les deux cas, il faut rentrer au camp pour gagner.

- **Facile** explore une partie des flèches disponibles.
- **Normal** compare toutes les insertions et rotations possibles.
- **Difficile** simule les réponses du joueur suivant, limite ses chemins et peut l’empêcher de rentrer au camp. L’IA connaît uniquement sa carte et les informations publiques.

Les parties enregistrées avec la V1 reprennent en mode classique au niveau normal.

## Jouer sur ce PC

Pour jouer tout de suite sans serveur, ouvrir [Labyrinthe.html](Labyrinthe.html). Ce fichier autonome contient toute la partie, les IA et les illustrations. La disponibilité du stockage sur une URL de fichier varie selon le navigateur. La PWA et le fichier autonome utilisent des sauvegardes distinctes. Pour utiliser la même sauvegarde au fil des parties, conserver le même mode de lancement et le même navigateur.

## Installer la PWA sur ce PC

Sous Windows, ouvrir **Jouer.cmd**. Le lanceur utilise Node.js, démarre le serveur sur la boucle locale et ouvre [le jeu](http://127.0.0.1:4173/). Sinon, exécuter `npm start` depuis ce dossier. Aucune installation de dépendances n’est nécessaire pour jouer. Garder la fenêtre du serveur ouverte jusqu’à l’affichage de **Prêt hors ligne**.

Dans Chrome ou Edge, utiliser **Installer le jeu** ou l’option d’installation du navigateur. Sur l’accueil, le point vert indique que le cache complet a été vérifié. Pendant une partie, toucher le point pour consulter les instructions. L’ouverture directe de `app/index.html` depuis le disque ne fournit pas l’origine HTTP nécessaire.

## Jouer sur téléphone

Ouvrir [Labyrinthe sur GitHub Pages](https://vin100zz.github.io/labyrinthe/) directement sur le téléphone. La sauvegarde reste propre à chaque navigateur et à chaque appareil.

- Android avec Chrome — ouvrir l’URL, puis installer depuis la page ou le menu du navigateur.
- iPhone ou iPad — dans Safari, utiliser Partager puis Sur l’écran d’accueil et, si proposé, Ouvrir comme app web.
- Ouvrir une première fois l’application installée avec une connexion et attendre le point vert. Fermer puis relancer en mode avion pour vérifier le stockage local.

## Publication

Le [workflow GitHub Pages](.github/workflows/pages.yml) teste le moteur à chaque envoi sur `main`, associe la version du cache au commit et publie le contenu de `app/`. Le nouveau service worker prend le relais après la fermeture des anciennes fenêtres. Pour un hébergement statique HTTPS indépendant, conserver les sous-dossiers de `app/` et incrémenter la version du cache de `app/sw.js` à chaque publication.

## Une partie

1. Choisir le nombre d’IA, la difficulté et le format. Le pion vert joue en premier depuis le coin inférieur gauche. En classique, les piles contiennent 12, 8 ou 6 objectifs par participant.
2. Orienter la réserve, choisir une flèche et confirmer. La croix interdit d’inverser la poussée précédente. Une tuile peut emporter plusieurs pions qui reviennent sur la tuile entrante.
3. Choisir une case reliée en rose, vérifier la destination puis confirmer. On peut rester sur place. Atteindre la carte demandée en fin de mouvement fait progresser la pile. Si le trésor est dans la réserve, il faudra attendre son retour.
4. Suivre les mouvements des IA ou les accélérer. Après le dernier trésor, rallier son point de départ avant les autres.

Au clavier, les flèches parcourent les choix possibles, Entrée active un bouton, R et Maj+R tournent la tuile et Échap ouvre la pause. La préférence système de réduction des animations est respectée.

## Reprise et fonctionnement local

Une seule sauvegarde est conservée dans IndexedDB sur l’appareil, pour le profil et l’adresse utilisés. Le jeu enregistre aussi la rotation, l’entrée, la destination et le mouvement prévu par l’IA. L’écriture du coup précède son animation. Une fermeture pendant l’animation reprend donc après le coup validé. La création d’une nouvelle partie demande confirmation si elle remplace une partie en cours. Les modifications concurrentes depuis une autre fenêtre sont détectées.

Changer d’origine, de navigateur ou d’appareil ne transfère pas la sauvegarde. La suppression des données du site ou une éviction par le navigateur peut la faire disparaître. Éviter la navigation privée pour conserver une partie.

## Vérification

- `npm test` exécute les tests du moteur, dont 90 parties classiques et 45 parties rapides.
- `node tests/layout.cjs` vérifie onze formats d’écran sous Chrome avec Playwright, la collecte d’un trésor et le démarrage du fichier autonome.
- `node tools/portable.mjs` régénère le fichier autonome à partir de la version jouable.
- `node tests/browser.cjs` utilise Playwright et Chrome, dans un profil temporaire distinct. Installer Playwright côté développement si nécessaire. Le test ouvre un serveur sur le port 4362, vérifie le manifeste et les critères d’installation, coupe le réseau, rouvre l’application pendant le déplacement humain et celui d’une IA, finit la partie et en crée de nouvelles.
- Les essais automatisés sur Chrome desktop ne remplacent pas un essai d’installation physique sur Android et iOS.

Les fichiers `maquettes.html` et `ANALYSE.md` sont les documents de conception initiaux. La version jouable se trouve dans `app/`. [Crédits et prompts](ILLUSTRATIONS.md).
