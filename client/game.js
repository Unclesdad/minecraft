// Main game class
class MinecraftGame {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.world = null;
        this.player = null;
        this.inventory = null;
        this.crafting = null;
        this.entityManager = null;
        this.multiplayer = null;

        this.clock = new THREE.Clock();
        this.lastUpdate = 0;
        this.dayTime = 0; // 0-24000 (like Minecraft)
        this.dayLength = 600; // seconds for full day cycle

        this.isRunning = false;
        this.lastPlayerMoveSync = 0;

        // Chat
        this.chatOpen = false;
        this.setupChat();

        // Give player starting items
        this.giveStarterItems = true;
    }

    setupChat() {
        const chatInput = document.getElementById('chat-input');

        document.addEventListener('keydown', (e) => {
            if (e.code === 'KeyT' && !this.chatOpen) {
                e.preventDefault();
                this.chatOpen = true;
                chatInput.classList.add('visible');
                chatInput.focus();
            }

            if (e.code === 'Escape' && this.chatOpen) {
                this.chatOpen = false;
                chatInput.classList.remove('visible');
                chatInput.blur();
            }
        });

        chatInput.addEventListener('keydown', (e) => {
            if (e.code === 'Enter') {
                const message = chatInput.value.trim();
                if (message && this.multiplayer) {
                    this.multiplayer.sendChatMessage(message);
                }
                chatInput.value = '';
                this.chatOpen = false;
                chatInput.classList.remove('visible');
                chatInput.blur();
            }
        });
    }

    init() {
        // Setup Three.js
        this.setupRenderer();
        this.setupScene();
        this.setupLighting();

        // Create game systems
        this.world = new World(this.scene);
        this.inventory = new Inventory();
        this.crafting = new CraftingSystem(this.inventory);
        this.player = new Player(this.camera, this.world);
        this.entityManager = new EntityManager(this.scene, this.world);
        this.multiplayer = new MultiplayerClient(this);

        // Setup controls
        this.setupGameControls();

        // Start game loop
        this.isRunning = true;
        this.animate();

        console.log('Game initialized!');
    }

    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        document.getElementById('canvas-container').appendChild(this.renderer.domElement);

        // Camera
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );

        // Handle window resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87ceeb); // Sky blue
        this.scene.fog = new THREE.Fog(0x87ceeb, 50, 200);
    }

    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

        // Directional light (sun)
        this.sunLight = new THREE.DirectionalLight(0xffffff, 0.8);
        this.sunLight.position.set(50, 100, 50);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.camera.left = -50;
        this.sunLight.shadow.camera.right = 50;
        this.sunLight.shadow.camera.top = 50;
        this.sunLight.shadow.camera.bottom = -50;
        this.sunLight.shadow.camera.near = 0.5;
        this.sunLight.shadow.camera.far = 500;
        this.sunLight.shadow.mapSize.width = 2048;
        this.sunLight.shadow.mapSize.height = 2048;
        this.scene.add(this.sunLight);
    }

    setupGameControls() {
        // Mouse controls for breaking/placing blocks
        let mouseDownTime = 0;
        let isMouseDown = false;

        document.addEventListener('mousedown', (e) => {
            if (!this.player.mouseLocked) return;

            isMouseDown = true;
            mouseDownTime = Date.now();

            if (e.button === 0) {
                // Left click - break block or attack
                this.handleLeftClick();
            } else if (e.button === 2) {
                // Right click - place block or use item
                this.handleRightClick();
            }
        });

        document.addEventListener('mouseup', () => {
            isMouseDown = false;
            mouseDownTime = 0;
        });

        // Continuous mining
        setInterval(() => {
            if (isMouseDown && this.player.mouseLocked) {
                const timeSinceClick = Date.now() - mouseDownTime;
                if (timeSinceClick > 200) {
                    this.handleLeftClick();
                }
            }
        }, 200);

        // Prevent context menu
        document.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    handleLeftClick() {
        const origin = this.camera.position.clone();
        const direction = this.player.getViewDirection();

        // Check for entity hit first
        const entityHit = this.entityManager.raycastEntity(origin, direction, 5);
        if (entityHit.hit) {
            const selectedItem = this.inventory.getSelectedItem();
            let damage = 1;

            // Calculate damage based on weapon
            if (selectedItem) {
                const itemInfo = ItemInfo[selectedItem.type];
                if (itemInfo && itemInfo.damage) {
                    damage = itemInfo.damage;
                    this.inventory.damageSelectedItem(1);
                }
            }

            this.multiplayer.sendEntityDamage(entityHit.id, damage);
            return;
        }

        // Otherwise, break block
        const hit = this.world.raycast(origin, direction);
        if (hit.hit) {
            const blockInfo = BlockInfo[hit.blockType];
            if (blockInfo.breakTime !== Infinity) {
                // Break the block
                this.world.setBlock(hit.position.x, hit.position.y, hit.position.z, BlockType.AIR);
                this.multiplayer.sendBlockUpdate(hit.position.x, hit.position.y, hit.position.z, BlockType.AIR);

                // Add to inventory
                const dropType = blockInfo.dropType || hit.blockType;
                this.inventory.addItem(dropType, 1);

                // Damage tool
                const selectedItem = this.inventory.getSelectedItem();
                if (selectedItem && selectedItem.durability) {
                    this.inventory.damageSelectedItem(1);
                }
            }
        }
    }

    handleRightClick() {
        const origin = this.camera.position.clone();
        const direction = this.player.getViewDirection();
        const hit = this.world.raycast(origin, direction);

        if (hit.hit) {
            const selectedItem = this.inventory.getSelectedItem();
            if (!selectedItem) return;

            // Check if it's food
            if (selectedItem.type >= 300 && selectedItem.type < 400) {
                const itemInfo = ItemInfo[selectedItem.type];
                if (itemInfo && itemInfo.food) {
                    this.player.eat(itemInfo.food);
                    this.inventory.removeItem(selectedItem.type, 1);
                    this.updateHealthHunger();
                }
                return;
            }

            // Place block
            const placePos = {
                x: hit.position.x + hit.normal.x,
                y: hit.position.y + hit.normal.y,
                z: hit.position.z + hit.normal.z
            };

            // Check if placement position is not occupied by player
            const playerBox = {
                min: {
                    x: this.player.position.x - this.player.width / 2,
                    y: this.player.position.y,
                    z: this.player.position.z - this.player.width / 2
                },
                max: {
                    x: this.player.position.x + this.player.width / 2,
                    y: this.player.position.y + this.player.height,
                    z: this.player.position.z + this.player.width / 2
                }
            };

            const blockBox = {
                min: { x: placePos.x, y: placePos.y, z: placePos.z },
                max: { x: placePos.x + 1, y: placePos.y + 1, z: placePos.z + 1 }
            };

            const intersects = !(
                playerBox.max.x <= blockBox.min.x ||
                playerBox.min.x >= blockBox.max.x ||
                playerBox.max.y <= blockBox.min.y ||
                playerBox.min.y >= blockBox.max.y ||
                playerBox.max.z <= blockBox.min.z ||
                playerBox.min.z >= blockBox.max.z
            );

            if (!intersects && selectedItem.type < 100) {
                // It's a block
                this.world.setBlock(placePos.x, placePos.y, placePos.z, selectedItem.type);
                this.multiplayer.sendBlockUpdate(placePos.x, placePos.y, placePos.z, selectedItem.type);
                this.inventory.removeItem(selectedItem.type, 1);
            }
        }
    }

    animate() {
        if (!this.isRunning) return;
        requestAnimationFrame(() => this.animate());

        const deltaTime = this.clock.getDelta();
        const time = this.clock.getElapsedTime();

        // Update player
        if (this.player) {
            this.player.update(deltaTime);

            // Sync player position to server (throttled)
            if (time - this.lastPlayerMoveSync > 0.05) {
                this.multiplayer.sendPlayerMove(
                    this.player.serialize().position,
                    this.player.serialize().rotation
                );
                this.lastPlayerMoveSync = time;
            }
        }

        // Update world chunks
        if (this.world && this.player) {
            this.world.updateChunks(this.player.position.x, this.player.position.z);
        }

        // Update day/night cycle
        this.updateDayNightCycle(deltaTime);

        // Update UI
        this.updateUI();

        // Render
        this.renderer.render(this.scene, this.camera);
    }

    updateDayNightCycle(deltaTime) {
        this.dayTime += (deltaTime / this.dayLength) * 24000;
        if (this.dayTime > 24000) this.dayTime -= 24000;

        // Update sun position and lighting
        const dayProgress = this.dayTime / 24000;
        const angle = dayProgress * Math.PI * 2 - Math.PI / 2;

        this.sunLight.position.x = Math.cos(angle) * 100;
        this.sunLight.position.y = Math.sin(angle) * 100;

        // Adjust lighting intensity based on time of day
        let intensity = Math.max(0.2, Math.sin(angle));
        this.sunLight.intensity = intensity;

        // Adjust sky color
        let skyColor;
        if (this.dayTime < 6000 || this.dayTime > 18000) {
            // Night
            skyColor = 0x000030;
        } else if (this.dayTime < 7000) {
            // Sunrise
            skyColor = 0xff6b35;
        } else if (this.dayTime > 17000) {
            // Sunset
            skyColor = 0xff6b35;
        } else {
            // Day
            skyColor = 0x87ceeb;
        }

        this.scene.background.setHex(skyColor);
        this.scene.fog.color.setHex(skyColor);
    }

    updateUI() {
        // FPS
        const fps = Math.round(1 / this.clock.getDelta());
        document.getElementById('fps').textContent = fps;

        // Position
        if (this.player) {
            const pos = this.player.position;
            document.getElementById('position').textContent =
                `${pos.x.toFixed(1)}, ${pos.y.toFixed(1)}, ${pos.z.toFixed(1)}`;

            const chunk = this.player.getChunkPosition();
            document.getElementById('chunk').textContent = `${chunk.chunkX}, ${chunk.chunkZ}`;
        }

        // Health and hunger
        this.updateHealthHunger();
    }

    updateHealthHunger() {
        if (!this.player) return;

        const healthContainer = document.getElementById('health');
        const hungerContainer = document.getElementById('hunger');

        const healthHearts = Math.ceil(this.player.health / 2);
        const hungerFoods = Math.ceil(this.player.hunger / 2);

        // Update health
        healthContainer.innerHTML = '';
        for (let i = 0; i < 10; i++) {
            const heart = document.createElement('div');
            heart.className = 'heart';
            if (i >= healthHearts) {
                heart.style.opacity = '0.3';
            }
            healthContainer.appendChild(heart);
        }

        // Update hunger
        hungerContainer.innerHTML = '';
        for (let i = 0; i < 10; i++) {
            const food = document.createElement('div');
            food.className = 'food';
            if (i >= hungerFoods) {
                food.style.opacity = '0.3';
            }
            hungerContainer.appendChild(food);
        }
    }

    startGame() {
        document.getElementById('menu').classList.add('hidden');
        document.getElementById('loading').style.display = 'block';

        setTimeout(() => {
            this.init();
            this.multiplayer.connect();

            // Give starter items
            if (this.giveStarterItems) {
                this.inventory.addItem(BlockType.WOOD, 10);
                this.inventory.addItem(BlockType.DIRT, 20);
                this.inventory.addItem(BlockType.STONE, 15);
                this.inventory.addItem(ItemType.APPLE, 5);
                this.giveStarterItems = false;
            }

            document.getElementById('loading').style.display = 'none';
        }, 1000);
    }

    joinMultiplayer() {
        this.startGame();
    }
}

// Create global game instance
const game = new MinecraftGame();

// Auto-start for testing
// Uncomment to auto-start game on load
// window.addEventListener('load', () => {
//     setTimeout(() => game.startGame(), 500);
// });
