// Demonoid: Miner Hands - Main Game Entry
import { loadAllAssets, getImage } from './engine/assets.js';
import * as renderer from './engine/renderer.js';
import * as input from './engine/input.js';
import * as particles from './engine/particles.js';
import { TileMap } from './world/tilemap.js';
import { generateMine } from './world/generator.js';
import { LightingSystem } from './world/lighting.js';
import { SurfaceWorld } from './world/surface.js';
import { Player } from './entities/player.js';
import { Spider } from './entities/spider.js';
import { Monster } from './entities/monster.js';
import { Boss } from './entities/boss.js';
import { Inventory } from './systems/inventory.js';
import { ShopSystem } from './systems/shop.js';
import { SurvivalSystem } from './systems/survival.js';
import { QuestSystem } from './systems/quests.js';
import { DialogueSystem } from './systems/dialogue.js';
import { saveGame, loadGame, hasSave, applySaveToGame } from './systems/save.js';
import { TILE, TILE_SIZE, getZone, DIALOGUE } from './data/gamedata.js';

// Game state
let gameState = 'LOADING'; // LOADING, TITLE, SURFACE, MINE, SHOP, DIALOGUE, DEATH, BOSS, VICTORY
let lastTimestamp = 0;
let playTime = 0;

// Core objects
let canvas, tilemap, lighting, surfaceWorld, player, inventory, shop, survival, quests, dialogue;
let camera = { x: 0, y: 0 };

// Entities
let enemies = [];
let boss = null;
let bossArena = null;

// Settings
let seed = 0;
let deathTimer = 0;
let titleSelection = 0;
let autoSaveTimer = 60;
let curseEffectIntensity = 0;
let screenTransition = { active: false, alpha: 0, target: '', callback: null };
let helpOpen = false;

// Enemy management
let enemySpawnTimer = 0;
const MAX_ENEMIES = 30;
let nestSpawnTimers = {};

async function init() {
    canvas = document.getElementById('gameCanvas');
    renderer.init(canvas);
    input.init(canvas);

    // Load assets with progress
    const loadBarFill = document.getElementById('loadBarFill');
    const loadText = document.getElementById('loadText');

    await loadAllAssets((loaded, total, key) => {
        const pct = Math.floor((loaded / total) * 100);
        loadBarFill.style.width = pct + '%';
        loadText.textContent = `Loading: ${key} (${loaded}/${total})`;
    });

    // Hide loading screen
    document.getElementById('loadingScreen').style.display = 'none';

    // Initialize game
    gameState = 'TITLE';

    // Start game loop
    requestAnimationFrame(gameLoop);
}

function startNewGame() {
    seed = Date.now();
    initGameWorld(seed);
}

function initGameWorld(gameSeed) {
    seed = gameSeed;

    // Create tile map
    tilemap = new TileMap();
    generateMine(tilemap, seed);

    // Create lighting
    lighting = new LightingSystem(tilemap);

    // Create surface world
    surfaceWorld = new SurfaceWorld(tilemap);

    // Create player at surface
    const startX = Math.floor(tilemap.width / 2) * TILE_SIZE;
    const startY = (tilemap.surfaceHeight - 2) * TILE_SIZE;
    player = new Player(startX, startY);

    // Systems
    inventory = new Inventory(player);
    shop = new ShopSystem();
    survival = new SurvivalSystem();
    quests = new QuestSystem();
    dialogue = new DialogueSystem();

    quests.init();

    // Enemies
    enemies = [];
    boss = null;

    // Camera
    camera.x = player.x;
    camera.y = player.y;

    gameState = 'SURFACE';
    playTime = 0;
}

function loadSavedGame() {
    const saveData = loadGame();
    if (!saveData) return false;

    initGameWorld(saveData.seed);
    applySaveToGame(saveData, { player, inventory, quests, tilemap, playTime: saveData.playTime });
    playTime = saveData.playTime || 0;

    // Determine game state from player position
    const tileY = Math.floor(player.y / TILE_SIZE);
    if (tileY >= tilemap.surfaceHeight) {
        gameState = 'MINE';
    } else {
        gameState = 'SURFACE';
    }
    return true;
}

function gameLoop(timestamp) {
    const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.05); // Cap dt
    lastTimestamp = timestamp;

    renderer.clear();

    switch (gameState) {
        case 'TITLE':
            updateTitle(dt);
            drawTitle();
            break;
        case 'SURFACE':
            updateSurface(dt);
            drawSurface();
            break;
        case 'MINE':
            updateMine(dt);
            drawMine();
            break;
        case 'SHOP':
            updateShop(dt);
            drawShop();
            break;
        case 'DEATH':
            updateDeath(dt);
            drawDeath();
            break;
        case 'BOSS':
            updateBoss(dt);
            drawBoss();
            break;
        case 'VICTORY':
            drawVictory();
            if (input.wasPressed('interact') || input.wasPressed('action')) {
                gameState = 'TITLE';
                helpOpen = false;
            }
            break;
    }

    // Help toggle (works in gameplay states)
    if (gameState !== 'LOADING' && gameState !== 'TITLE') {
        if (input.wasPressed('help')) {
            helpOpen = !helpOpen;
        }
        if (helpOpen) {
            drawHelp();
        } else {
            drawHelpButton();
        }
    }

    // Screen transitions
    if (screenTransition.active) {
        drawTransition();
    }

    input.clearFrame();
    requestAnimationFrame(gameLoop);
}

// ===================== TITLE =====================
function updateTitle(dt) {
    if (input.wasPressed('up')) titleSelection = Math.max(0, titleSelection - 1);
    if (input.wasPressed('down')) titleSelection = Math.min(hasSave() ? 2 : 0, titleSelection + 1);

    if (input.wasPressed('interact') || input.wasPressed('action') || input.wasPressed('jump')) {
        if (titleSelection === 0) {
            if (hasSave()) {
                loadSavedGame();
            } else {
                startNewGame();
            }
        } else if (titleSelection === 1) {
            startNewGame();
        }
    }
}

function drawTitle() {
    const w = renderer.getWidth();
    const h = renderer.getHeight();
    const ctx = renderer.getCtx();

    // Background
    renderer.drawParallax(camera, false, 0);

    // Dark overlay
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, w, h);

    // Title
    ctx.save();
    const pulse = 1 + Math.sin(Date.now() / 500) * 0.03;
    ctx.font = `bold ${42 * pulse}px 'Courier New', monospace`;
    ctx.textAlign = 'center';

    // Glow effect
    ctx.shadowColor = '#ff4400';
    ctx.shadowBlur = 30;
    ctx.fillStyle = '#ff6600';
    ctx.fillText('DEMONOID', w / 2, h * 0.3);

    ctx.shadowColor = '#cc6600';
    ctx.shadowBlur = 15;
    ctx.font = "bold 28px 'Courier New', monospace";
    ctx.fillStyle = '#c0a060';
    ctx.fillText('MINER HANDS', w / 2, h * 0.3 + 45);
    ctx.shadowBlur = 0;
    ctx.restore();

    // Subtitle
    renderer.drawText('A cursed mine awaits...', w / 2, h * 0.3 + 80, '#886644', 12, 'center');

    // Menu options
    const menuY = h * 0.55;
    const options = [];
    if (hasSave()) {
        options.push('Continue');
        options.push('New Game');
    } else {
        options.push('Start Game');
    }

    for (let i = 0; i < options.length; i++) {
        const selected = i === titleSelection;
        const y = menuY + i * 40;
        if (selected) {
            ctx.fillStyle = 'rgba(255,200,0,0.15)';
            ctx.fillRect(w / 2 - 100, y - 15, 200, 30);
        }
        renderer.drawText(
            (selected ? '> ' : '  ') + options[i],
            w / 2, y + 5,
            selected ? '#ffcc00' : '#888',
            selected ? 18 : 14,
            'center'
        );
    }

    // Controls
    if (input.isTouchActive()) {
        renderer.drawText('Tap to start  |  Left side: D-pad  |  Right side: Actions', w / 2, h - 60, '#555', 10, 'center');
        renderer.drawText('Tap [?] in-game for help', w / 2, h - 45, '#555', 9, 'center');
    } else {
        renderer.drawText('WASD/Arrows: Move  |  J/Z: Mine  |  K/X: Attack  |  E: Interact  |  Space: Jump', w / 2, h - 60, '#555', 10, 'center');
        renderer.drawText('Press [H] in-game for help', w / 2, h - 45, '#555', 9, 'center');
    }
    renderer.drawText('Inspired by Demonoid: Messenger of Death (1981)', w / 2, h - 30, '#443322', 9, 'center');
}

// ===================== SURFACE =====================
function updateSurface(dt) {
    if (helpOpen) return;
    playTime += dt;

    if (dialogue.active) {
        dialogue.update(dt);
        return;
    }

    if (shop.isOpen) {
        shop.update(dt, player, inventory);
        return;
    }

    if (quests.isViewingBoard) {
        if (input.wasPressed('escape')) {
            quests.isViewingBoard = false;
        }
        return;
    }

    player.update(dt, tilemap);
    surfaceWorld.update(dt);
    quests.update(dt, player);
    particles.update(dt);

    // Camera follow
    camera.x += (player.x - camera.x) * 0.1;
    camera.y += ((tilemap.surfaceHeight - 3) * TILE_SIZE - camera.y) * 0.1;

    renderer.updateShake(dt);

    // Surface interactions
    if (input.wasPressed('interact')) {
        const building = surfaceWorld.getBuildingAt(player.x + player.width / 2, player.y);
        const npc = surfaceWorld.getNPCAt(player.x + player.width / 2, player.y);

        if (building) {
            handleBuildingInteraction(building);
        } else if (npc) {
            handleNPCInteraction(npc);
        }
    }

    // Tool switching with number keys
    handleToolSwitch();

    // Enter mine
    const building = surfaceWorld.getBuildingAt(player.x + player.width / 2, player.y);
    if (building && building.id === 'mine' && input.wasPressed('down')) {
        enterMine();
    }

    // Auto save
    autoSaveTimer -= dt;
    if (autoSaveTimer <= 0) {
        autoSaveTimer = 60;
        doAutoSave();
    }
}

function drawSurface() {
    const isUnderground = false;
    renderer.drawParallax(camera, isUnderground, 0);
    tilemap.draw(camera, null);
    surfaceWorld.draw(camera);
    player.draw(camera);
    particles.draw(camera);

    // HUD
    survival.drawHUD(player, tilemap, false);
    inventory.draw(renderer.getHeight() - 70);
    quests.drawNotifications();
    quests.drawQuestLog();

    // Interaction hints
    drawInteractionHints();

    // Dialogue
    dialogue.draw();

    // Shop
    shop.draw(player);

    // Order board
    quests.drawOrderBoard(player);
}

function handleBuildingInteraction(building) {
    switch (building.id) {
        case 'shop':
            shop.open();
            break;
        case 'home':
            player.hp = player.maxHp;
            player.energy = player.maxEnergy;
            doAutoSave();
            dialogue.show('Home', 'miner0', ['You rest at home. Health and energy fully restored. Game saved.']);
            break;
        case 'air':
            player.oxygen = player.maxOxygen;
            dialogue.show('Air Station', null, ['Oxygen tank refilled to maximum!']);
            break;
        case 'garage':
            repairTools();
            break;
        case 'orders':
            quests.isViewingBoard = true;
            break;
        case 'generator':
            dialogue.show('Generator', null, ['The generator hums. Underground lamps are powered.']);
            break;
        case 'mine':
            enterMine();
            break;
    }
}

function handleNPCInteraction(npc) {
    const tileY = Math.floor(player.y / TILE_SIZE);
    const depthMeters = tilemap.depthToMeters(tileY);
    const zone = getZone(depthMeters);

    dialogue.showNPCDialogue(npc.id, zone.id);
}

function repairTools() {
    const tools = ['pick', 'drill', 'goldenpick', 'saber'];
    let repaired = false;
    const maxDur = { pick: 200, drill: 150, goldenpick: 50, saber: 100 };

    for (const tool of tools) {
        const dur = player.toolDurability[tool];
        const max = maxDur[tool];
        if (dur !== undefined && dur !== Infinity && dur < max) {
            const cost = Math.floor(({ pick: 50, drill: 500, goldenpick: 2000, saber: 300 }[tool] || 100) * 0.3);
            if (player.money >= cost) {
                player.money -= cost;
                player.toolDurability[tool] = max;
                repaired = true;
            }
        }
    }

    if (repaired) {
        dialogue.show('Garage', null, ['All tools repaired!']);
    } else {
        dialogue.show('Garage', null, ['No tools need repair, or not enough money.']);
    }
}

function enterMine() {
    startTransition('MINE', () => {
        const shaftX = Math.floor(tilemap.width / 2);
        player.x = shaftX * TILE_SIZE;
        player.y = tilemap.surfaceHeight * TILE_SIZE;
        player.vy = 0;
        enemies = [];
        enemySpawnTimer = 5;
    });
}

// ===================== MINE =====================
function updateMine(dt) {
    if (helpOpen) return;
    playTime += dt;

    if (dialogue.active) {
        dialogue.update(dt);
        return;
    }

    player.update(dt, tilemap);
    survival.update(dt, player, tilemap, true);

    // Mining
    if (input.wasPressed('action') || input.isDown('action')) {
        const collected = player.mine(tilemap, inventory);
        if (collected) {
            if (collected.type === 'ore' || collected.type === 'artefact') {
                if (!inventory.addOre(collected)) {
                    particles.spawnText(player.x, player.y - 20, 'Inventory Full!', '#ff4444');
                }
            }
        }
    }

    // Combat
    if (input.wasPressed('attack')) {
        const allEnemies = [...enemies];
        if (boss && boss.active) allEnemies.push(boss);
        const hitEnemy = player.attack(allEnemies);
        if (hitEnemy && hitEnemy.dead) {
            player.spidersKilled++;
        }

        // Check boss ring hit
        if (boss && boss.active && boss.ringVulnerable) {
            const attackRange = TILE_SIZE * 1.2;
            const attackX = player.facingRight ? player.x + player.width : player.x - attackRange;
            boss.hitRing(attackX, player.y, attackRange, player.height);
            if (boss.dead) {
                player.bossDefeated = true;
                quests.addNotification('LA MANO DEL DIABLO HAS BEEN DEFEATED!');
                // Kill all enemies
                enemies.forEach(e => e.dead = true);
            }
        }
    }

    // Item use
    if (input.wasPressed('interact')) {
        useSelectedItem();
    }

    // Update enemies
    updateEnemies(dt);

    // Update boss
    if (boss && boss.active) {
        boss.update(dt, player, (x, y, type, possessed) => {
            spawnSpider(x, y, type, possessed);
        });
    }

    // Check if player at boss arena depth
    const playerTile = player.getTilePos();
    const depthMeters = tilemap.depthToMeters(playerTile.y);
    if (depthMeters >= 700 && !boss && !player.bossDefeated) {
        initBoss(playerTile);
    }

    // Curse visual intensity
    const zone = getZone(depthMeters);
    curseEffectIntensity = (zone.id - 1) / 4;

    // Camera follow with smooth lerp
    camera.x += (player.x - camera.x) * 0.08;
    camera.y += (player.y - renderer.getHeight() * 0.33 - camera.y) * 0.08;

    // Lighting update
    lighting.update(playerTile.x, playerTile.y);
    tilemap.reveal(playerTile.x, playerTile.y, 5);

    renderer.updateShake(dt);
    particles.update(dt);
    quests.update(dt, player);

    // Check return to surface
    if (playerTile.y < tilemap.surfaceHeight) {
        returnToSurface();
    }

    // Player death
    if (player.isDead) {
        deathTimer += dt;
        if (deathTimer > 3) {
            gameState = 'DEATH';
            deathTimer = 0;
        }
    }

    // Tool switching
    handleToolSwitch();

    // Auto save
    autoSaveTimer -= dt;
    if (autoSaveTimer <= 0) {
        autoSaveTimer = 60;
        doAutoSave();
    }

    // Sign interaction
    const tileAtPlayer = tilemap.getTile(playerTile.x, playerTile.y);
    if (tileAtPlayer === TILE.SIGN && input.wasPressed('interact')) {
        const variant = tilemap.variants[tilemap.idx(playerTile.x, playerTile.y)];
        dialogue.showSignText(variant);
    }
}

function drawMine() {
    const playerTile = player.getTilePos();
    const depthMeters = tilemap.depthToMeters(playerTile.y);

    // Underground background
    renderer.drawParallax(camera, true, depthMeters);

    // Tilemap
    tilemap.draw(camera, lighting);

    // Enemies
    for (const enemy of enemies) {
        enemy.draw(camera);
    }

    // Boss
    if (boss && boss.active) {
        boss.draw(camera);
    }

    // Player
    player.draw(camera);

    // Particles
    particles.draw(camera);

    // Curse overlay
    if (curseEffectIntensity > 0) {
        drawCurseEffect(curseEffectIntensity, depthMeters);
    }

    // HUD
    survival.drawHUD(player, tilemap, true);
    inventory.draw(renderer.getHeight() - 70);
    quests.drawNotifications();
    quests.drawQuestLog();

    // Dialogue
    dialogue.draw();
}

function updateEnemies(dt) {
    // Remove dead enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
        if (enemies[i].dead) {
            // Drop loot from spiders
            if (enemies[i].dropLoot) {
                dropEnemyLoot(enemies[i]);
            }
            enemies.splice(i, 1);
        }
    }

    // Update living enemies
    for (const enemy of enemies) {
        enemy.update(dt, tilemap, player);
    }

    // Spawn from nests
    const playerTile = player.getTilePos();
    const depthMeters = tilemap.depthToMeters(playerTile.y);

    // Search for nearby spider nests
    const viewRange = 15;
    for (let dy = -viewRange; dy <= viewRange; dy++) {
        for (let dx = -viewRange; dx <= viewRange; dx++) {
            const tx = playerTile.x + dx;
            const ty = playerTile.y + dy;
            if (tilemap.getTile(tx, ty) === TILE.SPIDER_NEST) {
                const nestKey = `${tx},${ty}`;
                if (!nestSpawnTimers[nestKey]) nestSpawnTimers[nestKey] = 0;
                nestSpawnTimers[nestKey] -= dt;
                if (nestSpawnTimers[nestKey] <= 0 && enemies.length < MAX_ENEMIES) {
                    nestSpawnTimers[nestKey] = 15;
                    const spiderType = depthMeters >= 250 ? 2 : 1;
                    const possessed = depthMeters >= 450 && Math.random() < 0.3;
                    spawnSpider(tx * TILE_SIZE, (ty - 1) * TILE_SIZE, spiderType, possessed);
                }
            }
        }
    }

    // Random spawns based on zone
    const zone = getZone(depthMeters);
    if (zone.enemyDensity > 0) {
        enemySpawnTimer -= dt;
        if (enemySpawnTimer <= 0 && enemies.length < MAX_ENEMIES) {
            enemySpawnTimer = 8 + Math.random() * 12;
            const spawnX = player.x + (Math.random() > 0.5 ? 1 : -1) * (8 + Math.random() * 8) * TILE_SIZE;
            const spawnY = player.y + (Math.random() - 0.5) * 6 * TILE_SIZE;
            if (spawnX > TILE_SIZE && spawnX < (tilemap.width - 2) * TILE_SIZE) {
                const spiderType = depthMeters >= 250 ? 2 : 1;
                const possessed = depthMeters >= 450 && Math.random() < 0.3;
                spawnSpider(spawnX, spawnY, spiderType, possessed);
            }
        }
    }

    // Monster spawns from dormant monster tiles
    for (let dy = -viewRange; dy <= viewRange; dy++) {
        for (let dx = -viewRange; dx <= viewRange; dx++) {
            const tx = playerTile.x + dx;
            const ty = playerTile.y + dy;
            if (tilemap.getTile(tx, ty) === TILE.MONSTER_DORMANT) {
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 4 && enemies.length < MAX_ENEMIES) {
                    // Convert tile to empty, spawn monster entity
                    tilemap.setTile(tx, ty, TILE.EMPTY);
                    const monster = new Monster(tx * TILE_SIZE, ty * TILE_SIZE);
                    monster.state = 'dormant';
                    enemies.push(monster);
                }
            }
        }
    }
}

function spawnSpider(x, y, type = 1, possessed = false) {
    const spider = new Spider(x, y, type);
    spider.possessed = possessed;
    enemies.push(spider);
}

function dropEnemyLoot(enemy) {
    // Random ore drop
    if (Math.random() < 0.3) {
        const value = enemy.type === 2 ? 30 : 5;
        const name = enemy.type === 2 ? 'Silver' : 'Coal';
        particles.spawnText(enemy.x, enemy.y - 10, `+${name}`, '#ffcc00');
        // Try to add to inventory
        inventory.addOre({
            type: 'ore',
            tileId: enemy.type === 2 ? TILE.ORE_SILVER : TILE.ORE_COAL,
            name, value,
            icon: enemy.type === 2 ? 'r-obj_silver' : 'r-obj_cole'
        });
    }
}

function initBoss(playerTile) {
    // Create boss arena
    const arenaW = 20 * TILE_SIZE;
    const arenaH = 15 * TILE_SIZE;
    const arenaX = (tilemap.width / 2 - 10) * TILE_SIZE;
    const arenaY = (tilemap.surfaceHeight + 700) * TILE_SIZE;

    boss = new Boss(arenaX + arenaW / 2, arenaY + arenaH / 3);
    boss.activate(arenaX, arenaY, arenaW, arenaH);
    bossArena = { x: arenaX, y: arenaY, w: arenaW, h: arenaH };

    renderer.shake(10, 1);
    quests.addNotification('LA MANO DEL DIABLO AWAKENS!');
}

function returnToSurface() {
    startTransition('SURFACE', () => {
        player.x = Math.floor(tilemap.width / 2) * TILE_SIZE;
        player.y = (tilemap.surfaceHeight - 2) * TILE_SIZE;
        player.vx = 0;
        player.vy = 0;
        enemies = [];
    });
}

function useSelectedItem() {
    const item = inventory.getSelectedItem();
    if (!item) return;

    if (item.id === 'energydrink') {
        player.addEnergy(50);
        player.heal(20);
        inventory.removeItem(inventory.selectedSlot);
        particles.spawnText(player.x, player.y - 20, '+50 Energy +20 HP', '#44ff44');
    } else if (item.id === 'sleepingbag') {
        player.addEnergy(999);
        player.heal(50);
        inventory.removeItem(inventory.selectedSlot);
        particles.spawnText(player.x, player.y - 20, 'Full Energy +50 HP', '#44ff44');
    } else if (item.id === 'ladder') {
        const tilePos = player.getTilePos();
        const placeX = player.facingRight ? tilePos.x + 1 : tilePos.x - 1;
        if (tilemap.getTile(placeX, tilePos.y) === TILE.EMPTY) {
            tilemap.setTile(placeX, tilePos.y, TILE.LADDER);
            inventory.removeItem(inventory.selectedSlot);
        }
    } else if (item.id === 'lamp') {
        const tilePos = player.getTilePos();
        if (tilemap.getTile(tilePos.x, tilePos.y) === TILE.EMPTY) {
            tilemap.setTile(tilePos.x, tilePos.y, TILE.LAMP);
            tilemap.variants[tilemap.idx(tilePos.x, tilePos.y)] = 2;
            inventory.removeItem(inventory.selectedSlot);
        }
    } else if (item.id === 'dynamite') {
        const tilePos = player.getTilePos();
        const placeX = player.facingRight ? tilePos.x + 1 : tilePos.x - 1;
        // Place and detonate
        inventory.removeItem(inventory.selectedSlot);
        setTimeout(() => {
            explodeArea(placeX, tilePos.y, 3);
        }, 1500);
        particles.spawnText(player.x, player.y - 20, 'FUSE LIT!', '#ff4444');
    } else if (item.id === 'c4') {
        const tilePos = player.getTilePos();
        const placeX = player.facingRight ? tilePos.x + 1 : tilePos.x - 1;
        inventory.removeItem(inventory.selectedSlot);
        setTimeout(() => {
            explodeArea(placeX, tilePos.y, 5);
        }, 2000);
        particles.spawnText(player.x, player.y - 20, 'C4 ARMED!', '#ff4444');
    } else if (item.id === 'blockgroup') {
        const tilePos = player.getTilePos();
        const placeX = player.facingRight ? tilePos.x + 1 : tilePos.x - 1;
        if (tilemap.getTile(placeX, tilePos.y) === TILE.EMPTY) {
            tilemap.setTile(placeX, tilePos.y, TILE.BRIDGE);
            inventory.removeItem(inventory.selectedSlot);
        }
    } else if (item.id === 'teleporter') {
        // Teleport to surface
        inventory.removeItem(inventory.selectedSlot);
        returnToSurface();
    }
}

function explodeArea(cx, cy, radius) {
    const r = Math.floor(radius / 2);
    for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
            const tx = cx + dx;
            const ty = cy + dy;
            const tile = tilemap.getTile(tx, ty);
            if (tile !== TILE.BORDER && tile !== TILE.LAVA && tile !== TILE.EMPTY) {
                tilemap.setTile(tx, ty, TILE.EMPTY);
            }
        }
    }
    particles.spawnExplosion(cx * TILE_SIZE + TILE_SIZE / 2, cy * TILE_SIZE + TILE_SIZE / 2);
    renderer.shake(8, 0.5);

    // Damage nearby enemies
    for (const enemy of enemies) {
        const dist = Math.sqrt(
            (enemy.x - cx * TILE_SIZE) ** 2 + (enemy.y - cy * TILE_SIZE) ** 2
        );
        if (dist < radius * TILE_SIZE) {
            enemy.takeDamage(50, enemy.x > cx * TILE_SIZE ? 1 : -1);
        }
    }
}

function handleToolSwitch() {
    const tools = ['spade', 'pick', 'drill', 'goldenpick', 'saber'];
    if (input.wasPressed('1')) {
        inventory.selectedSlot = 0;
        const available = tools.filter(t => player.toolDurability[t] !== undefined && (player.toolDurability[t] > 0 || player.toolDurability[t] === Infinity));
        if (available.length > 0) {
            const idx = available.indexOf(player.equippedTool);
            player.equippedTool = available[(idx + 1) % available.length];
        }
    }
    if (input.wasPressed('2') && inventory.items[1]) inventory.selectedSlot = 1;
    if (input.wasPressed('3') && inventory.items[2]) inventory.selectedSlot = 2;
    if (input.wasPressed('4') && inventory.items[3]) inventory.selectedSlot = 3;

    // Scroll inventory with Q/Tab
    if (input.wasPressed('inventory')) {
        inventory.selectedSlot = (inventory.selectedSlot + 1) % Math.max(1, inventory.items.length);
    }
}

// ===================== SHOP =====================
function updateShop(dt) {
    shop.update(dt, player, inventory);
    if (!shop.isOpen) gameState = 'SURFACE';
}

function drawShop() {
    drawSurface();
    shop.draw(player);
}

// ===================== DEATH =====================
function updateDeath(dt) {
    deathTimer += dt;
    if (deathTimer > 3 || input.wasPressed('interact') || input.wasPressed('action')) {
        player.respawn(tilemap);
        deathTimer = 0;
        startTransition('SURFACE', () => {
            enemies = [];
        });
    }
}

function drawDeath() {
    const w = renderer.getWidth();
    const h = renderer.getHeight();
    const ctx = renderer.getCtx();

    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, h);

    const deadImg = getImage('sym_dead');
    if (deadImg) {
        ctx.drawImage(deadImg, w / 2 - 32, h / 2 - 80, 64, 64);
    }

    renderer.drawText('YOU DIED', w / 2, h / 2 + 10, '#ff3333', 28, 'center');
    renderer.drawText('Lost 25% of carried resources', w / 2, h / 2 + 45, '#aa4444', 14, 'center');
    renderer.drawText(input.isTouchActive() ? 'Tap to respawn at surface' : 'Press [E] to respawn at surface', w / 2, h / 2 + 80, '#666', 12, 'center');
}

// ===================== BOSS =====================
function updateBoss(dt) {
    updateMine(dt);
}

function drawBoss() {
    drawMine();
}

// ===================== VICTORY =====================
function drawVictory() {
    const w = renderer.getWidth();
    const h = renderer.getHeight();
    const ctx = renderer.getCtx();

    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, h);

    renderer.drawText('DEMONOID: MINER HANDS', w / 2, h * 0.2, '#c0a060', 28, 'center');
    renderer.drawText('THE END', w / 2, h * 0.3, '#ffcc00', 36, 'center');

    renderer.drawText('You defeated La Mano del Diablo', w / 2, h * 0.45, '#ddd', 16, 'center');
    renderer.drawText('and escaped the cursed mine of Guanajuato.', w / 2, h * 0.5, '#ddd', 16, 'center');
    renderer.drawText('The curse is broken. The mine is sealed forever.', w / 2, h * 0.56, '#888', 14, 'center');

    renderer.drawText(`Total Depth: ${player.deepestDepth}m`, w / 2, h * 0.68, '#c0a060', 14, 'center');
    renderer.drawText(`Spiders Killed: ${player.spidersKilled}`, w / 2, h * 0.73, '#c0a060', 14, 'center');
    renderer.drawText(`Money Earned: $${player.money}`, w / 2, h * 0.78, '#c0a060', 14, 'center');
    renderer.drawText(`Play Time: ${formatTime(playTime)}`, w / 2, h * 0.83, '#c0a060', 14, 'center');

    renderer.drawText(input.isTouchActive() ? 'Tap to return to title' : 'Press [E] to return to title', w / 2, h * 0.92, '#666', 12, 'center');
    renderer.drawText('Que la mano no te atrape!', w / 2, h * 0.97, '#443322', 10, 'center');
}

function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}m ${s}s`;
}

// ===================== EFFECTS =====================
function drawCurseEffect(intensity, depth) {
    const ctx = renderer.getCtx();
    const w = renderer.getWidth();
    const h = renderer.getHeight();

    // Vignette
    const gradient = ctx.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.7);
    gradient.addColorStop(0, 'rgba(0,0,0,0)');

    if (depth > 450) {
        gradient.addColorStop(1, `rgba(180,0,0,${intensity * 0.4})`);
    } else {
        gradient.addColorStop(1, `rgba(0,80,0,${intensity * 0.3})`);
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    // Occasional flicker (zone 3+)
    if (intensity > 0.4 && Math.random() < 0.001) {
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.fillRect(0, 0, w, h);
    }

    // Screen pulse (zone 5)
    if (depth > 700) {
        const pulse = Math.sin(Date.now() / 500) * 0.03;
        ctx.fillStyle = `rgba(100,0,0,${Math.abs(pulse)})`;
        ctx.fillRect(0, 0, w, h);
    }
}

function drawInteractionHints() {
    const building = surfaceWorld.getBuildingAt(player.x + player.width / 2, player.y);
    const npc = surfaceWorld.getNPCAt(player.x + player.width / 2, player.y);
    const shakeOff = renderer.getShakeOffset();

    if (building) {
        const hintX = player.x - camera.x + renderer.getWidth() / 2 + shakeOff.x;
        const hintY = player.y - camera.y + renderer.getHeight() / 2 + shakeOff.y - 30;
        renderer.drawText('[E] ' + building.name, hintX + player.width / 2, hintY, '#ffcc00', 11, 'center');
        if (building.id === 'mine') {
            renderer.drawText('[Down] Enter Mine', hintX + player.width / 2, hintY - 16, '#44aaff', 10, 'center');
        }
    }

    if (npc) {
        const hintX = player.x - camera.x + renderer.getWidth() / 2 + shakeOff.x;
        const hintY = player.y - camera.y + renderer.getHeight() / 2 + shakeOff.y - 30;
        renderer.drawText('[E] Talk to ' + npc.name, hintX + player.width / 2, hintY, '#ffcc00', 11, 'center');
    }
}

// ===================== HELP =====================
function drawHelpButton() {
    const w = renderer.getWidth();
    const ctx = renderer.getCtx();

    // Small "?" button in top-right corner
    const btnX = w - 38;
    const btnY = 8;
    const btnSize = 30;

    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath();
    ctx.arc(btnX + btnSize / 2, btnY + btnSize / 2, btnSize / 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#c0a060';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(btnX + btnSize / 2, btnY + btnSize / 2, btnSize / 2, 0, Math.PI * 2);
    ctx.stroke();

    renderer.drawText('?', btnX + btnSize / 2, btnY + btnSize / 2 + 5, '#c0a060', 16, 'center');
}

function drawHelp() {
    const w = renderer.getWidth();
    const h = renderer.getHeight();
    const ctx = renderer.getCtx();
    const isTouch = input.isTouchActive();

    // Dim overlay
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fillRect(0, 0, w, h);

    // Panel
    const panelW = Math.min(w - 40, 520);
    const panelH = Math.min(h - 40, 520);
    const panelX = (w - panelW) / 2;
    const panelY = (h - panelH) / 2;

    // Panel background
    ctx.fillStyle = 'rgba(20,15,10,0.95)';
    ctx.fillRect(panelX, panelY, panelW, panelH);
    ctx.strokeStyle = '#c0a060';
    ctx.lineWidth = 2;
    ctx.strokeRect(panelX, panelY, panelW, panelH);
    ctx.strokeStyle = '#6b5030';
    ctx.lineWidth = 1;
    ctx.strokeRect(panelX + 4, panelY + 4, panelW - 8, panelH - 8);

    // Title
    renderer.drawText('HELP & CONTROLS', w / 2, panelY + 30, '#ffcc00', 20, 'center');

    // Divider
    ctx.strokeStyle = '#6b5030';
    ctx.beginPath();
    ctx.moveTo(panelX + 20, panelY + 45);
    ctx.lineTo(panelX + panelW - 20, panelY + 45);
    ctx.stroke();

    let y = panelY + 70;
    const leftX = panelX + 20;
    const lineH = 22;

    if (isTouch) {
        // Touch controls diagram
        renderer.drawText('TOUCH CONTROLS', w / 2, y, '#c0a060', 14, 'center');
        y += lineH + 4;

        // Draw touch zone diagram
        const diagW = Math.min(panelW - 60, 280);
        const diagH = diagW * 0.55;
        const diagX = (w - diagW) / 2;
        const diagY = y;

        // Screen outline
        ctx.strokeStyle = '#555';
        ctx.lineWidth = 1;
        ctx.strokeRect(diagX, diagY, diagW, diagH);

        // Left zone - D-pad (40%)
        ctx.fillStyle = 'rgba(60,120,200,0.2)';
        ctx.fillRect(diagX, diagY, diagW * 0.4, diagH);
        ctx.strokeStyle = 'rgba(60,120,200,0.4)';
        ctx.strokeRect(diagX, diagY, diagW * 0.4, diagH);
        renderer.drawText('D-PAD', diagX + diagW * 0.2, diagY + diagH * 0.35, '#4488cc', 10, 'center');
        renderer.drawText('Move', diagX + diagW * 0.2, diagY + diagH * 0.55, '#4488cc', 9, 'center');

        // Center zone - Interact (20%)
        ctx.fillStyle = 'rgba(200,160,60,0.2)';
        ctx.fillRect(diagX + diagW * 0.4, diagY, diagW * 0.2, diagH);
        ctx.strokeStyle = 'rgba(200,160,60,0.4)';
        ctx.strokeRect(diagX + diagW * 0.4, diagY, diagW * 0.2, diagH);
        renderer.drawText('TAP', diagX + diagW * 0.5, diagY + diagH * 0.35, '#c0a060', 9, 'center');
        renderer.drawText('Interact', diagX + diagW * 0.5, diagY + diagH * 0.55, '#c0a060', 8, 'center');

        // Right zone - top (interact)
        ctx.fillStyle = 'rgba(200,160,60,0.15)';
        ctx.fillRect(diagX + diagW * 0.6, diagY, diagW * 0.4, diagH * 0.6);
        ctx.strokeStyle = 'rgba(200,160,60,0.3)';
        ctx.strokeRect(diagX + diagW * 0.6, diagY, diagW * 0.4, diagH * 0.6);
        renderer.drawText('Attack', diagX + diagW * 0.8, diagY + diagH * 0.3, '#cc8844', 9, 'center');

        // Right zone - bottom left (jump)
        ctx.fillStyle = 'rgba(60,200,60,0.2)';
        ctx.fillRect(diagX + diagW * 0.6, diagY + diagH * 0.6, diagW * 0.25, diagH * 0.4);
        ctx.strokeStyle = 'rgba(60,200,60,0.4)';
        ctx.strokeRect(diagX + diagW * 0.6, diagY + diagH * 0.6, diagW * 0.25, diagH * 0.4);
        renderer.drawText('Jump', diagX + diagW * 0.725, diagY + diagH * 0.82, '#44cc44', 9, 'center');

        // Right zone - bottom right (action/mine)
        ctx.fillStyle = 'rgba(200,60,60,0.2)';
        ctx.fillRect(diagX + diagW * 0.85, diagY + diagH * 0.6, diagW * 0.15, diagH * 0.4);
        ctx.strokeStyle = 'rgba(200,60,60,0.4)';
        ctx.strokeRect(diagX + diagW * 0.85, diagY + diagH * 0.6, diagW * 0.15, diagH * 0.4);
        renderer.drawText('Mine', diagX + diagW * 0.925, diagY + diagH * 0.82, '#cc4444', 9, 'center');

        y = diagY + diagH + lineH + 4;
    } else {
        // Keyboard controls
        renderer.drawText('KEYBOARD CONTROLS', w / 2, y, '#c0a060', 14, 'center');
        y += lineH + 4;

        const controls = [
            ['WASD / Arrows', 'Move'],
            ['Space', 'Jump'],
            ['J / Z', 'Mine / Dig'],
            ['K / X', 'Attack'],
            ['E / Enter', 'Interact / Use item'],
            ['1-4', 'Switch tool / inventory slot'],
            ['I / Tab', 'Cycle inventory'],
            ['H', 'Toggle this help screen'],
        ];
        for (const [key, desc] of controls) {
            renderer.drawText(key, leftX + 10, y, '#ffcc00', 11, 'left');
            renderer.drawText(desc, leftX + 150, y, '#ccc', 11, 'left');
            y += lineH;
        }
    }

    // Game tips section
    y += 6;
    ctx.strokeStyle = '#6b5030';
    ctx.beginPath();
    ctx.moveTo(panelX + 20, y - 4);
    ctx.lineTo(panelX + panelW - 20, y - 4);
    ctx.stroke();

    renderer.drawText('HOW TO PLAY', w / 2, y + 12, '#c0a060', 14, 'center');
    y += lineH + 14;

    const tips = [
        'Walk to buildings and press Interact to enter.',
        'Go to the Mine Entrance and press Down to descend.',
        'Mine ores underground and sell them at the Shop.',
        'Buy tools, supplies, and upgrades to go deeper.',
        'Watch your Oxygen, Energy, and Health bars!',
        'Rest at Home to fully heal. Repair tools at Garage.',
        'Defeat La Mano del Diablo at 700m to win!',
    ];

    for (const tip of tips) {
        if (y + lineH > panelY + panelH - 30) break;
        renderer.drawText(tip, w / 2, y, '#999', 10, 'center');
        y += lineH - 4;
    }

    // Close hint
    const closeText = isTouch ? 'Tap [?] to close' : 'Press [H] to close';
    renderer.drawText(closeText, w / 2, panelY + panelH - 16, '#666', 11, 'center');
}

// ===================== TRANSITIONS =====================
function startTransition(targetState, callback) {
    screenTransition.active = true;
    screenTransition.alpha = 0;
    screenTransition.target = targetState;
    screenTransition.callback = callback;
    screenTransition.phase = 'fadeOut';
}

function drawTransition() {
    const ctx = renderer.getCtx();
    const w = renderer.getWidth();
    const h = renderer.getHeight();

    if (screenTransition.phase === 'fadeOut') {
        screenTransition.alpha += 0.05;
        if (screenTransition.alpha >= 1) {
            screenTransition.alpha = 1;
            screenTransition.phase = 'fadeIn';
            if (screenTransition.callback) screenTransition.callback();
            gameState = screenTransition.target;
        }
    } else {
        screenTransition.alpha -= 0.05;
        if (screenTransition.alpha <= 0) {
            screenTransition.alpha = 0;
            screenTransition.active = false;
        }
    }

    ctx.fillStyle = `rgba(0,0,0,${screenTransition.alpha})`;
    ctx.fillRect(0, 0, w, h);
}

function doAutoSave() {
    saveGame({ player, inventory, quests, tilemap, seed, playTime });
}

// ===================== START =====================
init();
