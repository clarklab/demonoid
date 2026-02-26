// Tile grid data structure and rendering
import { TILE, TILE_PROPS, ORE_DEFS, ARTEFACT_DEFS, TILE_SIZE, MINE_WIDTH, MINE_DEPTH } from '../data/gamedata.js';
import { getImage } from '../engine/assets.js';
import * as renderer from '../engine/renderer.js';

export class TileMap {
    constructor() {
        this.width = MINE_WIDTH;
        this.depth = MINE_DEPTH;
        this.surfaceHeight = 10; // rows of surface above the mine
        this.totalHeight = this.surfaceHeight + this.depth;
        // Main tile data: typed array for memory efficiency
        this.tiles = new Uint16Array(this.width * this.totalHeight);
        // Per-tile variant index (which sprite variant to use)
        this.variants = new Uint8Array(this.width * this.totalHeight);
        // Tile HP remaining (for mining)
        this.tileHP = new Uint8Array(this.width * this.totalHeight);
        // Revealed tiles (fog of war)
        this.revealed = new Uint8Array(this.width * this.totalHeight);
        // Player-placed objects
        this.placedObjects = [];
    }

    idx(x, y) {
        return y * this.width + x;
    }

    getTile(x, y) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.totalHeight) return TILE.BORDER;
        return this.tiles[this.idx(x, y)];
    }

    setTile(x, y, type) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.totalHeight) return;
        this.tiles[this.idx(x, y)] = type;
        if (type !== TILE.EMPTY) {
            const props = TILE_PROPS[type];
            this.tileHP[this.idx(x, y)] = props ? (props.hardness === Infinity ? 255 : props.hardness) : 1;
        } else {
            this.tileHP[this.idx(x, y)] = 0;
        }
    }

    getHP(x, y) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.totalHeight) return 255;
        return this.tileHP[this.idx(x, y)];
    }

    setHP(x, y, hp) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.totalHeight) return;
        this.tileHP[this.idx(x, y)] = hp;
    }

    isSolid(x, y) {
        const tile = this.getTile(x, y);
        if (tile === TILE.EMPTY) return false;
        const props = TILE_PROPS[tile];
        if (props && props.solid === false) return false;
        if (tile >= 100 && tile < 200) return true; // Ores are solid
        if (tile >= 200) return true; // Artefacts are solid
        if (tile === TILE.EARTH || tile === TILE.STONE || tile === TILE.ROCK ||
            tile === TILE.WALL || tile === TILE.BORDER || tile === TILE.DUNGEON ||
            tile === TILE.SURFACE_GRASS || tile === TILE.SURFACE_SOIL ||
            tile === TILE.SPIDER_NEST || tile === TILE.BRIDGE) return true;
        return false;
    }

    isLadder(x, y) {
        return this.getTile(x, y) === TILE.LADDER;
    }

    isLava(x, y) {
        return this.getTile(x, y) === TILE.LAVA;
    }

    isWeb(x, y) {
        return this.getTile(x, y) === TILE.SPIDER_WEB;
    }

    isLift(x, y) {
        return this.getTile(x, y) === TILE.LIFT;
    }

    reveal(cx, cy, radius) {
        const r = Math.ceil(radius);
        for (let dy = -r; dy <= r; dy++) {
            for (let dx = -r; dx <= r; dx++) {
                if (dx * dx + dy * dy <= radius * radius) {
                    const tx = cx + dx;
                    const ty = cy + dy;
                    if (tx >= 0 && tx < this.width && ty >= 0 && ty < this.totalHeight) {
                        this.revealed[this.idx(tx, ty)] = 1;
                    }
                }
            }
        }
    }

    isRevealed(x, y) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.totalHeight) return false;
        return this.revealed[this.idx(x, y)] === 1;
    }

    depthToMeters(tileY) {
        return Math.max(0, (tileY - this.surfaceHeight) * (TILE_SIZE / 64));
    }

    getTileSprite(x, y) {
        const tile = this.getTile(x, y);
        if (tile === TILE.EMPTY) return null;

        // Ore tiles
        if (tile >= 100 && tile < 200) {
            const oreDef = ORE_DEFS[tile];
            return oreDef ? oreDef.sprite : null;
        }

        // Artefact tiles
        if (tile >= 200) {
            const artDef = ARTEFACT_DEFS[tile];
            return artDef ? artDef.sprite : null;
        }

        const props = TILE_PROPS[tile];
        if (!props || !props.sprites) return null;

        const variant = this.variants[this.idx(x, y)] % props.sprites.length;
        return props.sprites[variant];
    }

    draw(camera, lightingSystem) {
        const w = renderer.getWidth();
        const h = renderer.getHeight();
        const shakeOff = renderer.getShakeOffset();

        // Calculate visible tile range
        const startX = Math.floor((camera.x - w / 2) / TILE_SIZE) - 1;
        const startY = Math.floor((camera.y - h / 2) / TILE_SIZE) - 1;
        const endX = Math.ceil((camera.x + w / 2) / TILE_SIZE) + 1;
        const endY = Math.ceil((camera.y + h / 2) / TILE_SIZE) + 1;

        const ctx = renderer.getCtx();

        for (let ty = Math.max(0, startY); ty <= Math.min(this.totalHeight - 1, endY); ty++) {
            for (let tx = Math.max(0, startX); tx <= Math.min(this.width - 1, endX); tx++) {
                const screenX = tx * TILE_SIZE - camera.x + w / 2 + shakeOff.x;
                const screenY = ty * TILE_SIZE - camera.y + h / 2 + shakeOff.y;

                const tile = this.getTile(tx, ty);

                // Underground fog of war
                if (ty >= this.surfaceHeight && !this.isRevealed(tx, ty)) {
                    const shadowImg = getImage('pxy-shadow');
                    if (shadowImg) {
                        ctx.drawImage(shadowImg, screenX, screenY, TILE_SIZE, TILE_SIZE);
                    } else {
                        ctx.fillStyle = '#0a0a0a';
                        ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
                    }
                    continue;
                }

                if (tile === TILE.EMPTY) continue;

                const spriteKey = this.getTileSprite(tx, ty);
                if (!spriteKey) continue;

                // Lava animation
                if (tile === TILE.LAVA) {
                    const props = TILE_PROPS[TILE.LAVA];
                    const frame = Math.floor(Date.now() / 500) % props.sprites.length;
                    const lavaImg = getImage(props.sprites[frame]);
                    if (lavaImg) {
                        ctx.drawImage(lavaImg, screenX, screenY, TILE_SIZE, TILE_SIZE);
                        // Glow effect
                        ctx.fillStyle = `rgba(255, 100, 0, ${0.1 + Math.sin(Date.now() / 300) * 0.05})`;
                        ctx.fillRect(screenX - 2, screenY - 2, TILE_SIZE + 4, TILE_SIZE + 4);
                    }
                    continue;
                }

                const img = getImage(spriteKey);
                if (img) {
                    ctx.drawImage(img, screenX, screenY, TILE_SIZE, TILE_SIZE);
                }

                // Draw mining damage overlay
                if (this.isSolid(tx, ty)) {
                    const maxHP = TILE_PROPS[tile] ? TILE_PROPS[tile].hardness : 1;
                    const hp = this.getHP(tx, ty);
                    if (maxHP !== Infinity && hp < maxHP && hp > 0) {
                        const ratio = hp / maxHP;
                        let dmgKey;
                        if (ratio > 0.75) dmgKey = 'r-tile_damage1';
                        else if (ratio > 0.5) dmgKey = 'r-tile_damage2';
                        else if (ratio > 0.25) dmgKey = 'r-tile_damage3';
                        else dmgKey = 'r-tile_damage4';
                        const dmgImg = getImage(dmgKey);
                        if (dmgImg) {
                            ctx.globalAlpha = 0.7;
                            ctx.drawImage(dmgImg, screenX, screenY, TILE_SIZE, TILE_SIZE);
                            ctx.globalAlpha = 1;
                        }
                    }
                }

                // Dimming for revealed but out-of-light tiles (simple version)
                if (ty >= this.surfaceHeight && lightingSystem) {
                    const lightLevel = lightingSystem.getLightAt(tx, ty);
                    if (lightLevel < 1) {
                        ctx.fillStyle = `rgba(0,0,0,${1 - lightLevel})`;
                        ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
                    }
                }
            }
        }
    }
}
