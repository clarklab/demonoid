// Asset loader - loads all sprite PNGs
const BASE = 'assets/Mining-Gfx/AtlasSingle/';

const ASSET_MANIFEST = {
    // Player animations
    'cm-r-walk_1': 'actor/cm-r-walk_1.png',
    'cm-r-walk_2': 'actor/cm-r-walk_2.png',
    'cm-r-walk_3': 'actor/cm-r-walk_3.png',
    'cm-r-walk_4': 'actor/cm-r-walk_4.png',
    'cm-r-climb_1': 'actor/cm-r-climb_1.png',
    'cm-r-climb_2': 'actor/cm-r-climb_2.png',
    'cm-r-climb_3': 'actor/cm-r-climb_3.png',
    'cm-r-climb_4': 'actor/cm-r-climb_4.png',
    'cm-r-fall_1': 'actor/cm-r-fall_1.png',
    'cm-r-fall_2': 'actor/cm-r-fall_2.png',
    'cm-r-pick_1': 'actor/cm-r-pick_1.png',
    'cm-r-pick_2': 'actor/cm-r-pick_2.png',
    'cm-r-gpick_1': 'actor/cm-r-gpick_1.png',
    'cm-r-gpick_2': 'actor/cm-r-gpick_2.png',
    'cm-r-drill_1': 'actor/cm-r-drill_1.png',
    'cm-r-drill_2': 'actor/cm-r-drill_2.png',
    'cm-r-drill_down_1': 'actor/cm-r-drill_down_1.png',
    'cm-r-drill_down_2': 'actor/cm-r-drill_down_2.png',
    'cm-r-drill_up_1': 'actor/cm-r-drill_up_1.png',
    'cm-r-drill_up_2': 'actor/cm-r-drill_up_2.png',
    'cm-r-dig_1': 'actor/cm-r-dig_1.png',
    'cm-r-dig_2': 'actor/cm-r-dig_2.png',
    'cm-r-saber_1': 'actor/cm-r-saber_1.png',
    'cm-r-saber_2': 'actor/cm-r-saber_2.png',
    'cm-r-jetpack_1': 'actor/cm-r-jetpack_1.png',
    'cm-r-jetpack_2': 'actor/cm-r-jetpack_2.png',
    'cm-r-jetpack_3': 'actor/cm-r-jetpack_3.png',
    'cm-r-jetpack_4': 'actor/cm-r-jetpack_4.png',
    'cm-r-lift_1': 'actor/cm-r-lift_1.png',
    'cm-r-lift_2': 'actor/cm-r-lift_2.png',
    'cm-r-wink_1': 'actor/cm-r-wink_1.png',
    'cm-r-wink_2': 'actor/cm-r-wink_2.png',
    'cm-r-wink_3': 'actor/cm-r-wink_3.png',
    'cm-r-wink_4': 'actor/cm-r-wink_4.png',
    'pl_die': 'actor/pl_die.png',

    // Background
    'background': 'background/background.png',
    'lb-px-cloud_1': 'background/lb-px-cloud_1.png',
    'lb-px-cloud_2': 'background/lb-px-cloud_2.png',
    'lb-px-cloud_3': 'background/lb-px-cloud_3.png',
    'lb-px-cloud_4': 'background/lb-px-cloud_4.png',
    'lb-px-background_hill1': 'background/lb-px-background_hill1.png',
    'lb-px-background_hill2': 'background/lb-px-background_hill2.png',
    'lb-px-background_forest1': 'background/lb-px-background_forest1.png',
    'lb-px-background_forest2': 'background/lb-px-background_forest2.png',
    'lb-px-background_gras1': 'background/lb-px-background_gras1.png',
    'lb-px-background_gras2': 'background/lb-px-background_gras2.png',

    // Tiles - Earth
    'pxy-earth_0': 'tiles/pxy-earth_0.png',
    'pxy-earth_1': 'tiles/pxy-earth_1.png',
    'pxy-earth_2': 'tiles/pxy-earth_2.png',
    'pxy-earth_3': 'tiles/pxy-earth_3.png',
    'pxy-earth_4': 'tiles/pxy-earth_4.png',
    'pxy-earth_5': 'tiles/pxy-earth_5.png',
    'pxy-earth_6': 'tiles/pxy-earth_6.png',
    'pxy-earth_7': 'tiles/pxy-earth_7.png',
    'pxy-earth_8': 'tiles/pxy-earth_8.png',
    'pxy-earth_9': 'tiles/pxy-earth_9.png',
    'pxy-earth_crafted': 'tiles/pxy-earth_crafted.png',

    // Tiles - Walls, Stone, Rock
    'pxy-wall_0': 'tiles/pxy-wall_0.png',
    'pxy-wall_1': 'tiles/pxy-wall_1.png',
    'pxy-wall_2': 'tiles/pxy-wall_2.png',
    'pxy-wall_3': 'tiles/pxy-wall_3.png',
    'pxy-wall_4': 'tiles/pxy-wall_4.png',
    'pxy-wall_5': 'tiles/pxy-wall_5.png',
    'pxy-border': 'tiles/pxy-border.png',
    'pxy-dungeon': 'tiles/pxy-dungeon.png',
    'pxy-shadow': 'tiles/pxy-shadow.png',
    'pxy-lava': 'tiles/pxy-lava.png',
    'pxy-lava_2': 'tiles/pxy-lava_2.png',
    'pxy-new_block': 'tiles/pxy-new_block.png',
    'stone': 'tiles/stone.png',
    'rock': 'tiles/rock.png',
    'r-diamond_small_green': 'tiles/r-diamond_small_green.png',
    'r-obj_diamond_small_green': 'tiles/r-obj_diamond_small_green.png',

    // Surface tiles
    'r-px-tile_gras1': 'tiles/r-px-tile_gras1.png',
    'r-px-tile_gras2': 'tiles/r-px-tile_gras2.png',
    'r-px-tile_gras3': 'tiles/r-px-tile_gras3.png',
    'pxy-surface_1': 'tiles/pxy-surface_1.png',
    'pxy-surface_2': 'tiles/pxy-surface_2.png',
    'pxy-surface_3': 'tiles/pxy-surface_3.png',

    // Tile objects
    'r-py-object_ladder': 'tiles/r-py-object_ladder.png',
    'r-tile_damage1': 'tiles/r-tile_damage1.png',
    'r-tile_damage2': 'tiles/r-tile_damage2.png',
    'r-tile_damage3': 'tiles/r-tile_damage3.png',
    'r-tile_damage4': 'tiles/r-tile_damage4.png',
    'r-tile_sign_0': 'tiles/r-tile_sign_0.png',
    'r-tile_sign_1': 'tiles/r-tile_sign_1.png',
    'r-tile_sign_2': 'tiles/r-tile_sign_2.png',
    'r-tile_deco_0': 'tiles/r-tile_deco_0.png',
    'r-tile_deco_1': 'tiles/r-tile_deco_1.png',
    'r-tile_deco_2': 'tiles/r-tile_deco_2.png',
    'pxy-spidernest1': 'tiles/pxy-spidernest1.png',
    'pxy-spidernest2': 'tiles/pxy-spidernest2.png',
    'pxy-spidernet0': 'tiles/pxy-spidernet0.png',
    'r-monster0': 'tiles/r-monster0.png',
    'r-monster1': 'tiles/r-monster1.png',
    'r-monster2': 'tiles/r-monster2.png',
    'r-tile_dynamite1_0': 'tiles/r-tile_dynamite1_0.png',
    'r-tile_dynamite1_1': 'tiles/r-tile_dynamite1_1.png',
    'r-tile_c4_0': 'tiles/r-tile_c4_0.png',
    'r-tile_c4_1': 'tiles/r-tile_c4_1.png',

    // Lift tiles
    'pxy-tile_lift_a0': 'tiles/pxy-tile_lift_a0.png',
    'pxy-tile_lamp_0': 'tiles/pxy-tile_lamp_0.png',
    'pxy-tile_lamp_1': 'tiles/pxy-tile_lamp_1.png',
    'pxy-tile_lamp_2': 'tiles/pxy-tile_lamp_2.png',

    // Ores
    'r-cole': 'tiles/r-cole.png',
    'r-salt': 'tiles/r-salt.png',
    'r-iron': 'tiles/r-iron.png',
    'r-silver': 'tiles/r-silver.png',
    'r-gold': 'tiles/r-gold.png',
    'r-lazurite': 'tiles/r-lazurite.png',
    'r-platin': 'tiles/r-platin.png',
    'r-sapphire': 'tiles/r-sapphire.png',
    'r-ruby': 'tiles/r-ruby.png',
    'r-emerald_blue': 'tiles/r-emerald_blue.png',
    'r-emerald_red': 'tiles/r-emerald_red.png',
    'r-emerald_yellow': 'tiles/r-emerald_yellow.png',
    'r-diamond_small_pink': 'tiles/r-diamond_small_pink.png',
    'r-diamond_small_blue': 'tiles/r-diamond_small_blue.png',
    'r-diamond_red': 'tiles/r-diamond_red.png',
    'r-diamond_blue': 'tiles/r-diamond_blue.png',
    'r-diamond_green': 'tiles/r-diamond_green.png',
    'r-diamond_pink': 'tiles/r-diamond_pink.png',
    'r-patrickium': 'tiles/r-patrickium.png',
    'r-uranium': 'tiles/r-uranium.png',
    'r-yorbinium': 'tiles/r-yorbinium.png',

    // Ore objects (collected)
    'r-obj_cole': 'tiles/r-obj_cole.png',
    'r-obj_salt': 'tiles/r-obj_salt.png',
    'r-obj_iron': 'tiles/r-obj_iron.png',
    'r-obj_silver': 'tiles/r-obj_silver.png',
    'r-obj_gold': 'tiles/r-obj_gold.png',
    'r-obj_lazurite': 'tiles/r-obj_lazurite.png',
    'r-obj_platin': 'tiles/r-obj_platin.png',
    'r-obj_sapphire': 'tiles/r-obj_sapphire.png',
    'r-obj_ruby': 'tiles/r-obj_ruby.png',
    'r-obj_emerald_blue': 'tiles/r-obj_emerald_blue.png',
    'r-obj_emerald_red': 'tiles/r-obj_emerald_red.png',
    'r-obj_emerald_yellow': 'tiles/r-obj_emerald_yellow.png',
    'r-obj_diamond_small_pink': 'tiles/r-obj_diamond_small_pink.png',
    'r-obj_diamond_small_blue': 'tiles/r-obj_diamond_small_blue.png',
    'r-obj_diamond_red': 'tiles/r-obj_diamond_red.png',
    'r-obj_diamond_blue': 'tiles/r-obj_diamond_blue.png',
    'r-obj_diamond_green': 'tiles/r-obj_diamond_green.png',
    'r-obj_diamond_pink': 'tiles/r-obj_diamond_pink.png',
    'r-obj_patrickium': 'tiles/r-obj_patrickium.png',
    'r-obj_uranium': 'tiles/r-obj_uranium.png',
    'r-obj_yorby': 'tiles/r-obj_yorby.png',

    // Artefacts
    'r-artefact_bone1': 'tiles/r-artefact_bone1.png',
    'r-artefact_bone2': 'tiles/r-artefact_bone2.png',
    'r-artefact_g1': 'tiles/r-artefact_g1.png',
    'r-artefact_g2': 'tiles/r-artefact_g2.png',
    'r-artefact_g3': 'tiles/r-artefact_g3.png',
    'r-artefact_g4': 'tiles/r-artefact_g4.png',
    'r-artefact_ring': 'tiles/r-artefact_ring.png',

    // Particles
    'p_earth': 'particle/p_earth.png',
    'p_stone': 'particle/p_stone.png',
    'p_smoke': 'particle/p_smoke.png',
    'p_money': 'particle/p_money.png',
    'r-p_exp0': 'particle/r-p_exp0.png',
    'r-p_exp1': 'particle/r-p_exp1.png',
    'r-p_exp2': 'particle/r-p_exp2.png',
    'r-p_exp3': 'particle/r-p_exp3.png',
    'r-p_exp4': 'particle/r-p_exp4.png',
    'r-p_exp5': 'particle/r-p_exp5.png',
    'r-p_exp6': 'particle/r-p_exp6.png',
    'r-p_exp7': 'particle/r-p_exp7.png',
    'r-p_exp8': 'particle/r-p_exp8.png',
    'r-p_exp9': 'particle/r-p_exp9.png',
    'r-p_ring': 'particle/r-p_ring.png',
    'notice_here': 'particle/notice_here.png',
    'notice_ready': 'particle/notice_ready.png',

    // Items
    'item_bag': 'item/item_bag.png',
    'item_pick': 'item/item_pick.png',
    'item_goldenpick': 'item/item_goldenpick.png',
    'item_drill': 'item/item_drill.png',
    'item_spade': 'item/item_spade.png',
    'item_sabber': 'item/item_sabber.png',
    'item_jetpack': 'item/item_jetpack.png',
    'item_shoe': 'item/item_shoe.png',
    'item_altimeter': 'item/item_altimeter.png',
    'item_lifta': 'item/item_lifta.png',
    'item_liftb': 'item/item_liftb.png',
    'item_dynamite0': 'item/item_dynamite0.png',
    'item_dynamite1': 'item/item_dynamite1.png',
    'item_c4': 'item/item_c4.png',
    'item_energydrink': 'item/item_energydrink.png',
    'item_sleepingbag': 'item/item_sleepingbag.png',
    'item_teleporter': 'item/item_teleporter.png',
    'item_chest': 'item/item_chest.png',
    'item_blockgroup': 'item/item_blockgroup.png',
    'lamp_small': 'item/lamp_small.png',
    'item_diamond': 'item/item_diamond.png',

    // Item overlays
    'r-overlay_health2': 'item/r-overlay_health2.png',
    'r-overlay_health4': 'item/r-overlay_health4.png',
    'r-overlay_health6': 'item/r-overlay_health6.png',
    'r-overlay_health8': 'item/r-overlay_health8.png',
    'r-overlay_health10': 'item/r-overlay_health10.png',
    'r-overlay_locked': 'item/r-overlay_locked.png',
    'r-overlay_sold': 'item/r-overlay_sold.png',

    // Spiders
    'r-spider1a': 'spider/r-spider1a.png',
    'r-spider1b': 'spider/r-spider1b.png',
    'r-spider1c': 'spider/r-spider1c.png',
    'r-spider2a': 'spider/r-spider2a.png',
    'r-spider2b': 'spider/r-spider2b.png',
    'r-spider2c': 'spider/r-spider2c.png',

    // Surface buildings
    'lb-r-mine': 'lb-r-mine.png',
    'lb-r-mine_entry': 'lb-r-mine_entry.png',
    'lb-r-shop': 'lb-r-shop.png',
    'lb-r-garage': 'lb-r-garage.png',
    'lb-r-air': 'lb-r-air.png',
    'lb-r-generator': 'lb-r-generator.png',
    'lb-r-orders': 'orderbuilding/lb-r-orders.png',
    'lb-r-home': 'home/lb-r-home.png',
    'lb-r-tree2': 'lb-r-tree2.png',
    'lb-r-palm': 'lb-r-palm.png',

    // Dwarf NPC
    'lb-r-dwarfmain': 'dwarf/lb-r-dwarfmain.png',

    // Mary NPC
    'lb-r-mary_stand': 'orderbuilding/lb-r-mary_stand.png',

    // Chicken NPCs
    'r-cb-hen_stand_a': 'npc/r-cb-hen_stand_a.png',
    'r-cb-hen_stand_b': 'npc/r-cb-hen_stand_b.png',
    'r-cb-chick_stand_a': 'npc/r-cb-chick_stand_a.png',
    'r-cb-chick_stand_b': 'npc/r-cb-chick_stand_b.png',

    // Birds
    'bird_one_1': 'npc/bird_one_1.png',
    'bird_one_2': 'npc/bird_one_2.png',

    // HUD
    'r-oxy_logo': 'hud/r-oxy_logo.png',
    'oxy_progress': 'hud/oxy_progress.png',
    'r-energy_logo': 'hud/r-energy_logo.png',
    'energy_progress': 'hud/energy_progress.png',
    'sym_money': 'hud/sym_money.png',
    'sym_diamond': 'hud/sym_diamond.png',
    'object_button': 'hud/object_button.png',
    'r-hud_topbutton': 'hud/r-hud_topbutton.png',

    // Shop UI
    'background_shop': 'background_shop.png',
    'shop_grey': 'shop/shop_grey.png',
    'shop_green': 'shop/shop_green.png',
    'shop_active': 'shop/shop_active.png',
    'shop_red': 'shop/shop_red.png',
    'shop_description': 'shop/shop_description.png',

    // Dialogue
    'rm-textbox': 'txtbox/rm-textbox.png',
    'textbox_btn': 'txtbox/textbox_btn.png',
    'miner0': 'txtbox/miner0.png',
    'dwarf0': 'txtbox/dwarf0.png',
    'mary0': 'txtbox/mary0.png',
    'chicken0': 'txtbox/chicken0.png',

    // Symbols
    'sym_dead': 'sym_dead.png',
    'sym_exclamation': 'sym_exclamation.png',
    'sym_web': 'sym_web.png',

    // Controls
    'gamepad': 'controll/gamepad.png',
    'gamebutton': 'controll/gamebutton.png',

    // Fire
    'lb-r-fire1': 'lb-r-fire1.png',
    'lb-r-fire2': 'lb-r-fire2.png',

    // Mine wheel
    'mine_wheel': 'mine_wheel.png',

    // Landscape decorations
    'r-landscape_deco0': 'tiles/r-landscape_deco0.png',
};

const images = {};
let loadedCount = 0;
let totalCount = 0;

export function getImage(key) {
    return images[key] || null;
}

export function getAllImages() {
    return images;
}

export async function loadAllAssets(onProgress) {
    const entries = Object.entries(ASSET_MANIFEST);
    totalCount = entries.length;
    loadedCount = 0;

    const promises = entries.map(([key, path]) => {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                images[key] = img;
                loadedCount++;
                if (onProgress) onProgress(loadedCount, totalCount, key);
                resolve();
            };
            img.onerror = () => {
                // Create a placeholder for missing assets
                const canvas = document.createElement('canvas');
                canvas.width = 64;
                canvas.height = 64;
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = '#ff00ff';
                ctx.fillRect(0, 0, 64, 64);
                ctx.fillStyle = '#000';
                ctx.fillRect(2, 2, 60, 60);
                ctx.fillStyle = '#ff00ff';
                ctx.font = '8px monospace';
                ctx.fillText(key.substring(0, 8), 4, 34);
                images[key] = canvas;
                loadedCount++;
                if (onProgress) onProgress(loadedCount, totalCount, key);
                resolve();
            };
            img.src = BASE + path;
        });
    });

    await Promise.all(promises);
    return images;
}
