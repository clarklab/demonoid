// Survival systems: oxygen, energy, health
import { getZone, TILE_SIZE } from '../data/gamedata.js';
import * as renderer from '../engine/renderer.js';
import { getImage } from '../engine/assets.js';

export class SurvivalSystem {
    constructor() {
        this.o2WarningActive = false;
        this.energyLowActive = false;
        this.damageFlashTimer = 0;
    }

    update(dt, player, tilemap, isUnderground) {
        if (player.isDead) return;

        // Oxygen depletion underground
        if (isUnderground) {
            const tileY = Math.floor(player.y / TILE_SIZE);
            const depthMeters = tilemap.depthToMeters(tileY);
            const zone = getZone(depthMeters);
            const o2Rate = zone.o2Rate;
            player.oxygen -= o2Rate * dt;

            if (player.oxygen <= 0) {
                player.oxygen = 0;
                // Suffocation damage
                player.takeDamage(10 * dt);
            }

            this.o2WarningActive = player.oxygen < 20;
        } else {
            // Refill oxygen on surface
            player.oxygen = Math.min(player.maxOxygen, player.oxygen + 20 * dt);
            this.o2WarningActive = false;
        }

        // Energy regeneration on surface
        if (!isUnderground) {
            player.energy = Math.min(player.maxEnergy, player.energy + 5 * dt);
        }

        this.energyLowActive = player.energy < 20;

        // Damage flash
        if (this.damageFlashTimer > 0) {
            this.damageFlashTimer -= dt;
        }
    }

    triggerDamageFlash() {
        this.damageFlashTimer = 0.2;
    }

    drawHUD(player, tilemap, isUnderground) {
        const ctx = renderer.getCtx();
        const w = renderer.getWidth();

        // O2 bar
        const o2X = 10;
        const o2Y = 10;
        const barW = 150;
        const barH = 16;

        // O2 Logo
        const o2Logo = getImage('r-oxy_logo');
        if (o2Logo) {
            ctx.drawImage(o2Logo, o2X, o2Y - 2, 20, 20);
        }

        const o2Ratio = player.oxygen / player.maxOxygen;
        let o2Color = '#3399ff';
        if (o2Ratio < 0.2) o2Color = '#ff3333';
        else if (o2Ratio < 0.5) o2Color = '#ffaa00';

        renderer.drawBar(o2X + 24, o2Y, barW, barH, o2Ratio, o2Color, '#112233');
        renderer.drawText(`${Math.ceil(player.oxygen)}`, o2X + 24 + barW + 5, o2Y + 13, '#88bbff', 11);

        // O2 warning pulse
        if (this.o2WarningActive) {
            ctx.fillStyle = `rgba(255,50,50,${0.1 + Math.sin(Date.now() / 200) * 0.08})`;
            ctx.fillRect(0, 0, w, renderer.getHeight());
        }

        // Energy bar
        const enY = o2Y + barH + 6;
        const enLogo = getImage('r-energy_logo');
        if (enLogo) {
            ctx.drawImage(enLogo, o2X, enY - 2, 20, 20);
        }

        const enRatio = player.energy / player.maxEnergy;
        let enColor = '#44cc44';
        if (enRatio < 0.2) enColor = '#ff6600';
        else if (enRatio < 0.5) enColor = '#cccc00';

        renderer.drawBar(o2X + 24, enY, barW, barH, enRatio, enColor, '#112211');
        renderer.drawText(`${Math.ceil(player.energy)}`, o2X + 24 + barW + 5, enY + 13, '#88ff88', 11);

        // Health bar
        const hpY = enY + barH + 6;
        const hpRatio = player.hp / player.maxHp;
        let hpColor = '#ff3333';
        if (hpRatio > 0.6) hpColor = '#44ff44';
        else if (hpRatio > 0.3) hpColor = '#ffaa00';

        renderer.drawText('HP', o2X, hpY + 13, '#ff6666', 12);
        renderer.drawBar(o2X + 24, hpY, barW, barH, hpRatio, hpColor, '#221111');
        renderer.drawText(`${Math.ceil(player.hp)}`, o2X + 24 + barW + 5, hpY + 13, '#ff8888', 11);

        // Money
        const moneyY = hpY + barH + 10;
        const moneyImg = getImage('sym_money');
        if (moneyImg) {
            ctx.drawImage(moneyImg, o2X, moneyY - 2, 18, 18);
        }
        renderer.drawText(`$${player.money}`, o2X + 22, moneyY + 12, '#ffcc00', 14);

        // Diamonds
        const diamondImg = getImage('sym_diamond');
        if (diamondImg) {
            ctx.drawImage(diamondImg, o2X + 100, moneyY - 2, 18, 18);
        }
        renderer.drawText(`${player.diamonds}`, o2X + 122, moneyY + 12, '#88ddff', 14);

        // Depth (if altimeter or always in mine)
        if (isUnderground) {
            const tileY = Math.floor(player.y / TILE_SIZE);
            const depthMeters = tilemap.depthToMeters(tileY);
            const zone = getZone(depthMeters);
            renderer.drawText(`Depth: ${Math.floor(depthMeters)}m`, w / 2, 14, '#c0a060', 14, 'center');
            renderer.drawText(zone.name, w / 2, 30, '#886644', 11, 'center');
        }

        // Tool display (top right)
        const toolName = player.equippedTool;
        const toolX = w - 180;
        const toolY = 10;
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(toolX - 5, toolY - 5, 175, 50);
        ctx.strokeStyle = '#555';
        ctx.strokeRect(toolX - 5, toolY - 5, 175, 50);

        renderer.drawText('Tool:', toolX, toolY + 13, '#888', 11);
        renderer.drawText(toolName.toUpperCase(), toolX + 40, toolY + 13, '#ffcc00', 12);

        // Tool durability
        const dur = player.toolDurability[toolName];
        if (dur !== Infinity && dur !== undefined) {
            const maxDur = { pick: 200, goldenpick: 50, drill: 150, saber: 100 }[toolName] || 100;
            renderer.drawBar(toolX, toolY + 20, 120, 8, dur / maxDur, '#44cc44', '#333');
            renderer.drawText(`${dur}/${maxDur}`, toolX + 125, toolY + 28, '#888', 9);
        } else {
            renderer.drawText('Infinite', toolX, toolY + 30, '#888', 9);
        }

        // Equipment indicators
        const eqY = toolY + 48;
        if (player.hasJetpack) {
            renderer.drawText(`Fuel: ${Math.ceil(player.jetpackFuel)}`, toolX, eqY + 12, '#44aaff', 10);
        }
        if (player.hasBoots) {
            renderer.drawText('Boots', toolX + 80, eqY + 12, '#aa8844', 10);
        }

        // Damage flash overlay
        if (this.damageFlashTimer > 0) {
            ctx.fillStyle = `rgba(255,0,0,${this.damageFlashTimer * 1.5})`;
            ctx.fillRect(0, 0, w, renderer.getHeight());
        }
    }
}
