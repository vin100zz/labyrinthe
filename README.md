# Labyrinthe • Chasse aux trésors

[**Jouer sur GitHub Pages**](https://vin100zz.github.io/labyrinthe/)

**V1.6 solo.** Un joueur humain, jusqu’à trois IA locales, sans compte ni progression. Tout est disponible dès le premier lancement.

[Partie solo](apercus/v16-solo.png) · [Plateau sur téléphone](apercus/v16-mobile.png) · [Choix du décor](apercus/v16-univers.png) · [Illustrations](apercus/illustrations.png)

## Choisir une partie

| Mode | But |
| --- | --- |
| Classique | Récupérer ses cartes dans l’ordre et retourner au camp. Par défaut, les 24 cartes sont réparties à parts égales. |
| Express | Trois cartes par joueur, puis retour au camp. |
| Course au trésor | Une seule cible pour tous. Après chaque prise la cible change. Le premier à atteindre le quota gagne. |
| Chasse libre | Rejoindre ses trésors dans l’ordre de son choix et rentrer au camp. Toucher la liste des objectifs pour les voir tous. |
| Contre-la-montre | Récolter un maximum de trésors en cinq minutes de jeu actif, sans adversaire. Les cartes reviennent au bas de la pile. |
| Puzzle | Rejoindre une cible en deux poussées maximum. Le générateur vérifie la faisabilité. |
| Brouillard de guerre | Comme en classique, avec une visibilité limitée aux environs et aux chemins accessibles. Les autres pions restent visibles. |
| Solo zen | Explorer seul à son rythme, puis revenir au camp. |

Le chrono s’arrête pendant les animations, dans les menus et quand la page est masquée. Le jeu enregistre le temps à chaque action, en pause et toutes les cinq secondes de jeu actif.

## Personnaliser

Dans **Jouer → Personnaliser**, ouvrir **Univers** pour choisir le château, le temple, la forteresse de glace, le donjon volcanique ou la pyramide. Chaque univers a son décor, ses tuiles, sa musique et ses bruitages. **Héros** permet de choisir indépendamment le personnage et la couleur de son camp.

Dans **Partie**, régler le quota de trésors dans les modes à durée libre, sauf Express. Le maximum est de 24 divisé par le nombre de participants. Choisir un code de 1 à 16 lettres ou chiffres, ou laisser le champ vide pour en créer un. Le code reproduit le plateau et la réserve. Pour retrouver aussi la distribution des cartes, reprendre les mêmes paramètres. Le code figure dans la pause et sur l’écran de fin des nouvelles parties. **Rejouer ce plateau** reprend les paramètres initiaux.

Les profils des IA se règlent séparément dans **Partie**. L’opportuniste cherche un compromis entre accès à la cible et mobilité. L’agressive réduit les chemins du prochain joueur. L’exploratrice préfère les grands réseaux de couloirs.

- **Facile** examine une partie des flèches.
- **Normal** compare toutes les insertions et rotations possibles.
- **Difficile** anticipe les ripostes du prochain joueur et peut lui couper le retour au camp.
- **Expert** prolonge la simulation sur une sélection de coups, en supposant des réponses défensives jusqu’à sa propre poussée suivante.

Les IA utilisent leurs objectifs et les informations publiques. Aucune pile privée adverse ne leur est communiquée.

## Gestes et aides

Toucher la tuile de réserve pour la tourner ou la glisser sur une flèche. Le plateau affiche la poussée prévue avant confirmation. Toucher de nouveau la même flèche annule l’aperçu. Choisir une destination pour voir son chemin. La loupe agrandit le plateau et on peut ensuite le faire défiler.

La pause donne accès au dernier tour, aux aides visuelles, à l’aperçu des poussées, à la vitesse des IA, à la musique, aux bruitages et aux vibrations si le navigateur les prend en charge. La réduction des animations suit le réglage de l’appareil.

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

## Une partie classique

1. Choisir le nombre d’IA, la difficulté et le format. Le pion vert joue en premier depuis le coin inférieur gauche. En classique, les piles contiennent 12, 8 ou 6 objectifs par participant.
2. Orienter la réserve, choisir une flèche et confirmer. La croix interdit d’inverser la poussée précédente. Une tuile peut emporter plusieurs pions qui reviennent sur la tuile entrante.
3. Choisir une case reliée en rose, vérifier la destination puis confirmer. On peut rester sur place. Atteindre la carte demandée en fin de mouvement fait progresser la pile. Si le trésor est dans la réserve, il faudra attendre son retour.
4. Suivre les mouvements des IA ou les accélérer. Après le dernier trésor, rallier son point de départ avant les autres.

Au clavier, les flèches parcourent les choix possibles, Entrée active un bouton, R et Maj+R tournent la tuile et Échap ouvre la pause. La préférence système de réduction des animations est respectée.

## Reprise et fonctionnement local

Une seule sauvegarde est conservée dans IndexedDB sur l’appareil, pour le profil et l’adresse utilisés. Le jeu enregistre aussi la rotation, l’entrée, la destination et le mouvement prévu par l’IA. L’écriture du coup précède son animation. Une fermeture pendant l’animation reprend donc après le coup validé. La création d’une nouvelle partie demande confirmation si elle remplace une partie en cours. Les modifications concurrentes depuis une autre fenêtre sont détectées.

Changer d’origine, de navigateur ou d’appareil ne transfère pas la sauvegarde. La suppression des données du site ou une éviction par le navigateur peut la faire disparaître. Éviter la navigation privée pour conserver une partie.

## Vérification

- `npm test` exécute les tests du moteur, dont 90 parties classiques et 60 parties rapides ainsi que les variantes et la génération des puzzles.
- `node tests/modes.cjs` teste les huit modes hors ligne, les cinq univers, le chronomètre, le glisser-déposer et la reproduction d’un puzzle.
- `node tests/layout.cjs` vérifie onze formats d’écran sous Chrome avec Playwright, la collecte d’un trésor et le démarrage du fichier autonome.
- `node tools/portable.mjs` régénère le fichier autonome à partir de la version jouable.
- `node tests/browser.cjs` utilise Playwright et Chrome, dans un profil temporaire distinct. Installer Playwright côté développement si nécessaire. Le test ouvre un serveur sur le port 4362, vérifie le manifeste et les critères d’installation, coupe le réseau, rouvre l’application pendant le déplacement humain et celui d’une IA, finit la partie et en crée de nouvelles.
- Les essais automatisés sur Chrome desktop ne remplacent pas un essai d’installation physique sur Android et iOS.

Les fichiers `maquettes.html` et `ANALYSE.md` sont les documents de conception initiaux. La version jouable se trouve dans `app/`. [Crédits et prompts](ILLUSTRATIONS.md).
