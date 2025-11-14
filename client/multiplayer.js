// Multiplayer client
class MultiplayerClient {
    constructor(game) {
        this.game = game;
        this.socket = null;
        this.connected = false;
        this.playerId = null;
        this.otherPlayers = new Map();
    }

    connect() {
        this.socket = io();

        this.socket.on('connect', () => {
            console.log('Connected to server');
            this.connected = true;
        });

        this.socket.on('init', (data) => {
            console.log('Initialized with server', data);
            this.playerId = data.playerId;

            // Set world seed
            if (this.game.world) {
                this.game.world.seed = data.seed;
                this.game.world.noise = new SimplexNoise(data.seed);
            }

            // Load modified blocks
            data.worldBlocks.forEach(([key, type]) => {
                const [x, y, z] = key.split(',').map(Number);
                this.game.world.blocks.set(key, type);
            });

            // Load other players
            data.players.forEach(player => {
                if (player.id !== this.playerId) {
                    this.addOtherPlayer(player);
                }
            });

            // Load entities
            if (this.game.entityManager) {
                this.game.entityManager.updateEntities(data.entities);
            }

            // Update player count
            this.updatePlayerCount(data.players.length);
        });

        this.socket.on('player-joined', (player) => {
            console.log('Player joined:', player.id);
            this.addOtherPlayer(player);
            this.updatePlayerCount(this.otherPlayers.size + 1);
        });

        this.socket.on('player-left', (playerId) => {
            console.log('Player left:', playerId);
            this.removeOtherPlayer(playerId);
            this.updatePlayerCount(this.otherPlayers.size + 1);
        });

        this.socket.on('player-moved', (data) => {
            this.updateOtherPlayer(data);
        });

        this.socket.on('block-updated', (data) => {
            if (this.game.world) {
                this.game.world.setBlock(data.x, data.y, data.z, data.type);
            }
        });

        this.socket.on('entities-update', (entities) => {
            if (this.game.entityManager) {
                this.game.entityManager.updateEntities(entities);
            }
        });

        this.socket.on('entity-died', (entityId) => {
            if (this.game.entityManager) {
                this.game.entityManager.removeEntity(entityId);
            }
        });

        this.socket.on('spawn-loot', (data) => {
            // Add loot to player inventory if nearby
            if (this.game.player && this.game.inventory) {
                const dx = data.position.x - this.game.player.position.x;
                const dz = data.position.z - this.game.player.position.z;
                const dist = Math.sqrt(dx * dx + dz * dz);

                if (dist < 2) {
                    const lootMap = {
                        'beef': ItemType.BEEF,
                        'pork': ItemType.PORK,
                        'chicken': ItemType.CHICKEN,
                        'leather': ItemType.STICK, // Placeholder
                        'bone': ItemType.STICK,
                        'gunpowder': ItemType.COAL
                    };

                    const itemType = lootMap[data.type];
                    if (itemType) {
                        this.game.inventory.addItem(itemType, 1);
                        this.showMessage(`+1 ${data.type}`);
                    }
                }
            }
        });

        this.socket.on('health-update', (health) => {
            if (this.game.player) {
                this.game.player.health = health;
            }
        });

        this.socket.on('player-died', () => {
            this.showMessage('You died! Respawning...');
            if (this.game.player) {
                this.game.player.die();
            }
        });

        this.socket.on('chat-message', (data) => {
            this.addChatMessage(data.message, data.playerId);
        });

        this.socket.on('disconnect', () => {
            console.log('Disconnected from server');
            this.connected = false;
        });
    }

    sendPlayerMove(position, rotation) {
        if (this.socket && this.connected) {
            this.socket.emit('player-move', { position, rotation });
        }
    }

    sendBlockUpdate(x, y, z, type) {
        if (this.socket && this.connected) {
            this.socket.emit('block-update', { x, y, z, type });
        }
    }

    sendEntityDamage(entityId, amount) {
        if (this.socket && this.connected) {
            this.socket.emit('entity-damage', { entityId, amount });
        }
    }

    sendPlayerDamage(amount) {
        if (this.socket && this.connected) {
            this.socket.emit('player-damage', { amount });
        }
    }

    sendChatMessage(message) {
        if (this.socket && this.connected) {
            this.socket.emit('chat-message', message);
        }
    }

    addOtherPlayer(player) {
        if (this.otherPlayers.has(player.id)) return;

        const geometry = new THREE.BoxGeometry(0.6, 1.8, 0.6);
        const material = new THREE.MeshLambertMaterial({ color: 0x0000ff });
        const mesh = new THREE.Mesh(geometry, material);

        mesh.position.set(player.position.x, player.position.y, player.position.z);
        this.game.scene.add(mesh);

        this.otherPlayers.set(player.id, { mesh, data: player });
    }

    updateOtherPlayer(data) {
        if (!this.otherPlayers.has(data.id)) {
            this.addOtherPlayer(data);
            return;
        }

        const player = this.otherPlayers.get(data.id);
        player.mesh.position.set(data.position.x, data.position.y + 0.9, data.position.z);
        player.mesh.rotation.y = data.rotation.y;
        player.data = data;
    }

    removeOtherPlayer(playerId) {
        if (this.otherPlayers.has(playerId)) {
            const player = this.otherPlayers.get(playerId);
            this.game.scene.remove(player.mesh);
            player.mesh.geometry.dispose();
            player.mesh.material.dispose();
            this.otherPlayers.delete(playerId);
        }
    }

    updatePlayerCount(count) {
        document.getElementById('players').textContent = count;
    }

    addChatMessage(message, playerId) {
        const chatMessages = document.getElementById('chat-messages');
        const messageDiv = document.createElement('div');
        const playerName = playerId === this.playerId ? 'You' : playerId.substring(0, 6);
        messageDiv.textContent = `${playerName}: ${message}`;
        chatMessages.appendChild(messageDiv);

        // Auto scroll
        chatMessages.scrollTop = chatMessages.scrollHeight;

        // Remove old messages
        while (chatMessages.children.length > 10) {
            chatMessages.removeChild(chatMessages.firstChild);
        }
    }

    showMessage(message) {
        this.addChatMessage(message, 'System');
    }
}
