// Crafting system with recipes
class CraftingSystem {
    constructor(inventory) {
        this.inventory = inventory;
        this.recipes = this.initializeRecipes();
        this.setupUI();
    }

    initializeRecipes() {
        return [
            // Tools - Wooden
            {
                result: { type: ItemType.WOODEN_PICKAXE, count: 1 },
                pattern: [
                    [BlockType.PLANKS, BlockType.PLANKS, BlockType.PLANKS],
                    [null, ItemType.STICK, null],
                    [null, ItemType.STICK, null]
                ]
            },
            {
                result: { type: ItemType.WOODEN_AXE, count: 1 },
                pattern: [
                    [BlockType.PLANKS, BlockType.PLANKS, null],
                    [BlockType.PLANKS, ItemType.STICK, null],
                    [null, ItemType.STICK, null]
                ]
            },
            {
                result: { type: ItemType.WOODEN_SHOVEL, count: 1 },
                pattern: [
                    [null, BlockType.PLANKS, null],
                    [null, ItemType.STICK, null],
                    [null, ItemType.STICK, null]
                ]
            },
            {
                result: { type: ItemType.WOODEN_SWORD, count: 1 },
                pattern: [
                    [null, BlockType.PLANKS, null],
                    [null, BlockType.PLANKS, null],
                    [null, ItemType.STICK, null]
                ]
            },

            // Tools - Stone
            {
                result: { type: ItemType.STONE_PICKAXE, count: 1 },
                pattern: [
                    [BlockType.COBBLESTONE, BlockType.COBBLESTONE, BlockType.COBBLESTONE],
                    [null, ItemType.STICK, null],
                    [null, ItemType.STICK, null]
                ]
            },
            {
                result: { type: ItemType.STONE_AXE, count: 1 },
                pattern: [
                    [BlockType.COBBLESTONE, BlockType.COBBLESTONE, null],
                    [BlockType.COBBLESTONE, ItemType.STICK, null],
                    [null, ItemType.STICK, null]
                ]
            },
            {
                result: { type: ItemType.STONE_SHOVEL, count: 1 },
                pattern: [
                    [null, BlockType.COBBLESTONE, null],
                    [null, ItemType.STICK, null],
                    [null, ItemType.STICK, null]
                ]
            },
            {
                result: { type: ItemType.STONE_SWORD, count: 1 },
                pattern: [
                    [null, BlockType.COBBLESTONE, null],
                    [null, BlockType.COBBLESTONE, null],
                    [null, ItemType.STICK, null]
                ]
            },

            // Tools - Iron
            {
                result: { type: ItemType.IRON_PICKAXE, count: 1 },
                pattern: [
                    [ItemType.IRON_INGOT, ItemType.IRON_INGOT, ItemType.IRON_INGOT],
                    [null, ItemType.STICK, null],
                    [null, ItemType.STICK, null]
                ]
            },
            {
                result: { type: ItemType.IRON_AXE, count: 1 },
                pattern: [
                    [ItemType.IRON_INGOT, ItemType.IRON_INGOT, null],
                    [ItemType.IRON_INGOT, ItemType.STICK, null],
                    [null, ItemType.STICK, null]
                ]
            },

            // Basic items
            {
                result: { type: BlockType.PLANKS, count: 4 },
                pattern: [
                    [BlockType.WOOD, null, null],
                    [null, null, null],
                    [null, null, null]
                ]
            },
            {
                result: { type: ItemType.STICK, count: 4 },
                pattern: [
                    [BlockType.PLANKS, null, null],
                    [BlockType.PLANKS, null, null],
                    [null, null, null]
                ]
            },
            {
                result: { type: BlockType.CRAFTING_TABLE, count: 1 },
                pattern: [
                    [BlockType.PLANKS, BlockType.PLANKS, null],
                    [BlockType.PLANKS, BlockType.PLANKS, null],
                    [null, null, null]
                ]
            },
            {
                result: { type: BlockType.CHEST, count: 1 },
                pattern: [
                    [BlockType.PLANKS, BlockType.PLANKS, BlockType.PLANKS],
                    [BlockType.PLANKS, null, BlockType.PLANKS],
                    [BlockType.PLANKS, BlockType.PLANKS, BlockType.PLANKS]
                ]
            },
            {
                result: { type: BlockType.FURNACE, count: 1 },
                pattern: [
                    [BlockType.COBBLESTONE, BlockType.COBBLESTONE, BlockType.COBBLESTONE],
                    [BlockType.COBBLESTONE, null, BlockType.COBBLESTONE],
                    [BlockType.COBBLESTONE, BlockType.COBBLESTONE, BlockType.COBBLESTONE]
                ]
            },

            // Food
            {
                result: { type: ItemType.BREAD, count: 1 },
                pattern: [
                    [null, null, null],
                    [null, null, null],
                    [null, null, null]
                ],
                // Simplified - would need wheat
            }
        ];
    }

    setupUI() {
        document.addEventListener('keydown', (e) => {
            if (e.code === 'KeyC') {
                this.toggleCrafting();
            }
        });
    }

    toggleCrafting() {
        const crafting = document.getElementById('crafting');
        crafting.classList.toggle('visible');
    }

    canCraft(recipe) {
        const required = new Map();

        // Count required items
        for (const row of recipe.pattern) {
            for (const item of row) {
                if (item !== null) {
                    required.set(item, (required.get(item) || 0) + 1);
                }
            }
        }

        // Check if player has all required items
        for (const [type, count] of required.entries()) {
            if (!this.inventory.hasItem(type, count)) {
                return false;
            }
        }

        return true;
    }

    craft(recipeIndex) {
        const recipe = this.recipes[recipeIndex];
        if (!recipe || !this.canCraft(recipe)) {
            return false;
        }

        // Remove required items
        const required = new Map();
        for (const row of recipe.pattern) {
            for (const item of row) {
                if (item !== null) {
                    required.set(item, (required.get(item) || 0) + 1);
                }
            }
        }

        for (const [type, count] of required.entries()) {
            this.inventory.removeItem(type, count);
        }

        // Add result
        this.inventory.addItem(recipe.result.type, recipe.result.count);

        return true;
    }

    getAvailableRecipes() {
        return this.recipes.filter(recipe => this.canCraft(recipe));
    }
}
