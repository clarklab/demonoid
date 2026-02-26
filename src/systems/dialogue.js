// NPC dialogue system
import { DIALOGUE } from '../data/gamedata.js';
import { getImage } from '../engine/assets.js';
import * as renderer from '../engine/renderer.js';
import * as input from '../engine/input.js';

export class DialogueSystem {
    constructor() {
        this.active = false;
        this.speaker = '';
        this.portrait = '';
        this.text = '';
        this.queue = [];
        this.charIndex = 0;
        this.charTimer = 0;
        this.charSpeed = 0.03;
        this.waitingForInput = false;
        this.onComplete = null;
    }

    show(speaker, portrait, texts, onComplete = null) {
        this.active = true;
        this.speaker = speaker;
        this.portrait = portrait;
        this.queue = Array.isArray(texts) ? [...texts] : [texts];
        this.onComplete = onComplete;
        this.nextLine();
    }

    showNPCDialogue(npcId, zone = 1) {
        const dialogues = DIALOGUE[npcId];
        if (!dialogues) return;

        let texts = dialogues.greeting;
        if (zone >= 5 && dialogues.zone5) texts = dialogues.zone5;
        else if (zone >= 4 && dialogues.zone4) texts = dialogues.zone4;
        else if (zone >= 3 && dialogues.zone3) texts = dialogues.zone3;
        else if (zone >= 2 && dialogues.zone2) texts = dialogues.zone2;

        const text = texts[Math.floor(Math.random() * texts.length)];
        const portraits = { dwarf: 'dwarf0', mary: 'mary0', chicken: 'chicken0' };
        const names = { dwarf: 'Dwarf Foreman', mary: 'Mary', chicken: 'Chicken' };

        this.show(names[npcId] || npcId, portraits[npcId] || 'miner0', [text]);
    }

    showSignText(signIndex) {
        const signs = DIALOGUE.signs;
        const text = signs[signIndex % signs.length];
        this.show('Sign', null, [text]);
    }

    nextLine() {
        if (this.queue.length === 0) {
            this.close();
            return;
        }
        this.text = this.queue.shift();
        this.charIndex = 0;
        this.charTimer = 0;
        this.waitingForInput = false;
    }

    close() {
        this.active = false;
        if (this.onComplete) {
            this.onComplete();
            this.onComplete = null;
        }
    }

    update(dt) {
        if (!this.active) return;

        if (!this.waitingForInput) {
            this.charTimer += dt;
            if (this.charTimer >= this.charSpeed) {
                this.charTimer = 0;
                this.charIndex++;
                if (this.charIndex >= this.text.length) {
                    this.waitingForInput = true;
                }
            }
        }

        if (input.wasPressed('interact') || input.wasPressed('action') || input.wasPressed('jump')) {
            if (this.waitingForInput) {
                this.nextLine();
            } else {
                // Skip to end
                this.charIndex = this.text.length;
                this.waitingForInput = true;
            }
        }

        if (input.wasPressed('escape')) {
            this.close();
        }
    }

    draw() {
        if (!this.active) return;

        const ctx = renderer.getCtx();
        const w = renderer.getWidth();
        const h = renderer.getHeight();

        // Textbox background
        const boxH = 120;
        const boxY = h - boxH - 20;
        const boxX = 20;
        const boxW = w - 40;

        const bgImg = getImage('rm-textbox');
        if (bgImg) {
            ctx.drawImage(bgImg, boxX, boxY, boxW, boxH);
        } else {
            ctx.fillStyle = 'rgba(20, 15, 10, 0.95)';
            ctx.fillRect(boxX, boxY, boxW, boxH);
            ctx.strokeStyle = '#c0a060';
            ctx.lineWidth = 2;
            ctx.strokeRect(boxX, boxY, boxW, boxH);
        }

        // Portrait
        const portraitSize = 80;
        const portraitX = boxX + 10;
        const portraitY = boxY + (boxH - portraitSize) / 2;

        if (this.portrait) {
            const pImg = getImage(this.portrait);
            if (pImg) {
                ctx.drawImage(pImg, portraitX, portraitY, portraitSize, portraitSize);
            }
        }

        // Speaker name
        const textX = portraitX + portraitSize + 15;
        renderer.drawText(this.speaker, textX, boxY + 20, '#c0a060', 14);

        // Dialogue text with typewriter effect
        const visibleText = this.text.substring(0, this.charIndex);
        // Word wrap
        ctx.font = '12px monospace';
        const maxWidth = boxW - portraitSize - 40;
        const words = visibleText.split(' ');
        let lines = [''];
        for (const word of words) {
            const testLine = lines[lines.length - 1] + (lines[lines.length - 1] ? ' ' : '') + word;
            if (ctx.measureText(testLine).width > maxWidth) {
                lines.push(word);
            } else {
                lines[lines.length - 1] = testLine;
            }
        }

        for (let i = 0; i < lines.length; i++) {
            renderer.drawText(lines[i], textX, boxY + 40 + i * 18, '#ddd', 12);
        }

        // Continue indicator
        if (this.waitingForInput) {
            const blinkAlpha = Math.sin(Date.now() / 200) * 0.5 + 0.5;
            ctx.globalAlpha = blinkAlpha;
            renderer.drawText(input.isTouchActive() ? 'Tap to continue' : '[E] Continue', boxX + boxW - 100, boxY + boxH - 15, '#c0a060', 10);
            ctx.globalAlpha = 1;
        }
    }
}
