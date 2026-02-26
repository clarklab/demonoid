// Shop system
import { ITEMS, SHOP_ITEMS } from '../data/gamedata.js';
import { getImage } from '../engine/assets.js';
import * as renderer from '../engine/renderer.js';
import * as input from '../engine/input.js';

export class ShopSystem {
    constructor() {
        this.isOpen = false;
        this.selectedIndex = 0;
        this.category = 'tools';
        this.categories = ['tools', 'equip', 'supply', 'upgrade'];
        this.categoryNames = { tools: 'Tools', equip: 'Equipment', supply: 'Supplies', upgrade: 'Upgrades' };
        this.message = '';
        this.messageTimer = 0;
    }

    open() {
        this.isOpen = true;
        this.selectedIndex = 0;
    }

    close() {
        this.isOpen = false;
    }

    getFilteredItems() {
        return SHOP_ITEMS.filter(i => i.category === this.category);
    }

    update(dt, player, inventory) {
        if (!this.isOpen) return;

        if (this.messageTimer > 0) this.messageTimer -= dt;

        const items = this.getFilteredItems();

        if (input.wasPressed('up')) {
            this.selectedIndex = Math.max(0, this.selectedIndex - 1);
        }
        if (input.wasPressed('down')) {
            this.selectedIndex = Math.min(items.length - 1, this.selectedIndex + 1);
        }
        if (input.wasPressed('left')) {
            const idx = this.categories.indexOf(this.category);
            this.category = this.categories[(idx - 1 + this.categories.length) % this.categories.length];
            this.selectedIndex = 0;
        }
        if (input.wasPressed('right')) {
            const idx = this.categories.indexOf(this.category);
            this.category = this.categories[(idx + 1) % this.categories.length];
            this.selectedIndex = 0;
        }

        // Buy
        if (input.wasPressed('interact') || input.wasPressed('action')) {
            const shopItem = items[this.selectedIndex];
            if (shopItem) {
                this.buyItem(shopItem, player, inventory);
            }
        }

        if (input.wasPressed('escape')) {
            this.close();
        }
    }

    buyItem(shopItem, player, inventory) {
        const price = shopItem.price;

        if (shopItem.id === 'bagslot') {
            if (player.money >= price) {
                player.money -= price;
                inventory.maxSlots++;
                this.message = `Bag expanded to ${inventory.maxSlots} slots!`;
                this.messageTimer = 2;
            } else {
                this.message = 'Not enough money!';
                this.messageTimer = 2;
            }
            return;
        }

        const itemDef = ITEMS[shopItem.id];
        if (!itemDef) return;

        if (player.money < price) {
            this.message = 'Not enough money!';
            this.messageTimer = 2;
            return;
        }

        // Equipment goes directly to player
        if (itemDef.type === 'equipment') {
            player.money -= price;
            if (shopItem.id === 'jetpack') {
                player.hasJetpack = true;
                player.jetpackFuel = 100;
            } else if (shopItem.id === 'boots') {
                player.hasBoots = true;
            } else if (shopItem.id === 'altimeter') {
                player.hasAltimeter = true;
            }
            this.message = `Bought ${itemDef.name}!`;
            this.messageTimer = 2;
            return;
        }

        // Tools
        if (itemDef.type === 'tool' || itemDef.type === 'weapon') {
            player.money -= price;
            player.toolDurability[shopItem.id] = itemDef.durability;
            if (!player.equippedTool || player.equippedTool === 'spade') {
                player.equippedTool = shopItem.id;
            }
            this.message = `Bought ${itemDef.name}!`;
            this.messageTimer = 2;
            return;
        }

        // Consumables / placeables
        if (inventory.isFull()) {
            this.message = 'Inventory full!';
            this.messageTimer = 2;
            return;
        }

        player.money -= price;
        inventory.addItem(shopItem.id, itemDef.stackSize || 1);
        this.message = `Bought ${itemDef.name}!`;
        this.messageTimer = 2;
    }

    draw(player) {
        if (!this.isOpen) return;

        const ctx = renderer.getCtx();
        const w = renderer.getWidth();
        const h = renderer.getHeight();

        // Overlay
        ctx.fillStyle = 'rgba(0,0,0,0.85)';
        ctx.fillRect(0, 0, w, h);

        // Shop background
        const bgImg = getImage('background_shop');
        if (bgImg) {
            const bw = Math.min(w * 0.9, 600);
            const bh = Math.min(h * 0.85, 500);
            const bx = w / 2 - bw / 2;
            const by = h / 2 - bh / 2;
            ctx.drawImage(bgImg, bx, by, bw, bh);
        }

        // Title
        renderer.drawText('SHOP', w / 2, 50, '#c0a060', 24, 'center');

        // Money display
        const moneyImg = getImage('sym_money');
        if (moneyImg) {
            ctx.drawImage(moneyImg, w / 2 - 80, 60, 20, 20);
        }
        renderer.drawText(`$${player.money}`, w / 2 - 55, 76, '#ffcc00', 16);

        // Categories
        const catY = 95;
        for (let i = 0; i < this.categories.length; i++) {
            const cat = this.categories[i];
            const catX = w / 2 - 180 + i * 100;
            const selected = cat === this.category;
            renderer.drawText(
                this.categoryNames[cat],
                catX, catY,
                selected ? '#ffcc00' : '#888',
                selected ? 14 : 12
            );
            if (selected) {
                ctx.fillStyle = '#ffcc00';
                ctx.fillRect(catX - 2, catY + 3, 80, 2);
            }
        }

        // Items list
        const items = this.getFilteredItems();
        const listY = 120;
        const itemH = 44;

        for (let i = 0; i < items.length; i++) {
            const shopItem = items[i];
            const itemDef = ITEMS[shopItem.id];
            const y = listY + i * itemH;
            const selected = i === this.selectedIndex;

            // Slot bg
            const slotColor = selected ? 'rgba(255,200,0,0.2)' : 'rgba(0,0,0,0.3)';
            ctx.fillStyle = slotColor;
            ctx.fillRect(w / 2 - 180, y, 360, itemH - 4);
            if (selected) {
                ctx.strokeStyle = '#ffcc00';
                ctx.lineWidth = 2;
                ctx.strokeRect(w / 2 - 180, y, 360, itemH - 4);
            }

            // Icon
            const iconKey = itemDef ? itemDef.icon : null;
            if (iconKey) {
                const img = getImage(iconKey);
                if (img) {
                    ctx.drawImage(img, w / 2 - 170, y + 4, 32, 32);
                }
            }

            // Name
            const name = itemDef ? itemDef.name : shopItem.id;
            const affordable = player.money >= shopItem.price;
            renderer.drawText(name, w / 2 - 130, y + 24, affordable ? '#fff' : '#666', 13);

            // Price
            renderer.drawText(`$${shopItem.price}`, w / 2 + 120, y + 24, affordable ? '#ffcc00' : '#663300', 13, 'right');
        }

        // Message
        if (this.messageTimer > 0) {
            renderer.drawText(this.message, w / 2, h - 80, '#44ff44', 16, 'center');
        }

        // Controls hint
        renderer.drawText(
            input.isTouchActive()
                ? 'D-pad: Browse  |  Tap: Buy'
                : '[Arrow keys] Browse  [E/Enter] Buy  [Esc] Close',
            w / 2, h - 40, '#666', 11, 'center'
        );
    }
}
