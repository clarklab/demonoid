// Player entity - movement, animation, actions
import { TILE, TILE_PROPS, ORE_DEFS, ARTEFACT_DEFS, TILE_SIZE, GRAVITY, MAX_FALL_SPEED, WALK_SPEED, CLIMB_SPEED, JETPACK_THRUST, FALL_DAMAGE_THRESHOLD, ITEMS, getZone } from '../data/gamedata.js';
import { getImage } from '../engine/assets.js';
import * as renderer from '../engine/renderer.js';
import * as input from '../engine/input.js';
import * as particles from '../engine/particles.js';

const PLAYER_ANIMATIONS = {
    idle:       { frames: ['cm-r-walk_1'], fps: 1, loop: true },
    walk:       { frames: ['cm-r-walk_1','cm-r-walk_2','cm-r-walk_3','cm-r-walk_4'], fps: 8, loop: true },
    climb:      { frames: ['cm-r-climb_1','cm-r-climb_2','cm-r-climb_3','cm-r-climb_4'], fps: 6, loop: true },
    fall:       { frames: ['cm-r-fall_1','cm-r-fall_2'], fps: 4, loop: true },
    pick:       { frames: ['cm-r-pick_1','cm-r-pick_2'], fps: 6, loop: false },
    gpick:      { frames: ['cm-r-gpick_1','cm-r-gpick_2'], fps: 6, loop: false },
    drill:      { frames: ['cm-r-drill_1','cm-r-drill_2'], fps: 10, loop: true },
    drill_down: { frames: ['cm-r-drill_down_1','cm-r-drill_down_2'], fps: 10, loop: true },
    drill_up:   { frames: ['cm-r-drill_up_1','cm-r-drill_up_2'], fps: 10, loop: true },
    dig:        { frames: ['cm-r-dig_1','cm-r-dig_2'], fps: 6, loop: false },
    saber:      { frames: ['cm-r-saber_1','cm-r-saber_2'], fps: 8, loop: false },
    jetpack:    { frames: ['cm-r-jetpack_1','cm-r-jetpack_2','cm-r-jetpack_3','cm-r-jetpack_4'], fps: 10, loop: true },
    lift:       { frames: ['cm-r-lift_1','cm-r-lift_2'], fps: 4, loop: true },
    wink:       { frames: ['cm-r-wink_1','cm-r-wink_2','cm-r-wink_3','cm-r-wink_4'], fps: 4, loop: false },
    die:        { frames: ['pl_die'], fps: 1, loop: false },
};

export class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.width = 48;
        this.height = 56;
        this.facingRight = true;
        this.onGround = false;
        this.onLadder = false;
        this.isClimbing = false;
        this.isMining = false;
        this.isAttacking = false;
        this.isDead = false;
        this.fallStartY = 0;
        this.isFalling = false;

        // Animation
        this.anim = 'idle';
        this.animFrame = 0;
        this.animTimer = 0;
        this.animLocked = false;
        this.animLockTime = 0;

        // Stats
        this.hp = 100;
        this.maxHp = 100;
        this.oxygen = 100;
        this.maxOxygen = 100;
        this.energy = 100;
        this.maxEnergy = 100;
        this.money = 0;
        this.diamonds = 0;
        this.deepestDepth = 0;

        // Iframes
        this.invulnerable = false;
        this.invulnTimer = 0;

        // Mining
        this.mineTimer = 0;
        this.mineTarget = null;

        // Equipment
        this.equippedTool = 'spade'; // default starter tool
        this.hasJetpack = false;
        this.hasBoots = false;
        this.hasAltimeter = false;
        this.jetpackFuel = 0;

        // Inventory
        this.inventory = [];
        this.maxSlots = 8;

        // Tool durability
        this.toolDurability = {
            spade: Infinity,
            pick: 200,
            goldenpick: 50,
            drill: 150,
            saber: 100,
        };

        // Stats tracking
        this.spidersKilled = 0;
        this.nestsDestroyed = 0;
        this.artefactsFound = 0;
        this.ringFound = false;
        this.bossDefeated = false;
    }

    update(dt, tilemap) {
        if (this.isDead) return;

        const wasOnGround = this.onGround;

        // Invulnerability timer
        if (this.invulnerable) {
            this.invulnTimer -= dt;
            if (this.invulnTimer <= 0) {
                this.invulnerable = false;
            }
        }

        // Animation lock
        if (this.animLocked) {
            this.animLockTime -= dt;
            if (this.animLockTime <= 0) {
                this.animLocked = false;
                this.isMining = false;
                this.isAttacking = false;
            }
        }

        // Check tile under and around player
        const tileX = Math.floor((this.x + this.width / 2) / TILE_SIZE);
        const tileY = Math.floor((this.y + this.height / 2) / TILE_SIZE);
        this.onLadder = tilemap.isLadder(tileX, tileY) || tilemap.isLadder(tileX, tileY + 1);
        const onLift = tilemap.isLift(tileX, tileY) || tilemap.isLift(tileX, tileY + 1);
        const inWeb = tilemap.isWeb(tileX, tileY);
        const speedMult = inWeb ? 0.5 : 1;

        // Check if on ground
        const feetY = Math.floor((this.y + this.height + 1) / TILE_SIZE);
        const leftX = Math.floor(this.x / TILE_SIZE);
        const rightX = Math.floor((this.x + this.width - 1) / TILE_SIZE);
        this.onGround = tilemap.isSolid(leftX, feetY) || tilemap.isSolid(rightX, feetY);

        if (!this.animLocked) {
            // Horizontal movement
            this.vx = 0;
            if (input.isDown('left')) {
                this.vx = -WALK_SPEED * speedMult;
                this.facingRight = false;
            }
            if (input.isDown('right')) {
                this.vx = WALK_SPEED * speedMult;
                this.facingRight = true;
            }

            // Climbing
            if (this.onLadder || onLift) {
                this.isClimbing = true;
                if (input.isDown('up')) {
                    this.vy = -CLIMB_SPEED * speedMult;
                } else if (input.isDown('down')) {
                    this.vy = CLIMB_SPEED * speedMult;
                } else if (this.vx === 0) {
                    this.vy = 0;
                }
            } else {
                this.isClimbing = false;
            }

            // Jetpack
            if (this.hasJetpack && this.jetpackFuel > 0 && input.isDown('jump') && !this.onLadder) {
                this.vy += JETPACK_THRUST;
                this.jetpackFuel -= 4 * dt;
                this.energy = Math.max(0, this.energy - 4 * dt);
                if (this.vy < -MAX_FALL_SPEED) this.vy = -MAX_FALL_SPEED;
            }
            // Regular jump from ground
            else if (this.onGround && input.wasPressed('jump') && !this.onLadder) {
                this.vy = -7;
            }

            // Gravity
            if (!this.isClimbing && !this.onGround) {
                this.vy += GRAVITY;
                if (this.vy > MAX_FALL_SPEED) this.vy = MAX_FALL_SPEED;
            }
            if (this.onGround && this.vy > 0 && !this.isClimbing) {
                this.vy = 0;
            }
        }

        // Apply velocity with collision
        this.moveWithCollision(tilemap, dt);

        // Fall tracking
        if (!this.onGround && !this.isClimbing && this.vy > 0) {
            if (!this.isFalling) {
                this.isFalling = true;
                this.fallStartY = this.y;
            }
        }
        if (this.onGround && this.isFalling) {
            const fallDist = this.y - this.fallStartY;
            if (fallDist > FALL_DAMAGE_THRESHOLD) {
                let damage = Math.floor((fallDist - FALL_DAMAGE_THRESHOLD) / TILE_SIZE) * 10;
                if (this.hasBoots) damage = Math.floor(damage * 0.5);
                this.takeDamage(damage);
                renderer.shake(4, 0.3);
            }
            this.isFalling = false;
        }

        // Check lava contact
        const bodyTileX = Math.floor((this.x + this.width / 2) / TILE_SIZE);
        const bodyTileY = Math.floor((this.y + this.height - 4) / TILE_SIZE);
        if (tilemap.isLava(bodyTileX, bodyTileY)) {
            this.takeDamage(50 * dt);
        }

        // Update animation
        this.updateAnimation(dt);

        // Update depth tracking
        const depthMeters = tilemap.depthToMeters(tileY);
        if (depthMeters > this.deepestDepth) {
            this.deepestDepth = depthMeters;
        }

        // Reveal tiles around player
        tilemap.reveal(tileX, tileY, 5);
    }

    moveWithCollision(tilemap, dt) {
        // Horizontal
        const newX = this.x + this.vx;
        const topY = Math.floor(this.y / TILE_SIZE);
        const midY = Math.floor((this.y + this.height / 2) / TILE_SIZE);
        const botY = Math.floor((this.y + this.height - 1) / TILE_SIZE);

        if (this.vx > 0) {
            const rightEdge = Math.floor((newX + this.width) / TILE_SIZE);
            if (!tilemap.isSolid(rightEdge, topY) && !tilemap.isSolid(rightEdge, midY) && !tilemap.isSolid(rightEdge, botY)) {
                this.x = newX;
            } else {
                this.x = rightEdge * TILE_SIZE - this.width - 0.01;
                this.vx = 0;
            }
        } else if (this.vx < 0) {
            const leftEdge = Math.floor(newX / TILE_SIZE);
            if (!tilemap.isSolid(leftEdge, topY) && !tilemap.isSolid(leftEdge, midY) && !tilemap.isSolid(leftEdge, botY)) {
                this.x = newX;
            } else {
                this.x = (leftEdge + 1) * TILE_SIZE + 0.01;
                this.vx = 0;
            }
        }

        // Vertical
        const newY = this.y + this.vy;
        const leftX = Math.floor(this.x / TILE_SIZE);
        const rightX = Math.floor((this.x + this.width - 1) / TILE_SIZE);

        if (this.vy > 0) {
            const feetRow = Math.floor((newY + this.height) / TILE_SIZE);
            if (!tilemap.isSolid(leftX, feetRow) && !tilemap.isSolid(rightX, feetRow)) {
                this.y = newY;
            } else {
                this.y = feetRow * TILE_SIZE - this.height;
                this.vy = 0;
            }
        } else if (this.vy < 0) {
            const headRow = Math.floor(newY / TILE_SIZE);
            if (!tilemap.isSolid(leftX, headRow) && !tilemap.isSolid(rightX, headRow)) {
                this.y = newY;
            } else {
                this.y = (headRow + 1) * TILE_SIZE;
                this.vy = 0;
            }
        }
    }

    mine(tilemap, inventory) {
        if (this.animLocked || this.energy <= 0) return null;

        const tileX = Math.floor((this.x + this.width / 2) / TILE_SIZE);
        const tileY = Math.floor((this.y + this.height / 2) / TILE_SIZE);

        let targetX, targetY;
        if (input.isDown('down')) {
            targetX = tileX;
            targetY = tileY + 1;
        } else if (input.isDown('up')) {
            targetX = tileX;
            targetY = tileY - 1;
        } else {
            targetX = this.facingRight ? tileX + 1 : tileX - 1;
            targetY = tileY;
        }

        const tile = tilemap.getTile(targetX, targetY);
        if (tile === TILE.EMPTY || tile === TILE.BORDER || tile === TILE.LAVA) return null;
        if (TILE_PROPS[tile] && TILE_PROPS[tile].solid === false && tile < 100) return null;

        // Determine tool animation and power
        const toolDef = ITEMS[this.equippedTool];
        if (!toolDef) return null;

        // Check durability
        const dur = this.toolDurability[this.equippedTool];
        if (dur !== undefined && dur <= 0 && dur !== Infinity) return null;

        const miningPower = toolDef.miningPower || 1;
        const energyCost = toolDef.energyCost || 0;

        // Set mining animation
        let animName = 'dig';
        if (this.equippedTool === 'pick') animName = 'pick';
        else if (this.equippedTool === 'goldenpick') animName = 'gpick';
        else if (this.equippedTool === 'drill') {
            if (input.isDown('down')) animName = 'drill_down';
            else if (input.isDown('up')) animName = 'drill_up';
            else animName = 'drill';
        }

        this.setAnim(animName);
        this.animLocked = true;
        this.animLockTime = 0.3;
        this.isMining = true;

        // Consume energy
        this.energy = Math.max(0, this.energy - energyCost);

        // Reduce tile HP
        let hp = tilemap.getHP(targetX, targetY);
        hp -= miningPower;

        // Screen shake
        renderer.shake(2, 0.1);

        if (hp <= 0) {
            // Tile destroyed!
            const worldX = targetX * TILE_SIZE + TILE_SIZE / 2;
            const worldY = targetY * TILE_SIZE + TILE_SIZE / 2;

            // Spawn mining particles
            particles.spawnMiningParticles(worldX, worldY, tile >= 100 ? 'ore' : 'earth');
            renderer.shake(4, 0.15);

            // Collect ore/artefact
            let collected = null;
            if (tile >= 100 && tile < 200) {
                const oreDef = ORE_DEFS[tile];
                if (oreDef) {
                    collected = { type: 'ore', tileId: tile, name: oreDef.name, value: oreDef.value, icon: oreDef.objSprite };
                    particles.spawnOreCollect(worldX, worldY);
                    particles.spawnText(worldX, worldY - 20, `+${oreDef.name}`, '#ffcc00');
                }
            } else if (tile >= 200) {
                const artDef = ARTEFACT_DEFS[tile];
                if (artDef) {
                    collected = { type: 'artefact', tileId: tile, name: artDef.name, value: artDef.value, icon: artDef.sprite, lore: artDef.lore };
                    particles.spawnOreCollect(worldX, worldY);
                    particles.spawnText(worldX, worldY - 20, `${artDef.name}!`, '#ff44ff');
                    this.artefactsFound++;
                    if (tile === TILE.ART_RING) this.ringFound = true;
                }
            } else if (tile === TILE.SPIDER_NEST) {
                this.nestsDestroyed++;
                particles.spawnText(worldX, worldY - 20, 'Nest Destroyed!', '#ff4444');
            }

            tilemap.setTile(targetX, targetY, TILE.EMPTY);

            // Reduce tool durability
            if (this.toolDurability[this.equippedTool] !== Infinity) {
                this.toolDurability[this.equippedTool]--;
            }

            return collected;
        } else {
            tilemap.setHP(targetX, targetY, hp);
            // Reduce tool durability
            if (this.toolDurability[this.equippedTool] !== Infinity) {
                this.toolDurability[this.equippedTool]--;
            }
            return null;
        }
    }

    attack(enemies) {
        if (this.animLocked || this.energy < 3) return;

        this.setAnim('saber');
        this.animLocked = true;
        this.animLockTime = 0.25;
        this.isAttacking = true;
        this.energy -= 3;

        // Check hitbox
        const attackRange = TILE_SIZE * 1.2;
        const attackX = this.facingRight ? this.x + this.width : this.x - attackRange;
        const attackY = this.y;
        const attackW = attackRange;
        const attackH = this.height;

        let hitEnemy = null;
        for (const enemy of enemies) {
            if (enemy.dead) continue;
            if (enemy.x < attackX + attackW && enemy.x + enemy.width > attackX &&
                enemy.y < attackY + attackH && enemy.y + enemy.height > attackY) {
                const dmg = ITEMS.saber.damage || 25;
                enemy.takeDamage(dmg, this.facingRight ? 1 : -1);
                hitEnemy = enemy;
                renderer.shake(3, 0.15);
                break;
            }
        }

        // Reduce saber durability
        if (this.toolDurability.saber !== undefined && this.toolDurability.saber !== Infinity) {
            this.toolDurability.saber--;
        }

        return hitEnemy;
    }

    takeDamage(amount) {
        if (this.invulnerable || this.isDead) return;
        this.hp -= amount;
        this.invulnerable = true;
        this.invulnTimer = 0.5;
        renderer.shake(3, 0.2);

        if (this.hp <= 0) {
            this.hp = 0;
            this.die();
        }
    }

    die() {
        this.isDead = true;
        this.setAnim('die');
        this.vx = 0;
        this.vy = 0;
    }

    respawn(tilemap) {
        this.isDead = false;
        this.hp = this.maxHp;
        this.oxygen = this.maxOxygen;
        this.energy = this.maxEnergy;
        this.x = Math.floor(tilemap.width / 2) * TILE_SIZE;
        this.y = (tilemap.surfaceHeight - 2) * TILE_SIZE;
        this.vx = 0;
        this.vy = 0;
        this.invulnerable = true;
        this.invulnTimer = 2;
        this.setAnim('idle');

        // Lose 25% of inventory
        const loseCount = Math.floor(this.inventory.length * 0.25);
        for (let i = 0; i < loseCount; i++) {
            if (this.inventory.length > 0) {
                const idx = Math.floor(Math.random() * this.inventory.length);
                this.inventory.splice(idx, 1);
            }
        }
    }

    heal(amount) {
        this.hp = Math.min(this.maxHp, this.hp + amount);
    }

    addEnergy(amount) {
        this.energy = Math.min(this.maxEnergy, this.energy + amount);
    }

    addOxygen(amount) {
        this.oxygen = Math.min(this.maxOxygen, this.oxygen + amount);
    }

    setAnim(name) {
        if (this.anim !== name) {
            this.anim = name;
            this.animFrame = 0;
            this.animTimer = 0;
        }
    }

    updateAnimation(dt) {
        const animDef = PLAYER_ANIMATIONS[this.anim];
        if (!animDef) return;

        this.animTimer += dt;
        const frameDur = 1 / animDef.fps;

        if (this.animTimer >= frameDur) {
            this.animTimer -= frameDur;
            this.animFrame++;
            if (this.animFrame >= animDef.frames.length) {
                if (animDef.loop) {
                    this.animFrame = 0;
                } else {
                    this.animFrame = animDef.frames.length - 1;
                }
            }
        }

        // Auto-set animation based on state
        if (!this.animLocked) {
            if (this.isClimbing && (input.isDown('up') || input.isDown('down'))) {
                this.setAnim('climb');
            } else if (!this.onGround && !this.isClimbing) {
                if (this.hasJetpack && input.isDown('jump') && this.jetpackFuel > 0) {
                    this.setAnim('jetpack');
                } else {
                    this.setAnim('fall');
                }
            } else if (this.vx !== 0) {
                this.setAnim('walk');
            } else {
                this.setAnim('idle');
            }
        }
    }

    draw(camera) {
        const animDef = PLAYER_ANIMATIONS[this.anim];
        if (!animDef) return;

        const frameKey = animDef.frames[this.animFrame] || animDef.frames[0];
        const img = getImage(frameKey);
        if (!img) return;

        const shakeOff = renderer.getShakeOffset();
        const screenX = this.x - camera.x + renderer.getWidth() / 2 + shakeOff.x;
        const screenY = this.y - camera.y + renderer.getHeight() / 2 + shakeOff.y;

        // Invulnerability flash
        if (this.invulnerable && Math.floor(Date.now() / 80) % 2 === 0) {
            return; // Flicker
        }

        renderer.drawSprite(img, screenX - 8, screenY - 4, TILE_SIZE, TILE_SIZE, !this.facingRight);
    }

    getTilePos() {
        return {
            x: Math.floor((this.x + this.width / 2) / TILE_SIZE),
            y: Math.floor((this.y + this.height / 2) / TILE_SIZE)
        };
    }
}
