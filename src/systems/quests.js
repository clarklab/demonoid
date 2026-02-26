// Quest / Order system
import { QUESTS } from '../data/gamedata.js';
import * as renderer from '../engine/renderer.js';
import * as particles from '../engine/particles.js';

export class QuestSystem {
    constructor() {
        this.activeQuests = [];
        this.completedQuests = [];
        this.currentStoryQuest = 1; // ID of next story quest
        this.isViewingBoard = false;
        this.notifications = []; // { text, timer }
    }

    init() {
        // Start with first story quest
        this.activateQuest(1);
    }

    activateQuest(id) {
        if (this.activeQuests.find(q => q.id === id)) return;
        if (this.completedQuests.includes(id)) return;
        const def = QUESTS.find(q => q.id === id);
        if (!def) return;
        this.activeQuests.push({
            id: def.id,
            name: def.name,
            type: def.type,
            target: def.target,
            progress: 0,
            reward: def.reward,
            dialogue: def.dialogue,
        });
        this.addNotification(`New Quest: ${def.name}`);
    }

    checkCompletion(player) {
        for (let i = this.activeQuests.length - 1; i >= 0; i--) {
            const quest = this.activeQuests[i];
            let complete = false;

            switch (quest.type) {
                case 'depth':
                    quest.progress = player.deepestDepth;
                    complete = quest.progress >= quest.target;
                    break;
                case 'kill':
                    quest.progress = player.spidersKilled;
                    complete = quest.progress >= quest.target;
                    break;
                case 'kill_nests':
                    quest.progress = player.nestsDestroyed;
                    complete = quest.progress >= quest.target;
                    break;
                case 'artefact':
                    quest.progress = player.artefactsFound;
                    complete = quest.progress >= quest.target;
                    break;
                case 'find_ring':
                    quest.progress = player.ringFound ? 1 : 0;
                    complete = player.ringFound;
                    break;
                case 'boss':
                    quest.progress = player.bossDefeated ? 1 : 0;
                    complete = player.bossDefeated;
                    break;
                case 'rocket':
                    // Requires boss defeated + money
                    complete = player.bossDefeated && player.money >= 50000;
                    break;
            }

            if (complete) {
                this.completeQuest(quest, player);
                this.activeQuests.splice(i, 1);
            }
        }
    }

    completeQuest(quest, player) {
        this.completedQuests.push(quest.id);
        this.addNotification(`Quest Complete: ${quest.name}!`);

        // Apply rewards
        if (quest.reward.money) {
            player.money += quest.reward.money;
            this.addNotification(`+$${quest.reward.money}`);
        }
        if (quest.reward.diamonds) {
            player.diamonds += quest.reward.diamonds;
        }
        if (quest.reward.item) {
            // Give item to player
            const itemId = quest.reward.item;
            if (itemId === 'saber') player.toolDurability.saber = 100;
            else if (itemId === 'drill') player.toolDurability.drill = 150;
            else if (itemId === 'jetpack') { player.hasJetpack = true; player.jetpackFuel = 100; }
            this.addNotification(`Received: ${itemId}!`);
        }

        // Activate next story quest
        if (quest.id < 10) {
            this.activateQuest(quest.id + 1);
        }
    }

    addNotification(text) {
        this.notifications.push({ text, timer: 3 });
    }

    update(dt, player) {
        this.checkCompletion(player);

        // Update notification timers
        for (let i = this.notifications.length - 1; i >= 0; i--) {
            this.notifications[i].timer -= dt;
            if (this.notifications[i].timer <= 0) {
                this.notifications.splice(i, 1);
            }
        }
    }

    drawNotifications() {
        const w = renderer.getWidth();
        const ctx = renderer.getCtx();

        for (let i = 0; i < this.notifications.length; i++) {
            const notif = this.notifications[i];
            const alpha = Math.min(1, notif.timer);
            const y = 60 + i * 28;

            ctx.fillStyle = `rgba(0,0,0,${alpha * 0.7})`;
            ctx.fillRect(w / 2 - 160, y - 10, 320, 24);
            ctx.strokeStyle = `rgba(255,204,0,${alpha})`;
            ctx.lineWidth = 1;
            ctx.strokeRect(w / 2 - 160, y - 10, 320, 24);

            ctx.globalAlpha = alpha;
            renderer.drawText(notif.text, w / 2, y + 6, '#ffcc00', 13, 'center');
            ctx.globalAlpha = 1;
        }
    }

    drawQuestLog() {
        const w = renderer.getWidth();
        const h = renderer.getHeight();
        const ctx = renderer.getCtx();

        // Quest tracker (top-right area)
        const qx = w - 220;
        const qy = 80;

        if (this.activeQuests.length === 0) return;

        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(qx - 5, qy - 5, 220, 20 + this.activeQuests.length * 36);

        renderer.drawText('Quests', qx, qy + 10, '#c0a060', 12);

        for (let i = 0; i < Math.min(3, this.activeQuests.length); i++) {
            const quest = this.activeQuests[i];
            const y = qy + 22 + i * 36;

            renderer.drawText(quest.name, qx + 4, y + 10, '#ddd', 10);
            const progressText = `${quest.progress || 0}/${quest.target}`;
            renderer.drawText(progressText, qx + 4, y + 24, '#888', 9);

            // Progress bar
            const ratio = Math.min(1, (quest.progress || 0) / quest.target);
            renderer.drawBar(qx + 80, y + 16, 100, 6, ratio, '#44cc44', '#333');
        }
    }

    drawOrderBoard(player) {
        if (!this.isViewingBoard) return;

        const w = renderer.getWidth();
        const h = renderer.getHeight();
        const ctx = renderer.getCtx();

        ctx.fillStyle = 'rgba(0,0,0,0.85)';
        ctx.fillRect(0, 0, w, h);

        renderer.drawText('ORDER BOARD', w / 2, 50, '#c0a060', 22, 'center');

        // Active quests
        renderer.drawText('Active Orders:', w / 2 - 150, 90, '#ffcc00', 14);
        for (let i = 0; i < this.activeQuests.length; i++) {
            const quest = this.activeQuests[i];
            const y = 115 + i * 50;
            ctx.fillStyle = 'rgba(40,30,10,0.8)';
            ctx.fillRect(w / 2 - 180, y, 360, 42);
            ctx.strokeStyle = '#886644';
            ctx.strokeRect(w / 2 - 180, y, 360, 42);

            renderer.drawText(quest.name, w / 2 - 170, y + 18, '#fff', 13);
            renderer.drawText(quest.dialogue || '', w / 2 - 170, y + 34, '#888', 9);

            const progressText = `${quest.progress || 0}/${quest.target}`;
            renderer.drawText(progressText, w / 2 + 140, y + 18, '#ffcc00', 12, 'right');
        }

        // Completed quests
        const compY = 120 + this.activeQuests.length * 50 + 20;
        renderer.drawText(`Completed: ${this.completedQuests.length}/${QUESTS.length}`, w / 2 - 150, compY, '#44aa44', 12);

        renderer.drawText('[Esc] Close', w / 2, h - 40, '#666', 11, 'center');
    }
}
