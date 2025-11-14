// Block types and their properties
const BlockType = {
    AIR: 0,
    GRASS: 1,
    DIRT: 2,
    STONE: 3,
    WOOD: 4,
    LEAVES: 5,
    SAND: 6,
    WATER: 7,
    COAL_ORE: 8,
    IRON_ORE: 9,
    GOLD_ORE: 10,
    DIAMOND_ORE: 11,
    BEDROCK: 12,
    PLANKS: 13,
    COBBLESTONE: 14,
    GLASS: 15,
    BRICK: 16,
    SNOW: 17,
    ICE: 18,
    LAVA: 19,
    GRAVEL: 20,
    CLAY: 21,
    CRAFTING_TABLE: 22,
    FURNACE: 23,
    CHEST: 24
};

const BlockInfo = {
    [BlockType.AIR]: { name: 'Air', solid: false, transparent: true, color: 0x000000 },
    [BlockType.GRASS]: { name: 'Grass', solid: true, transparent: false, color: 0x5a8c3f, breakTime: 0.6 },
    [BlockType.DIRT]: { name: 'Dirt', solid: true, transparent: false, color: 0x8b6f47, breakTime: 0.5 },
    [BlockType.STONE]: { name: 'Stone', solid: true, transparent: false, color: 0x7f7f7f, breakTime: 1.5, dropType: BlockType.COBBLESTONE },
    [BlockType.WOOD]: { name: 'Wood', solid: true, transparent: false, color: 0x8b4513, breakTime: 2.0 },
    [BlockType.LEAVES]: { name: 'Leaves', solid: true, transparent: true, color: 0x228b22, breakTime: 0.2 },
    [BlockType.SAND]: { name: 'Sand', solid: true, transparent: false, color: 0xf4a460, breakTime: 0.5, gravity: true },
    [BlockType.WATER]: { name: 'Water', solid: false, transparent: true, color: 0x4169e1, liquid: true },
    [BlockType.COAL_ORE]: { name: 'Coal Ore', solid: true, transparent: false, color: 0x2f2f2f, breakTime: 3.0 },
    [BlockType.IRON_ORE]: { name: 'Iron Ore', solid: true, transparent: false, color: 0xd8af93, breakTime: 3.0 },
    [BlockType.GOLD_ORE]: { name: 'Gold Ore', solid: true, transparent: false, color: 0xffd700, breakTime: 3.0 },
    [BlockType.DIAMOND_ORE]: { name: 'Diamond Ore', solid: true, transparent: false, color: 0x4fc3f7, breakTime: 3.0 },
    [BlockType.BEDROCK]: { name: 'Bedrock', solid: true, transparent: false, color: 0x1a1a1a, breakTime: Infinity },
    [BlockType.PLANKS]: { name: 'Planks', solid: true, transparent: false, color: 0xdaa520, breakTime: 2.0 },
    [BlockType.COBBLESTONE]: { name: 'Cobblestone', solid: true, transparent: false, color: 0x696969, breakTime: 2.0 },
    [BlockType.GLASS]: { name: 'Glass', solid: true, transparent: true, color: 0xadd8e6, breakTime: 0.3 },
    [BlockType.BRICK]: { name: 'Brick', solid: true, transparent: false, color: 0xa0522d, breakTime: 2.0 },
    [BlockType.SNOW]: { name: 'Snow', solid: true, transparent: false, color: 0xfffafa, breakTime: 0.2 },
    [BlockType.ICE]: { name: 'Ice', solid: true, transparent: true, color: 0xb0e0e6, breakTime: 0.5 },
    [BlockType.LAVA]: { name: 'Lava', solid: false, transparent: true, color: 0xff4500, liquid: true, damage: 4 },
    [BlockType.GRAVEL]: { name: 'Gravel', solid: true, transparent: false, color: 0x808080, breakTime: 0.6, gravity: true },
    [BlockType.CLAY]: { name: 'Clay', solid: true, transparent: false, color: 0xa9a9a9, breakTime: 0.6 },
    [BlockType.CRAFTING_TABLE]: { name: 'Crafting Table', solid: true, transparent: false, color: 0x8b4513, breakTime: 2.5 },
    [BlockType.FURNACE]: { name: 'Furnace', solid: true, transparent: false, color: 0x696969, breakTime: 3.5 },
    [BlockType.CHEST]: { name: 'Chest', solid: true, transparent: false, color: 0x8b7355, breakTime: 2.5 }
};

// Item types (tools, weapons, etc.)
const ItemType = {
    // Tools
    WOODEN_PICKAXE: 100,
    STONE_PICKAXE: 101,
    IRON_PICKAXE: 102,
    DIAMOND_PICKAXE: 103,
    WOODEN_AXE: 110,
    STONE_AXE: 111,
    IRON_AXE: 112,
    DIAMOND_AXE: 113,
    WOODEN_SHOVEL: 120,
    STONE_SHOVEL: 121,
    IRON_SHOVEL: 122,
    DIAMOND_SHOVEL: 123,
    WOODEN_SWORD: 130,
    STONE_SWORD: 131,
    IRON_SWORD: 132,
    DIAMOND_SWORD: 133,
    // Resources
    STICK: 200,
    COAL: 201,
    IRON_INGOT: 202,
    GOLD_INGOT: 203,
    DIAMOND: 204,
    // Food
    APPLE: 300,
    BREAD: 301,
    BEEF: 302,
    COOKED_BEEF: 303,
    PORK: 304,
    COOKED_PORK: 305,
    CHICKEN: 306,
    COOKED_CHICKEN: 307
};

const ItemInfo = {
    [ItemType.WOODEN_PICKAXE]: { name: 'Wooden Pickaxe', durability: 59, miningSpeed: 2.0 },
    [ItemType.STONE_PICKAXE]: { name: 'Stone Pickaxe', durability: 131, miningSpeed: 4.0 },
    [ItemType.IRON_PICKAXE]: { name: 'Iron Pickaxe', durability: 250, miningSpeed: 6.0 },
    [ItemType.DIAMOND_PICKAXE]: { name: 'Diamond Pickaxe', durability: 1561, miningSpeed: 8.0 },
    [ItemType.WOODEN_AXE]: { name: 'Wooden Axe', durability: 59, miningSpeed: 2.0 },
    [ItemType.STONE_AXE]: { name: 'Stone Axe', durability: 131, miningSpeed: 4.0 },
    [ItemType.IRON_AXE]: { name: 'Iron Axe', durability: 250, miningSpeed: 6.0 },
    [ItemType.DIAMOND_AXE]: { name: 'Diamond Axe', durability: 1561, miningSpeed: 8.0 },
    [ItemType.WOODEN_SHOVEL]: { name: 'Wooden Shovel', durability: 59, miningSpeed: 2.0 },
    [ItemType.STONE_SHOVEL]: { name: 'Stone Shovel', durability: 131, miningSpeed: 4.0 },
    [ItemType.IRON_SHOVEL]: { name: 'Iron Shovel', durability: 250, miningSpeed: 6.0 },
    [ItemType.DIAMOND_SHOVEL]: { name: 'Diamond Shovel', durability: 1561, miningSpeed: 8.0 },
    [ItemType.WOODEN_SWORD]: { name: 'Wooden Sword', durability: 59, damage: 4 },
    [ItemType.STONE_SWORD]: { name: 'Stone Sword', durability: 131, damage: 5 },
    [ItemType.IRON_SWORD]: { name: 'Iron Sword', durability: 250, damage: 6 },
    [ItemType.DIAMOND_SWORD]: { name: 'Diamond Sword', durability: 1561, damage: 7 },
    [ItemType.STICK]: { name: 'Stick', stackable: true },
    [ItemType.COAL]: { name: 'Coal', stackable: true },
    [ItemType.IRON_INGOT]: { name: 'Iron Ingot', stackable: true },
    [ItemType.GOLD_INGOT]: { name: 'Gold Ingot', stackable: true },
    [ItemType.DIAMOND]: { name: 'Diamond', stackable: true },
    [ItemType.APPLE]: { name: 'Apple', stackable: true, food: 4 },
    [ItemType.BREAD]: { name: 'Bread', stackable: true, food: 5 },
    [ItemType.BEEF]: { name: 'Raw Beef', stackable: true, food: 3 },
    [ItemType.COOKED_BEEF]: { name: 'Steak', stackable: true, food: 8 },
    [ItemType.PORK]: { name: 'Raw Pork', stackable: true, food: 3 },
    [ItemType.COOKED_PORK]: { name: 'Cooked Pork', stackable: true, food: 8 },
    [ItemType.CHICKEN]: { name: 'Raw Chicken', stackable: true, food: 2 },
    [ItemType.COOKED_CHICKEN]: { name: 'Cooked Chicken', stackable: true, food: 6 }
};

function getBlockName(type) {
    return BlockInfo[type]?.name || 'Unknown';
}

function getItemName(type) {
    if (type < 100) {
        return getBlockName(type);
    }
    return ItemInfo[type]?.name || 'Unknown';
}

function isBlockSolid(type) {
    return BlockInfo[type]?.solid || false;
}

function isBlockTransparent(type) {
    return BlockInfo[type]?.transparent || false;
}

function getBlockColor(type) {
    return BlockInfo[type]?.color || 0xffffff;
}
