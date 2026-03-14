const CONFIG = {
  WIDTH: 480,
  HEIGHT: 854,
  COOLDOWN_BASE: 1800,
  PULSE_RADIUS_BASE: 160,
  MIN_COOLDOWN_MULTIPLIER: 0.3,
  // Wave balancing
  WAVE_DURATION: 30,          // seconds per wave
  SPAWN_DELAY_BASE: 1200,     // ms between spawns at wave 1
  SPAWN_DELAY_MIN: 350,       // ms floor for spawn delay
  SPAWN_DELAY_STEP: 80,       // ms reduction per wave
  ENEMY_SPEED_WAVE_SCALE: 0.08,  // speed multiplier per wave
  ENEMY_HP_WAVE_SCALE: 0.15,     // HP multiplier per wave
  ENEMY_SCORE_WAVE_BONUS: 5,     // bonus score per wave
  // Gameplay
  RESONANCE_REFUND_MS: 50,    // cooldown refund per kill when Resonance is active
  ESSENCE_COLLECT_DIST: 35,   // px distance from core to auto-collect orb
  ESSENCE_ORB_LIFETIME: 8,    // seconds before uncollected orb vanishes
  ENEMY_TYPES: {
    DRIFT: { color: 0x8888ff, speed: 55, hp: 1, essence: 1, size: 6, score: 10 },
    SPARK: { color: 0x44ddff, speed: 110, hp: 1, essence: 2, size: 5, score: 15 },
    SHARD: { color: 0xff8844, speed: 70, hp: 2, essence: 5, size: 8, score: 30 },
    HIVE:  { color: 0x44ff88, speed: 45, hp: 1, essence: 3, size: 10, score: 20, spawnsOnDeath: 3 },
    PRISM: { color: 0xffdd00, speed: 35, hp: 1, essence: 20, size: 7, score: 100 }
  },
  UPGRADES: [
    { id: 'pulse_width_1', name: 'Pulse Width I', desc: '+20% pulse radius', cost: 150, requires: null, effect: { pulseRadius: 0.2 } },
    { id: 'pulse_width_2', name: 'Pulse Width II', desc: '+20% pulse radius', cost: 400, requires: 'pulse_width_1', effect: { pulseRadius: 0.2 } },
    { id: 'quick_charge_1', name: 'Quick Charge I', desc: '-15% cooldown', cost: 200, requires: null, effect: { cooldownReduction: 0.15 } },
    { id: 'quick_charge_2', name: 'Quick Charge II', desc: '-15% cooldown', cost: 500, requires: 'quick_charge_1', effect: { cooldownReduction: 0.15 } },
    { id: 'core_shield', name: 'Core Shield', desc: 'Start with 1 extra life', cost: 600, requires: null, effect: { extraLife: 1 } },
    { id: 'essence_magnet', name: 'Essence Magnet', desc: 'Auto-collect essence in larger radius', cost: 300, requires: null, effect: { magnetRadius: 80 } },
    { id: 'chain_reaction', name: 'Chain Reaction', desc: 'Kills cause small secondary pulses', cost: 800, requires: 'pulse_width_2', effect: { chainReaction: true } },
    { id: 'crystal_core', name: 'Crystal Core', desc: '+50% essence from enemies', cost: 700, requires: 'essence_magnet', effect: { essenceBonus: 0.5 } },
    { id: 'resonance', name: 'Resonance', desc: 'Each kill in a pulse reduces cooldown by 50ms', cost: 1000, requires: 'quick_charge_2', effect: { resonance: true } },
  ],
  ACHIEVEMENTS: [
    { id: 'first_pulse', name: 'First Contact', desc: 'Fire your first pulse', icon: '💫', condition: { pulses: 1 } },
    { id: 'survive_30', name: 'Survivor', desc: 'Survive 30 seconds', icon: '⏱️', condition: { surviveSeconds: 30 } },
    { id: 'survive_120', name: 'Veteran', desc: 'Survive 2 minutes', icon: '🏅', condition: { surviveSeconds: 120 } },
    { id: 'survive_300', name: 'Marathon Runner', desc: 'Survive 5 minutes', icon: '🏆', condition: { surviveSeconds: 300 } },
    { id: 'chain_3', name: 'Chain Starter', desc: 'Kill 3+ enemies in one pulse', icon: '⚡', condition: { chainKill: 3 } },
    { id: 'chain_10', name: 'Chain Master', desc: 'Kill 10+ enemies in one pulse', icon: '🌊', condition: { chainKill: 10 } },
    { id: 'essence_500', name: 'Essence Seeker', desc: 'Collect 500 total essence', icon: '💎', condition: { totalEssence: 500 } },
    { id: 'essence_10000', name: 'Essence Hoarder', desc: 'Collect 10,000 total essence', icon: '💠', condition: { totalEssence: 10000 } },
    { id: 'essence_100000', name: 'Essence Lord', desc: 'Collect 100,000 total essence', icon: '🔮', condition: { totalEssence: 100000 } },
    { id: 'first_upgrade', name: 'Tinkerer', desc: 'Purchase your first upgrade', icon: '🔧', condition: { upgrades: 1 } },
    { id: 'five_upgrades', name: 'Engineer', desc: 'Purchase 5 upgrades', icon: '⚙️', condition: { upgrades: 5 } },
    { id: 'prism_kill', name: 'Prism Hunter', desc: 'Kill a Prism enemy', icon: '🌟', condition: { prismKill: 1 } },
    { id: 'level_5', name: 'Rising Star', desc: 'Reach level 5', icon: '⭐', condition: { level: 5 } },
    { id: 'level_10', name: 'Ascendant', desc: 'Reach level 10', icon: '🌙', condition: { level: 10 } },
    { id: 'all_upgrades', name: 'Void Master', desc: 'Purchase all upgrades', icon: '👑', condition: { allUpgrades: true } },
  ],
  LEVEL_THRESHOLDS: [0, 100, 250, 500, 900, 1400, 2000, 2800, 3800, 5000, 6500, 8500, 11000, 14000, 18000],
};
