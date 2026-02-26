// Spider enemy AI
import { TILE_SIZE, GRAVITY, MAX_FALL_SPEED } from '../data/gamedata.js';
import { getImage } from '../engine/assets.js';
import * as renderer from '../engine/renderer.js';
import * as particles from '../engine/particles.js';

const SPIDER1_ANIMS = ['r-spider1a', 'r-spider1b', 'r-spider1c'];
const SPIDER2_ANIMS = ['r-spider2a', 'r-spider2b', 'r-spider2c'];

export class Spider {
    constructor(x, y, type = 1) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.width = 48;
        this.height = 32;
        this.type = type;
        this.facingRight = Math.random() > 0.5;
        this.dead = false;

        // Stats
        this.hp = type === 1 ? 20 : 35;
        this.maxHp = this.hp;
        this.damage = type === 1 ? 10 : 15;
        this.speed = type === 1 ? 1.2 : 2;
        this.detectionRange = 4 * TILE_SIZE;

        // Possessed state
        this.possessed = false;

        // AI state
        this.state = 'patrol'; // patrol, chase, stunned
        this.patrolDir = this.facingRight ? 1 : -1;
        this.patrolTimer = 2 + Math.random() * 3;
        this.stunTimer = 0;
        this.attackCooldown = 0;

        // Animation
        this.animFrame = 0;
        this.animTimer = 0;

        // Knockback
        this.knockbackVx = 0;
    }

    update(dt, tilemap, player) {
        if (this.dead) return;

        // Stun
        if (this.stunTimer > 0) {
            this.stunTimer -= dt;
            this.vx = this.knockbackVx;
            this.knockbackVx *= 0.9;
        } else {
            this.attackCooldown = Math.max(0, this.attackCooldown - dt);

            // Detection
            const dist = Math.sqrt(
                (this.x - player.x) ** 2 + (this.y - player.y) ** 2
            );
            const range = this.possessed ? this.detectionRange * 1.5 : this.detectionRange;

            if (dist < range && !player.isDead) {
                this.state = 'chase';
            } else {
                this.state = 'patrol';
            }

            if (this.state === 'chase') {
                const speed = this.possessed ? this.speed * 2 : this.speed;
                if (player.x < this.x) {
                    this.vx = -speed;
                    this.facingRight = false;
                } else {
                    this.vx = speed;
                    this.facingRight = true;
                }

                // Check if player is reachable (same level or nearby)
                if (Math.abs(player.y - this.y) > TILE_SIZE * 3) {
                    // Type 2 can climb
                    if (this.type === 2 && player.y < this.y) {
                        this.vy = -this.speed;
                    }
                }
            } else {
                // Patrol
                this.patrolTimer -= dt;
                if (this.patrolTimer <= 0) {
                    this.patrolDir *= -1;
                    this.patrolTimer = 2 + Math.random() * 3;
                }
                this.vx = this.patrolDir * this.speed * 0.5;
                this.facingRight = this.patrolDir > 0;
            }

            // Contact damage
            if (this.attackCooldown <= 0 && !player.isDead && !player.invulnerable) {
                if (this.x < player.x + player.width && this.x + this.width > player.x &&
                    this.y < player.y + player.height && this.y + this.height > player.y) {
                    const dmg = this.possessed ? this.damage * 2 : this.damage;
                    player.takeDamage(dmg);
                    this.attackCooldown = 1;
                    // Knockback player
                    player.vx = this.facingRight ? 3 : -3;
                    player.vy = -2;
                }
            }
        }

        // Gravity
        this.vy += GRAVITY * 0.5;
        if (this.vy > MAX_FALL_SPEED) this.vy = MAX_FALL_SPEED;

        // Collision
        this.moveWithCollision(tilemap);

        // Animation
        this.animTimer += dt;
        if (this.animTimer > 0.15) {
            this.animTimer = 0;
            this.animFrame = (this.animFrame + 1) % 3;
        }
    }

    moveWithCollision(tilemap) {
        // Horizontal
        const newX = this.x + this.vx;
        const topY = Math.floor(this.y / TILE_SIZE);
        const botY = Math.floor((this.y + this.height - 1) / TILE_SIZE);

        if (this.vx > 0) {
            const rightEdge = Math.floor((newX + this.width) / TILE_SIZE);
            if (!tilemap.isSolid(rightEdge, topY) && !tilemap.isSolid(rightEdge, botY)) {
                this.x = newX;
            } else {
                this.vx = 0;
                this.patrolDir *= -1;
            }
        } else if (this.vx < 0) {
            const leftEdge = Math.floor(newX / TILE_SIZE);
            if (!tilemap.isSolid(leftEdge, topY) && !tilemap.isSolid(leftEdge, botY)) {
                this.x = newX;
            } else {
                this.vx = 0;
                this.patrolDir *= -1;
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
                this.vy = 0;
            }
        }
    }

    takeDamage(amount, knockDir) {
        this.hp -= amount;
        this.stunTimer = 0.3;
        this.knockbackVx = knockDir * 5;
        this.vy = -3;

        particles.spawnText(this.x + this.width / 2, this.y - 10, `-${amount}`, '#ff4444');

        if (this.hp <= 0) {
            this.die();
        }
    }

    die() {
        this.dead = true;
        particles.spawn(this.x + this.width / 2, this.y + this.height / 2, 'p_smoke', 5, { spread: 60 });
        // Drop
        this.dropLoot = true;
    }

    draw(camera) {
        if (this.dead) return;

        const anims = this.type === 1 ? SPIDER1_ANIMS : SPIDER2_ANIMS;
        const frameKey = anims[this.animFrame % anims.length];
        const img = getImage(frameKey);
        if (!img) return;

        const shakeOff = renderer.getShakeOffset();
        const screenX = this.x - camera.x + renderer.getWidth() / 2 + shakeOff.x;
        const screenY = this.y - camera.y + renderer.getHeight() / 2 + shakeOff.y;

        const tint = this.possessed ? 'hue-rotate(-30deg) saturate(2) brightness(1.2)' : null;
        renderer.drawSprite(img, screenX, screenY, this.width, this.height, !this.facingRight, tint);

        // Health bar
        if (this.hp < this.maxHp) {
            renderer.drawBar(screenX, screenY - 8, this.width, 4, this.hp / this.maxHp, '#ff3333', '#550000');
        }

        // Exclamation for possessed
        if (this.possessed) {
            const exclImg = getImage('sym_exclamation');
            if (exclImg) {
                renderer.drawSprite(exclImg, screenX + this.width / 2 - 8, screenY - 24, 16, 16);
            }
        }
    }
}
