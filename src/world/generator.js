// Procedural mine generation
import { TILE, TILE_PROPS, ORE_DEFS, TILE_SIZE, MINE_WIDTH, MINE_DEPTH } from '../data/gamedata.js';

// Seeded RNG
class SeededRandom {
    constructor(seed) {
        this.seed = seed;
    }
    next() {
        this.seed = (this.seed * 1664525 + 1013904223) & 0xFFFFFFFF;
        return (this.seed >>> 0) / 0xFFFFFFFF;
    }
    nextInt(min, max) {
        return Math.floor(this.next() * (max - min + 1)) + min;
    }
}

export function generateMine(tilemap, seed = Date.now()) {
    const rng = new SeededRandom(seed);
    const w = tilemap.width;
    const surfH = tilemap.surfaceHeight;
    const totalH = tilemap.totalHeight;

    // 1. Fill surface with grass and soil
    for (let y = 0; y < surfH; y++) {
        for (let x = 0; x < w; x++) {
            if (y === surfH - 1) {
                tilemap.setTile(x, y, TILE.SURFACE_GRASS);
                tilemap.variants[tilemap.idx(x, y)] = rng.nextInt(0, 2);
            } else if (y >= surfH - 3) {
                tilemap.setTile(x, y, TILE.SURFACE_SOIL);
                tilemap.variants[tilemap.idx(x, y)] = rng.nextInt(0, 2);
            } else {
                tilemap.setTile(x, y, TILE.EMPTY);
            }
        }
    }

    // 2. Fill underground with earth
    for (let y = surfH; y < totalH; y++) {
        for (let x = 0; x < w; x++) {
            tilemap.setTile(x, y, TILE.EARTH);
            tilemap.variants[tilemap.idx(x, y)] = rng.nextInt(0, 9);
        }
    }

    // 3. Left and right borders
    for (let y = 0; y < totalH; y++) {
        tilemap.setTile(0, y, TILE.BORDER);
        tilemap.setTile(w - 1, y, TILE.BORDER);
    }
    // Bottom border
    for (let x = 0; x < w; x++) {
        tilemap.setTile(x, totalH - 1, TILE.BORDER);
        tilemap.setTile(x, totalH - 2, TILE.BORDER);
    }

    // 4. Carve starting shaft (3 tiles wide)
    const shaftX = Math.floor(w / 2) - 1;
    for (let y = surfH; y < surfH + 15; y++) {
        for (let dx = 0; dx < 3; dx++) {
            tilemap.setTile(shaftX + dx, y, TILE.EMPTY);
        }
    }
    // Place ladders in the starting shaft
    for (let y = surfH; y < surfH + 14; y++) {
        tilemap.setTile(shaftX, y, TILE.LADDER);
    }

    // 5. Place stone/rock clusters with depth-increasing density
    for (let y = surfH + 5; y < totalH - 2; y++) {
        const depthRatio = (y - surfH) / MINE_DEPTH;
        for (let x = 1; x < w - 1; x++) {
            if (tilemap.getTile(x, y) !== TILE.EARTH) continue;
            const stoneChance = 0.02 + depthRatio * 0.06;
            if (rng.next() < stoneChance) {
                tilemap.setTile(x, y, TILE.STONE);
                tilemap.variants[tilemap.idx(x, y)] = rng.nextInt(0, 0);
            }
            const rockChance = depthRatio * 0.03;
            if (rng.next() < rockChance) {
                tilemap.setTile(x, y, TILE.ROCK);
                tilemap.variants[tilemap.idx(x, y)] = rng.nextInt(0, 0);
            }
        }
    }

    // 6. Place wall clusters
    for (let y = surfH + 20; y < totalH - 2; y += rng.nextInt(5, 15)) {
        const depthRatio = (y - surfH) / MINE_DEPTH;
        const wallCount = rng.nextInt(3, Math.floor(3 + depthRatio * 8));
        const cx = rng.nextInt(3, w - 4);
        for (let i = 0; i < wallCount; i++) {
            const wx = cx + rng.nextInt(-2, 2);
            const wy = y + rng.nextInt(-1, 1);
            if (wx > 0 && wx < w - 1 && wy >= surfH && wy < totalH - 2) {
                if (tilemap.getTile(wx, wy) === TILE.EARTH || tilemap.getTile(wx, wy) === TILE.STONE) {
                    tilemap.setTile(wx, wy, TILE.WALL);
                    tilemap.variants[tilemap.idx(wx, wy)] = rng.nextInt(0, 5);
                }
            }
        }
    }

    // 7. Scatter ores based on depth
    const oreEntries = Object.entries(ORE_DEFS);
    for (let y = surfH + 2; y < totalH - 2; y++) {
        const depthMeters = tilemap.depthToMeters(y);
        for (let x = 1; x < w - 1; x++) {
            if (tilemap.getTile(x, y) !== TILE.EARTH) continue;
            for (const [tileId, def] of oreEntries) {
                if (depthMeters >= def.minDepth && rng.next() < def.rarity) {
                    tilemap.setTile(x, y, parseInt(tileId));
                    tilemap.tileHP[tilemap.idx(x, y)] = 1;
                    break;
                }
            }
        }
    }

    // 8. Carve caves using drunkard's walk every 30-60 meters
    for (let caveDepth = surfH + 30; caveDepth < totalH - 20; caveDepth += rng.nextInt(20, 45)) {
        let cx = rng.nextInt(5, w - 6);
        let cy = caveDepth;
        const caveSize = rng.nextInt(20, 60);
        for (let step = 0; step < caveSize; step++) {
            // Carve 2x2 area
            for (let dy = 0; dy < 2; dy++) {
                for (let dx = 0; dx < 2; dx++) {
                    const tx = cx + dx;
                    const ty = cy + dy;
                    if (tx > 0 && tx < w - 1 && ty >= surfH && ty < totalH - 2) {
                        if (tilemap.getTile(tx, ty) !== TILE.BORDER) {
                            tilemap.setTile(tx, ty, TILE.EMPTY);
                        }
                    }
                }
            }
            // Random walk
            const dir = rng.nextInt(0, 3);
            if (dir === 0) cx = Math.max(2, cx - 1);
            else if (dir === 1) cx = Math.min(w - 3, cx + 1);
            else if (dir === 2) cy = Math.max(surfH, cy - 1);
            else cy = Math.min(totalH - 3, cy + 1);
        }
    }

    // 9. Place dungeon rooms in zone 3+
    for (let y = surfH + 250; y < totalH - 20; y += rng.nextInt(40, 80)) {
        const roomW = rng.nextInt(5, 10);
        const roomH = rng.nextInt(4, 7);
        const rx = rng.nextInt(3, w - roomW - 3);
        for (let dy = 0; dy < roomH; dy++) {
            for (let dx = 0; dx < roomW; dx++) {
                const tx = rx + dx;
                const ty = y + dy;
                if (tx > 0 && tx < w - 1 && ty < totalH - 2) {
                    if (dy === 0 || dy === roomH - 1 || dx === 0 || dx === roomW - 1) {
                        tilemap.setTile(tx, ty, TILE.DUNGEON);
                    } else {
                        tilemap.setTile(tx, ty, TILE.EMPTY);
                    }
                }
            }
        }
        // Place artefact in room
        const artX = rx + rng.nextInt(1, roomW - 2);
        const artY = y + roomH - 2;
        const artTypes = [TILE.ART_BONE1, TILE.ART_BONE2, TILE.ART_GOLD1, TILE.ART_GOLD2, TILE.ART_GOLD3, TILE.ART_GOLD4];
        if (y > surfH + 600) artTypes.push(TILE.ART_RING);
        tilemap.setTile(artX, artY, artTypes[rng.nextInt(0, artTypes.length - 1)]);
        tilemap.tileHP[tilemap.idx(artX, artY)] = 1;
    }

    // 10. Place lava pools in zone 4+
    for (let y = surfH + 450; y < totalH - 5; y += rng.nextInt(15, 35)) {
        const poolW = rng.nextInt(3, 8);
        const px = rng.nextInt(2, w - poolW - 2);
        for (let dx = 0; dx < poolW; dx++) {
            for (let dy = 0; dy < rng.nextInt(1, 3); dy++) {
                const tx = px + dx;
                const ty = y + dy;
                if (tx > 0 && tx < w - 1 && ty < totalH - 2) {
                    tilemap.setTile(tx, ty, TILE.LAVA);
                }
            }
        }
    }

    // 11. Place spider nests in zone 2+
    for (let y = surfH + 100; y < totalH - 10; y += rng.nextInt(20, 50)) {
        const nx = rng.nextInt(3, w - 4);
        tilemap.setTile(nx, y, TILE.SPIDER_NEST);
        tilemap.variants[tilemap.idx(nx, y)] = rng.nextInt(0, 1);
        // Surround with webs
        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                if (dx === 0 && dy === 0) continue;
                const tx = nx + dx;
                const ty = y + dy;
                if (tx > 0 && tx < w - 1 && ty >= surfH && ty < totalH - 2) {
                    if (tilemap.getTile(tx, ty) === TILE.EMPTY) {
                        tilemap.setTile(tx, ty, TILE.SPIDER_WEB);
                    }
                }
            }
        }
    }

    // 12. Place dormant monsters in zone 3+ walls
    for (let y = surfH + 250; y < totalH - 5; y += rng.nextInt(15, 40)) {
        const mx = rng.nextInt(2, w - 3);
        if (tilemap.getTile(mx, y) === TILE.EARTH || tilemap.getTile(mx, y) === TILE.STONE) {
            tilemap.setTile(mx, y, TILE.MONSTER_DORMANT);
        }
    }

    // 13. Place signs at zone transitions
    const zoneTransitions = [100, 250, 450, 700];
    for (const depth of zoneTransitions) {
        const sy = surfH + depth;
        if (sy < totalH - 2) {
            // Find an empty spot near the shaft
            for (let x = shaftX - 2; x <= shaftX + 4; x++) {
                if (x > 0 && x < w - 1 && tilemap.getTile(x, sy) === TILE.EMPTY) {
                    tilemap.setTile(x, sy, TILE.SIGN);
                    tilemap.variants[tilemap.idx(x, sy)] = rng.nextInt(0, 2);
                    break;
                }
            }
        }
    }

    // 14. Place decorations randomly
    for (let y = surfH + 5; y < totalH - 5; y += rng.nextInt(8, 20)) {
        const dx = rng.nextInt(2, w - 3);
        if (tilemap.getTile(dx, y) === TILE.EMPTY) {
            tilemap.setTile(dx, y, TILE.DECO);
            tilemap.variants[tilemap.idx(dx, y)] = rng.nextInt(0, 2);
        }
    }

    // 15. Place lamps in starting area
    for (let y = surfH + 2; y < surfH + 12; y += 3) {
        tilemap.setTile(shaftX - 1, y, TILE.LAMP);
        tilemap.variants[tilemap.idx(shaftX - 1, y)] = 2; // Brightest
    }

    // Reveal the surface
    for (let y = 0; y < surfH + 2; y++) {
        for (let x = 0; x < w; x++) {
            tilemap.revealed[tilemap.idx(x, y)] = 1;
        }
    }

    return seed;
}
