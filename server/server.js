const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);
const path = require('path');

const PORT = process.env.PORT || 3000;

// Serve static files
app.use(express.static(path.join(__dirname, '..')));

// Game state
const players = new Map();
const worldBlocks = new Map(); // Store modified blocks
const entities = new Map(); // Store mobs and items

// World seed for consistent terrain generation
const WORLD_SEED = Math.random() * 10000;

// Entity ID counter
let entityIdCounter = 0;

// Initialize some mobs
function spawnInitialMobs() {
    const mobTypes = ['zombie', 'skeleton', 'creeper', 'pig', 'cow', 'sheep', 'chicken'];

    for (let i = 0; i < 50; i++) {
        const mobType = mobTypes[Math.floor(Math.random() * mobTypes.length)];
        const entity = {
            id: entityIdCounter++,
            type: mobType,
            position: {
                x: Math.random() * 200 - 100,
                y: 70,
                z: Math.random() * 200 - 100
            },
            rotation: Math.random() * Math.PI * 2,
            health: mobType === 'zombie' || mobType === 'skeleton' ? 20 : mobType === 'creeper' ? 20 : 10,
            velocity: { x: 0, y: 0, z: 0 },
            hostile: ['zombie', 'skeleton', 'creeper'].includes(mobType),
            target: null,
            lastUpdate: Date.now()
        };
        entities.set(entity.id, entity);
    }
}

spawnInitialMobs();

// Mob AI update loop
setInterval(() => {
    const now = Date.now();

    entities.forEach((entity, id) => {
        if (!entity.type) return;

        const dt = (now - entity.lastUpdate) / 1000;
        entity.lastUpdate = now;

        // Simple AI: Random movement
        if (Math.random() < 0.02) {
            entity.velocity.x = (Math.random() - 0.5) * 2;
            entity.velocity.z = (Math.random() - 0.5) * 2;
            entity.rotation = Math.atan2(entity.velocity.x, entity.velocity.z);
        }

        // Apply velocity
        entity.position.x += entity.velocity.x * dt;
        entity.position.z += entity.velocity.z * dt;

        // Apply gravity (simplified)
        entity.velocity.y -= 20 * dt;
        entity.position.y += entity.velocity.y * dt;

        // Ground collision (simplified)
        if (entity.position.y < 65) {
            entity.position.y = 65;
            entity.velocity.y = 0;
        }

        // Hostile mob player tracking
        if (entity.hostile && players.size > 0) {
            let closestPlayer = null;
            let closestDist = 30;

            players.forEach(player => {
                const dx = player.position.x - entity.position.x;
                const dz = player.position.z - entity.position.z;
                const dist = Math.sqrt(dx * dx + dz * dz);

                if (dist < closestDist) {
                    closestPlayer = player;
                    closestDist = dist;
                }
            });

            if (closestPlayer) {
                const dx = closestPlayer.position.x - entity.position.x;
                const dz = closestPlayer.position.z - entity.position.z;
                const dist = Math.sqrt(dx * dx + dz * dz);

                entity.velocity.x = (dx / dist) * 3;
                entity.velocity.z = (dz / dist) * 3;
                entity.rotation = Math.atan2(entity.velocity.x, entity.velocity.z);
            }
        }

        // Bounds checking
        if (Math.abs(entity.position.x) > 500 || Math.abs(entity.position.z) > 500) {
            entity.position.x = Math.random() * 200 - 100;
            entity.position.z = Math.random() * 200 - 100;
        }
    });

    // Broadcast entity updates
    io.emit('entities-update', Array.from(entities.values()));
}, 50); // 20 ticks per second

// Socket.io connection handling
io.on('connection', (socket) => {
    console.log('Player connected:', socket.id);

    // Create new player
    const player = {
        id: socket.id,
        position: { x: 0, y: 80, z: 0 },
        rotation: { x: 0, y: 0 },
        health: 20,
        hunger: 20,
        inventory: Array(36).fill(null),
        hotbarIndex: 0
    };

    players.set(socket.id, player);

    // Send initial game state
    socket.emit('init', {
        playerId: socket.id,
        player: player,
        players: Array.from(players.values()),
        worldBlocks: Array.from(worldBlocks.entries()),
        entities: Array.from(entities.values()),
        seed: WORLD_SEED
    });

    // Notify other players
    socket.broadcast.emit('player-joined', player);

    // Player movement
    socket.on('player-move', (data) => {
        if (players.has(socket.id)) {
            players.get(socket.id).position = data.position;
            players.get(socket.id).rotation = data.rotation;
            socket.broadcast.emit('player-moved', {
                id: socket.id,
                position: data.position,
                rotation: data.rotation
            });
        }
    });

    // Block updates
    socket.on('block-update', (data) => {
        const key = `${data.x},${data.y},${data.z}`;
        if (data.type === null) {
            worldBlocks.delete(key);
        } else {
            worldBlocks.set(key, data.type);
        }
        // Broadcast to all clients
        io.emit('block-updated', data);
    });

    // Player inventory update
    socket.on('inventory-update', (data) => {
        if (players.has(socket.id)) {
            players.get(socket.id).inventory = data.inventory;
            players.get(socket.id).hotbarIndex = data.hotbarIndex;
        }
    });

    // Player damage
    socket.on('player-damage', (data) => {
        if (players.has(socket.id)) {
            const player = players.get(socket.id);
            player.health = Math.max(0, player.health - data.amount);
            socket.emit('health-update', player.health);

            if (player.health <= 0) {
                // Player died
                socket.emit('player-died');
                player.health = 20;
                player.hunger = 20;
                player.position = { x: 0, y: 80, z: 0 };
            }
        }
    });

    // Entity damage
    socket.on('entity-damage', (data) => {
        if (entities.has(data.entityId)) {
            const entity = entities.get(data.entityId);
            entity.health -= data.amount;

            if (entity.health <= 0) {
                entities.delete(data.entityId);
                io.emit('entity-died', data.entityId);

                // Spawn loot
                const lootTypes = ['beef', 'pork', 'chicken', 'leather', 'bone', 'gunpowder'];
                const loot = lootTypes[Math.floor(Math.random() * lootTypes.length)];
                socket.emit('spawn-loot', { type: loot, position: entity.position });
            }
        }
    });

    // Chat
    socket.on('chat-message', (message) => {
        io.emit('chat-message', {
            playerId: socket.id,
            message: message,
            timestamp: Date.now()
        });
    });

    // Disconnect
    socket.on('disconnect', () => {
        console.log('Player disconnected:', socket.id);
        players.delete(socket.id);
        io.emit('player-left', socket.id);
    });
});

// Start server
http.listen(PORT, () => {
    console.log(`Minecraft Clone server running on port ${PORT}`);
    console.log(`Visit http://localhost:${PORT} to play`);
});
