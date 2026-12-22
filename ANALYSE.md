# Labyrinthe — mode solo contre des adversaires IA

**Première version** — Une personne joue le pion vert face à **une, deux ou trois IA locales**. Le jeu reste entièrement solo, sans autre joueur humain, compte ni serveur de partie. Après une première préparation en ligne, la PWA devra permettre de commencer, terminer et reprendre une partie en mode avion sur téléphone, tablette ou ordinateur.

[Ouvrir les maquettes interactives](maquettes.html) · [Voir le plateau sur ordinateur](apercus/ordinateur-deplacement.png)

Dans **Partie solo**, choisir le nombre d’adversaires puis **Essayer un tour**. Pour retrouver le schéma fourni, conserver la flèche verte à gauche et la tuile verticale. Insérer la tuile, tester le trajet vers le chandelier en bas puis choisir le rubis juste au-dessus du pion vert et valider. Les IA jouent automatiquement. **Accélérer** raccourcit leur séquence. La vue directe **3. Tour des IA** est en pause pour permettre de lire le premier coup.

| [Partie solo](apercus/mobile-solo.png) | [Insertion](apercus/mobile-insertion.png) | [Déplacement](apercus/mobile-deplacement.png) | [Tour IA](apercus/mobile-ia.png) |
|---|---|---|---|
| ![Nombre d’IA](apercus/mobile-solo.png) | ![Choix de la flèche](apercus/mobile-insertion.png) | ![Sélection du rubis](apercus/mobile-deplacement.png) | ![Coup de Léo](apercus/mobile-ia.png) |

## 1. Ce qui compte sur téléphone

Le joueur doit pouvoir répondre à trois questions d’un coup d’œil. **Où est mon pion ? Quel trésor dois-je trouver ? Jusqu’où puis-je aller ?** Le bandeau du haut associe le portrait, la couleur et le nom du joueur. Le trésor a le même dessin sur sa carte et dans le labyrinthe. Les murs bleus se détachent des sols clairs. Les contours épais, les personnages encapuchonnés et les boutons en relief reprennent les codes des jeux mobiles d’aventure cités en référence.

| Situation | Choix proposé | Point à vérifier |
|---|---|---|
| Insérer | Toucher une flèche sélectionne la rangée. La tuile pivote avec deux boutons. Un appui distinct engage la poussée. | Le joueur comprend-il quelle tuile va sortir ? La croix signale le retour interdit. |
| Se déplacer | Les flèches disparaissent. Sur mobile, le plateau occupe leur place. Les pointillés indiquent les branches possibles, le trait plein et la coche indiquent le choix. | Un second appui sur une autre case corrige la sélection. Aucun glisser précis n’est nécessaire. |
| Lire une case encombrée | Afficher le nom de la destination avant validation. Prévoir des pions décalés ou un compteur si plusieurs cohabitent. | Le trésor, les issues et la présence de plusieurs pions doivent rester identifiables. |
| Regarder les IA | L’adversaire actif est encadré dans les scores. La ligne déplacée est jaune, le trajet rose et la destination entourée. Ton objectif reste affiché. | Peut-on expliquer ce qui a changé sans relire le plateau entier ? |
| Jouer sur ordinateur | Plateau à gauche, actions à droite. [Voir l’insertion](apercus/ordinateur-insertion.png). | Prévoir flèches du clavier pour naviguer, Entrée pour confirmer et Échap pour annuler une sélection. |

**Limite physique.** Sur 390 px de large, la case mesurée passe d’environ 46 px à 50 px entre les deux phases. Sur 320 px, elle atteint 41 px pendant le déplacement. Pour les petits écrans, conserver la confirmation et tester une loupe sur la destination. Si la hauteur manque, garder le plateau et la commande active en priorité, puis laisser défiler les scores. En paysage sur téléphone, prévoir une colonne de commandes compacte.

## 2. Comment les IA jouent hors ligne

Depuis l’[accueil](apercus/mobile-accueil.png), proposer une reprise ou une nouvelle partie. Le choix du nombre d’IA a une conséquence directe sur la longueur de la chasse. Les 24 objectifs se répartissent en 12 par participant en duel, 8 à trois et 6 à quatre. La maquette présélectionne trois IA pour montrer le plateau le plus chargé. Le joueur humain commence.

**Une IA de stratégie locale suffit pour cette grille.** La maquette calcule de vrais coups pour une manche de démonstration. Chaque IA connaît le plateau, les pions, l’entrée interdite, la tuile en réserve et son objectif actuel. Elle n’a besoin ni de la carte du joueur ni de ses prochaines cartes. Elle suit les mêmes règles que lui.

1. Essayer chaque entrée autorisée dans chaque orientation distincte de la réserve. Avec une entrée interdite, cela représente au maximum 44 poussées à comparer.
2. Pour chaque possibilité, déplacer les tuiles et les pions, puis recenser les cases accessibles à partir de la nouvelle position du pion actif. Inclure la possibilité de rester.
3. Donner la priorité au trésor accessible. Sinon, favoriser une destination proche de l’objectif et une zone avec de nombreuses sorties. Pénaliser l’éjection de sa propre cible. La proximité géométrique reste une approximation lorsqu’un mur sépare deux cases voisines.
4. Montrer la poussée et le trajet, valider le déplacement et passer à l’IA suivante. [Voir un coup sur ordinateur](apercus/ordinateur-ia.png). Dans la PWA, arrêter la séquence dès qu’un participant gagne. Si personne n’a gagné, rendre la main au joueur sur le plateau modifié.

**Pour la première version**, conserver un seul niveau. Vérifier sur des parties complètes que les IA progressent et repérer les boucles. Si les essais le justifient, ajouter un niveau facile qui varie les choix parmi plusieurs coups raisonnables et un niveau avancé qui examine un tour supplémentaire. La difficulté ne doit jamais reposer sur l’accès aux objectifs adverses.

## 3. Règles à préserver

La [règle fournie, édition anniversaire 2011](https://www.papj.fr/contentpapj/uploads/2021/05/Regle-du-jeu-Labyrinthe.pdf) sert de référence. Elle fait commencer le plus jeune. En solo, donner la première action à l’humain facilite la prise en main.

| Moment | Comportement attendu dans la PWA |
|---|---|
| Préparation | Grille de 7 × 7, 16 emplacements fixes, 33 tuiles mobiles en place et une en réserve. Distribuer les 24 objectifs en piles secrètes de 12, 8 ou 6. Les coins servent de départ. |
| Poussée obligatoire | Orienter la réserve, choisir parmi 12 entrées au premier tour, puis interdire l’entrée d’où vient de sortir la tuile. Décaler exactement une rangée. La tuile éjectée devient la nouvelle réserve avec son éventuel trésor. |
| Pion expulsé | Tout pion qui sort réapparaît sur la tuile entrante. Il conserve son déplacement. Plusieurs pions peuvent partager la même case. |
| Déplacement | Autoriser toute destination reliée par des couloirs continus, y compris la case actuelle. Interdire les diagonales et la traversée des murs. Les seuls bords reliés entre eux sont ceux que franchit un pion expulsé pendant une poussée. |
| Trésor et victoire | Contrôler la case finale, y compris si le joueur reste sur place. Traverser un trésor ne suffit pas. Valider au plus un objectif, puis révéler uniquement le prochain objectif humain à l’écran. Une fois la pile vide, prendre pour cible le coin de départ. Le premier à le rejoindre après sa collecte gagne, IA comprise. |

**Exemple de validation issu de l’image.** Avec les colonnes A à G de gauche à droite et les lignes 1 à 7 de haut en bas, le pion vert est en E6. L’ensemble accessible compte 14 cases, départ inclus. Il comprend E4 à G4, E5 à G5, E6 à G6 et C7 à G7. Le trajet vers le chandelier passe par E7, D7, puis C7. Le rubis se trouve en E5. La souris en D4 reste inaccessible.

### Variantes de l’édition fournie

- **Plus jeunes** — Une simple option peut supprimer le retour au départ. Le joueur gagne dès son dernier trésor. Cette option est compatible avec les deux modes décrits dans le PDF.
- **Anniversaire** — Douze tuiles portent un effet au verso, six droites et six coudées. Après une expulsion, proposer l’effet au joueur actif et autoriser le refus. Les six possibilités modifient la poussée, le nombre de tours, la position des pions, l’ordre des deux prochains objectifs, la sélection d’un objectif dans la pile ou le passage d’un mur. Limiter l’usage à une fois et empêcher les réactions en chaîne. Cette variante mérite un lot séparé pour tester les tours supplémentaires, les choix secrets et la reprise au milieu d’un effet.

## 4. Hors ligne et sauvegarde

L’installation, la disponibilité des fichiers et la sauvegarde de la partie sont trois états indépendants. **Afficher « Prêt hors ligne » uniquement après vérification des ressources dans le contexte où l’application sera utilisée.** Une première visite sans réseau sur un appareil vierge ne peut pas télécharger le jeu.

| État | Affichage et comportement |
|---|---|
| Premier accès en HTTPS | Servir le manifeste, les icônes et les fichiers de l’application. Afficher « Préparation du jeu hors ligne… ». Le service worker installe une version complète du cache local. |
| Préparation réussie | Vérifier le contrôle de la page, le document de démarrage et les ressources indispensables, dont les illustrations, les polices et les règles. Signaler que le jeu est prêt. L’installation reste facultative. |
| Téléchargement interrompu | Proposer « Réessayer ». Conserver la dernière version complète lorsqu’elle existe. |
| Partie en cours | Écrire un instantané dans IndexedDB après chaque action validée. Afficher une erreur persistante si l’écriture échoue. Ne jamais annoncer une sauvegarde avant la fin de la transaction. |
| Redémarrage hors ligne | Restaurer le plateau, la phase et le participant actif. Si une IA a déjà poussé une rangée, reprendre son déplacement enregistré. Ne jamais rejouer une poussée validée. |
| Nouvelle version | Préparer le nouveau cache à part. Proposer le redémarrage entre deux parties. Vérifier la compatibilité des sauvegardes avant migration. |

**Installation.** Proposer l’action du navigateur quand elle est disponible. Sur iPhone, expliquer le parcours Safari via Partager, puis « Sur l’écran d’accueil » et « Ouvrir comme app web ». Lancer une première fois depuis l’icône et vérifier le statut avant de couper le réseau. Voir les [critères d’installation de MDN](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) et le [guide Apple](https://support.apple.com/fr-fr/guide/iphone/iph42ab2f3a7/ios).

**Durabilité.** Les données restent sur l’appareil et dans le contexte de navigation utilisé. Leur suppression ou une éviction peut effacer la partie. Demander le stockage persistant quand il est proposé et envisager un export de sauvegarde si les parties longues sont prioritaires. Références utiles sur les [service workers](https://developer.mozilla.org/fr/docs/Web/API/Service_Worker_API/Using_Service_Workers), les [transactions IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Basic_Terminology) et les [limites de stockage](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria).

## 5. Découpage proposé

1. **Tester la lecture en main.** Demander à un adulte et un enfant, séparément, de choisir un adversaire, d’identifier leur pion, de corriger un trajet et de décrire le dernier coup de l’IA. Relever les erreurs de cible et les trésors confondus.
2. **Isoler les règles.** Un module TypeScript indépendant de l’écran décrit les ouvertures de chaque tuile et les transitions autorisées. Explorer les voisins dont les ouvertures se font face avec un parcours en largeur. Conserver les prédécesseurs pour afficher un trajet court. Tester les 12 poussées, les expulsions multiples et le scénario E6.
3. **Construire la partie locale.** Rendu SVG pour les tuiles, boutons HTML pour les interactions tactiles et clavier. Partager le moteur de règles entre humain et IA. Sauvegarder la grille, la réserve, les pions, l’entrée interdite, les piles ordonnées, le nombre d’IA, le participant actif, la phase, le coup IA en cours et la version du format. Empêcher deux fenêtres d’écraser la même partie.
4. **Valider la PWA.** Préparer le cache, installer, fermer complètement, couper le réseau, rouvrir, terminer une partie et en créer une autre. Refaire le test après une fermeture entre la poussée et le déplacement, une mise à jour interrompue et une erreur de stockage. Couvrir Safari sur iPhone, Chrome sur Android et les navigateurs de bureau ciblés.

## 6. Portée de cette étude

Les maquettes sont autonomes et les illustrations ont été redessinées. La position et les chemins sont adaptés de l’image fournie. La police [Lilita One](https://github.com/google/fonts/tree/main/ofl/lilitaone) est intégrée avec sa licence. Avant une diffusion publique sous le nom du jeu, vérifier les autorisations de l’éditeur pour le nom, les visuels et l’adaptation.

**Tests de la maquette** — Chrome en simulation hors ligne sur sept largeurs de 320 à 1 440 px. Les essais ont couvert les trois effectifs, les 14 cases accessibles, la récupération du rubis, la pause et le nombre de coups IA exécutés. Sur la position fournie, 936 séquences combinant entrée autorisée, orientation, destination et nombre d’IA ont été vérifiées. Chaque IA a respecté l’entrée interdite, choisi une case accessible et conservé les 50 tuiles uniques, réserve comprise. Ces contrôles ne mesurent pas la difficulté sur une partie entière.

**Limites** — La démonstration part d’une position préparée, avec des scores et des objectifs initiaux fixés. Elle se termine après la réponse des IA. La distribution aléatoire, les manches successives jusqu’à la victoire, la sauvegarde persistante, l’installation et la mise en cache restent à développer. Le statut « Prêt hors ligne » illustre le futur produit. Les essais sur téléphones physiques restent nécessaires.
