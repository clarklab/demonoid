// Canvas renderer with camera and parallax support
import { getImage } from './assets.js';

let canvas, ctx;
let canvasWidth, canvasHeight;
let screenShake = { x: 0, y: 0, intensity: 0, duration: 0 };

export function init(canvasEl) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    resize();
    window.addEventListener('resize', resize);
}

function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasWidth = window.innerWidth;
    canvasHeight = window.innerHeight;
    canvas.width = canvasWidth * dpr;
    canvas.height = canvasHeight * dpr;
    canvas.style.width = canvasWidth + 'px';
    canvas.style.height = canvasHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
}

export function getWidth() { return canvasWidth; }
export function getHeight() { return canvasHeight; }
export function getCtx() { return ctx; }

export function clear() {
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
}

export function shake(intensity, duration) {
    screenShake.intensity = intensity;
    screenShake.duration = duration;
}

export function updateShake(dt) {
    if (screenShake.duration > 0) {
        screenShake.duration -= dt;
        screenShake.x = (Math.random() - 0.5) * screenShake.intensity * 2;
        screenShake.y = (Math.random() - 0.5) * screenShake.intensity * 2;
        screenShake.intensity *= 0.95;
    } else {
        screenShake.x = 0;
        screenShake.y = 0;
    }
}

export function getShakeOffset() {
    return { x: screenShake.x, y: screenShake.y };
}

export function drawParallax(camera, isUnderground, depth) {
    if (isUnderground) {
        // Dark gradient underground
        const darkness = Math.min(depth / 1000, 1);
        const r = Math.floor(10 - darkness * 8);
        const g = Math.floor(12 - darkness * 10);
        const b = Math.floor(20 - darkness * 15);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

        // Lava glow in zone 4-5
        if (depth > 450) {
            const glowIntensity = Math.min((depth - 450) / 550, 0.3);
            const gradient = ctx.createRadialGradient(
                canvasWidth / 2, canvasHeight, 0,
                canvasWidth / 2, canvasHeight, canvasHeight * 0.8
            );
            gradient.addColorStop(0, `rgba(255, 60, 0, ${glowIntensity})`);
            gradient.addColorStop(1, 'rgba(255, 60, 0, 0)');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvasWidth, canvasHeight);
        }
        return;
    }

    // Surface parallax
    const bgImg = getImage('background');
    if (bgImg) {
        // Tile the background to fill screen
        const scale = canvasHeight / (bgImg.height || 128);
        const bgW = (bgImg.width || 192) * scale;
        const offsetX = -(camera.x * 0.05) % bgW;
        for (let x = offsetX - bgW; x < canvasWidth + bgW; x += bgW) {
            ctx.drawImage(bgImg, x, 0, bgW, canvasHeight);
        }
    }

    // Hills
    drawParallaxLayer('lb-px-background_hill1', camera, 0.2, 0.55);
    drawParallaxLayer('lb-px-background_hill2', camera, 0.2, 0.5);

    // Forest
    drawParallaxLayer('lb-px-background_forest1', camera, 0.4, 0.45);
    drawParallaxLayer('lb-px-background_forest2', camera, 0.4, 0.42);

    // Grass
    drawParallaxLayer('lb-px-background_gras1', camera, 0.6, 0.6);
    drawParallaxLayer('lb-px-background_gras2', camera, 0.6, 0.58);

    // Clouds
    drawClouds(camera);
}

function drawParallaxLayer(imgKey, camera, scrollSpeed, yPosition) {
    const img = getImage(imgKey);
    if (!img || !img.width) return;
    const scale = 3;
    const w = img.width * scale;
    const h = img.height * scale;
    const y = canvasHeight * yPosition - h / 2;
    const offsetX = -(camera.x * scrollSpeed) % w;
    for (let x = offsetX - w; x < canvasWidth + w; x += w) {
        ctx.drawImage(img, x, y, w, h);
    }
}

let cloudPositions = null;
function drawClouds(camera) {
    if (!cloudPositions) {
        cloudPositions = [];
        for (let i = 0; i < 8; i++) {
            cloudPositions.push({
                x: Math.random() * 3000,
                y: 20 + Math.random() * 120,
                speed: 0.2 + Math.random() * 0.3,
                img: `lb-px-cloud_${1 + Math.floor(Math.random() * 4)}`,
                scale: 1.5 + Math.random() * 1.5
            });
        }
    }
    for (const cloud of cloudPositions) {
        const img = getImage(cloud.img);
        if (!img || !img.width) continue;
        cloud.x += cloud.speed * 0.016;
        if (cloud.x > 3000) cloud.x = -img.width * cloud.scale;
        const screenX = cloud.x - camera.x * 0.1;
        ctx.globalAlpha = 0.7;
        ctx.drawImage(img, screenX, cloud.y, img.width * cloud.scale, img.height * cloud.scale);
        ctx.globalAlpha = 1;
    }
}

export function drawSprite(img, x, y, w, h, flipX = false, tint = null) {
    if (!img) return;
    ctx.save();
    if (tint) {
        ctx.filter = tint;
    }
    if (flipX) {
        ctx.translate(x + w, y);
        ctx.scale(-1, 1);
        ctx.drawImage(img, 0, 0, w, h);
    } else {
        ctx.drawImage(img, x, y, w, h);
    }
    ctx.restore();
}

export function drawRect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
}

export function drawText(text, x, y, color = '#fff', size = 14, align = 'left') {
    ctx.font = `bold ${size}px 'Courier New', monospace`;
    ctx.textAlign = align;
    ctx.fillStyle = '#000';
    ctx.fillText(text, x + 1, y + 1);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
}

export function drawBar(x, y, w, h, ratio, color, bgColor = '#333') {
    ctx.fillStyle = bgColor;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w * Math.max(0, Math.min(1, ratio)), h);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);
}
