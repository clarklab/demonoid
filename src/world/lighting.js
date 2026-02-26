// Fog of war and lighting system
import { TILE, TILE_PROPS, TILE_SIZE } from '../data/gamedata.js';

export class LightingSystem {
    constructor(tilemap) {
        this.tilemap = tilemap;
        this.lightMap = new Float32Array(tilemap.width * tilemap.totalHeight);
        this.playerLightRadius = 4;
        this.lightSources = []; // { x, y, radius }
    }

    update(playerTileX, playerTileY) {
        // Only update light map near the player for performance
        const range = 20;
        const minX = Math.max(0, playerTileX - range);
        const maxX = Math.min(this.tilemap.width - 1, playerTileX + range);
        const minY = Math.max(0, playerTileY - range);
        const maxY = Math.min(this.tilemap.totalHeight - 1, playerTileY + range);

        // Reset visible area
        for (let y = minY; y <= maxY; y++) {
            for (let x = minX; x <= maxX; x++) {
                this.lightMap[y * this.tilemap.width + x] = 0;
            }
        }

        // Player light
        this.applyLight(playerTileX, playerTileY, this.playerLightRadius);

        // Scan nearby tiles for lamps
        for (let y = minY; y <= maxY; y++) {
            for (let x = minX; x <= maxX; x++) {
                if (this.tilemap.getTile(x, y) === TILE.LAMP) {
                    this.applyLight(x, y, 3);
                }
            }
        }

        // Light sources from placed lamps
        for (const src of this.lightSources) {
            if (src.x >= minX - 5 && src.x <= maxX + 5 && src.y >= minY - 5 && src.y <= maxY + 5) {
                this.applyLight(src.x, src.y, src.radius);
            }
        }

        // Surface is always lit
        for (let y = 0; y < this.tilemap.surfaceHeight + 2; y++) {
            for (let x = 0; x < this.tilemap.width; x++) {
                this.lightMap[y * this.tilemap.width + x] = 1;
            }
        }
    }

    applyLight(cx, cy, radius) {
        const r = Math.ceil(radius);
        for (let dy = -r; dy <= r; dy++) {
            for (let dx = -r; dx <= r; dx++) {
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist <= radius) {
                    const tx = cx + dx;
                    const ty = cy + dy;
                    if (tx >= 0 && tx < this.tilemap.width && ty >= 0 && ty < this.tilemap.totalHeight) {
                        const intensity = 1 - (dist / radius);
                        const idx = ty * this.tilemap.width + tx;
                        this.lightMap[idx] = Math.min(1, this.lightMap[idx] + intensity);
                    }
                }
            }
        }
    }

    getLightAt(x, y) {
        if (x < 0 || x >= this.tilemap.width || y < 0 || y >= this.tilemap.totalHeight) return 0;
        return this.lightMap[y * this.tilemap.width + x];
    }

    addLightSource(x, y, radius) {
        this.lightSources.push({ x, y, radius });
    }

    removeLightSource(x, y) {
        this.lightSources = this.lightSources.filter(s => s.x !== x || s.y !== y);
    }
}
