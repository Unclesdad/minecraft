// Entity system for mobs and items
class EntityManager {
    constructor(scene, world) {
        this.scene = scene;
        this.world = world;
        this.entities = new Map();
    }

    createEntity(data) {
        if (this.entities.has(data.id)) {
            this.updateEntity(data);
            return;
        }

        let mesh;
        const geometry = new THREE.BoxGeometry(0.6, 1.8, 0.6);

        // Different colors for different mob types
        let color;
        switch (data.type) {
            case 'zombie':
                color = 0x00aa00;
                break;
            case 'skeleton':
                color = 0xcccccc;
                break;
            case 'creeper':
                color = 0x00ff00;
                break;
            case 'pig':
                color = 0xffc0cb;
                break;
            case 'cow':
                color = 0x8b4513;
                break;
            case 'sheep':
                color = 0xffffff;
                break;
            case 'chicken':
                color = 0xffffff;
                break;
            default:
                color = 0xff0000;
        }

        const material = new THREE.MeshLambertMaterial({ color });
        mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = true;

        mesh.position.set(data.position.x, data.position.y, data.position.z);
        mesh.rotation.y = data.rotation || 0;

        this.scene.add(mesh);
        this.entities.set(data.id, { mesh, data });
    }

    updateEntity(data) {
        if (!this.entities.has(data.id)) {
            this.createEntity(data);
            return;
        }

        const entity = this.entities.get(data.id);
        entity.mesh.position.set(data.position.x, data.position.y, data.position.z);
        entity.mesh.rotation.y = data.rotation || 0;
        entity.data = data;
    }

    removeEntity(id) {
        if (this.entities.has(id)) {
            const entity = this.entities.get(id);
            this.scene.remove(entity.mesh);
            entity.mesh.geometry.dispose();
            entity.mesh.material.dispose();
            this.entities.delete(id);
        }
    }

    updateEntities(entitiesData) {
        // Update or create entities
        entitiesData.forEach(data => {
            this.updateEntity(data);
        });

        // Remove entities that no longer exist
        const currentIds = new Set(entitiesData.map(e => e.id));
        const toRemove = [];
        this.entities.forEach((entity, id) => {
            if (!currentIds.has(id)) {
                toRemove.push(id);
            }
        });
        toRemove.forEach(id => this.removeEntity(id));
    }

    getNearestEntity(position, maxDistance) {
        let nearest = null;
        let nearestDistance = maxDistance;

        this.entities.forEach((entity, id) => {
            const dx = entity.data.position.x - position.x;
            const dy = entity.data.position.y - position.y;
            const dz = entity.data.position.z - position.z;
            const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

            if (distance < nearestDistance) {
                nearest = { id, entity, distance };
                nearestDistance = distance;
            }
        });

        return nearest;
    }

    raycastEntity(origin, direction, maxDistance = 10) {
        const raycaster = new THREE.Raycaster(origin, direction, 0, maxDistance);
        const meshes = Array.from(this.entities.values()).map(e => e.mesh);
        const intersects = raycaster.intersectObjects(meshes);

        if (intersects.length > 0) {
            // Find entity ID from mesh
            for (const [id, entity] of this.entities.entries()) {
                if (entity.mesh === intersects[0].object) {
                    return { hit: true, id, entity: entity.data, distance: intersects[0].distance };
                }
            }
        }

        return { hit: false };
    }

    clear() {
        this.entities.forEach((entity, id) => {
            this.removeEntity(id);
        });
    }
}
