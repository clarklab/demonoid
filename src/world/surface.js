// Surface hub world
import { TILE_SIZE } from '../data/gamedata.js';
import { getImage } from '../engine/assets.js';
import * as renderer from '../engine/renderer.js';

// Surface building definitions
const BUILDINGS = [
    { id: 'home',      x: 3,  sprite: 'lb-r-home',      name: 'Home',          interactable: true, width: 3, height: 3 },
    { id: 'air',       x: 7,  sprite: 'lb-r-air',        name: 'Air Station',   interactable: true, width: 2, height: 3 },
    { id: 'shop',      x: 10, sprite: 'lb-r-shop',       name: 'Shop',          interactable: true, width: 3, height: 3 },
    { id: 'orders',    x: 14, sprite: 'lb-r-orders',     name: 'Orders',        interactable: true, width: 3, height: 3 },
    { id: 'garage',    x: 18, sprite: 'lb-r-garage',     name: 'Garage',        interactable: true, width: 3, height: 3 },
    { id: 'mine',      x: 23, sprite: 'lb-r-mine',       name: 'Mine Entrance', interactable: true, width: 4, height: 4 },
    { id: 'generator', x: 28, sprite: 'lb-r-generator',  name: 'Generator',     interactable: true, width: 2, height: 3 },
];

// NPC positions
const SURFACE_NPCS = [
    { id: 'dwarf',   x: 22, sprite: 'lb-r-dwarfmain',  name: 'Dwarf Foreman' },
    { id: 'mary',    x: 15, sprite: 'lb-r-mary_stand',  name: 'Mary' },
    { id: 'hen',     x: 8,  sprite: 'r-cb-hen_stand_a', name: 'Hen' },
    { id: 'chick',   x: 9,  sprite: 'r-cb-chick_stand_a', name: 'Chick' },
];

// Decorations
const DECORATIONS = [
    { x: 1,  sprite: 'lb-r-tree2', width: 2, height: 3 },
    { x: 32, sprite: 'lb-r-palm',  width: 2, height: 3 },
    { x: 35, sprite: 'lb-r-tree2', width: 2, height: 3 },
];

export class SurfaceWorld {
    constructor(tilemap) {
        this.tilemap = tilemap;
        this.buildings = BUILDINGS;
        this.npcs = SURFACE_NPCS;
        this.decorations = DECORATIONS;
        this.surfaceY = tilemap.surfaceHeight;

        // NPC animation
        this.npcAnimTimers = {};
        this.npcs.forEach(n => {
            this.npcAnimTimers[n.id] = { frame: 0, timer: 0 };
        });

        // Mine wheel rotation
        this.wheelAngle = 0;

        // Bird ambient
        this.birds = [];
        for (let i = 0; i < 3; i++) {
            this.birds.push({
                x: Math.random() * 3000,
                y: 30 + Math.random() * 80,
                speed: 1 + Math.random() * 2,
                frame: 0,
                timer: 0,
            });
        }
    }

    update(dt) {
        this.wheelAngle += dt * 2;

        // Update birds
        for (const bird of this.birds) {
            bird.x += bird.speed;
            bird.timer += dt;
            if (bird.timer > 0.3) {
                bird.timer = 0;
                bird.frame = (bird.frame + 1) % 2;
            }
            if (bird.x > 3000) bird.x = -50;
        }

        // NPC idle animations
        for (const npc of this.npcs) {
            const anim = this.npcAnimTimers[npc.id];
            anim.timer += dt;
            if (anim.timer > 0.5) {
                anim.timer = 0;
                anim.frame = (anim.frame + 1) % 2;
            }
        }
    }

    draw(camera) {
        const w = renderer.getWidth();
        const h = renderer.getHeight();
        const shakeOff = renderer.getShakeOffset();
        const ctx = renderer.getCtx();

        // Draw buildings
        for (const bld of this.buildings) {
            const img = getImage(bld.sprite);
            if (!img) continue;

            const screenX = bld.x * TILE_SIZE - camera.x + w / 2 + shakeOff.x;
            const screenY = (this.surfaceY - bld.height) * TILE_SIZE - camera.y + h / 2 + shakeOff.y;
            const bw = bld.width * TILE_SIZE;
            const bh = bld.height * TILE_SIZE;

            ctx.drawImage(img, screenX, screenY, bw, bh);

            // Building name
            renderer.drawText(bld.name, screenX + bw / 2, screenY - 6, '#c0a060', 10, 'center');
        }

        // Draw mine wheel
        const mineBuilding = this.buildings.find(b => b.id === 'mine');
        if (mineBuilding) {
            const wheelImg = getImage('mine_wheel');
            if (wheelImg) {
                const wx = mineBuilding.x * TILE_SIZE + TILE_SIZE * 1.5 - camera.x + w / 2 + shakeOff.x;
                const wy = (this.surfaceY - mineBuilding.height) * TILE_SIZE - camera.y + h / 2 + shakeOff.y + 10;
                ctx.save();
                ctx.translate(wx, wy);
                ctx.rotate(this.wheelAngle);
                ctx.drawImage(wheelImg, -24, -24, 48, 48);
                ctx.restore();
            }
        }

        // Draw decorations
        for (const deco of this.decorations) {
            const img = getImage(deco.sprite);
            if (!img) continue;
            const screenX = deco.x * TILE_SIZE - camera.x + w / 2 + shakeOff.x;
            const screenY = (this.surfaceY - deco.height) * TILE_SIZE - camera.y + h / 2 + shakeOff.y;
            ctx.drawImage(img, screenX, screenY, deco.width * TILE_SIZE, deco.height * TILE_SIZE);
        }

        // Draw NPCs
        for (const npc of this.npcs) {
            const anim = this.npcAnimTimers[npc.id];
            let spriteKey = npc.sprite;

            // Alternate sprites for animation
            if (npc.id === 'hen') {
                spriteKey = anim.frame === 0 ? 'r-cb-hen_stand_a' : 'r-cb-hen_stand_b';
            } else if (npc.id === 'chick') {
                spriteKey = anim.frame === 0 ? 'r-cb-chick_stand_a' : 'r-cb-chick_stand_b';
            }

            const img = getImage(spriteKey);
            if (!img) continue;
            const screenX = npc.x * TILE_SIZE - camera.x + w / 2 + shakeOff.x;
            const screenY = (this.surfaceY - 1) * TILE_SIZE - camera.y + h / 2 + shakeOff.y;
            const npcH = npc.id === 'hen' || npc.id === 'chick' ? 32 : TILE_SIZE;
            const npcW = npc.id === 'hen' || npc.id === 'chick' ? 32 : 48;
            ctx.drawImage(img, screenX, screenY - npcH + 16, npcW, npcH);
        }

        // Draw birds
        for (const bird of this.birds) {
            const birdKey = bird.frame === 0 ? 'bird_one_1' : 'bird_one_2';
            const img = getImage(birdKey);
            if (!img) continue;
            const screenX = bird.x - camera.x * 0.3 + shakeOff.x;
            const screenY = bird.y + shakeOff.y;
            ctx.drawImage(img, screenX, screenY, 24, 16);
        }
    }

    getBuildingAt(playerX, playerY) {
        const tileX = Math.floor(playerX / TILE_SIZE);
        for (const bld of this.buildings) {
            if (tileX >= bld.x && tileX < bld.x + bld.width && bld.interactable) {
                return bld;
            }
        }
        return null;
    }

    getNPCAt(playerX, playerY) {
        const tileX = Math.floor(playerX / TILE_SIZE);
        for (const npc of this.npcs) {
            if (Math.abs(tileX - npc.x) <= 1) {
                return npc;
            }
        }
        return null;
    }
}
