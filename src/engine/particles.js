// Particle system
import { getImage } from './assets.js';
import * as renderer from './renderer.js';

const particles = [];
const MAX_PARTICLES = 200;

export function spawn(x, y, type, count = 5, options = {}) {
    for (let i = 0; i < count && particles.length < MAX_PARTICLES; i++) {
        const spread = options.spread || 60;
        particles.push({
            x: x + (Math.random() - 0.5) * 16,
            y: y + (Math.random() - 0.5) * 16,
            vx: (Math.random() - 0.5) * spread * 0.05,
            vy: -Math.random() * spread * 0.05 - 1,
            life: options.life || (0.5 + Math.random() * 0.5),
            maxLife: options.life || 1,
            type: type,
            size: options.size || (8 + Math.random() * 8),
            gravity: options.gravity !== undefined ? options.gravity : 0.1,
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.2,
            alpha: 1,
            scale: options.scale || 1,
        });
    }
}

export function spawnExplosion(x, y) {
    // Spawn a sequence of explosion frames
    for (let i = 0; i < 10; i++) {
        setTimeout(() => {
            spawn(x, y, `r-p_exp${i}`, 1, {
                life: 0.15,
                spread: 10,
                gravity: 0,
                size: 48,
                scale: 2
            });
        }, i * 50);
    }
    // Ring effect
    spawn(x, y, 'r-p_ring', 1, { life: 0.5, gravity: 0, size: 20, scale: 3 });
    // Debris
    spawn(x, y, 'p_stone', 10, { spread: 120, life: 1.5 });
    spawn(x, y, 'p_smoke', 8, { spread: 80, life: 1 });
}

export function spawnMiningParticles(x, y, tileType) {
    const pType = tileType.includes('stone') || tileType.includes('wall') || tileType.includes('rock') ? 'p_stone' : 'p_earth';
    spawn(x, y, pType, 5, { spread: 80, life: 0.8 });
    spawn(x, y, 'p_smoke', 2, { spread: 40, life: 0.5, gravity: -0.02 });
}

export function spawnOreCollect(x, y) {
    spawn(x, y, 'p_money', 3, { spread: 30, life: 0.8, gravity: -0.05 });
}

export function spawnText(x, y, text, color = '#ffcc00') {
    particles.push({
        x, y,
        vx: 0, vy: -1.5,
        life: 1.2, maxLife: 1.2,
        type: '_text',
        text, color,
        size: 14, gravity: 0,
        rotation: 0, rotSpeed: 0, alpha: 1, scale: 1
    });
}

export function update(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        if (p.life <= 0) {
            particles.splice(i, 1);
            continue;
        }
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.rotation += p.rotSpeed;
        p.alpha = Math.min(1, p.life / (p.maxLife * 0.3));
    }
}

export function draw(camera) {
    const shakeOff = renderer.getShakeOffset();
    const ctx = renderer.getCtx();
    for (const p of particles) {
        const sx = p.x - camera.x + renderer.getWidth() / 2 + shakeOff.x;
        const sy = p.y - camera.y + renderer.getHeight() / 2 + shakeOff.y;

        // Skip off-screen particles
        if (sx < -64 || sx > renderer.getWidth() + 64 || sy < -64 || sy > renderer.getHeight() + 64) continue;

        ctx.globalAlpha = p.alpha;

        if (p.type === '_text') {
            ctx.font = `bold ${p.size}px monospace`;
            ctx.fillStyle = '#000';
            ctx.fillText(p.text, sx + 1, sy + 1);
            ctx.fillStyle = p.color;
            ctx.fillText(p.text, sx, sy);
        } else {
            const img = getImage(p.type);
            if (img) {
                const s = p.size * p.scale;
                ctx.save();
                ctx.translate(sx, sy);
                ctx.rotate(p.rotation);
                ctx.drawImage(img, -s / 2, -s / 2, s, s);
                ctx.restore();
            } else {
                // Fallback colored circle
                ctx.fillStyle = p.type.includes('earth') ? '#8B6914' : '#888';
                ctx.beginPath();
                ctx.arc(sx, sy, p.size * 0.3, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }
    ctx.globalAlpha = 1;
}

export function clear() {
    particles.length = 0;
}
