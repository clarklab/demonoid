// Final boss: La Mano del Diablo
import { TILE_SIZE } from '../data/gamedata.js';
import { getImage } from '../engine/assets.js';
import * as renderer from '../engine/renderer.js';
import * as particles from '../engine/particles.js';

export class Boss {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = TILE_SIZE * 2;
        this.height = TILE_SIZE * 2;
        this.dead = false;
        this.active = false;

        this.hp = 300;
        this.maxHp = 300;
        this.phase = 1;

        this.state = 'idle'; // idle, lunge, recover, spawn
        this.stateTimer = 3;
        this.moveDir = 1;
        this.moveSpeed = 1;

        this.vx = 0;
        this.vy = 0;

        // Ring (weak point)
        this.ringAngle = 0;
        this.ringVulnerable = false;
        this.ringHits = 0;
        this.ringHitsNeeded = 5;

        // Spawn timer
        this.spawnTimer = 10;
        this.spawnedEnemies = [];

        this.attackCooldown = 0;
        this.lungeTarget = null;

        // Arena bounds
        this.arenaLeft = 0;
        this.arenaRight = 0;
        this.arenaTop = 0;
        this.arenaBottom = 0;

        // Animation
        this.pulseTimer = 0;
        this.auraParticleTimer = 0;
    }

    activate(arenaX, arenaY, arenaW, arenaH) {
        this.active = true;
        this.arenaLeft = arenaX;
        this.arenaRight = arenaX + arenaW;
        this.arenaTop = arenaY;
        this.arenaBottom = arenaY + arenaH;
        this.x = arenaX + arenaW / 2 - this.width / 2;
        this.y = arenaY + arenaH / 3;
    }

    update(dt, player, spawnSpiderCallback) {
        if (this.dead || !this.active) return;

        this.pulseTimer += dt;
        this.ringAngle += dt * 2;
        this.attackCooldown = Math.max(0, this.attackCooldown - dt);

        // Determine phase
        const hpRatio = this.hp / this.maxHp;
        if (hpRatio <= 0.3) this.phase = 3;
        else if (hpRatio <= 0.6) this.phase = 2;
        else this.phase = 1;

        this.moveSpeed = 1 + (3 - this.phase) * 0.5;

        // Aura particles
        this.auraParticleTimer += dt;
        if (this.auraParticleTimer > 0.1) {
            this.auraParticleTimer = 0;
            particles.spawn(
                this.x + this.width / 2 + (Math.random() - 0.5) * this.width,
                this.y + this.height / 2 + (Math.random() - 0.5) * this.height,
                'r-p_exp3', 1,
                { life: 0.5, gravity: -0.1, size: 16, scale: 0.8 }
            );
        }

        // State machine
        this.stateTimer -= dt;

        if (this.state === 'idle') {
            // Float side to side
            this.x += this.moveDir * this.moveSpeed;
            this.y += Math.sin(this.pulseTimer * 2) * 0.3;

            if (this.x <= this.arenaLeft + TILE_SIZE) this.moveDir = 1;
            if (this.x + this.width >= this.arenaRight - TILE_SIZE) this.moveDir = -1;

            if (this.stateTimer <= 0) {
                this.state = 'lunge';
                this.stateTimer = 0.5;
                this.lungeTarget = { x: player.x, y: player.y };
                // Telegraph
                renderer.shake(2, 0.3);
            }
        } else if (this.state === 'lunge') {
            if (this.lungeTarget) {
                const dx = this.lungeTarget.x - this.x;
                const dy = this.lungeTarget.y - this.y;
                const len = Math.sqrt(dx * dx + dy * dy) || 1;
                this.x += (dx / len) * 6;
                this.y += (dy / len) * 6;
            }

            if (this.stateTimer <= 0) {
                this.state = 'recover';
                this.stateTimer = 1.5;
                this.ringVulnerable = true;
                renderer.shake(6, 0.3);
            }

            // Contact damage
            if (this.attackCooldown <= 0 && !player.isDead && !player.invulnerable) {
                if (this.x < player.x + player.width && this.x + this.width > player.x &&
                    this.y < player.y + player.height && this.y + this.height > player.y) {
                    player.takeDamage(30);
                    this.attackCooldown = 1;
                }
            }
        } else if (this.state === 'recover') {
            // Slowly float back
            this.vx *= 0.95;
            this.vy *= 0.95;

            if (this.stateTimer <= 0) {
                this.ringVulnerable = false;
                this.state = 'idle';
                this.stateTimer = 4 + Math.random() * 4 - this.phase * 1.5;
            }
        }

        // Spawn spiders
        this.spawnTimer -= dt;
        const spawnRate = this.phase === 3 ? 5 : 10;
        if (this.spawnTimer <= 0 && spawnSpiderCallback) {
            const spawnX = this.arenaLeft + Math.random() * (this.arenaRight - this.arenaLeft);
            const spawnY = this.arenaTop + TILE_SIZE;
            spawnSpiderCallback(spawnX, spawnY, this.phase >= 2 ? 2 : 1, true);
            this.spawnTimer = spawnRate;
        }
    }

    hitRing(attackX, attackY, attackW, attackH) {
        if (!this.ringVulnerable || this.dead) return false;

        const ringX = this.x + this.width / 2 + Math.cos(this.ringAngle) * (this.width * 0.8);
        const ringY = this.y + this.height / 2 + Math.sin(this.ringAngle) * (this.height * 0.6);
        const ringSize = 24;

        if (attackX < ringX + ringSize && attackX + attackW > ringX - ringSize &&
            attackY < ringY + ringSize && attackY + attackH > ringY - ringSize) {
            this.ringHits++;
            renderer.shake(8, 0.4);
            particles.spawnExplosion(ringX, ringY);
            particles.spawnText(ringX, ringY - 30, 'HIT!', '#ff00ff');

            if (this.ringHits >= this.ringHitsNeeded) {
                this.ringHits = 0;
                this.hp -= this.maxHp / 3;

                if (this.hp <= 0) {
                    this.hp = 0;
                    this.die();
                }
            }
            return true;
        }
        return false;
    }

    die() {
        this.dead = true;
        this.active = false;
        // Massive explosion
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                particles.spawnExplosion(
                    this.x + Math.random() * this.width,
                    this.y + Math.random() * this.height
                );
                renderer.shake(10, 0.5);
            }, i * 200);
        }
    }

    draw(camera) {
        if (this.dead || !this.active) return;

        const shakeOff = renderer.getShakeOffset();
        const screenX = this.x - camera.x + renderer.getWidth() / 2 + shakeOff.x;
        const screenY = this.y - camera.y + renderer.getHeight() / 2 + shakeOff.y;

        // Draw boss body (monster2 scaled 2x, red tinted)
        const img = getImage('r-monster2');
        if (img) {
            const pulse = 1 + Math.sin(this.pulseTimer * 4) * 0.05;
            const w = this.width * pulse;
            const h = this.height * pulse;
            renderer.drawSprite(img, screenX - (w - this.width) / 2, screenY - (h - this.height) / 2, w, h, false, 'hue-rotate(-30deg) saturate(3) brightness(1.3)');
        }

        // Draw orbiting ring
        const ringX = screenX + this.width / 2 + Math.cos(this.ringAngle) * (this.width * 0.8) - 16;
        const ringY = screenY + this.height / 2 + Math.sin(this.ringAngle) * (this.height * 0.6) - 16;
        const ringImg = getImage('r-artefact_ring');
        if (ringImg) {
            const ctx = renderer.getCtx();
            if (this.ringVulnerable) {
                ctx.shadowColor = '#ff00ff';
                ctx.shadowBlur = 20;
            }
            ctx.drawImage(ringImg, ringX, ringY, 32, 32);
            ctx.shadowBlur = 0;
        }

        // Health bar
        const barW = this.width * 1.5;
        renderer.drawBar(screenX + this.width / 2 - barW / 2, screenY - 20, barW, 8, this.hp / this.maxHp, '#ff0066', '#440000');
        renderer.drawText(`LA MANO DEL DIABLO`, screenX + this.width / 2, screenY - 30, '#ff4444', 10, 'center');
        renderer.drawText(`Phase ${this.phase}`, screenX + this.width / 2, screenY - 42, '#cc8800', 9, 'center');
    }
}
