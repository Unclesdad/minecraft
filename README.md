# Minecraft Clone - Full-Featured Multiplayer Voxel Game

A complete Minecraft clone built with Three.js and Node.js featuring multiplayer capabilities, procedural world generation, survival mechanics, crafting, mobs, and more!

## Features

### 🌍 World Generation
- **Infinite procedurally generated world** using Simplex noise
- **Multiple biomes**: Plains, Mountains, Desert, Snow, Forest
- **Cave systems** with natural underground formations
- **Ore generation**: Coal, Iron, Gold, Diamond ores at appropriate depths
- **Chunk-based rendering** with dynamic loading/unloading
- **Water and lava** generation

### 🎮 Gameplay
- **First-person controller** with realistic physics
- **Movement**: Walking, sprinting, jumping, sneaking, flying (creative mode)
- **Block breaking and placing** with raycasting
- **Collision detection** with all solid blocks
- **Environmental damage** (lava, fall damage)
- **Health and hunger** systems

### 📦 Items & Crafting
- **Complete inventory system** with 36 slots + 9 hotbar
- **Crafting system** with recipes for:
  - Tools (pickaxes, axes, shovels, swords)
  - Materials (wooden, stone, iron, diamond)
  - Building blocks (planks, crafting table, furnace, chest)
  - Food items
- **Tool durability** system
- **Item stacking** for stackable items

### 🐾 Mobs & AI
- **Hostile mobs**: Zombies, Skeletons, Creepers
- **Passive mobs**: Pigs, Cows, Sheep, Chickens
- **AI behavior**:
  - Random wandering
  - Player tracking for hostile mobs
  - Combat system with health
  - Loot drops on death

### 🌐 Multiplayer
- **Real-time multiplayer** using Socket.io
- **Player synchronization** (position, rotation, actions)
- **Shared world** with block updates synced across all players
- **Shared mob spawns** and entity synchronization
- **In-game chat** system
- **Player counter** showing online players

### ⏰ Day/Night Cycle
- **Dynamic lighting** based on time of day
- **Moving sun** with realistic shadows
- **Sky color changes** (sunrise, day, sunset, night)
- **Adjustable day length**

### 🎨 Graphics
- **3D voxel rendering** with Three.js
- **Dynamic shadows** and lighting
- **Fog rendering** for atmosphere
- **Vertex coloring** for block types
- **Optimized mesh generation** (only visible faces rendered)

### 🎯 Controls
- **WASD**: Move
- **Space**: Jump (or fly up in creative mode)
- **Shift**: Sneak (or fly down in creative mode)
- **Ctrl**: Sprint
- **F**: Toggle flying mode
- **E**: Open/close inventory
- **C**: Open/close crafting menu
- **T**: Open chat
- **1-9**: Select hotbar slot
- **Mouse**: Look around
- **Left Click**: Break block / Attack entity
- **Right Click**: Place block / Use item (eat food)
- **Scroll Wheel**: Change hotbar selection
- **ESC**: Close menus / Release mouse

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd minecraft
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

4. Open your browser and navigate to:
```
http://localhost:3000
```

5. Click "START GAME" to begin!

## Project Structure

```
minecraft/
├── server/
│   └── server.js          # Node.js multiplayer server
├── client/
│   ├── blocks.js          # Block and item definitions
│   ├── noise.js           # Simplex noise for terrain generation
│   ├── world.js           # World generation and chunk management
│   ├── player.js          # Player controller and physics
│   ├── entity.js          # Entity/mob management
│   ├── inventory.js       # Inventory system
│   ├── crafting.js        # Crafting recipes and logic
│   ├── multiplayer.js     # Multiplayer client
│   └── game.js            # Main game loop and coordination
├── index.html             # Game UI and HTML structure
├── package.json           # Node.js dependencies
└── README.md              # This file
```

## Block Types

### Natural Blocks
- Grass, Dirt, Stone, Sand, Gravel, Clay
- Wood, Leaves
- Snow, Ice
- Water, Lava
- Bedrock

### Ores
- Coal Ore
- Iron Ore
- Gold Ore
- Diamond Ore

### Crafted Blocks
- Planks
- Cobblestone
- Glass
- Brick
- Crafting Table
- Furnace
- Chest

## Items

### Tools
- **Pickaxes**: Wooden, Stone, Iron, Diamond
- **Axes**: Wooden, Stone, Iron, Diamond
- **Shovels**: Wooden, Stone, Iron, Diamond
- **Swords**: Wooden, Stone, Iron, Diamond

### Resources
- Sticks
- Coal
- Iron Ingot
- Gold Ingot
- Diamond

### Food
- Apple
- Bread
- Raw/Cooked Beef
- Raw/Cooked Pork
- Raw/Cooked Chicken

## Biomes

1. **Plains**: Rolling hills with grass, standard terrain
2. **Mountains**: Elevated terrain with steep cliffs
3. **Desert**: Flat sandy terrain, minimal water
4. **Snow**: Cold biome with snow blocks
5. **Forest**: Dense with trees (planned)

## Crafting Recipes

### Basic Materials
- **Planks**: 1 Wood → 4 Planks
- **Sticks**: 2 Planks → 4 Sticks

### Tools
- **Pickaxe**: 3 Material + 2 Sticks
- **Axe**: 3 Material + 2 Sticks
- **Shovel**: 1 Material + 2 Sticks
- **Sword**: 2 Material + 1 Stick

### Blocks
- **Crafting Table**: 4 Planks
- **Furnace**: 8 Cobblestone
- **Chest**: 8 Planks

## Multiplayer Features

- **Automatic server connection** on game start
- **Player position syncing** at 20 updates/second
- **Block modification syncing** in real-time
- **Mob spawning and AI** handled server-side
- **Shared world seed** for consistent terrain
- **Persistent block changes** across all players
- **Chat system** for player communication

## Performance Optimizations

- **Chunk-based rendering**: Only loads nearby chunks
- **Greedy meshing**: Combines adjacent faces of same block type
- **Frustum culling**: Three.js automatically culls objects outside view
- **Face culling**: Only renders exposed block faces
- **Entity distance culling**: Limits entity render distance
- **Throttled network updates**: Reduces bandwidth usage

## Future Enhancements

Some ideas for future development:
- [ ] Redstone-like logic system
- [ ] More biomes (jungle, swamp, ocean)
- [ ] Weather system (rain, snow)
- [ ] More mob types and behaviors
- [ ] Enchanting and potions
- [ ] Nether and End dimensions
- [ ] Villages and structures
- [ ] Sound effects and music
- [ ] Texture mapping instead of solid colors
- [ ] World save/load to disk
- [ ] Armor and shields
- [ ] Fishing and farming
- [ ] Achievements system

## Technical Details

### World Generation Algorithm
1. Generate height map using multiple octaves of Simplex noise
2. Determine biome based on temperature and moisture noise
3. Adjust terrain height based on biome
4. Generate caves using 3D noise
5. Place ores at appropriate Y-levels with noise threshold
6. Add surface decorations (grass, trees, snow)

### Chunk System
- Each chunk is 16x16 blocks horizontally
- Full world height (128 blocks)
- Chunks load/unload based on player position
- Render distance: 4 chunks (configurable)

### Physics
- Gravity: 20 m/s²
- Jump force: 8 m/s
- Walking speed: 4.317 m/s
- Sprint speed: 5.612 m/s
- Player hitbox: 0.6 × 1.8 × 0.6 blocks

### Networking
- WebSocket connection via Socket.io
- Server authoritative for mobs and game state
- Client prediction for player movement
- Event-based communication

## Credits

Built with:
- **Three.js** - 3D graphics library
- **Socket.io** - Real-time multiplayer
- **Node.js** - Server runtime
- **Express** - Web server

Inspired by Minecraft by Mojang Studios

## License

MIT License - Feel free to use and modify!

---

**Enjoy building and exploring your blocky world! 🎮⛏️🌍**
