# Demonoid: Miner Hands — Product Requirements Document

```
    ____  ______ __  ___ ____  _   __ ____  ____ ____
   / __ \/ ____//  |/  // __ \/ | / // __ \/  _// __ \
  / / / / __/  / /|_/ // / / //  |/ // / / // / / / / /
 / /_/ / /___ / /  / // /_/ // /|  // /_/ // / / /_/ /
/_____/_____//_/  /_/ \____//_/ |_/ \____/___//_____/

              __  ___ ____ _   __ ______ ____
             /  |/  //  _// | / // ____// __ \
            / /|_/ / / / /  |/ // __/  / /_/ /
           / /  / /_/ / / /|  // /___ / _, _/
          /_/  /_//___//_/ |_//_____//_/ |_|

           __  __ ___    _   __ ____  _____
          / / / //   |  / | / // __ \/ ___/
         / /_/ // /| | /  |/ // / / /\__ \
        / __  // ___ |/ /|  // /_/ /___/ /
       /_/ /_//_/  |_/_/ |_//_____//____/
```

**Version:** 1.0  
**Date:** February 25, 2026  
**Author:** Superfun Venture Studio  
**Platform:** Browser (HTML5 Canvas + JavaScript)  
**Genre:** 2D Side-Scrolling Mining Action/Horror  

---

## 1. Executive Summary

**Demonoid: Miner Hands** is a browser-based 2D action-mining game inspired by the 1981 cult horror film *Demonoid: Messenger of Death*. The player takes the role of a miner who descends into a cursed mine in the Guanajuato region of Mexico, where an ancient demonic force — a severed, possessed hand — was sealed away centuries ago by the Inquisition. As the player digs deeper, mines resources, and fights underground horrors, the cursed hand grows in influence, possessing creatures and eventually threatening to possess the player themselves.

The game uses a pre-existing pixel art sprite library (the "Mining-Gfx" asset pack) and is built as a single-page HTML5 application playable in any modern browser with no backend required.

---

## 2. Story & Setting

### 2.1 Narrative Premise

In 1981, a mining company called **MineInc** reopens an abandoned silver mine in Guanajuato, Mexico — the same mine sealed shut by Spanish Inquisition monks 300 years ago. Ancient warnings carved into the walls speak of *"La Mano del Diablo"* — the Devil's Hand — a severed demonic appendage that possesses anyone who touches it, granting them supernatural mining abilities but consuming their soul.

You are **the Miner**, sent down into the shaft on a routine excavation. The first few levels feel normal — dirt, coal, iron. But the deeper you go, the stranger things become. Walls pulse. Spiders swarm in unnatural patterns. A green glow emanates from below. Somewhere in the darkness, the Hand is waiting.

### 2.2 Narrative Arc (5 Zones)

| Zone | Depth | Name | Story Beat |
|------|-------|------|------------|
| 1 | 0–99m | **The Upper Shafts** | Routine mining. The dwarf foreman briefs you. Normal ores. Tutorial zone. |
| 2 | 100–249m | **The Old Workings** | Abandoned equipment. Spider nests. You find the first Inquisition warning signs. |
| 3 | 250–449m | **The Bone Gallery** | Fossilized remains. Artefacts appear in the walls. Monsters begin spawning. The Hand's influence grows — your energy drains faster. |
| 4 | 450–699m | **The Lava Veins** | Lava tiles appear. Dungeon-like architecture. The Hand begins possessing spiders — they become faster, more aggressive. Rare minerals abound. |
| 5 | 700–999m | **The Devil's Chamber** | Final descent. The Hand itself appears as a boss. Uranium and Yorbinium glow in the walls. Everything is trying to kill you. |

### 2.3 Characters

| Character | Role | Assets |
|-----------|------|--------|
| **The Miner** (Player) | Playable character. Controlled by player. | `actor/cm-r-walk_*.png`, `cm-r-pick_*.png`, `cm-r-drill_*.png`, `cm-r-climb_*.png`, `cm-r-fall_*.png`, `cm-r-jetpack_*.png`, `cm-r-dig_*.png`, `cm-r-saber_*.png`, `cm-r-gpick_*.png`, `cm-r-wink_*.png`, `cm-r-lift_*.png`, `actor/pl_die.png` |
| **The Dwarf Foreman** | Quest-giver NPC at the surface. Gives orders, sells upgrades. | `dwarf/lb-r-dwarf_*.png`, `dwarf/lb-r-dwarfmain.png` |
| **Mary** | Runs the Order Building. Assigns collection quests. | `orderbuilding/lb-r-mary_*.png` |
| **The Chicken** | Comic relief NPC on the surface. Gives humorous dialogue hints. | `npc/r-cb-hen_*.png`, `npc/r-cb-chick_*.png` |
| **La Mano del Diablo** | The demonic hand. Final boss. Possesses creatures. | Custom composite using `r-monster0/1/2.png` + particle effects |

---

## 3. Core Gameplay Loop

```
┌─────────────────────────────────────────────────────────────┐
│                    SURFACE (Hub World)                       │
│  [Shop] [Order Board] [Dwarf NPC] [Garage] [Mine Entrance]  │
└──────────────────────────┬──────────────────────────────────┘
                           │ ENTER MINE
                           ▼
              ┌─────────────────────────┐
              │    DESCEND & EXPLORE     │
              │  - Dig through earth     │
              │  - Mine ores & gems      │
              │  - Place ladders/lifts   │
              │  - Fight enemies         │
              │  - Find artefacts        │
              │  - Manage oxygen/energy  │
              └────────────┬────────────┘
                           │ INVENTORY FULL / LOW OXYGEN / DEATH
                           ▼
              ┌─────────────────────────┐
              │   RETURN TO SURFACE      │
              │  - Sell ores for $$$     │
              │  - Buy upgrades          │
              │  - Complete orders       │
              │  - Repair tools          │
              │  - Unlock new equipment  │
              └────────────┬────────────┘
                           │ REPEAT
                           ▼
                    GO DEEPER NEXT RUN
```

### 3.1 Session Flow

1. **Start at Surface Hub** — interact with NPCs, buy/sell, equip tools
2. **Enter the Mine** — side-scrolling underground exploration
3. **Mine Resources** — break earth/stone tiles to collect ores, gems, artefacts
4. **Manage Survival** — oxygen depletes over time; energy depletes with actions
5. **Fight Enemies** — spiders, monsters, possessed creatures
6. **Retreat or Die** — climb back up via ladders/lifts, or die and lose some inventory
7. **Upgrade & Repeat** — spend money on better tools, deeper access, bag space

---

## 4. Game Mechanics — Detailed Specification

### 4.1 Player Movement & Physics

| Action | Keys | Animation Assets | Notes |
|--------|------|-----------------|-------|
| Walk Left/Right | `A`/`D` or `←`/`→` | `cm-r-walk_1.png` → `cm-r-walk_4.png` (4-frame loop) | Flip sprites horizontally for left-facing |
| Climb Ladder | `W`/`S` or `↑`/`↓` | `cm-r-climb_1.png` → `cm-r-climb_4.png` (4-frame loop) | Only when overlapping a ladder tile |
| Fall | Automatic | `cm-r-fall_1.png`, `cm-r-fall_2.png` | Gravity applied when no ground below. Fall damage if > 3 tiles |
| Jetpack | `Space` (hold) | `cm-r-jetpack_1.png` → `cm-r-jetpack_4.png` | Consumes fuel. Allows vertical flight. |
| Use Lift | `W` on lift tile | `cm-r-lift_1.png`, `cm-r-lift_2.png` | Auto-ascend/descend on lift rails |
| Die | — | `actor/pl_die.png` | Played on death, then respawn at surface |

**Physics Constants (tunable):**

| Parameter | Value | Notes |
|-----------|-------|-------|
| `TILE_SIZE` | 64px | Render grid cell size (source tiles are 64–66px, normalize to 64) |
| `GRAVITY` | 0.5 px/frame | Applied per frame when airborne |
| `MAX_FALL_SPEED` | 8 px/frame | Terminal velocity |
| `WALK_SPEED` | 3 px/frame | Horizontal movement |
| `CLIMB_SPEED` | 2 px/frame | Vertical on ladders |
| `JETPACK_THRUST` | -0.8 px/frame | Upward force |
| `FALL_DAMAGE_THRESHOLD` | 3 tiles (192px) | Damage = (fallDistance - threshold) × 10 HP |

### 4.2 Mining & Digging

The core action. The player faces a direction and uses their equipped tool to break adjacent tiles.

| Action | Keys | Animation Assets | Effect |
|--------|------|-----------------|--------|
| Pickaxe Swing | `J` or `Z` | `cm-r-pick_1.png`, `cm-r-pick_2.png` | Breaks earth/soft stone. 1–3 hits depending on tile hardness. |
| Golden Pickaxe | `J` or `Z` (when equipped) | `cm-r-gpick_1.png`, `cm-r-gpick_2.png` | Breaks any tile in 1 hit. Rare, limited durability. |
| Drill | `J` or `Z` (when equipped) | `cm-r-drill_1.png`, `cm-r-drill_2.png` | Fast horizontal mining. Consumes energy. |
| Drill Down | `S` + `J` | `cm-r-drill_down_1.png`, `cm-r-drill_down_2.png` | Drills tile directly below player |
| Drill Up | `W` + `J` | `cm-r-drill_up_1.png`, `cm-r-drill_up_2.png` | Drills tile directly above player |
| Dig (Spade) | `J` or `Z` (when equipped) | `cm-r-dig_1.png`, `cm-r-dig_2.png` | Slow but no energy cost. Starter tool. |
| Saber Attack | `K` or `X` | `cm-r-saber_1.png`, `cm-r-saber_2.png` | Melee combat weapon. Damages enemies. |

**Tile Hardness Table:**

| Tile Type | Asset(s) | Hardness | Pickaxe Hits | Drill Hits | Drops |
|-----------|----------|----------|-------------|------------|-------|
| Earth (variants) | `pxy-earth_0.png` – `pxy-earth_9.png` | 1 | 1 | 1 | Nothing / random ore |
| Crafted Earth | `pxy-earth_crafted.png` | 1 | 1 | 1 | Nothing |
| Stone | `tiles/stone.png` | 3 | 3 | 2 | Stone particles |
| Rock | `tiles/rock.png` | 5 | 5 | 3 | Stone particles |
| Wall (variants) | `pxy-wall_0.png` – `pxy-wall_5.png` | 8 | 8 | 5 | Nothing |
| Block (variants) | `pxy-block_2.png` – `pxy-block_2h.png`, `pxy-block_3.png` | 4 | 4 | 2 | Random ore |
| Dungeon Brick | `pxy-dungeon.png` | 10 | 10 | 6 | Artefact chance |
| Border (indestructible) | `pxy-border.png` | ∞ | — | — | Cannot be broken |
| Lava | `pxy-lava.png`, `pxy-lava_2.png`, `pxy-lava_2a.png` | ∞ | — | — | Instant damage on contact |

**Mining Particles:** When a tile is broken, spawn 3–5 particle sprites at the tile's position:
- Earth tiles → `particle/p_earth.png`
- Stone/Rock tiles → `particle/p_stone.png`
- Any tile (secondary) → `particle/p_smoke.png`

**Ore/Gem Discovery:** When earth or block tiles are broken, there is a chance an ore is revealed underneath. The ore tile replaces the earth tile and must be mined with one additional hit to collect it.

### 4.3 Resources & Ores

Resources are the economic backbone. They appear embedded in earth tiles and are collected when mined.

| Resource | Tile Asset | Object/Item Asset | Base Value ($) | First Appears (depth) | Rarity |
|----------|-----------|-------------------|---------------|----------------------|--------|
| Coal | `r-cole.png` | `r-obj_cole.png` / `item/item_cole.png` | 5 | 0m | Common |
| Salt | `r-salt.png` | `r-obj_salt.png` / `item/item_salt.png` | 8 | 0m | Common |
| Iron | `r-iron.png` | `r-obj_iron.png` | 15 | 20m | Common |
| Silver | `r-silver.png` | `r-obj_silver.png` / `item/item_silver.png` | 30 | 50m | Uncommon |
| Gold | `r-gold.png` | `r-obj_gold.png` / `item/item_gold.png` | 60 | 100m | Uncommon |
| Lazurite | `r-lazurite.png` | `r-obj_lazurite.png` | 80 | 150m | Rare |
| Platinum | `r-platin.png` | `r-obj_platin.png` | 100 | 200m | Rare |
| Sapphire | `r-sapphire.png` | `r-obj_sapphire.png` | 120 | 250m | Rare |
| Ruby | `r-ruby.png` | `r-obj_ruby.png` | 150 | 300m | Rare |
| Emerald (Blue) | `r-emerald_blue.png` | `r-obj_emerald_blue.png` | 180 | 350m | Very Rare |
| Emerald (Red) | `r-emerald_red.png` | `r-obj_emerald_red.png` | 200 | 400m | Very Rare |
| Emerald (Yellow) | `r-emerald_yellow.png` | `r-obj_emerald_yellow.png` | 220 | 400m | Very Rare |
| Diamond (Small, Pink) | `r-diamond_small_pink.png` | `r-obj_diamond_small_pink.png` | 250 | 450m | Very Rare |
| Diamond (Small, Blue) | `r-diamond_small_blue.png` | `r-obj_diamond_small_blue.png` | 280 | 450m | Very Rare |
| Diamond (Small, Green) | `r-diamond_small_green.png` | `r-obj_diamond_small_green.png` | 280 | 450m | Very Rare |
| Diamond (Red) | `r-diamond_red.png` | `r-obj_diamond_red.png` | 400 | 550m | Epic |
| Diamond (Blue) | `r-diamond_blue.png` | `r-obj_diamond_blue.png` | 450 | 600m | Epic |
| Diamond (Green) | `r-diamond_green.png` | `r-obj_diamond_green.png` | 500 | 650m | Epic |
| Diamond (Pink) | `r-diamond_pink.png` | `r-obj_diamond_pink.png` | 550 | 700m | Epic |
| Patrickium | `r-patrickium.png` | `r-obj_patrickium.png` | 600 | 750m | Legendary |
| Uranium | `r-uranium.png` | `r-obj_uranium.png` | 800 | 800m | Legendary |
| Yorbinium | `r-yorbinium.png` | `r-obj_yorby.png` | 1000 | 900m | Legendary |

**Artefacts** (found in dungeon tiles and deep earth):

| Artefact | Asset | Value ($) | Lore Text |
|----------|-------|-----------|-----------|
| Bone Fragment 1 | `r-artefact_bone1.png` | 200 | *"A human finger bone... or is it?"* |
| Bone Fragment 2 | `r-artefact_bone2.png` | 200 | *"Part of a skeletal hand. The Inquisition sealed these away."* |
| Gold Idol 1 | `r-artefact_g1.png` | 500 | *"An Aztec idol depicting a grasping hand."* |
| Gold Idol 2 | `r-artefact_g2.png` | 500 | *"The idol's eyes seem to follow you."* |
| Gold Idol 3 | `r-artefact_g3.png` | 500 | *"Inscribed: 'He who unearths the hand shall serve it.'"* |
| Gold Idol 4 | `r-artefact_g4.png` | 500 | *"The metal is warm to the touch."* |
| Cursed Ring | `r-artefact_ring.png` | 1000 | *"La Mano del Diablo's ring. It pulses with dark energy."* |

### 4.4 Survival Systems

#### 4.4.1 Oxygen

Oxygen depletes continuously while underground. When it reaches zero, the player takes continuous damage (10 HP/sec).

| Element | Asset | Description |
|---------|-------|-------------|
| O2 HUD Bar | `hud/oxy_progress.png` | Progress bar showing current oxygen |
| O2 Background Frames | `hud/r-oxy_bg_1.png` through `r-oxy_bg_5.png` (+ sub-variants a–g) | Animated oxygen meter background — cycle through sub-variants for a bubbling/pulsing effect |
| O2 Logo | `hud/r-oxy_logo.png` | Icon label for oxygen display |
| Air Station (Surface) | `lb-r-air.png`, `lb-r-air_front.png`, `lb-r-air_blink0.png`, `lb-r-air_blink1.png` | Refills oxygen when player visits. Animated blinking lights. |
| Air Station 2 | `lb-r-air2.png`, `lb-r-air2_front.png`, `lb-r-air2_blink0.png`, `lb-r-air2_blink1.png` | Upgraded air station variant |
| Air Wheel | `air_wheel.png` | Spinning wheel animation on air station |

**Oxygen Mechanics:**
- Max Oxygen: 100 (upgradeable to 200)
- Depletion Rate: 1 unit / 2 seconds (base)
- Zone 3+ depletion: 1 unit / 1.5 seconds (the Hand's curse thins the air)
- Zone 5 depletion: 1 unit / 1 second
- Refill: Return to surface air station, or find underground air pockets

#### 4.4.2 Energy

Energy is consumed by mining actions, sprinting, and using the drill. When depleted, the player cannot use tools (but can still walk and climb).

| Element | Asset | Description |
|---------|-------|-------------|
| Energy HUD Bar | `hud/energy_progress.png` | Progress bar showing current energy |
| Energy Background Frames | `hud/r-energy_bg_1.png` through `r-energy_bg_5.png` (+ sub-variants a–h) | Animated energy meter — cycle sub-variants for pulsing glow |
| Energy Logo | `hud/r-energy_logo.png` | Icon label for energy display |
| Energy Drink (item) | `item/item_energydrink.png` | Consumable. Restores 50 energy. |
| Sleeping Bag | `item/item_sleepingbag.png` | Consumable. Fully restores energy. Takes 5 seconds (vulnerable). |

**Energy Costs:**
- Pickaxe swing: 2 energy
- Drill use: 5 energy per second
- Golden Pickaxe: 0 energy (blessed tool)
- Saber attack: 3 energy
- Jetpack: 4 energy per second
- Walking/climbing: 0 energy

#### 4.4.3 Health

The player has hit points (HP). Damage comes from enemies, lava, fall damage, and oxygen depletion.

| Element | Asset | Description |
|---------|-------|-------------|
| Health Overlay (full) | `item/r-overlay_health10.png` | Overlaid on player portrait at 100% HP |
| Health Overlays 2–9 | `item/r-overlay_health2.png` – `r-overlay_health9.png` | Incremental damage overlays (cracking/reddening) |
| Death | `actor/pl_die.png` | Death sprite |
| Death Symbol | `sym_dead.png` | Skull icon for death state |

**Health Mechanics:**
- Max HP: 100 (not upgradeable — forces caution)
- Healing: Energy Drinks restore 20 HP as secondary effect. Sleeping Bag restores 50 HP.
- Death Penalty: Respawn at surface, lose 25% of carried (unsold) resources, tools retain durability state.

### 4.5 Inventory & Items

The player carries a bag with limited slots. Items picked up underground go into the bag.

| Item | Asset | Type | Effect | Shop Price |
|------|-------|------|--------|-----------|
| Bag | `item/item_bag.png` | Passive | Holds collected resources. Start: 8 slots. | — |
| Pickaxe | `item/item_pick.png` | Tool | Standard mining tool. 200 durability. | $50 |
| Golden Pickaxe | `item/item_goldenpick.png` | Tool | 1-hit mining. 50 durability. | $2000 |
| Drill | `item/item_drill.png` | Tool | Fast horizontal mining. Uses energy. 150 durability. | $500 |
| Spade | `item/item_spade.png` | Tool | Slow mining. Infinite durability. Starter tool. | — |
| Saber | `item/item_sabber.png` | Weapon | Melee combat. 100 durability. | $300 |
| Jetpack | `item/item_jetpack.png` | Equipment | Enables flight. Fuel: 100 units. | $1000 |
| Shoe (Boots) | `item/item_shoe.png` | Equipment | Reduces fall damage by 50%. +1 walk speed. | $400 |
| Altimeter | `item/item_altimeter.png` | Equipment | Shows current depth in HUD. | $100 |
| Ladder | `item/item_lifta.png` / `item_liftb.png` | Placeable | Place on walls for climbing. 10 per stack. | $20/ea |
| Dynamite | `item/item_dynamite0.png`, `item_dynamite1.png` | Placeable | Place and detonate. Destroys 3×3 area. | $150 |
| C4 Explosive | `item/item_c4.png` | Placeable | Place and remote detonate. Destroys 5×5 area. | $500 |
| Energy Drink | `item/item_energydrink.png` | Consumable | +50 Energy, +20 HP | $75 |
| Sleeping Bag | `item/item_sleepingbag.png` | Consumable | Full Energy restore, +50 HP. 5sec channel. | $200 |
| Teleporter | `item/item_teleporter.png` | Placeable | Place underground. Use to teleport to surface and back. 1 use. | $800 |
| Chest | `item/item_chest.png` | Placeable | Underground storage. Persists between runs. | $250 |
| Block Group | `item/item_blockgroup.png` | Placeable | Place solid blocks to create bridges/platforms | $30 |
| Lamp (small) | `item/lamp_small.png` | Placeable | Illuminates nearby area underground. Persists. | $40 |
| Diamond (currency) | `item/item_diamond.png` | Currency | Premium currency. Found rarely or earned from quests. | — |

**Tool Durability Overlays:** When a tool's durability drops, overlay the appropriate health indicator on the tool's inventory icon:
- 100%: No overlay
- 80%: `r-overlay_health8.png`
- 60%: `r-overlay_health6.png`
- 40%: `r-overlay_health4.png`
- 20%: `r-overlay_health2.png`
- Broken: `r-overlay_locked.png`

**Upgrade Overlays:** Upgraded tools show their level:
- Level 2: `r-overlay_upg2.png`
- Level 3–9: `r-overlay_upg3.png` – `r-overlay_upg9.png`

### 4.6 Enemies & Combat

#### Enemy Types

| Enemy | Assets | Behavior | HP | Damage | Drops | Appears |
|-------|--------|----------|-----|--------|-------|---------|
| Spider (Type 1) | `spider/r-spider1a.png`, `r-spider1b.png`, `r-spider1c.png` | Patrols horizontal. Chases player within 4 tiles. | 20 | 10 | Coal, Salt | Zone 2+ |
| Spider (Type 2) | `spider/r-spider2a.png`, `r-spider2b.png`, `r-spider2c.png` | Faster. Can climb walls. Drops from ceilings. | 35 | 15 | Silver, Gold | Zone 3+ |
| Monster (dormant) | `tiles/r-monster0.png` | Embedded in walls. Looks like a face in the stone. | — | — | — | Zone 3+ |
| Monster (awakening) | `tiles/r-monster1.png` | Eyes open when player is within 3 tiles. | — | — | — | Zone 3+ |
| Monster (active) | `tiles/r-monster2.png` | Bursts from wall. Lunges at player. | 50 | 25 | Gold, Gems | Zone 3+ |
| Spider Nest | `tiles/pxy-spidernest1.png`, `pxy-spidernest2.png` | Spawns 1 spider every 15 seconds. Must be destroyed. | 30 | 0 | Random ore | Zone 2+ |

**Spider Webs:** Decorative/hazard tiles that slow the player by 50% when walked through:
- `tiles/pxy-spidernet0.png` (on wall)
- `tiles/spidernet1.png` – `spidernet4.png` (variants, directional)
- HUD indicator: `sym_web.png`

#### Combat Mechanics
- **Saber Attack:** `cm-r-saber_1.png` → `cm-r-saber_2.png`. Hitbox extends 1 tile in facing direction. 25 damage base.
- **Knockback:** Enemies are knocked back 1 tile on hit. Player is knocked back 0.5 tiles when hit.
- **I-Frames:** Player has 0.5 seconds of invincibility after taking damage.
- **Possession Mechanic (Zone 4–5):** The Hand's influence causes a random "possessed" state on spiders — their sprites gain a red tint (CSS filter), they move 2× speed, and deal 2× damage. A `sym_exclamation.png` warning appears above possessed enemies.

#### Explosions (Dynamite/C4)

When dynamite or C4 detonates, play the explosion animation sequence:
`particle/r-p_exp0.png` → `r-p_exp1.png` → ... → `r-p_exp9.png` (10 frames, 50ms each = 0.5 sec)

Follow with the ring shockwave: `particle/r-p_ring.png` (scale up from 1× to 3× over 0.3 sec, fade out)

Placed dynamite tiles: `tiles/r-tile_dynamite1_0.png` (idle), `r-tile_dynamite1_1.png` (fuse lit)  
Placed C4 tiles: `tiles/r-tile_c4_0.png` (idle), `r-tile_c4_1.png` (armed/blinking)

### 4.7 Underground Tile Objects

| Object | Asset(s) | Function |
|--------|----------|----------|
| Ladder | `tiles/r-py-object_ladder.png` | Climbable vertical surface. Player places or finds pre-placed. |
| Ladder Bridge | `tiles/r-pxy-tile_ladderbridge.png` | Horizontal walkable ladder bridge over gaps |
| Bridge | `tiles/r-px-tile_bridge.png` | Solid walkable bridge tile |
| Lift A (idle) | `tiles/pxy-tile_lift_a0.png` | Elevator platform — idle state |
| Lift A (moving) | `tiles/py-tile_lift_a1.png` | Elevator platform — in motion |
| Lift B (idle) | `tiles/pxy-tile_lift_b0.png` | Alternate elevator variant |
| Lift B (moving) | `tiles/py-tile_lift_b1.png` | Alternate elevator — in motion |
| Mega Lift (on) | `tiles/pxy-tile_megalift_0.png`, `pxy-tile_megalift_1.png` | Large elevator. Animated. |
| Mega Lift (off) | `tiles/pxy-tile_megalift_off.png` | Unpowered. Requires generator. |
| Lamp (tier 1) | `tiles/pxy-tile_lamp_0.png`, `_1.png`, `_2.png` | Wall-mounted light. 3 brightness states. |
| Lamp (tier 2) | `tiles/pxy-tile_lamp2_0.png`, `_1.png`, `_2.png` | Upgraded lamp. Wider illumination. |
| Sign (variants) | `tiles/r-tile_sign_0.png` – `r-tile_sign_4.png` | Decorative/lore signs. Show text on interaction. |
| Damage Overlay | `tiles/r-tile_damage1.png` – `r-tile_damage4.png` | Overlaid on tiles being mined (cracking stages) |
| Decoration | `tiles/r-tile_deco_0.png` – `r-tile_deco_2.png` | Non-interactive visual variety |
| Buildable Tile | `tiles/pxy-new_block.png` | Ghost/preview tile shown when placing blocks |
| Tile Yes/No | `tiles/pxy-tile_yes.png`, `pxy-tile_no.png` | Placement validation indicators |

### 4.8 Surface Hub World

The surface is a horizontal scrolling area with buildings the player can interact with.

#### Surface Buildings

| Building | Assets | Function |
|----------|--------|----------|
| **Mine Entrance** | `lb-r-mine.png`, `lb-r-mine_entry.png`, `lb-r-mine_fence.png`, `lb-r-mine_box_1/2.png`, `lb-r-mine_name0–4.png`, `lb-r-mine_cloud1–3.png` | Main game entry point. Animated wheel: `mine_wheel.png` (rotate continuously). Name plates show mine level. |
| **Shop** | `lb-r-shop.png`, `lb-r-shop_flower.png`, `lb-r-shop_name.png` | Buy items, tools, equipment. Background: `background_shop.png` |
| **Garage** | `lb-r-garage.png`, `lb-r-garage_work1–3.png`, `lb-r-garage_name1–4.png`, `lb-r-garage_cloud1–3.png` | Repair tools. Upgrade equipment. Animated work scene. |
| **Air Station** | `lb-r-air.png` / `lb-r-air2.png`, associated `_front`, `_blink` sprites | Refill oxygen before descent |
| **Generator** | `lb-r-generator.png` – `lb-r-generator5.png`, `_status1–6.png` | Powers mega lifts and lamps underground. Must be fueled with coal. |
| **Order Building** | `orderbuilding/lb-r-orders.png`, `_board1–3.png`, `_name.png` | Quest board. Mary NPC gives collection quests. |
| **Mega Lift (surface)** | `lb-r-mega_lift.png`, `_ani0.png`, `_ani1.png` | Express elevator to deepest reached depth |
| **Home** | `home/lb-r-home.png`, `_ani1.png`, `_cloud1–3.png`, `_leftflower1–2.png`, `_rightflower1–2.png`, `_out1–17.png` | Save game. Rest to full HP/energy. Animated scene with clouds and flowers. |
| **Rocket Building** | `lb-r-rocket_building.png` | Endgame. Build a rocket to "escape" after defeating the Hand. |
| **Golem Statue** | `lb-r-statue_golem.png`, `_golem1.png`, `_golem2.png` | Mysterious statue. Animates when all artefacts are collected. Grants lore. |
| **Automat** | `lb-r-automat.png`, `_1–6.png`, `_game1–6.png` | Slot machine mini-game. Spend diamonds for random rewards. |

#### Surface Scenery

| Element | Assets |
|---------|--------|
| Grass tiles | `tiles/r-px-tile_gras1.png`, `_gras2.png`, `_gras3.png` |
| Surface soil | `tiles/pxy-surface_1.png`, `_2.png`, `_3.png` |
| Trees | `lb-r-tree2.png`, `plants/lb-r-landscape_tree.png` |
| Palm tree | `lb-r-palm.png` |
| Hedge | `lb-px-r-hecke.png` |
| Stone borders | `lb-r-stone_border_left.png`, `_right.png` |
| Landscape deco | `tiles/r-landscape_deco0.png`, `_deco1a–c.png`, `_deco2a–c.png`, `_deco3a–c.png`, `_deco4a–c.png` |
| Construction placeholder | `pxy-buildconstruction.png` |

#### Surface NPCs

| NPC | Assets | Behavior |
|-----|--------|----------|
| Dwarf Foreman | `dwarf/lb-r-dwarfmain.png` (walking), `_stand.png`, `_idle1–3.png`, `_lamp1–2.png`, `_lampon1–2.png`, `_tent1–7.png` (+ `a` variants) | Stands near mine. Idle animation cycles. Lamp on at night. Tent animations for resting. |
| Mary | `orderbuilding/lb-r-mary_stand.png`, `_stand2.png`, `_idle1–3.png`, `_speak1–2.png` | Stands at order building. Speaks when player approaches. |
| Hen | `npc/r-cb-hen_stand_a.png`, `_stand_b.png`, `_walk_b.png`, `_pick_b.png` | Wanders surface. Pecks at ground. |
| Chick | `npc/r-cb-chick_stand_a.png`, `_stand_b.png`, `_walk_b.png`, `_pick_b.png` | Follows hen around. |
| Birds | `npc/bird_one_1.png`, `_2.png`, `npc/bird_two_1.png`, `_2.png` | Fly across sky as ambience |
| Supply Truck 1 | `npc/r-cb-lkw_1.png`, `_2.png` + `npc/lkw_wheel.png` | Drives across surface periodically. Delivers shop stock. |
| Supply Truck 2 | `npc/r-cb-lkw2_1.png`, `_2.png` + `npc/lkw_wheel.png` | Alternate truck model. |

### 4.9 Parallax Background System

The background is a multi-layer parallax scene rendered behind the game world.

| Layer | Asset | Scroll Speed (relative to camera) | Purpose |
|-------|-------|---------------------------------|---------|
| 0 (Sky) | `background/background.png` | Fixed / 0.05× | Base sky gradient. Tile horizontally. 192×128 source, scale to fill viewport height. |
| 1 (Clouds) | `background/lb-px-cloud_1–4.png` | 0.1× | Randomly placed, drift slowly left. |
| 2 (Hills) | `background/lb-px-background_hill1.png`, `_hill2.png` | 0.2× | Distant rolling hills. Tile horizontally. |
| 3 (Forest) | `background/lb-px-background_forest1.png`, `_forest2.png` | 0.4× | Midground tree line. |
| 4 (Grass) | `background/lb-px-background_gras1.png`, `_gras2.png` | 0.6× | Foreground grass details. |

Underground, the parallax layers are replaced with a dark gradient (darkening with depth) and the tile grid itself. Occasional lava glow effects (CSS radial-gradient) in Zone 4–5.

---

## 5. Procedural Mine Generation

### 5.1 World Structure

The mine is a grid-based world, `MINE_WIDTH` tiles wide × `MINE_DEPTH` tiles deep.

| Parameter | Value |
|-----------|-------|
| `MINE_WIDTH` | 40 tiles (2560px) |
| `MINE_DEPTH` | 1000 tiles (64,000px = ~1000 meters) |
| `TILE_SIZE` | 64px |

### 5.2 Generation Algorithm

Use a seeded procedural generation approach so each playthrough is unique but reproducible:

1. **Fill entire grid** with earth tiles (randomly select from `pxy-earth_0` through `pxy-earth_9`)
2. **Carve starting shaft** — a 3-tile-wide vertical shaft from surface to 10m
3. **Scatter ores** based on depth-weighted probability tables (see Section 4.3)
4. **Place wall clusters** — groups of 3–8 wall tiles in random patterns, increasing density with depth
5. **Place stone/rock patches** — natural-looking clusters using cellular automata smoothing
6. **Carve cave rooms** — use BSP (Binary Space Partition) or drunkard's walk to create natural caverns every 30–60m of depth
7. **Place dungeon sections** — at Zone 3+ depths, generate rectangular rooms using `pxy-dungeon.png` tiles with artefacts inside
8. **Place lava pools** — at Zone 4+ depths, fill low points of generated caves with lava tiles
9. **Place spider nests** — at Zone 2+ depths, `pxy-spidernest1.png` / `pxy-spidernest2.png` with surrounding `pxy-spidernet0.png` webs
10. **Place monsters** — embed `r-monster0.png` in walls at Zone 3+ depths
11. **Pre-place some ladders and lifts** — `r-py-object_ladder.png` and lift tiles in the starting shaft
12. **Place signs** — `r-tile_sign_0–4.png` at zone transitions with lore text
13. **Place decorations** — `r-tile_deco_0–2.png` randomly for visual variety
14. **Shadow layer** — `pxy-shadow.png` overlaid on tiles adjacent to empty space (fog of war)

### 5.3 Fog of War / Darkness

Underground tiles beyond the player's light radius are hidden. The system works as follows:

- **Light radius:** 4 tiles (base). Expanded by lamps, upgrades.
- **Revealed tiles** remain visible (dimmed) even when out of light range — standard fog of war.
- **Unrevealed tiles** render as `pxy-shadow.png` (solid dark tile).
- Lamps placed by the player (`pxy-tile_lamp_*`) create permanent 3-tile light sources.
- The Dwarf's lamp (`lb-r-dwarf_lampon1/2.png`) is lore reference — player can find a similar "headlamp" upgrade.

---

## 6. Shop System

### 6.1 Shop UI

The shop opens as a modal overlay when the player interacts with the shop building.

| UI Element | Asset |
|------------|-------|
| Shop Background | `background_shop.png` |
| Item Slot (inactive) | `shop/shop_grey.png` |
| Item Slot (affordable) | `shop/shop_green.png` |
| Item Slot (selected/active) | `shop/shop_active.png` |
| Item Slot (too expensive) | `shop/shop_red.png` |
| Item Slot (premium) | `shop/shop_yellow.png` or `shop/shop_blue.png` |
| Description Panel | `shop/shop_description.png` |
| Category Tabs | `shop/shop_cloud1–3.png` |
| Money Symbol | `hud/sym_money.png` |
| Diamond Symbol | `hud/sym_diamond.png` |
| Diamond Overlay | `hud/diamond_overlay.png` |
| Scroll Up | `shop_arrow0.png` |
| Scroll Down | `shop_arrow1.png` |
| Special Offer Banner | `shop/shop_specialoffer.png` |
| "Sold" Overlay | `item/r-overlay_sold.png` |
| "Locked" Overlay | `item/r-overlay_locked.png` |
| Freehand/Custom Symbol | `shop/symbol_freehand.png` |
| Checkmark | `shop/symbol_yes.png` |

### 6.2 Shop Categories & Products

**Tools & Equipment** — icons used in shop slots:

| Product | Shop Icon | Price |
|---------|-----------|-------|
| Pickaxe | `item/item_pick.png` | $50 |
| Golden Pickaxe | `shop/shop_goldenpick.png` | $2,000 |
| Drill | `item/item_drill.png` | $500 |
| Jetpack | `shop/shop_jetpack.png` | $1,000 |
| Boots | `shop/shop_shoe.png` | $400 |
| Energy Drink | `shop/shop_energydrink.png` | $75 |
| Bag Slot Upgrade | `shop/shop_bagslot.png` | $300 (+$200 each) |
| Bag Weight Upgrade | `shop/shop_bagweight.png` | $400 |
| Ladder (×10) | `shop/shop_ladder1.png` | $200 |
| Ladder (×50) | `shop/shop_ladder6.png` | $800 |
| Block (platform) | `shop/shop_block1.png` | $30 |
| Bridge | `shop/shop_bridge.png` | $100 |
| Lamp (tier 1) | `shop/shop_tilelamp.png` | $40 |
| Lamp (tier 2) | `shop/shop_tilelamp2.png` | $120 |
| Air Station upgrade | `shop/shop_air.png` / `shop/shop_air2.png` | $1,500 |
| Generator | `shop/shop_generator.png` | $2,000 |
| Mega Lift | `shop/shop_megalift.png` / `_2.png` / `_3.png` | $3,000–$8,000 |
| Golem Statue | `shop/shop_golem.png` | $5,000 |
| Hedge (decorative) | `shop/shop_hecke.png` | $50 |
| Palm Tree | `shop/shop_palm.png` | $80 |
| Tree | `shop/shop_tree.png` / `shop/shop_tree2.png` | $60 |
| Garage | `shop/shop_garage.png` | $1,000 |
| Rocket | `shop/shop_rocket.png` | $50,000 |
| Signs | `shop/shop_sign1–5.png` | $25 each |
| Move Building | `shop/shop_movebuilding.png` | $100 |
| Delete Building | `shop/shop_deletebuilding.png` | Free |
| No Ads | `shop/shop_noads.png` | N/A (no real IAP) |
| Health Kit | `shop/r-shop_health.png` | $150 |

**Premium Currency Packs** (earned in-game only, no real money):

| Pack | Icon | Diamonds |
|------|------|----------|
| Pack 1 | `shop/shop_diamond1.png` | 10 |
| Pack 2 | `shop/shop_diamond2.png` | 25 |
| Pack 3 | `shop/shop_diamond3.png` | 50 |
| Pack 4 | `shop/shop_diamond4.png` | 100 |
| Pack 5 | `shop/shop_diamond5.png` | 250 |

**Cash Bundles** (sell ores in bulk at the shop):

| Bundle | Icon |
|--------|------|
| Small | `shop/shop_money1.png` |
| Medium | `shop/shop_money2.png` |
| Large | `shop/shop_money3.png` |

### 6.3 Repair System (Garage)

The Garage building allows tool repair. Cost = 30% of original tool price per full repair.

UI uses `item/r-overlay_repair.png` on tools that need repair.

---

## 7. Quest / Order System

### 7.1 Order Board

Mary's Order Building provides fetch quests. These are displayed on the board (`lb-r-orders_board1–3.png`).

| UI Element | Asset |
|------------|-------|
| Order Card 1 | `order_btn1.png` |
| Order Card 2 | `order_btn2.png` |
| Order Card 3 | `order_btn3.png` |
| Order Card 4 | `order_btn4.png` |
| Order Card 5 | `order_btn5.png` |
| Order Card 6 | `order_btn6.png` |
| Payout Display | `order_payout.png` |
| Text Field | `order_txtfield.png` |

### 7.2 Quest Types

| Quest Type | Example | Reward |
|------------|---------|--------|
| **Collection** | "Bring me 10 Coal and 5 Iron" | $200 + 2 Diamonds |
| **Depth Challenge** | "Reach 300m depth" | $500 + Golden Pickaxe |
| **Enemy Bounty** | "Kill 15 Spiders" | $300 + Energy Drinks ×5 |
| **Artefact Hunt** | "Find 3 Gold Idols" | $1,500 + 10 Diamonds |
| **Timed Run** | "Mine 20 ores in 2 minutes" | $400 |
| **Story Quest** | "Find the Cursed Ring" | Unlocks Zone 5 |

### 7.3 Curse Progression Quests (Main Story)

| # | Quest | Trigger | Reward | Story |
|---|-------|---------|--------|-------|
| 1 | "First Descent" | Reach 50m | Pickaxe upgrade | Foreman congratulates you |
| 2 | "Strange Markings" | Find first sign in Zone 2 | $500 | Inquisition warnings appear |
| 3 | "The Nest" | Destroy first spider nest | Saber | Mary is concerned about the spiders |
| 4 | "Bones in the Walls" | Find first bone artefact | $1,000 | The Dwarf mentions old legends |
| 5 | "La Mano Stirs" | Reach 300m | Drill | Earthquakes begin. Screen shakes. |
| 6 | "Possessed" | Encounter first possessed spider | Jetpack | The chickens won't stop screaming |
| 7 | "The Ring" | Find the Cursed Ring artefact | $5,000 + Zone 5 access | Mary says to throw it away. You can't. |
| 8 | "Into the Devil's Chamber" | Reach 700m | Full heal | Everything goes red. |
| 9 | "La Mano del Diablo" | Defeat the Hand boss | Rocket Blueprint | The curse lifts. |
| 10 | "Escape" | Build and launch rocket | **Game Complete** | You escape Guanajuato forever. Credits roll. |

---

## 8. HUD & UI

### 8.1 In-Game HUD Layout

```
┌──────────────────────────────────────────────────────────────────┐
│ [O2 Logo][████████████░░░░] [Energy Logo][████████████████░░]    │
│ [$ 1,250]  [◆ 12]  [Depth: 247m]                   [⚙] [🔊]   │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│                        GAME VIEWPORT                             │
│                                                                  │
├──────────────────────────────────────────────────────────────────┤
│ [Inventory: 🎒 🪓 ⛏ 🧨 ...  ]      [D-Pad]  [Action] [Jump]   │
└──────────────────────────────────────────────────────────────────┘
```

| HUD Element | Asset(s) | Position |
|-------------|----------|----------|
| Oxygen Meter | `hud/r-oxy_logo.png` + `hud/oxy_progress.png` + `hud/r-oxy_bg_*` | Top-left |
| Energy Meter | `hud/r-energy_logo.png` + `hud/energy_progress.png` + `hud/r-energy_bg_*` | Top-left, below O2 |
| Money Display | `hud/sym_money.png` + text | Top-center-left |
| Diamond Display | `hud/sym_diamond.png` + text | Next to money |
| Depth Display | Text (requires altimeter item) | Top-center |
| Top Buttons | `hud/r-hud_topbutton.png`, `r-hud_topbutton1.png` | Top-right (settings, sound) |
| Sound Toggle | `gui_soundon.png` / `gui_soundoff.png` | Top-right |
| Settings | `gui_code.png` | Top-right |
| Restore | `gui_restore.png` | Settings menu |
| Object Interact Button | `hud/object_button.png` | Bottom-center (when near interactable) |
| Object Active (on/off) | `hud/p_object_on.png` / `hud/p_object_off.png` | Inventory slot state |

### 8.2 Dialogue System

When NPCs speak, a dialogue box appears:

| Element | Asset |
|---------|-------|
| Text Box Background | `txtbox/rm-textbox.png` |
| Text Box Button (continue/dismiss) | `txtbox/textbox_btn.png` |
| Miner Portrait (normal) | `txtbox/miner0.png` |
| Miner Portrait (alt) | `txtbox/miner1.png` |
| Dwarf Portrait (normal) | `txtbox/dwarf0.png` |
| Dwarf Portrait (alt) | `txtbox/dwarf1.png` |
| Mary Portrait (normal) | `txtbox/mary0.png` |
| Mary Portrait (alt) | `txtbox/mary1.png` |
| Chicken Portrait (normal) | `txtbox/chicken0.png` |
| Chicken Portrait (alt) | `txtbox/chicken1.png` |

**Talk Trigger Indicators:**
- `hud/object_talk_mary.png` — speech bubble above Mary when player is nearby
- `hud/object_talk_chicken.png` — speech bubble above Chicken

### 8.3 Action Indicators

Floating action icons that appear when the player can perform context-sensitive actions:

| Action | Asset | Trigger |
|--------|-------|---------|
| Talk to Dwarf | `action/action_dwarf.png` | Near Dwarf NPC |
| Open Door / Enter | `action/action_opendoor.png` | Near building entrance |
| Remove Ladder | `action/action_remove_ladder.png` | Standing on player-placed ladder |
| Save Game | `action/action_save.png` | Near Home building |
| Use Lift (up) | `action/action_uselift0.png` | Standing on lift, press up |
| Use Lift (down) | `action/action_uselift1.png` | Standing on lift, press down |

**Inventory Action Particles** (equip/unequip animations):

| Action | Asset |
|--------|-------|
| Equip from bag | `action/enpar_bag.png` |
| Unequip to bag | `action/depar_bag.png` |
| Place ladder | `action/enpar_ladder.png` |
| Remove ladder | `action/depar_ladder.png` |
| Place material/block | `action/enpar_material.png` |
| Remove material | `action/depar_material.png` |

### 8.4 Status Symbols

| Symbol | Asset | Meaning |
|--------|-------|---------|
| Crafted | `sym_crafted0.png`, `sym_crafted1.png` | Player-crafted item indicator |
| Credits/Currency | `sym_credit.png` | Alternate currency symbol |
| Death | `sym_dead.png` | Death/game over indicator |
| Electricity | `sym_electricity.png` | Generator/power indicator |
| Alert | `sym_exclamation.png` | Warning — danger nearby, enemy alert |
| Statistics | `sym_stat.png` | Stats/leaderboard icon |
| Web | `sym_web.png` | Spider web hazard indicator |

### 8.5 Mobile Controls (Touch)

For mobile/touch play, render virtual controls:

| Control | Asset |
|---------|-------|
| D-Pad | `controll/gamepad.png` (base), `controll/gamepad2.png` (alt), `controll/gamepad_push.png` (pressed state) |
| Action Button | `controll/gamebutton.png` |
| Action Button (alt) | `controll/gamebutton2.png` |
| Tool Button | `controll/gamebutton3.png` (idle), `gamebutton3active.png` (pressed), `gamebutton3tool.png` (with tool icon) |

### 8.6 Table UI (Inventory/Stats Screens)

| Element | Asset |
|---------|-------|
| Table Border (style 1) | `table/lt-r-px-tableborder_40.png` |
| Table Border (style 2) | `table/lt-r-px-tableborder2_40.png` |
| Table Divider | `table/trenner_40.png` |

### 8.7 Other UI Elements

| Element | Asset | Use |
|---------|-------|-----|
| Slider (off) | `lt-py-slider_off.png` | Settings slider inactive state |
| Slider (on) | `lt-py-slider_on.png` | Settings slider active state |
| Button (off) | `btn_256off.png` | 256px toggle button off |
| Button (on) | `btn_256on.png` | 256px toggle button on |
| Increase | `btn_increase.png` | + button for quantity |
| Decrease | `btn_decrease.png` | − button for quantity |
| Progress Bar (back) | `progress_back.png` | Generic progress bar background |
| Progress Bar (front) | `progress_front.png` | Generic progress bar fill |
| Flag (English) | `flag_england.png` | Language select |
| Flag (German) | `flag_germany.png` | Language select |
| Company BG | `bg_company.png` | Company info screen background |
| Company Buttons | `btn1_company.png`, `btn2_company.png`, `btn3_company.png` | Company screen buttons |
| Company Logos | `company_mineinc.png`, `company_rocketinc.png` | In-game company branding |
| Info BG | `bg_info1.png` | Info/help screen background |
| HUD Energy Icon | `hud_energy.png` | Compact energy indicator |
| HUD O2 Icon | `hud_o2.png` | Compact oxygen indicator |
| Placeholder | `placeholder.png` | Default/missing asset placeholder |
| Notice "Here" | `particle/notice_here.png` | Floating indicator for objectives |
| Notice "Ready" | `particle/notice_ready.png` | Floating indicator for available actions |
| Money Particle | `particle/p_money.png` | Floats up when collecting money |

---

## 9. Audio Design (Specification)

Since the asset pack is visual-only, audio must be sourced or generated. The following is the sound design specification:

| Sound | Trigger | Style |
|-------|---------|-------|
| Pick_Hit | Pickaxe strikes tile | Short metallic clink |
| Drill_Loop | Drill active | Mechanical buzz loop |
| Earth_Break | Earth tile destroyed | Soft crumble |
| Stone_Break | Stone tile destroyed | Hard crack |
| Ore_Collect | Ore picked up | Bright chime (pitch varies by rarity) |
| Explosion | Dynamite/C4 | Deep boom + debris |
| Spider_Hiss | Spider aggro | Chittering hiss |
| Monster_Roar | Monster activates | Low growl |
| Possessed_Stinger | Possessed enemy spawns | Dissonant orchestral hit |
| Hand_Pulse | The Hand's influence grows (zone change) | Deep bass heartbeat |
| Oxygen_Warning | O2 below 20% | Breathing becomes audible + alarm beep |
| Energy_Low | Energy below 20% | Tired grunt |
| Death | Player dies | Wilhelm scream variant + fade to black |
| Surface_Ambience | On surface | Birds, wind, truck engines |
| Underground_Ambience | In mine | Dripping water, creaking wood, distant rumbles |
| Deep_Ambience | Zone 3+ | Low frequency drones, whispers |
| Lava_Ambience | Zone 4+ | Bubbling, heat haze |
| Boss_Music | Final boss fight | 80s synth horror track |
| Shop_Music | In shop | Upbeat chiptune |
| Victory_Fanfare | Quest complete / boss defeated | Triumphant sting |

---

## 10. Technical Architecture

### 10.1 Technology Stack

| Layer | Technology |
|-------|-----------|
| Rendering | HTML5 Canvas 2D (`<canvas>`) |
| Language | Vanilla JavaScript (ES6+) or TypeScript |
| Build | Single HTML file (inline JS/CSS) or Vite for dev |
| Physics | Custom tile-based physics (no library needed) |
| Audio | Web Audio API |
| Persistence | `localStorage` for save data |
| Assets | Individual PNG sprites loaded at startup |
| Target | 60 FPS on modern browsers, 30 FPS minimum on mobile |

### 10.2 File Structure

```
demonoid-miner-hands/
├── index.html              # Entry point
├── assets/
│   └── Mining-Gfx/
│       ├── AtlasSingle/    # All individual sprite PNGs
│       │   ├── action/
│       │   ├── actor/
│       │   ├── background/
│       │   ├── controll/
│       │   ├── dwarf/
│       │   ├── home/
│       │   ├── hud/
│       │   ├── item/
│       │   ├── npc/
│       │   ├── orderbuilding/
│       │   ├── particle/
│       │   ├── plants/
│       │   ├── shop/
│       │   ├── spider/
│       │   ├── table/
│       │   ├── tiles/
│       │   └── txtbox/
│       └── media-atlas/    # Pre-packed atlas sheets (optional use)
├── src/
│   ├── main.js             # Entry, game loop
│   ├── engine/
│   │   ├── renderer.js     # Canvas rendering, camera, parallax
│   │   ├── input.js        # Keyboard + touch input
│   │   ├── physics.js      # Tile-based collision, gravity
│   │   ├── audio.js        # Sound manager
│   │   └── particles.js    # Particle system
│   ├── entities/
│   │   ├── player.js       # Player state, animation, actions
│   │   ├── spider.js       # Spider enemy AI
│   │   ├── monster.js      # Wall monster AI
│   │   ├── npc.js          # Surface NPC behavior
│   │   └── boss.js         # Final boss (La Mano)
│   ├── world/
│   │   ├── tilemap.js      # Tile grid data structure
│   │   ├── generator.js    # Procedural mine generation
│   │   ├── surface.js      # Surface hub layout
│   │   └── lighting.js     # Fog of war, light system
│   ├── systems/
│   │   ├── inventory.js    # Bag, item management
│   │   ├── survival.js     # O2, energy, health
│   │   ├── shop.js         # Shop UI logic
│   │   ├── quests.js       # Quest/order system
│   │   ├── dialogue.js     # NPC dialogue system
│   │   └── save.js         # localStorage save/load
│   └── data/
│       ├── items.json      # Item definitions
│       ├── ores.json       # Ore spawn tables
│       ├── quests.json     # Quest definitions
│       ├── dialogue.json   # NPC dialogue trees
│       └── zones.json      # Zone definitions + generation params
├── audio/                  # Sound effects + music
│   ├── sfx/
│   └── music/
└── README.md
```

### 10.3 Core Game Loop

```javascript
// Pseudocode
function gameLoop(timestamp) {
    const dt = timestamp - lastTimestamp;
    lastTimestamp = timestamp;

    // 1. Input
    input.poll();

    // 2. Update
    if (gameState === 'SURFACE') {
        updateSurface(dt);
    } else if (gameState === 'MINE') {
        updateMine(dt);
        survival.update(dt);      // O2, energy depletion
        enemies.update(dt);       // AI tick
        particles.update(dt);     // Particle animations
        lighting.update(dt);      // Fog of war
    } else if (gameState === 'SHOP' || gameState === 'DIALOGUE') {
        updateUI(dt);
    }

    // 3. Render
    renderer.clear();
    renderer.drawParallax(camera);
    renderer.drawTilemap(tilemap, camera, lighting);
    renderer.drawEntities(entities, camera);
    renderer.drawParticles(particles, camera);
    renderer.drawHUD(player, survival);
    renderer.drawUI(activeUI);

    requestAnimationFrame(gameLoop);
}
```

### 10.4 Sprite Animation System

Each animated entity stores an animation state machine:

```javascript
const PLAYER_ANIMATIONS = {
    idle:       { frames: ['cm-r-walk_1'], fps: 1, loop: true },
    walk:       { frames: ['cm-r-walk_1','cm-r-walk_2','cm-r-walk_3','cm-r-walk_4'], fps: 8, loop: true },
    climb:      { frames: ['cm-r-climb_1','cm-r-climb_2','cm-r-climb_3','cm-r-climb_4'], fps: 6, loop: true },
    fall:       { frames: ['cm-r-fall_1','cm-r-fall_2'], fps: 4, loop: true },
    pick:       { frames: ['cm-r-pick_1','cm-r-pick_2'], fps: 6, loop: false },
    gpick:      { frames: ['cm-r-gpick_1','cm-r-gpick_2'], fps: 6, loop: false },
    drill:      { frames: ['cm-r-drill_1','cm-r-drill_2'], fps: 10, loop: true },
    drill_down: { frames: ['cm-r-drill_down_1','cm-r-drill_down_2'], fps: 10, loop: true },
    drill_up:   { frames: ['cm-r-drill_up_1','cm-r-drill_up_2'], fps: 10, loop: true },
    dig:        { frames: ['cm-r-dig_1','cm-r-dig_2'], fps: 6, loop: false },
    saber:      { frames: ['cm-r-saber_1','cm-r-saber_2'], fps: 8, loop: false },
    jetpack:    { frames: ['cm-r-jetpack_1','cm-r-jetpack_2','cm-r-jetpack_3','cm-r-jetpack_4'], fps: 10, loop: true },
    lift:       { frames: ['cm-r-lift_1','cm-r-lift_2'], fps: 4, loop: true },
    wink:       { frames: ['cm-r-wink_1','cm-r-wink_2','cm-r-wink_3','cm-r-wink_4'], fps: 4, loop: false },
    die:        { frames: ['pl_die'], fps: 1, loop: false },
};
```

### 10.5 Camera System

- **Viewport:** Fixed to browser window size (responsive)
- **Camera follows player:** Smooth lerp, centered horizontally, 1/3 from top vertically
- **Camera bounds:** Cannot scroll above surface or beyond mine width
- **Screen shake:** On explosions, boss attacks, zone transitions (sinusoidal offset, decaying amplitude)

### 10.6 Save System

Save to `localStorage` as JSON:

```javascript
const saveData = {
    version: 1,
    seed: 12345,                    // Mine generation seed
    player: {
        x: 320, y: 1280,
        hp: 85, maxHp: 100,
        oxygen: 72, maxOxygen: 100,
        energy: 45, maxEnergy: 100,
        money: 3450,
        diamonds: 8,
        deepestDepth: 247,
    },
    inventory: {
        slots: 12,
        items: [ { id: 'pick', durability: 143 }, ... ]
    },
    mine: {
        revealedTiles: [ ... ],     // Fog of war state (compressed bitmap)
        placedObjects: [ ... ],     // Player-placed ladders, lamps, chests
        destroyedTiles: [ ... ],    // Tiles the player has mined (sparse list)
    },
    quests: {
        active: [ { id: 3, progress: { spiders: 7 } } ],
        completed: [1, 2],
    },
    surface: {
        buildings: ['mine','shop','home','air','orders'],  // Unlocked buildings
        upgrades: { air: 2, generator: 1 },
    },
    flags: {
        bossDefeated: false,
        ringFound: false,
        zone5Unlocked: false,
    },
    playTime: 7200,                 // Seconds
    timestamp: '2026-02-25T...',
};
```

---

## 11. Visual Effects & Polish

### 11.1 The Curse Effect

As the player goes deeper and the Hand's influence grows, apply progressive visual effects:

| Zone | Effect |
|------|--------|
| 1 | Normal. Clean visuals. |
| 2 | Subtle green vignette at screen edges. Spider web overlay at 5% opacity. |
| 3 | Vignette intensifies. Occasional screen flicker (1 frame of inverted colors every 30 sec). Tile edges shimmer. |
| 4 | Red-shift on all tiles (CSS hue-rotate). Screen shake micro-tremors. Lava casts animated orange glow. Possessed enemies have red particle trail. |
| 5 | Heavy vignette. Constant low-frequency screen pulse. Random "hand shadow" flashes across screen. Boss arena has dramatic lighting. |

### 11.2 Mining Feedback

- **Tile Crack Overlay:** When hitting a tile, overlay `r-tile_damage1.png` → `_damage2` → `_damage3` → `_damage4` based on remaining HP
- **Particles on break:** 5–8 `p_earth.png` / `p_stone.png` particles with velocity and gravity
- **Screen shake:** Tiny (2px, 3 frames) on each hit. Medium (4px, 6 frames) on tile break.
- **Ore reveal glow:** When an ore is uncovered, brief white flash + `particle/p_ring.png` expanding

### 11.3 Fire Effects

Used near the generator and in lava zones:
- `lb-r-fire1.png`, `lb-r-fire2.png` — alternating at 6 FPS for flickering fire

---

## 12. Alternate Skins (Stretch Goal)

The asset pack includes two alternate player skins:

### Skin: "ABC"
Located in `actor/Skin ABC/`. German naming (Gehen = Walk, Klettern = Climb, Picke = Pickaxe, Sterbe = Death).

| Animation | Assets |
|-----------|--------|
| Walk | `Gehen/ABC-gehen1–3.png` |
| Climb | `Klettern/klettern1–3.png` |
| Pickaxe | `Picke/ABC-picke1–2.png` |
| Jetpack | `Jetpack/jetpack1–2.png` |
| Death | `Sterbe/die.png` |
| Portrait | `ABC.png` |

### Skin: "Sauerstoff" (Oxygen)
Located in `actor/Skin Sauerstoff/`. Includes unique animations not in the base set.

| Animation | Assets |
|-----------|--------|
| Walk | `cm-r-walk_1–4.png` |
| Climb | `cm-r-climb_1–4.png` |
| Drill | `cm-r-drill_1–2.png` |
| Drill Down | `cm-r-drill_down_1–2.png` |
| Drill Up | `cm-r-drill_up_1–2.png` |
| Pickaxe | `cm-r-pick_1–2.png` |
| Shovel | `Schaufel/schaufel1–2.png` |
| Golden Pick | `Goldene Picke/GoldenePicke1–2.png` |
| Jetpack | `Jetpack/jetpack1–4.png` |
| Fall | `Fallen/fallen1–2.png` |
| Death | `Sterbeanimation/die.png` |

Skins are unlockable by spending Diamonds at the shop or completing specific quests.

---

## 13. Boss Fight: La Mano del Diablo

### 13.1 Arena

At 700m depth, the player enters a large pre-generated arena (20×15 tiles). The walls are `pxy-dungeon.png`. Lava borders the bottom. Platforms of `pxy-block_*` tiles provide movement options.

### 13.2 The Hand (Boss Entity)

Since there's no dedicated Hand sprite, the boss is a composite:
- Use `r-monster2.png` as the base (scaled 2×), tinted with CSS `hue-rotate` to dark red
- Surround with continuously spawning `particle/r-p_exp*` frames for an aura
- The `r-artefact_ring.png` orbits the boss as a weak point

### 13.3 Attack Patterns

| Phase | HP Range | Behavior |
|-------|----------|----------|
| **Phase 1** | 100%–60% | Floats side to side. Spawns 2 possessed spiders every 10 sec. Lunges at player every 8 sec (telegraphed by `sym_exclamation.png`). |
| **Phase 2** | 60%–30% | Faster movement. Spawns wall monsters (`r-monster0→2` sequence) from dungeon walls. Slams ground causing falling rocks (random `stone.png` / `rock.png` tiles drop from ceiling). |
| **Phase 3** | 30%–0% | Enraged. Lava rises from bottom (lava tiles animate upward, 1 row every 15 sec). Spider spawn rate doubles. The Hand charges directly at the player. |

### 13.4 Defeating the Hand

- The player must strike the orbiting Ring (`r-artefact_ring.png`) with the Saber
- The Ring is only vulnerable during the Hand's lunge recovery (1.5 sec window)
- 5 hits to the Ring in each phase to advance to the next phase
- On final hit, massive explosion sequence (`r-p_exp0–9` at 4× scale), screen flash, all enemies despawn

---

## 14. Accessibility & Settings

| Setting | UI Asset | Options |
|---------|----------|---------|
| Language | `flag_england.png`, `flag_germany.png` | English, German |
| Sound Toggle | `gui_soundon.png`, `gui_soundoff.png` | On/Off |
| Screen Shake | Slider (`lt-py-slider_on/off.png`) | 0%–100% |
| Touch Controls | Toggle (`btn_256on/off.png`) | Show/Hide virtual gamepad |
| Font Size | `btn_increase.png` / `btn_decrease.png` | Small / Medium / Large |
| Save/Load | `gui_restore.png` | Manual save slots |

---

## 15. Performance Targets

| Metric | Target |
|--------|--------|
| FPS (Desktop Chrome) | 60 FPS |
| FPS (Mobile Safari) | 30+ FPS |
| Initial Load | < 5 seconds (all assets ~15MB) |
| Memory | < 200MB |
| Save File Size | < 500KB |
| Minimum Resolution | 320×480 (portrait mobile) |
| Optimal Resolution | 1280×720+ (landscape) |

### 15.1 Optimization Strategies

- **Only render visible tiles** (viewport culling) — ~20×12 tiles max at any time vs. 40×1000 total
- **Texture atlas** (`media-atlas/gameatlas_0–6.png`) can be used instead of individual sprites to reduce HTTP requests
- **Dirty rectangle rendering** — only redraw changed regions
- **Object pooling** for particles, enemies
- **Off-screen tile data** stored as typed arrays (`Uint16Array`) for memory efficiency
- **Compressed save data** — store mine state as delta from generated state (only destroyed/modified tiles)

---

## 16. Development Milestones

| Milestone | Scope | Target |
|-----------|-------|--------|
| **M1: Prototype** | Tile rendering, player movement, basic mining, single earth tile type | Week 1–2 |
| **M2: Mining Core** | All tile types, ore spawning, inventory, sell ores | Week 3–4 |
| **M3: Survival** | O2, energy, health, death/respawn, HUD | Week 5 |
| **M4: Surface Hub** | Buildings, shop, NPCs, dialogue | Week 6–7 |
| **M5: Enemies** | Spiders, monsters, combat, spider nests | Week 8 |
| **M6: Progression** | Quest system, zone progression, curse effects | Week 9–10 |
| **M7: Boss** | Final boss fight, ending sequence | Week 11 |
| **M8: Polish** | Audio, particles, screen effects, skins, settings | Week 12–13 |
| **M9: Testing** | Cross-browser, mobile, performance, balancing | Week 14 |
| **M10: Launch** | Deploy, share, collect feedback | Week 15 |

---

## 17. Appendix A: Complete Asset Manifest

> Total assets in `Mining-Gfx` pack: **~567 files**  
> Primary format: PNG (8-bit sRGB)  
> Tile size: 64×64px (actors, items) / 66×66px (terrain tiles) / 48×48px (particles) / Various (backgrounds, HUD, buildings)  
> Source files: `.ase` (Aseprite) included for some skins  
> Atlas sheets: 7 × `gameatlas_*.png` in `media-atlas/` (pre-packed)

All individual sprite paths are listed in the body of this document in their relevant sections. For the raw directory listing, run:

```bash
find Mining-Gfx/Mining-Gfx/AtlasSingle -type f -name '*.png' | sort
```

---

## 18. Appendix B: Demonoid (1981) Film Reference Guide

Key story elements from the film adapted for the game:

| Film Element | Game Adaptation |
|-------------|-----------------|
| Guanajuato silver mine | The mine setting and MineInc company |
| Severed demonic hand | La Mano del Diablo — the final boss |
| Hand possesses people | Possession mechanic on enemies in Zones 4–5 |
| Spanish Inquisition sealed the mine | Dungeon tiles, warning signs, artefact lore text |
| Curse drives people to madness | Progressive visual distortion (the Curse Effect) |
| Mark's descent into the mine | Player's gameplay loop — going deeper each run |
| Jennifer's investigation | Mary's quest dialogue references investigating the curse |
| Climactic destruction of the hand | Boss fight + rocket escape ending |

---

*This document serves as the complete specification for building **Demonoid: Miner Hands**. All sprite references map directly to files in the `Mining-Gfx` asset pack. No additional art assets are required for core gameplay — only audio and font assets need to be sourced separately.*

**¡Que la mano no te atrape!**
*(Don't let the Hand catch you!)*
