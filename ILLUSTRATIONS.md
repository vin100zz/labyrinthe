# Illustrations de Labyrinthe

Les images originales ont été créées avec l’outil intégré **ImageGen** à partir des quatre prompts ci-dessous. Les planches transparentes ont été découpées en sprites WebP pour le jeu. [Planche de contrôle](apercus/illustrations.png). Les icônes du manifeste sont issues du héros vert. Le plateau et les chemins sont dessinés par le moteur pour permettre les rotations et les poussées.

La police [Lilita One](https://github.com/google/fonts/tree/main/ofl/lilitaone) est distribuée avec sa [licence SIL OFL](app/assets/OFL.txt). La géométrie des couloirs et la mécanique s’appuient sur les références fournies. Vérifier les autorisations relatives au jeu et à son nom avant toute diffusion publique.

## Partie commune aux trois planches de sprites

Use case: stylized-concept. A production game art asset. Original polished hand-painted 3D cartoon mobile fantasy RPG, bold chunky volumes, saturated jewel tones, warm glossy highlights top left, deep indigo dark outlines, rich ambient occlusion, soft painterly gradients and rim light. Strong iconic readable silhouettes at just 32 pixels. No text, no numbers, no labels, no border, no UI.

## Aventuriers · app/assets/hero0.webp à hero3.webp

Square transparent PNG GAME SPRITE SHEET. FOUR unique original little fantasy treasure hunters in a precise 2 by 2 grid. One character centered in each quadrant, same size, clear transparent gap on all sides. These are front-facing chibi pawns for a top-down maze, full squat bodies with oversized hoods framing dark midnight face openings and two large adorable glowing cream oval eyes, tiny boots, little gloved hands, shiny gold clasps, jaunty scarves. No weapons. TOP LEFT a bright emerald green forest ranger with pointed green hood and a tiny green leaf feather, yellow scarf, brown boots. TOP RIGHT a scarlet red knight red hood with two little silver wings on the sides, gold accents. BOTTOM LEFT a golden yellow hooded mage with round bear ears and orange scarf. BOTTOM RIGHT a sapphire blue wizard with floppy blue starry hat and blue scarf. Entirely isolated on transparent alpha, no ground or circular frames, no shadows outside the silhouettes. Cohesive premium cute adventure game cast.

## Disposition commune aux deux planches de trésors

Make a single transparent PNG game sprite atlas, landscape ratio 4:3. Precisely FOUR COLUMNS by THREE ROWS, 12 separate isolated collectible treasures centered on evenly sized invisible square cells with generous transparent gutters around each item. Absolutely no visible grid or bases, no cast shadows or background. Each illustration a single large item with 15% breathing room on each side inside its cell. Follow this exact order left to right with no duplication:

### Objets · app/assets/item0.webp à item11.webp

Top row: purple spell book with gold star, red money pouch with gold coins, gold crown with ruby, gold key tilted. Middle row: golden chalice with sapphire, ruby red faceted diamond jewel, bubbling pink potion flask with cork, open treasure chest overflowing gold. Bottom row: gold ring with sky-blue gem, ornate gold handled mirror with blue glass, silver knight helmet with red plume, silver sword with blue hilt tilted diagonally.

### Créatures et chandelier · app/assets/item12.webp à item23.webp

Top row: cute floating white ghost with happy black mouth, round brown owl, friendly bearded white dwarf in a red pointy hat, little green dragon. Middle row: iridescent turquoise scarab beetle, white unicorn head pink mane, cute little gray mouse, flying purple bat with spread wings. Bottom row: round black and red spider, black cat with bright green eyes, bright lime gecko lizard, golden three-branch candelabra with orange flames.

## Décor · app/assets/valley.webp

Use case: stylized-concept. Landscape 16:9 full bleed background painting for an original family fantasy maze adventure mobile game. Premium bright painterly 3D cartoon storybook videogame scenery, saturated and inviting. A fairytale valley of lush green hills with a charming little white turreted castle with blue conical roofs and red flags on the RIGHT third at middle height, distant layers of misty blue mountains, fluffy clouds framing a great expanse of vibrant bright cyan sky and a gentle sunburst in the upper center. Ancient ivy covered blue-gray stone labyrinth walls winding through the grassy meadow below, golden path. Chunky stylized bushes, pines, tiny flowers and rocks framing foreground lower corners. Soft warm afternoon sunlight, tactile hand painted shading and depth. Keep center airy, low detail and luminous for game overlay, focus details towards edges. No characters, no text, no logos, no frames, no UI. Just the illustration.

## Univers V1.5

Le fichier `app/assets/realms.webp` vient du générateur d’images intégré, avec conversion du PNG en WebP et cadrage des quatre paysages en CSS. Le château conserve le décor de la V1.

```text
Create a single 2x2 background atlas for a fantasy mobile board game, landscape 3:2, FOUR equal-sized rectangular panoramic panels meeting perfectly at exact center with ZERO gaps or borders. Each panel is one distinct lush polished hand painted cartoon fantasy environment, saturated color, cel shaded, soft painterly light, chunky shapes, gentle atmospheric depth, foreground framing the edges and open space center, a sweeping path into the distance. No UI, characters, text, letters or logos. Top left ONLY: overgrown emerald jungle temple, mossy Mayan steps and vine covered ruins with teal gems and waterfall. Top right ONLY: luminous icy blue snow peaks, towering snowy ice fortress at center, aurora purple sky and sparkling sapphire icicles. Bottom left ONLY: fiery volcanic black obsidian dungeon, molten lava river, warm glowing red rock archway and magenta light. Bottom right ONLY: desert sunset, monumental golden Egyptian pyramids with ruins, hieroglyph-covered sandstone pillars, sand dunes and turquoise oasis. Precisely 4 scenes.
```

Sound a produit les cinq morceaux instrumentaux de 32 secondes dans `app/assets/music0.mp3` à `music4.mp3`, dans l’ordre château, temple, glace, volcan et pyramide. Les bruitages `stone`, `foot`, `loot`, `clack` et `rush` proviennent d’extraits de la même prise de bruitages. Les fichiers sont convertis en mono à 32 kHz, avec ajustement du niveau et très courts fondus aux extrémités. Le jeu adapte leur vitesse et leur superposition au décor.
