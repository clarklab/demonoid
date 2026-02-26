// All game data: ores, items, zones, quests

export const TILE_SIZE = 64;
export const MINE_WIDTH = 40;
export const MINE_DEPTH = 1000;

export const GRAVITY = 0.5;
export const MAX_FALL_SPEED = 8;
export const WALK_SPEED = 3;
export const CLIMB_SPEED = 2;
export const JETPACK_THRUST = -0.8;
export const FALL_DAMAGE_THRESHOLD = 192; // 3 tiles

// Tile types
export const TILE = {
    EMPTY: 0,
    EARTH: 1,
    STONE: 2,
    ROCK: 3,
    WALL: 4,
    BORDER: 5,
    DUNGEON: 6,
    LAVA: 7,
    LADDER: 8,
    SPIDER_NEST: 9,
    SPIDER_WEB: 10,
    SIGN: 11,
    DECO: 12,
    SURFACE_GRASS: 13,
    SURFACE_SOIL: 14,
    LAMP: 15,
    LIFT: 16,
    MONSTER_DORMANT: 17,
    BRIDGE: 18,
    // Ore tiles (100+)
    ORE_COAL: 100,
    ORE_SALT: 101,
    ORE_IRON: 102,
    ORE_SILVER: 103,
    ORE_GOLD: 104,
    ORE_LAZURITE: 105,
    ORE_PLATINUM: 106,
    ORE_SAPPHIRE: 107,
    ORE_RUBY: 108,
    ORE_EMERALD_BLUE: 109,
    ORE_EMERALD_RED: 110,
    ORE_EMERALD_YELLOW: 111,
    ORE_DIAMOND_SM_PINK: 112,
    ORE_DIAMOND_SM_BLUE: 113,
    ORE_DIAMOND_RED: 114,
    ORE_DIAMOND_BLUE: 115,
    ORE_DIAMOND_GREEN: 116,
    ORE_DIAMOND_PINK: 117,
    ORE_PATRICKIUM: 118,
    ORE_URANIUM: 119,
    ORE_YORBINIUM: 120,
    // Artefacts (200+)
    ART_BONE1: 200,
    ART_BONE2: 201,
    ART_GOLD1: 202,
    ART_GOLD2: 203,
    ART_GOLD3: 204,
    ART_GOLD4: 205,
    ART_RING: 206,
};

// Tile properties
export const TILE_PROPS = {
    [TILE.EARTH]:   { hardness: 1, pickHits: 1, drillHits: 1, sprites: ['pxy-earth_0','pxy-earth_1','pxy-earth_2','pxy-earth_3','pxy-earth_4','pxy-earth_5','pxy-earth_6','pxy-earth_7','pxy-earth_8','pxy-earth_9'] },
    [TILE.STONE]:   { hardness: 3, pickHits: 3, drillHits: 2, sprites: ['stone'] },
    [TILE.ROCK]:    { hardness: 5, pickHits: 5, drillHits: 3, sprites: ['rock'] },
    [TILE.WALL]:    { hardness: 8, pickHits: 8, drillHits: 5, sprites: ['pxy-wall_2','pxy-wall_3','pxy-wall_4','pxy-wall_5'] },
    [TILE.BORDER]:  { hardness: Infinity, sprites: ['pxy-border'] },
    [TILE.DUNGEON]: { hardness: 10, pickHits: 10, drillHits: 6, sprites: ['pxy-dungeon'] },
    [TILE.LAVA]:    { hardness: Infinity, sprites: ['pxy-lava', 'pxy-lava_2'], animated: true, damage: 50 },
    [TILE.LADDER]:  { hardness: 0, sprites: ['r-py-object_ladder'], solid: false },
    [TILE.SPIDER_NEST]: { hardness: 3, pickHits: 3, sprites: ['pxy-spidernest1','pxy-spidernest2'] },
    [TILE.SPIDER_WEB]: { hardness: 0, sprites: ['pxy-spidernet0'], solid: false, slowFactor: 0.5 },
    [TILE.SIGN]:    { hardness: 0, sprites: ['r-tile_sign_0','r-tile_sign_1','r-tile_sign_2'], solid: false },
    [TILE.DECO]:    { hardness: 0, sprites: ['r-tile_deco_0','r-tile_deco_1','r-tile_deco_2'], solid: false },
    [TILE.SURFACE_GRASS]: { hardness: 1, sprites: ['r-px-tile_gras1','r-px-tile_gras2','r-px-tile_gras3'] },
    [TILE.SURFACE_SOIL]: { hardness: 2, sprites: ['pxy-surface_1','pxy-surface_2','pxy-surface_3'] },
    [TILE.LAMP]:    { hardness: 0, sprites: ['pxy-tile_lamp_0','pxy-tile_lamp_1','pxy-tile_lamp_2'], solid: false, lightRadius: 3 },
    [TILE.LIFT]:    { hardness: 0, sprites: ['pxy-tile_lift_a0'], solid: false },
    [TILE.MONSTER_DORMANT]: { hardness: 0, sprites: ['r-monster0','r-monster1','r-monster2'] },
    [TILE.BRIDGE]:  { hardness: 0, sprites: ['pxy-new_block'], solid: true },
};

// Ore definitions
export const ORE_DEFS = {
    [TILE.ORE_COAL]:           { name: 'Coal',        sprite: 'r-cole',              objSprite: 'r-obj_cole',              value: 5,    minDepth: 0,   rarity: 0.08 },
    [TILE.ORE_SALT]:           { name: 'Salt',        sprite: 'r-salt',              objSprite: 'r-obj_salt',              value: 8,    minDepth: 0,   rarity: 0.06 },
    [TILE.ORE_IRON]:           { name: 'Iron',        sprite: 'r-iron',              objSprite: 'r-obj_iron',              value: 15,   minDepth: 20,  rarity: 0.05 },
    [TILE.ORE_SILVER]:         { name: 'Silver',      sprite: 'r-silver',            objSprite: 'r-obj_silver',            value: 30,   minDepth: 50,  rarity: 0.04 },
    [TILE.ORE_GOLD]:           { name: 'Gold',        sprite: 'r-gold',              objSprite: 'r-obj_gold',              value: 60,   minDepth: 100, rarity: 0.03 },
    [TILE.ORE_LAZURITE]:       { name: 'Lazurite',    sprite: 'r-lazurite',          objSprite: 'r-obj_lazurite',          value: 80,   minDepth: 150, rarity: 0.025 },
    [TILE.ORE_PLATINUM]:       { name: 'Platinum',    sprite: 'r-platin',            objSprite: 'r-obj_platin',            value: 100,  minDepth: 200, rarity: 0.02 },
    [TILE.ORE_SAPPHIRE]:       { name: 'Sapphire',    sprite: 'r-sapphire',          objSprite: 'r-obj_sapphire',          value: 120,  minDepth: 250, rarity: 0.018 },
    [TILE.ORE_RUBY]:           { name: 'Ruby',        sprite: 'r-ruby',              objSprite: 'r-obj_ruby',              value: 150,  minDepth: 300, rarity: 0.015 },
    [TILE.ORE_EMERALD_BLUE]:   { name: 'Blue Emerald',sprite: 'r-emerald_blue',      objSprite: 'r-obj_emerald_blue',      value: 180,  minDepth: 350, rarity: 0.012 },
    [TILE.ORE_EMERALD_RED]:    { name: 'Red Emerald', sprite: 'r-emerald_red',       objSprite: 'r-obj_emerald_red',       value: 200,  minDepth: 400, rarity: 0.01 },
    [TILE.ORE_EMERALD_YELLOW]: { name: 'Yellow Emerald',sprite:'r-emerald_yellow',   objSprite: 'r-obj_emerald_yellow',    value: 220,  minDepth: 400, rarity: 0.01 },
    [TILE.ORE_DIAMOND_SM_PINK]:{ name: 'Pink Diamond (S)',sprite:'r-diamond_small_pink', objSprite:'r-obj_diamond_small_pink',value: 250,minDepth: 450, rarity: 0.008 },
    [TILE.ORE_DIAMOND_SM_BLUE]:{ name: 'Blue Diamond (S)',sprite:'r-diamond_small_blue', objSprite:'r-obj_diamond_small_blue',value: 280,minDepth: 450, rarity: 0.008 },
    [TILE.ORE_DIAMOND_RED]:    { name: 'Red Diamond',  sprite:'r-diamond_red',        objSprite: 'r-obj_diamond_red',       value: 400,  minDepth: 550, rarity: 0.005 },
    [TILE.ORE_DIAMOND_BLUE]:   { name: 'Blue Diamond', sprite:'r-diamond_blue',       objSprite: 'r-obj_diamond_blue',      value: 450,  minDepth: 600, rarity: 0.004 },
    [TILE.ORE_DIAMOND_GREEN]:  { name: 'Green Diamond', sprite:'r-diamond_green',     objSprite: 'r-obj_diamond_green',     value: 500,  minDepth: 650, rarity: 0.003 },
    [TILE.ORE_DIAMOND_PINK]:   { name: 'Pink Diamond', sprite:'r-diamond_pink',       objSprite: 'r-obj_diamond_pink',      value: 550,  minDepth: 700, rarity: 0.003 },
    [TILE.ORE_PATRICKIUM]:     { name: 'Patrickium',  sprite:'r-patrickium',          objSprite: 'r-obj_patrickium',        value: 600,  minDepth: 750, rarity: 0.002 },
    [TILE.ORE_URANIUM]:        { name: 'Uranium',     sprite:'r-uranium',             objSprite: 'r-obj_uranium',           value: 800,  minDepth: 800, rarity: 0.0015 },
    [TILE.ORE_YORBINIUM]:      { name: 'Yorbinium',   sprite:'r-yorbinium',           objSprite: 'r-obj_yorby',             value: 1000, minDepth: 900, rarity: 0.001 },
};

// Artefact definitions
export const ARTEFACT_DEFS = {
    [TILE.ART_BONE1]: { name: 'Bone Fragment', sprite: 'r-artefact_bone1', value: 200, lore: '"A human finger bone... or is it?"' },
    [TILE.ART_BONE2]: { name: 'Bone Fragment', sprite: 'r-artefact_bone2', value: 200, lore: '"Part of a skeletal hand. The Inquisition sealed these away."' },
    [TILE.ART_GOLD1]: { name: 'Gold Idol',     sprite: 'r-artefact_g1',    value: 500, lore: '"An Aztec idol depicting a grasping hand."' },
    [TILE.ART_GOLD2]: { name: 'Gold Idol',     sprite: 'r-artefact_g2',    value: 500, lore: '"The idol\'s eyes seem to follow you."' },
    [TILE.ART_GOLD3]: { name: 'Gold Idol',     sprite: 'r-artefact_g3',    value: 500, lore: '"Inscribed: He who unearths the hand shall serve it."' },
    [TILE.ART_GOLD4]: { name: 'Gold Idol',     sprite: 'r-artefact_g4',    value: 500, lore: '"The metal is warm to the touch."' },
    [TILE.ART_RING]:  { name: 'Cursed Ring',   sprite: 'r-artefact_ring',  value: 1000, lore: '"La Mano del Diablo\'s ring. It pulses with dark energy."' },
};

// Item definitions
export const ITEMS = {
    spade:        { name: 'Spade',         icon: 'item_spade',       type: 'tool', durability: Infinity, energyCost: 0, miningPower: 1, price: 0 },
    pick:         { name: 'Pickaxe',       icon: 'item_pick',        type: 'tool', durability: 200, energyCost: 2, miningPower: 1, price: 50 },
    goldenpick:   { name: 'Golden Pickaxe',icon: 'item_goldenpick',  type: 'tool', durability: 50,  energyCost: 0, miningPower: 100, price: 2000 },
    drill:        { name: 'Drill',         icon: 'item_drill',       type: 'tool', durability: 150, energyCost: 5, miningPower: 2, price: 500 },
    saber:        { name: 'Saber',         icon: 'item_sabber',      type: 'weapon', durability: 100, energyCost: 3, damage: 25, price: 300 },
    jetpack:      { name: 'Jetpack',       icon: 'item_jetpack',     type: 'equipment', fuel: 100, price: 1000 },
    boots:        { name: 'Boots',         icon: 'item_shoe',        type: 'equipment', price: 400 },
    altimeter:    { name: 'Altimeter',     icon: 'item_altimeter',   type: 'equipment', price: 100 },
    ladder:       { name: 'Ladder',        icon: 'item_lifta',       type: 'placeable', stackSize: 10, price: 20 },
    dynamite:     { name: 'Dynamite',      icon: 'item_dynamite0',   type: 'placeable', price: 150 },
    c4:           { name: 'C4',            icon: 'item_c4',          type: 'placeable', price: 500 },
    energydrink:  { name: 'Energy Drink',  icon: 'item_energydrink', type: 'consumable', energy: 50, hp: 20, price: 75 },
    sleepingbag:  { name: 'Sleeping Bag',  icon: 'item_sleepingbag', type: 'consumable', energy: 999, hp: 50, price: 200 },
    teleporter:   { name: 'Teleporter',    icon: 'item_teleporter',  type: 'placeable', price: 800 },
    chest:        { name: 'Chest',         icon: 'item_chest',       type: 'placeable', price: 250 },
    lamp:         { name: 'Lamp',          icon: 'lamp_small',       type: 'placeable', price: 40 },
    blockgroup:   { name: 'Block',         icon: 'item_blockgroup',  type: 'placeable', stackSize: 10, price: 30 },
};

// Zone definitions
export const ZONES = [
    { id: 1, name: 'The Upper Shafts',    minDepth: 0,   maxDepth: 99,  o2Rate: 0.5,  enemyDensity: 0 },
    { id: 2, name: 'The Old Workings',     minDepth: 100, maxDepth: 249, o2Rate: 0.5,  enemyDensity: 0.3 },
    { id: 3, name: 'The Bone Gallery',     minDepth: 250, maxDepth: 449, o2Rate: 0.67, enemyDensity: 0.5 },
    { id: 4, name: 'The Lava Veins',       minDepth: 450, maxDepth: 699, o2Rate: 0.67, enemyDensity: 0.7 },
    { id: 5, name: "The Devil's Chamber",  minDepth: 700, maxDepth: 999, o2Rate: 1.0,  enemyDensity: 1.0 },
];

export function getZone(depthMeters) {
    for (let i = ZONES.length - 1; i >= 0; i--) {
        if (depthMeters >= ZONES[i].minDepth) return ZONES[i];
    }
    return ZONES[0];
}

// Quest definitions
export const QUESTS = [
    { id: 1,  name: 'First Descent',        type: 'depth',      target: 50,  reward: { money: 200 },              dialogue: 'Foreman congratulates you on your first real descent.' },
    { id: 2,  name: 'Strange Markings',      type: 'depth',      target: 100, reward: { money: 500 },              dialogue: 'Inquisition warnings appear on the walls...' },
    { id: 3,  name: 'The Nest',              type: 'kill_nests',  target: 1,   reward: { money: 300, item: 'saber' }, dialogue: 'Mary is concerned about the spiders.' },
    { id: 4,  name: 'Bones in the Walls',    type: 'artefact',   target: 1,   reward: { money: 1000 },             dialogue: 'The Dwarf mentions old legends about La Mano.' },
    { id: 5,  name: 'La Mano Stirs',         type: 'depth',      target: 300, reward: { money: 500, item: 'drill' }, dialogue: 'Earthquakes begin. The ground shakes beneath you.' },
    { id: 6,  name: 'Possessed',             type: 'kill',       target: 5,   reward: { money: 500, item: 'jetpack' }, dialogue: 'The chickens won\'t stop screaming.' },
    { id: 7,  name: 'The Ring',              type: 'find_ring',  target: 1,   reward: { money: 5000, diamonds: 10 }, dialogue: 'Mary says to throw it away. You can\'t.' },
    { id: 8,  name: "Into the Devil's Chamber", type: 'depth',   target: 700, reward: { money: 2000 },             dialogue: 'Everything goes red.' },
    { id: 9,  name: 'La Mano del Diablo',    type: 'boss',       target: 1,   reward: { money: 10000 },            dialogue: 'The curse lifts.' },
    { id: 10, name: 'Escape',                type: 'rocket',     target: 1,   reward: {},                          dialogue: 'You escape Guanajuato forever. Credits roll.' },
];

// Shop categories
export const SHOP_ITEMS = [
    { id: 'pick',        category: 'tools',  price: 50 },
    { id: 'drill',       category: 'tools',  price: 500 },
    { id: 'goldenpick',  category: 'tools',  price: 2000 },
    { id: 'saber',       category: 'tools',  price: 300 },
    { id: 'jetpack',     category: 'equip',  price: 1000 },
    { id: 'boots',       category: 'equip',  price: 400 },
    { id: 'altimeter',   category: 'equip',  price: 100 },
    { id: 'ladder',      category: 'supply', price: 20 },
    { id: 'dynamite',    category: 'supply', price: 150 },
    { id: 'c4',          category: 'supply', price: 500 },
    { id: 'energydrink', category: 'supply', price: 75 },
    { id: 'sleepingbag', category: 'supply', price: 200 },
    { id: 'teleporter',  category: 'supply', price: 800 },
    { id: 'lamp',        category: 'supply', price: 40 },
    { id: 'blockgroup',  category: 'supply', price: 30 },
    { id: 'bagslot',     category: 'upgrade', price: 300 },
];

// NPC dialogue
export const DIALOGUE = {
    dwarf: {
        greeting: [
            "Welcome to the mine, partner. Watch your step down there.",
            "The deeper you go, the richer the ore... and the stranger things get.",
            "I've been mining these shafts for 30 years. Never seen anything like what's down below.",
            "Keep your saber sharp. The spiders are getting bolder.",
        ],
        zone2: [
            "You've found the Old Workings. The monks sealed this section centuries ago.",
            "Those markings on the walls... the Inquisition left them as warnings.",
        ],
        zone3: [
            "Bones in the walls? That's... not normal. Be careful down there.",
            "La Mano del Diablo... just an old legend. Right?",
        ],
        zone4: [
            "The spiders are... different now. Their eyes glow red.",
            "Something is possessing the creatures down there. Get out while you can.",
        ],
        zone5: [
            "You're going to the Devil's Chamber? You're either brave or insane.",
            "End this. Destroy whatever is down there.",
        ],
    },
    mary: {
        greeting: [
            "Hello, miner! Check the order board for work.",
            "I have some collection orders if you're interested.",
            "Bring me what I need and I'll pay handsomely.",
        ],
        quest: [
            "I need some ores for a special project. Can you help?",
            "The deeper ores are worth more. Risk and reward, you know?",
        ],
    },
    chicken: {
        greeting: [
            "Bawk bawk bawk! (The chicken stares at you judgmentally.)",
            "Cluck cluck! (It pecks at something shiny on the ground.)",
            "BAWK! (The chicken seems agitated about something underground.)",
            "... (The chicken gives you a knowing look.)",
        ],
    },
    signs: [
        "DANGER: Do not proceed. - MineInc Safety Dept.",
        "Here lies the entrance to the old workings. Sealed 1693.",
        "\"La Mano del Diablo devours all who seek its power.\" - Brother Miguel",
        "WARNING: Unstable ground ahead. Spider activity reported.",
        "\"He who unearths the hand shall serve it eternally.\"",
    ],
};
