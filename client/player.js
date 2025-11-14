// Player controller with physics
class Player {
    constructor(camera, world) {
        this.camera = camera;
        this.world = world;

        // Position and movement
        this.position = new THREE.Vector3(0, 80, 0);
        this.velocity = new THREE.Vector3(0, 0, 0);
        this.rotation = { x: 0, y: 0 };

        // Player properties
        this.height = 1.8;
        this.width = 0.6;
        this.eyeHeight = 1.6;
        this.speed = 4.317; // Minecraft walking speed
        this.sprintSpeed = 5.612;
        this.jumpForce = 8.0;
        this.gravity = 20.0;
        this.friction = 0.9;

        // States
        this.onGround = false;
        this.flying = false;
        this.sprinting = false;
        this.sneaking = false;

        // Controls
        this.keys = {};
        this.mouseLocked = false;
        this.mouseSensitivity = 0.002;

        // Stats
        this.health = 20;
        this.maxHealth = 20;
        this.hunger = 20;
        this.maxHunger = 20;

        // Breaking block
        this.breakingBlock = null;
        this.breakProgress = 0;

        this.setupControls();
        this.updateCameraPosition();
    }

    setupControls() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;

            // Toggle flying
            if (e.code === 'KeyF') {
                this.flying = !this.flying;
                this.velocity.y = 0;
            }

            // Sprint
            if (e.code === 'ShiftLeft') {
                this.sneaking = true;
            }
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;

            if (e.code === 'ShiftLeft') {
                this.sneaking = false;
            }
        });

        document.addEventListener('mousemove', (e) => {
            if (!this.mouseLocked) return;

            this.rotation.y -= e.movementX * this.mouseSensitivity;
            this.rotation.x -= e.movementY * this.mouseSensitivity;

            // Clamp vertical rotation
            this.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.rotation.x));
        });

        document.addEventListener('click', () => {
            if (!this.mouseLocked) {
                document.body.requestPointerLock();
            }
        });

        document.addEventListener('pointerlockchange', () => {
            this.mouseLocked = document.pointerLockElement === document.body;
        });
    }

    update(deltaTime) {
        this.handleMovement(deltaTime);
        this.handlePhysics(deltaTime);
        this.updateCameraPosition();
        this.checkEnvironmentalDamage();
    }

    handleMovement(deltaTime) {
        const moveSpeed = this.sneaking ? this.speed * 0.3 :
                         this.sprinting ? this.sprintSpeed : this.speed;

        const forward = new THREE.Vector3(
            Math.sin(this.rotation.y),
            0,
            Math.cos(this.rotation.y)
        );

        const right = new THREE.Vector3(
            Math.sin(this.rotation.y + Math.PI / 2),
            0,
            Math.cos(this.rotation.y + Math.PI / 2)
        );

        const moveDir = new THREE.Vector3(0, 0, 0);

        // Check if forward movement keys are pressed
        const isMovingForward = this.keys['KeyW'] || this.keys['KeyS'];
        this.sprinting = this.keys['ControlLeft'] && isMovingForward && this.onGround;

        if (this.keys['KeyW']) {
            moveDir.add(forward);
        }
        if (this.keys['KeyS']) {
            moveDir.sub(forward);
        }
        if (this.keys['KeyA']) {
            moveDir.sub(right);
        }
        if (this.keys['KeyD']) {
            moveDir.add(right);
        }

        if (moveDir.length() > 0) {
            moveDir.normalize();
            this.velocity.x = moveDir.x * moveSpeed;
            this.velocity.z = moveDir.z * moveSpeed;
        } else {
            this.velocity.x *= this.friction;
            this.velocity.z *= this.friction;
        }

        // Jumping
        if (this.keys['Space']) {
            if (this.flying) {
                this.velocity.y = moveSpeed;
            } else if (this.onGround) {
                this.velocity.y = this.jumpForce;
                this.onGround = false;
            }
        }

        // Flying down
        if (this.flying && this.keys['ShiftLeft']) {
            this.velocity.y = -moveSpeed;
        }
    }

    handlePhysics(deltaTime) {
        if (!this.flying) {
            // Apply gravity
            this.velocity.y -= this.gravity * deltaTime;
        } else {
            // Flying mode - no gravity
            if (!this.keys['Space'] && !this.keys['ShiftLeft']) {
                this.velocity.y *= 0.9;
            }
        }

        // Update position
        const newPosition = this.position.clone();
        newPosition.add(this.velocity.clone().multiplyScalar(deltaTime));

        // Collision detection
        const collisions = this.checkCollision(newPosition);

        if (collisions.x) {
            this.velocity.x = 0;
            newPosition.x = this.position.x;
        }

        if (collisions.y) {
            if (this.velocity.y < 0) {
                this.onGround = true;
            }
            this.velocity.y = 0;
            newPosition.y = this.position.y;
        } else {
            this.onGround = false;
        }

        if (collisions.z) {
            this.velocity.z = 0;
            newPosition.z = this.position.z;
        }

        this.position.copy(newPosition);

        // Prevent falling through the world
        if (this.position.y < 1) {
            this.position.y = 80;
            this.velocity.y = 0;
            this.takeDamage(this.health / 2); // Fall damage
        }
    }

    checkCollision(position) {
        const collisions = { x: false, y: false, z: false };
        const margin = 0.001;

        // Check multiple points around the player
        const checkPoints = [
            // Bottom corners
            { x: -this.width/2, y: 0, z: -this.width/2 },
            { x: this.width/2, y: 0, z: -this.width/2 },
            { x: -this.width/2, y: 0, z: this.width/2 },
            { x: this.width/2, y: 0, z: this.width/2 },
            // Top corners
            { x: -this.width/2, y: this.height, z: -this.width/2 },
            { x: this.width/2, y: this.height, z: -this.width/2 },
            { x: -this.width/2, y: this.height, z: this.width/2 },
            { x: this.width/2, y: this.height, z: this.width/2 },
            // Middle
            { x: 0, y: this.height/2, z: 0 }
        ];

        for (const point of checkPoints) {
            const checkX = Math.floor(position.x + point.x);
            const checkY = Math.floor(position.y + point.y);
            const checkZ = Math.floor(position.z + point.z);

            const blockType = this.world.getBlock(checkX, checkY, checkZ);

            if (isBlockSolid(blockType)) {
                // Determine collision axis
                const currentX = Math.floor(this.position.x + point.x);
                const currentY = Math.floor(this.position.y + point.y);
                const currentZ = Math.floor(this.position.z + point.z);

                if (checkX !== currentX) collisions.x = true;
                if (checkY !== currentY) collisions.y = true;
                if (checkZ !== currentZ) collisions.z = true;
            }
        }

        return collisions;
    }

    checkEnvironmentalDamage() {
        const feetBlock = this.world.getBlock(
            Math.floor(this.position.x),
            Math.floor(this.position.y),
            Math.floor(this.position.z)
        );

        const headBlock = this.world.getBlock(
            Math.floor(this.position.x),
            Math.floor(this.position.y + 1),
            Math.floor(this.position.z)
        );

        // Lava damage
        if (feetBlock === BlockType.LAVA || headBlock === BlockType.LAVA) {
            this.takeDamage(4);
        }
    }

    updateCameraPosition() {
        this.camera.position.copy(this.position);
        this.camera.position.y += this.eyeHeight;

        this.camera.rotation.order = 'YXZ';
        this.camera.rotation.y = this.rotation.y;
        this.camera.rotation.x = this.rotation.x;
    }

    getViewDirection() {
        const direction = new THREE.Vector3(0, 0, -1);
        direction.applyQuaternion(this.camera.quaternion);
        return direction;
    }

    takeDamage(amount) {
        this.health = Math.max(0, this.health - amount);
        if (this.health <= 0) {
            this.die();
        }
    }

    heal(amount) {
        this.health = Math.min(this.maxHealth, this.health + amount);
    }

    eat(foodValue) {
        this.hunger = Math.min(this.maxHunger, this.hunger + foodValue);
        this.heal(foodValue / 2);
    }

    die() {
        // Respawn
        this.health = this.maxHealth;
        this.hunger = this.maxHunger;
        this.position.set(0, 80, 0);
        this.velocity.set(0, 0, 0);
    }

    getChunkPosition() {
        return this.world.worldToChunk(this.position.x, this.position.z);
    }

    serialize() {
        return {
            position: {
                x: this.position.x,
                y: this.position.y,
                z: this.position.z
            },
            rotation: {
                x: this.rotation.x,
                y: this.rotation.y
            }
        };
    }
}
