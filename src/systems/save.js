// Save/Load system using localStorage

const SAVE_KEY = 'demonoid_miner_hands_save';

export function saveGame(gameState) {
    const data = {
        version: 1,
        timestamp: new Date().toISOString(),
        seed: gameState.seed,
        player: {
            x: gameState.player.x,
            y: gameState.player.y,
            hp: gameState.player.hp,
            maxHp: gameState.player.maxHp,
            oxygen: gameState.player.oxygen,
            maxOxygen: gameState.player.maxOxygen,
            energy: gameState.player.energy,
            maxEnergy: gameState.player.maxEnergy,
            money: gameState.player.money,
            diamonds: gameState.player.diamonds,
            deepestDepth: gameState.player.deepestDepth,
            equippedTool: gameState.player.equippedTool,
            hasJetpack: gameState.player.hasJetpack,
            hasBoots: gameState.player.hasBoots,
            hasAltimeter: gameState.player.hasAltimeter,
            jetpackFuel: gameState.player.jetpackFuel,
            toolDurability: { ...gameState.player.toolDurability },
            spidersKilled: gameState.player.spidersKilled,
            nestsDestroyed: gameState.player.nestsDestroyed,
            artefactsFound: gameState.player.artefactsFound,
            ringFound: gameState.player.ringFound,
            bossDefeated: gameState.player.bossDefeated,
        },
        inventory: gameState.inventory.items.map(i => ({ ...i })),
        inventoryMaxSlots: gameState.inventory.maxSlots,
        quests: {
            active: gameState.quests.activeQuests.map(q => ({ ...q })),
            completed: [...gameState.quests.completedQuests],
            currentStoryQuest: gameState.quests.currentStoryQuest,
        },
        mine: {
            destroyedTiles: getDestroyedTiles(gameState.tilemap),
            revealedTiles: getRevealedChunks(gameState.tilemap),
            placedObjects: gameState.tilemap.placedObjects || [],
        },
        playTime: gameState.playTime || 0,
    };

    try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(data));
        return true;
    } catch (e) {
        console.error('Save failed:', e);
        return false;
    }
}

export function loadGame() {
    try {
        const json = localStorage.getItem(SAVE_KEY);
        if (!json) return null;
        return JSON.parse(json);
    } catch (e) {
        console.error('Load failed:', e);
        return null;
    }
}

export function hasSave() {
    return localStorage.getItem(SAVE_KEY) !== null;
}

export function deleteSave() {
    localStorage.removeItem(SAVE_KEY);
}

function getDestroyedTiles(tilemap) {
    // Store only the tiles that have been destroyed (sparse)
    const destroyed = [];
    for (let y = 0; y < tilemap.totalHeight; y++) {
        for (let x = 0; x < tilemap.width; x++) {
            // We mark tiles as destroyed if they were originally solid but now empty
            // For save efficiency, just store the changed ones
            if (tilemap.getTile(x, y) === 0 && y >= tilemap.surfaceHeight) {
                destroyed.push(y * tilemap.width + x);
            }
        }
    }
    // RLE compress for efficiency
    return rleEncode(destroyed);
}

function getRevealedChunks(tilemap) {
    const revealed = [];
    for (let i = 0; i < tilemap.revealed.length; i++) {
        if (tilemap.revealed[i]) revealed.push(i);
    }
    return rleEncode(revealed);
}

function rleEncode(sortedArr) {
    if (sortedArr.length === 0) return [];
    const result = [];
    let start = sortedArr[0];
    let count = 1;
    for (let i = 1; i < sortedArr.length; i++) {
        if (sortedArr[i] === start + count) {
            count++;
        } else {
            result.push(start, count);
            start = sortedArr[i];
            count = 1;
        }
    }
    result.push(start, count);
    return result;
}

export function rleDecode(encoded) {
    const result = [];
    for (let i = 0; i < encoded.length; i += 2) {
        const start = encoded[i];
        const count = encoded[i + 1];
        for (let j = 0; j < count; j++) {
            result.push(start + j);
        }
    }
    return result;
}

export function applySaveToGame(saveData, gameState) {
    const p = saveData.player;
    const player = gameState.player;

    player.x = p.x;
    player.y = p.y;
    player.hp = p.hp;
    player.maxHp = p.maxHp;
    player.oxygen = p.oxygen;
    player.maxOxygen = p.maxOxygen;
    player.energy = p.energy;
    player.maxEnergy = p.maxEnergy;
    player.money = p.money;
    player.diamonds = p.diamonds;
    player.deepestDepth = p.deepestDepth;
    player.equippedTool = p.equippedTool;
    player.hasJetpack = p.hasJetpack;
    player.hasBoots = p.hasBoots;
    player.hasAltimeter = p.hasAltimeter;
    player.jetpackFuel = p.jetpackFuel;
    player.toolDurability = { ...p.toolDurability };
    player.spidersKilled = p.spidersKilled || 0;
    player.nestsDestroyed = p.nestsDestroyed || 0;
    player.artefactsFound = p.artefactsFound || 0;
    player.ringFound = p.ringFound || false;
    player.bossDefeated = p.bossDefeated || false;

    // Inventory
    gameState.inventory.items = saveData.inventory || [];
    gameState.inventory.maxSlots = saveData.inventoryMaxSlots || 8;

    // Quests
    gameState.quests.activeQuests = saveData.quests.active || [];
    gameState.quests.completedQuests = saveData.quests.completed || [];
    gameState.quests.currentStoryQuest = saveData.quests.currentStoryQuest || 1;

    // Destroyed tiles
    if (saveData.mine && saveData.mine.destroyedTiles) {
        const destroyed = rleDecode(saveData.mine.destroyedTiles);
        for (const idx of destroyed) {
            const x = idx % gameState.tilemap.width;
            const y = Math.floor(idx / gameState.tilemap.width);
            gameState.tilemap.setTile(x, y, 0);
        }
    }

    // Revealed tiles
    if (saveData.mine && saveData.mine.revealedTiles) {
        const revealed = rleDecode(saveData.mine.revealedTiles);
        for (const idx of revealed) {
            gameState.tilemap.revealed[idx] = 1;
        }
    }

    gameState.playTime = saveData.playTime || 0;
}
