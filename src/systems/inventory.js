// Inventory system
import { ITEMS, ORE_DEFS, ARTEFACT_DEFS } from '../data/gamedata.js';
import { getImage } from '../engine/assets.js';
import * as renderer from '../engine/renderer.js';

export class Inventory {
    constructor(player) {
        this.player = player;
        this.items = []; // { id, count, durability? }
        this.maxSlots = 8;
        this.selectedSlot = 0;
        this.isOpen = false;

        // Start with spade
        this.addItem('spade', 1);
    }

    addItem(id, count = 1) {
        // Stack stackable items
        const def = ITEMS[id];
        if (def && def.stackSize) {
            const existing = this.items.find(i => i.id === id);
            if (existing) {
                existing.count += count;
                return true;
            }
        }

        // Check for ore/artefact (they stack by tileId)
        if (typeof id === 'object' && id.type === 'ore') {
            const existing = this.items.find(i => i.tileId === id.tileId);
            if (existing) {
                existing.count += count;
                return true;
            }
            if (this.items.length >= this.maxSlots) return false;
            this.items.push({ ...id, count });
            return true;
        }

        if (this.items.length >= this.maxSlots) return false;

        const item = { id, count };
        if (def && def.durability) {
            item.durability = def.durability;
        }
        this.items.push(item);
        return true;
    }

    addOre(oreData) {
        const existing = this.items.find(i => i.tileId === oreData.tileId);
        if (existing) {
            existing.count = (existing.count || 0) + 1;
            return true;
        }
        if (this.items.length >= this.maxSlots) return false;
        this.items.push({ ...oreData, count: 1 });
        return true;
    }

    removeItem(index, count = 1) {
        if (index < 0 || index >= this.items.length) return false;
        const item = this.items[index];
        item.count -= count;
        if (item.count <= 0) {
            this.items.splice(index, 1);
            if (this.selectedSlot >= this.items.length && this.selectedSlot > 0) {
                this.selectedSlot--;
            }
        }
        return true;
    }

    getSelectedItem() {
        return this.items[this.selectedSlot] || null;
    }

    getTotalOreValue() {
        let total = 0;
        for (const item of this.items) {
            if (item.value) {
                total += item.value * (item.count || 1);
            }
        }
        return total;
    }

    sellAllOres() {
        let totalValue = 0;
        for (let i = this.items.length - 1; i >= 0; i--) {
            const item = this.items[i];
            if (item.type === 'ore' || item.type === 'artefact') {
                totalValue += item.value * (item.count || 1);
                this.items.splice(i, 1);
            }
        }
        if (this.selectedSlot >= this.items.length && this.selectedSlot > 0) {
            this.selectedSlot = this.items.length - 1;
        }
        return totalValue;
    }

    isFull() {
        return this.items.length >= this.maxSlots;
    }

    draw(screenY) {
        const ctx = renderer.getCtx();
        const slotSize = 52;
        const padding = 4;
        const totalW = this.maxSlots * (slotSize + padding);
        const startX = renderer.getWidth() / 2 - totalW / 2;
        const y = screenY;

        // Background
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(startX - 8, y - 4, totalW + 16, slotSize + 24);
        ctx.strokeStyle = '#c0a060';
        ctx.lineWidth = 2;
        ctx.strokeRect(startX - 8, y - 4, totalW + 16, slotSize + 24);

        for (let i = 0; i < this.maxSlots; i++) {
            const sx = startX + i * (slotSize + padding);

            // Slot background
            ctx.fillStyle = i === this.selectedSlot ? '#4a3a20' : '#1a1a1a';
            ctx.fillRect(sx, y, slotSize, slotSize);
            ctx.strokeStyle = i === this.selectedSlot ? '#ffcc00' : '#444';
            ctx.lineWidth = i === this.selectedSlot ? 2 : 1;
            ctx.strokeRect(sx, y, slotSize, slotSize);

            const item = this.items[i];
            if (item) {
                // Draw item icon
                const iconKey = item.icon || (ITEMS[item.id] ? ITEMS[item.id].icon : null);
                if (iconKey) {
                    const img = getImage(iconKey);
                    if (img) {
                        ctx.drawImage(img, sx + 4, y + 4, slotSize - 8, slotSize - 8);
                    }
                }

                // Count
                if (item.count > 1) {
                    ctx.font = 'bold 10px monospace';
                    ctx.fillStyle = '#000';
                    ctx.fillText(item.count, sx + slotSize - 14, y + slotSize - 3);
                    ctx.fillStyle = '#fff';
                    ctx.fillText(item.count, sx + slotSize - 15, y + slotSize - 4);
                }
            }

            // Slot number
            ctx.font = '9px monospace';
            ctx.fillStyle = '#666';
            ctx.fillText(i + 1, sx + 2, y + 10);
        }
    }
}
