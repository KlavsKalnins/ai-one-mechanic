# VOID PULSE 🌀

A hyper-casual one-tap browser game built with **Phaser.js 3**.

**[Play instantly](index.html)** — open `index.html` in any browser, no build step required.

![Menu Screen](https://github.com/user-attachments/assets/e7e95e99-48e9-40b5-97bb-22c33b348d40)

## Game Concept

You control a glowing **void core** at the center of the screen. Enemy particles spiral inward from all directions. **Tap or click anywhere** to emit an expanding shockwave that destroys enemies in its radius. The shockwave has a cooldown — timing clusters for chain kills is the path to mastery.

### Core Loop
1. **Survive** — enemies approach from all sides, reaching the core costs a life (3 lives to start)
2. **Pulse** — tap to fire a shockwave; wait for enemy clusters to maximize chains
3. **Collect** — defeated enemies drop Essence gems that float toward your core
4. **Ascend** — spend Essence in the Crafting Tree for permanent upgrades

## Enemies

| Type | Color | Speed | HP | Essence | Special |
|------|-------|-------|----|---------|---------|
| Drift | Blue | Slow | 1 | 1 | Basic enemy |
| Spark | Cyan | Fast | 1 | 2 | Rushes the core |
| Shard | Orange | Medium | 2 | 5 | Takes 2 hits |
| Hive | Green | Slow | 1 | 3 | Spawns 3 Drifts on death |
| Prism | Gold | Very slow | 1 | 20 | Rare, high value |

## Crafting Tree (9 upgrades)

- **Pulse Width I/II** — +20% shockwave radius per level
- **Quick Charge I/II** — −15% cooldown per level
- **Core Shield** — start with 1 extra life
- **Essence Magnet** — auto-collect Essence in a larger radius
- **Chain Reaction** *(requires Pulse Width II)* — kills cause secondary mini-pulses
- **Crystal Core** *(requires Essence Magnet)* — +50% Essence from all enemies
- **Resonance** *(requires Quick Charge II)* — each kill in a pulse reduces cooldown by 50 ms

## 15 Achievements

From "First Contact" (fire your first pulse) to "Void Master" (unlock all upgrades), with milestones for survival time, chain kills, Essence totals, and leveling.

## Leveling System

Collect Essence → gain XP → level up (15 levels). Each level shows in-HUD.

## Wave System

Every 30 seconds the wave number advances: spawn rate increases, enemies move faster, HP scales up. Special Prism enemies appear randomly.

## Tech Stack

- **Phaser 3.70.0** — game framework (bundled locally in `lib/`)
- **LocalStorage** — automatic save/load across sessions
- No build tools, no dependencies beyond Phaser

## Screenshot Gallery

| Menu | Gameplay | Crafting |
|------|----------|----------|
| ![Menu](https://github.com/user-attachments/assets/e7e95e99-48e9-40b5-97bb-22c33b348d40) | ![Game](https://github.com/user-attachments/assets/63f75e1d-4fdf-4636-93fc-d923e5e925a4) | ![Crafting](https://github.com/user-attachments/assets/45b6b9e1-f17a-449e-bac9-8950494cf4da) |

## File Structure

```
index.html              Entry point
lib/
  phaser.min.js         Phaser 3.70.0 (local, no CDN needed)
src/
  config.js             Global CONFIG (enemies, upgrades, achievements, levels)
  main.js               Phaser.Game initialization
  scenes/
    BootScene.js        Boot → Menu transition
    MenuScene.js        Animated main menu
    GameScene.js        Core gameplay loop
    GameOverScene.js    Results & navigation
    CraftingScene.js    Upgrade tree UI
    AchievementsScene.js Achievement gallery
  systems/
    SaveSystem.js       LocalStorage save/load
    AchievementSystem.js Achievement tracking & unlock
    CraftingSystem.js   Upgrade purchases & stat computation
```