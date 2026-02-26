// Wall monster AI
import { TILE, TILE_SIZE } from '../data/gamedata.js';
import { getImage } from '../engine/assets.js';
import * as renderer from '../engine/renderer.js';
import * as particles from '../engine/particles.js';

export class Monster {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = TILE_SIZE;
        this.height = TILE_SIZE;
        this.dead = false;

        this.hp = 50;
        this.maxHp = 50;
        this.damage = 25;
        this.state = 'dormant'; // dormant, awakening, active
        this.stateTimer = 0;
        this.detectionRange = 3 * TILE_SIZE;
        this.facingRight = true;
        this.vx = 0;
        this.vy = 0;
        this.lungeTimer = 0;
        this.attackCooldown = 0;
    }

    update(dt, tilemap, player) {
        if (this.dead) return;

        const dist = Math.sqrt((this.x - player.x) ** 2 + (this.y - player.y) ** 2);

        if (this.state === 'dormant') {
            if (dist < this.detectionRange) {
                this.state = 'awakening';
                this.stateTimer = 1.5;
            }
        } else if (this.state === 'awakening') {
            this.stateTimer -= dt;
            if (this.stateTimer <= 0) {
                this.state = 'active';
                // Burst from wall
                renderer.shake(5, 0.3);
                particles.spawn(this.x + this.width / 2, this.y + this.height / 2, 'p_stone', 8, { spread: 100 });
            }
        } else if (this.state === 'active') {
            this.attackCooldown = Math.max(0, this.attackCooldown - dt);

            // Lunge at player
            this.facingRight = player.x > this.x;
            this.lungeTimer -= dt;

            if (this.lungeTimer <= 0 && dist < this.detectionRange * 2) {
                // Lunge
                const dx = player.x - this.x;
                const dy = player.y - this.y;
                const len = Math.sqrt(dx * dx + dy * dy) || 1;
                this.vx = (dx / len) * 4;
                this.vy = (dy / len) * 4;
                this.lungeTimer = 2;
            }

            this.vx *= 0.95;
            this.vy *= 0.95;
            this.x += this.vx;
            this.y += this.vy;

            // Contact damage
            if (this.attackCooldown <= 0 && !player.isDead && !player.invulnerable) {
                if (this.x < player.x + player.width && this.x + this.width > player.x &&
                    this.y < player.y + player.height && this.y + this.height > player.y) {
                    player.takeDamage(this.damage);
                    this.attackCooldown = 1.5;
                }
            }
        }
    }

    takeDamage(amount, knockDir) {
        if (this.state !== 'active') return;
        this.hp -= amount;
        this.vx += knockDir * 3;
        this.vy = -2;
        particles.spawnText(this.x + this.width / 2, this.y - 10, `-${amount}`, '#ff4444');

        if (this.hp <= 0) {
            this.die();
        }
    }

    die() {
        this.dead = true;
        particles.spawn(this.x + this.width / 2, this.y + this.height / 2, 'p_stone', 10, { spread: 80 });
        particles.spawn(this.x + this.width / 2, this.y + this.height / 2, 'p_smoke', 5, { spread: 60 });
    }

    draw(camera) {
        if (this.dead) return;

        let spriteKey;
        if (this.state === 'dormant') spriteKey = 'r-monster0';
        else if (this.state === 'awakening') spriteKey = 'r-monster1';
        else spriteKey = 'r-monster2';

        const img = getImage(spriteKey);
        if (!img) return;

        const shakeOff = renderer.getShakeOffset();
        const screenX = this.x - camera.x + renderer.getWidth() / 2 + shakeOff.x;
        const screenY = this.y - camera.y + renderer.getHeight() / 2 + shakeOff.y;

        renderer.drawSprite(img, screenX, screenY, this.width, this.height, !this.facingRight);

        if (this.state === 'active' && this.hp < this.maxHp) {
            renderer.drawBar(screenX, screenY - 8, this.width, 4, this.hp / this.maxHp, '#ff3333', '#550000');
        }
    }
}
