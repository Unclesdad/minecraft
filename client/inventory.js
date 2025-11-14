// Inventory management
class Inventory {
    constructor() {
        this.items = Array(36).fill(null); // 27 inventory + 9 hotbar
        this.hotbarIndex = 0;
        this.setupUI();
        this.setupControls();
    }

    setupUI() {
        // Setup hotbar
        const hotbar = document.getElementById('hotbar');
        for (let i = 0; i < 9; i++) {
            const slot = document.createElement('div');
            slot.className = 'hotbar-slot';
            slot.id = `hotbar-${i}`;
            if (i === 0) slot.classList.add('active');
            hotbar.appendChild(slot);
        }

        // Setup inventory grid
        const inventoryGrid = document.getElementById('inventory-grid');
        for (let i = 0; i < 36; i++) {
            const slot = document.createElement('div');
            slot.className = 'inventory-slot';
            slot.id = `inv-slot-${i}`;
            inventoryGrid.appendChild(slot);
        }

        this.updateUI();
    }

    setupControls() {
        // Number keys for hotbar selection
        for (let i = 1; i <= 9; i++) {
            document.addEventListener('keydown', (e) => {
                if (e.code === `Digit${i}`) {
                    this.setHotbarIndex(i - 1);
                }
            });
        }

        // Scroll wheel
        document.addEventListener('wheel', (e) => {
            if (e.deltaY > 0) {
                this.setHotbarIndex((this.hotbarIndex + 1) % 9);
            } else {
                this.setHotbarIndex((this.hotbarIndex - 1 + 9) % 9);
            }
        });

        // Inventory toggle
        document.addEventListener('keydown', (e) => {
            if (e.code === 'KeyE') {
                this.toggleInventory();
            }
        });
    }

    setHotbarIndex(index) {
        // Remove active class from all
        for (let i = 0; i < 9; i++) {
            document.getElementById(`hotbar-${i}`).classList.remove('active');
        }

        this.hotbarIndex = index;
        document.getElementById(`hotbar-${this.hotbarIndex}`).classList.add('active');
    }

    toggleInventory() {
        const inventory = document.getElementById('inventory');
        inventory.classList.toggle('visible');
    }

    addItem(type, count = 1) {
        // Try to stack with existing items
        for (let i = 0; i < this.items.length; i++) {
            if (this.items[i] && this.items[i].type === type) {
                const itemInfo = type < 100 ? BlockInfo[type] : ItemInfo[type];
                if (itemInfo && (itemInfo.stackable || type < 100)) {
                    this.items[i].count += count;
                    this.updateUI();
                    return true;
                }
            }
        }

        // Find empty slot
        for (let i = 0; i < this.items.length; i++) {
            if (!this.items[i]) {
                this.items[i] = { type, count, durability: this.getMaxDurability(type) };
                this.updateUI();
                return true;
            }
        }

        return false; // Inventory full
    }

    removeItem(type, count = 1) {
        for (let i = 0; i < this.items.length; i++) {
            if (this.items[i] && this.items[i].type === type) {
                this.items[i].count -= count;
                if (this.items[i].count <= 0) {
                    this.items[i] = null;
                }
                this.updateUI();
                return true;
            }
        }
        return false;
    }

    hasItem(type, count = 1) {
        let total = 0;
        for (let i = 0; i < this.items.length; i++) {
            if (this.items[i] && this.items[i].type === type) {
                total += this.items[i].count;
            }
        }
        return total >= count;
    }

    getSelectedItem() {
        return this.items[this.hotbarIndex];
    }

    damageSelectedItem(amount = 1) {
        const item = this.getSelectedItem();
        if (!item || !item.durability) return;

        item.durability -= amount;
        if (item.durability <= 0) {
            this.items[this.hotbarIndex] = null;
        }
        this.updateUI();
    }

    getMaxDurability(type) {
        if (type < 100) return null;
        return ItemInfo[type]?.durability || null;
    }

    updateUI() {
        // Update hotbar
        for (let i = 0; i < 9; i++) {
            const slot = document.getElementById(`hotbar-${i}`);
            const item = this.items[i];

            if (item) {
                const name = getItemName(item.type);
                slot.innerHTML = `${name.substring(0, 4)}${item.count > 1 ? `<span class="count">${item.count}</span>` : ''}`;
            } else {
                slot.innerHTML = '';
            }
        }

        // Update inventory grid
        for (let i = 0; i < 36; i++) {
            const slot = document.getElementById(`inv-slot-${i}`);
            const item = this.items[i];

            if (item) {
                const name = getItemName(item.type);
                slot.innerHTML = `${name}${item.count > 1 ? ` (${item.count})` : ''}`;
            } else {
                slot.innerHTML = '';
            }
        }
    }

    serialize() {
        return {
            items: this.items,
            hotbarIndex: this.hotbarIndex
        };
    }

    deserialize(data) {
        this.items = data.items || Array(36).fill(null);
        this.hotbarIndex = data.hotbarIndex || 0;
        this.updateUI();
    }
}
