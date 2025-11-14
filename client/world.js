// World generation and management
class World {
    constructor(scene, seed = Math.random()) {
        this.scene = scene;
        this.seed = seed;
        this.noise = new SimplexNoise(seed);
        this.chunks = new Map();
        this.blocks = new Map(); // Modified blocks
        this.chunkSize = 16;
        this.worldHeight = 128;
        this.renderDistance = 4; // chunks

        // Materials
        this.materials = new Map();
        this.createMaterials();
    }

    createMaterials() {
        for (let type in BlockInfo) {
            const info = BlockInfo[type];
            if (type == BlockType.AIR) continue;

            const material = new THREE.MeshLambertMaterial({
                color: info.color,
                transparent: info.transparent,
                opacity: info.transparent ? 0.7 : 1.0,
                side: THREE.DoubleSide
            });
            this.materials.set(parseInt(type), material);
        }
    }

    getChunkKey(chunkX, chunkZ) {
        return `${chunkX},${chunkZ}`;
    }

    getBlockKey(x, y, z) {
        return `${x},${y},${z}`;
    }

    worldToChunk(x, z) {
        return {
            chunkX: Math.floor(x / this.chunkSize),
            chunkZ: Math.floor(z / this.chunkSize)
        };
    }

    getBlock(x, y, z) {
        // Check modified blocks first
        const key = this.getBlockKey(x, y, z);
        if (this.blocks.has(key)) {
            return this.blocks.get(key);
        }

        // Generate block from terrain
        return this.generateBlock(x, y, z);
    }

    setBlock(x, y, z, type) {
        const key = this.getBlockKey(x, y, z);
        this.blocks.set(key, type);

        // Update chunk
        const { chunkX, chunkZ } = this.worldToChunk(x, z);
        const chunkKey = this.getChunkKey(chunkX, chunkZ);
        if (this.chunks.has(chunkKey)) {
            this.regenerateChunk(chunkX, chunkZ);
        }
    }

    generateBlock(x, y, z) {
        // Bedrock layer
        if (y === 0) return BlockType.BEDROCK;

        // Get terrain height using multiple octaves of noise
        const scale = 100;
        const heightMap = this.noise.octave2D(x, z, 4, 0.5, scale);
        const baseHeight = 64;
        const heightVariation = 20;
        const terrainHeight = Math.floor(baseHeight + heightMap * heightVariation);

        // Biome determination
        const biomeNoise = this.noise.octave2D(x * 0.3, z * 0.3, 2, 0.5, 200);
        const temperatureNoise = this.noise.octave2D(x * 0.2, z * 0.2, 2, 0.5, 250);

        let biome = 'plains';
        if (biomeNoise > 0.3) {
            biome = 'mountains';
        } else if (biomeNoise < -0.3) {
            if (temperatureNoise > 0) {
                biome = 'desert';
            } else {
                biome = 'snow';
            }
        } else if (temperatureNoise < -0.4) {
            biome = 'forest';
        }

        // Adjust height based on biome
        let finalHeight = terrainHeight;
        if (biome === 'mountains') {
            const mountainNoise = this.noise.octave2D(x, z, 6, 0.5, 80);
            finalHeight = Math.floor(baseHeight + mountainNoise * 35);
        } else if (biome === 'desert') {
            finalHeight = Math.floor(baseHeight + heightMap * 10);
        }

        // Water level
        const waterLevel = 62;

        // Air above terrain
        if (y > finalHeight) {
            if (y <= waterLevel && biome !== 'desert' && biome !== 'snow') {
                return BlockType.WATER;
            }
            return BlockType.AIR;
        }

        // Surface block
        if (y === finalHeight) {
            if (biome === 'desert') return BlockType.SAND;
            if (biome === 'snow') return BlockType.SNOW;
            if (y < waterLevel) return BlockType.SAND;
            return BlockType.GRASS;
        }

        // Subsurface
        if (y > finalHeight - 4) {
            if (biome === 'desert') return BlockType.SAND;
            if (biome === 'snow') return BlockType.SNOW;
            return BlockType.DIRT;
        }

        // Caves
        const caveNoise = this.noise.octave2D(x * 0.5 + y * 0.3, z * 0.5 + y * 0.3, 3, 0.5, 40);
        if (caveNoise > 0.6 && y > 5 && y < finalHeight - 5) {
            return BlockType.AIR;
        }

        // Ores
        if (y < 50) {
            const oreNoise = this.noise.octave2D(x * 2, z * 2 + y * 100, 1, 0.5, 30);
            if (y < 16 && oreNoise > 0.85) return BlockType.DIAMOND_ORE;
            if (y < 32 && oreNoise > 0.8) return BlockType.GOLD_ORE;
            if (y < 64 && oreNoise > 0.75) return BlockType.IRON_ORE;
            if (oreNoise > 0.7) return BlockType.COAL_ORE;
        }

        // Stone
        return BlockType.STONE;
    }

    generateChunk(chunkX, chunkZ) {
        const geometry = new THREE.BufferGeometry();
        const positions = [];
        const normals = [];
        const colors = [];

        const startX = chunkX * this.chunkSize;
        const startZ = chunkZ * this.chunkSize;

        // Build chunk mesh
        for (let x = 0; x < this.chunkSize; x++) {
            for (let z = 0; z < this.chunkSize; z++) {
                for (let y = 0; y < this.worldHeight; y++) {
                    const worldX = startX + x;
                    const worldZ = startZ + z;
                    const blockType = this.getBlock(worldX, y, worldZ);

                    if (blockType === BlockType.AIR) continue;

                    const info = BlockInfo[blockType];
                    if (!info) continue;

                    // Check neighbors to determine which faces to render
                    const neighbors = {
                        top: this.getBlock(worldX, y + 1, worldZ),
                        bottom: this.getBlock(worldX, y - 1, worldZ),
                        north: this.getBlock(worldX, y, worldZ + 1),
                        south: this.getBlock(worldX, y, worldZ - 1),
                        east: this.getBlock(worldX + 1, y, worldZ),
                        west: this.getBlock(worldX - 1, y, worldZ)
                    };

                    // Only render faces that are exposed
                    this.addBlockFaces(positions, normals, colors, worldX, y, worldZ, blockType, neighbors);
                }
            }
        }

        if (positions.length === 0) {
            return null;
        }

        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

        const material = new THREE.MeshLambertMaterial({
            vertexColors: true,
            side: THREE.DoubleSide
        });

        const mesh = new THREE.Mesh(geometry, material);
        mesh.receiveShadow = true;
        mesh.castShadow = true;

        return mesh;
    }

    addBlockFaces(positions, normals, colors, x, y, z, blockType, neighbors) {
        const color = new THREE.Color(getBlockColor(blockType));

        // Top face
        if (!isBlockSolid(neighbors.top)) {
            this.addFace(positions, normals, colors, x, y + 1, z, 'top', color);
        }

        // Bottom face
        if (!isBlockSolid(neighbors.bottom)) {
            this.addFace(positions, normals, colors, x, y, z, 'bottom', color);
        }

        // North face
        if (!isBlockSolid(neighbors.north)) {
            this.addFace(positions, normals, colors, x, y, z + 1, 'north', color);
        }

        // South face
        if (!isBlockSolid(neighbors.south)) {
            this.addFace(positions, normals, colors, x, y, z, 'south', color);
        }

        // East face
        if (!isBlockSolid(neighbors.east)) {
            this.addFace(positions, normals, colors, x + 1, y, z, 'east', color);
        }

        // West face
        if (!isBlockSolid(neighbors.west)) {
            this.addFace(positions, normals, colors, x, y, z, 'west', color);
        }
    }

    addFace(positions, normals, colors, x, y, z, direction, color) {
        const vertices = this.getFaceVertices(x, y, z, direction);
        const normal = this.getFaceNormal(direction);

        // Two triangles per face
        for (let i = 0; i < 6; i++) {
            const vertexIndex = [0, 1, 2, 0, 2, 3][i];
            const vertex = vertices[vertexIndex];
            positions.push(vertex.x, vertex.y, vertex.z);
            normals.push(normal.x, normal.y, normal.z);
            colors.push(color.r, color.g, color.b);
        }
    }

    getFaceVertices(x, y, z, direction) {
        const size = 1;
        switch (direction) {
            case 'top':
                return [
                    { x: x - size/2, y: y, z: z - size/2 },
                    { x: x + size/2, y: y, z: z - size/2 },
                    { x: x + size/2, y: y, z: z + size/2 },
                    { x: x - size/2, y: y, z: z + size/2 }
                ];
            case 'bottom':
                return [
                    { x: x - size/2, y: y, z: z - size/2 },
                    { x: x - size/2, y: y, z: z + size/2 },
                    { x: x + size/2, y: y, z: z + size/2 },
                    { x: x + size/2, y: y, z: z - size/2 }
                ];
            case 'north':
                return [
                    { x: x - size/2, y: y - size/2, z: z },
                    { x: x + size/2, y: y - size/2, z: z },
                    { x: x + size/2, y: y + size/2, z: z },
                    { x: x - size/2, y: y + size/2, z: z }
                ];
            case 'south':
                return [
                    { x: x + size/2, y: y - size/2, z: z },
                    { x: x - size/2, y: y - size/2, z: z },
                    { x: x - size/2, y: y + size/2, z: z },
                    { x: x + size/2, y: y + size/2, z: z }
                ];
            case 'east':
                return [
                    { x: x, y: y - size/2, z: z - size/2 },
                    { x: x, y: y - size/2, z: z + size/2 },
                    { x: x, y: y + size/2, z: z + size/2 },
                    { x: x, y: y + size/2, z: z - size/2 }
                ];
            case 'west':
                return [
                    { x: x, y: y - size/2, z: z + size/2 },
                    { x: x, y: y - size/2, z: z - size/2 },
                    { x: x, y: y + size/2, z: z - size/2 },
                    { x: x, y: y + size/2, z: z + size/2 }
                ];
        }
    }

    getFaceNormal(direction) {
        switch (direction) {
            case 'top': return { x: 0, y: 1, z: 0 };
            case 'bottom': return { x: 0, y: -1, z: 0 };
            case 'north': return { x: 0, y: 0, z: 1 };
            case 'south': return { x: 0, y: 0, z: -1 };
            case 'east': return { x: 1, y: 0, z: 0 };
            case 'west': return { x: -1, y: 0, z: 0 };
        }
    }

    loadChunk(chunkX, chunkZ) {
        const key = this.getChunkKey(chunkX, chunkZ);
        if (this.chunks.has(key)) return;

        const mesh = this.generateChunk(chunkX, chunkZ);
        if (mesh) {
            this.scene.add(mesh);
            this.chunks.set(key, mesh);
        }
    }

    unloadChunk(chunkX, chunkZ) {
        const key = this.getChunkKey(chunkX, chunkZ);
        if (this.chunks.has(key)) {
            const mesh = this.chunks.get(key);
            this.scene.remove(mesh);
            mesh.geometry.dispose();
            this.chunks.delete(key);
        }
    }

    regenerateChunk(chunkX, chunkZ) {
        this.unloadChunk(chunkX, chunkZ);
        this.loadChunk(chunkX, chunkZ);
    }

    updateChunks(playerX, playerZ) {
        const { chunkX: playerChunkX, chunkZ: playerChunkZ } = this.worldToChunk(playerX, playerZ);

        // Load chunks in render distance
        for (let x = playerChunkX - this.renderDistance; x <= playerChunkX + this.renderDistance; x++) {
            for (let z = playerChunkZ - this.renderDistance; z <= playerChunkZ + this.renderDistance; z++) {
                this.loadChunk(x, z);
            }
        }

        // Unload far chunks
        const chunksToUnload = [];
        this.chunks.forEach((mesh, key) => {
            const [chunkX, chunkZ] = key.split(',').map(Number);
            const distance = Math.max(Math.abs(chunkX - playerChunkX), Math.abs(chunkZ - playerChunkZ));
            if (distance > this.renderDistance + 1) {
                chunksToUnload.push({ chunkX, chunkZ });
            }
        });

        chunksToUnload.forEach(({ chunkX, chunkZ }) => {
            this.unloadChunk(chunkX, chunkZ);
        });
    }

    raycast(origin, direction, maxDistance = 10) {
        const step = 0.1;
        const pos = origin.clone();
        const dir = direction.clone().normalize();

        for (let i = 0; i < maxDistance / step; i++) {
            pos.add(dir.multiplyScalar(step));

            const x = Math.floor(pos.x);
            const y = Math.floor(pos.y);
            const z = Math.floor(pos.z);

            const blockType = this.getBlock(x, y, z);
            if (isBlockSolid(blockType)) {
                // Find the face that was hit
                const prevPos = pos.clone().sub(dir.clone().multiplyScalar(step));
                return {
                    hit: true,
                    position: { x, y, z },
                    blockType: blockType,
                    normal: this.getHitNormal(prevPos, { x, y, z })
                };
            }
        }

        return { hit: false };
    }

    getHitNormal(fromPos, blockPos) {
        const dx = fromPos.x - blockPos.x - 0.5;
        const dy = fromPos.y - blockPos.y - 0.5;
        const dz = fromPos.z - blockPos.z - 0.5;

        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);
        const absDz = Math.abs(dz);

        if (absDx > absDy && absDx > absDz) {
            return dx > 0 ? { x: 1, y: 0, z: 0 } : { x: -1, y: 0, z: 0 };
        } else if (absDy > absDz) {
            return dy > 0 ? { x: 0, y: 1, z: 0 } : { x: 0, y: -1, z: 0 };
        } else {
            return dz > 0 ? { x: 0, y: 0, z: 1 } : { x: 0, y: 0, z: -1 };
        }
    }
}
