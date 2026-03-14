class CraftingSystem {
  constructor(saveData) {
    this.save = saveData;
  }

  canAfford(upgradeId) {
    const upg = CONFIG.UPGRADES.find(u => u.id === upgradeId);
    return upg && this.save.currentEssence >= upg.cost;
  }

  isUnlocked(upgradeId) {
    return this.save.unlockedUpgrades.includes(upgradeId);
  }

  isAvailable(upgradeId) {
    const upg = CONFIG.UPGRADES.find(u => u.id === upgradeId);
    if (!upg) return false;
    if (this.isUnlocked(upgradeId)) return false;
    if (upg.requires && !this.isUnlocked(upg.requires)) return false;
    return true;
  }

  purchase(upgradeId) {
    if (!this.isAvailable(upgradeId) || !this.canAfford(upgradeId)) return false;
    const upg = CONFIG.UPGRADES.find(u => u.id === upgradeId);
    this.save.currentEssence -= upg.cost;
    this.save.spentEssence += upg.cost;
    this.save.unlockedUpgrades.push(upgradeId);
    SaveSystem.save(this.save);
    return true;
  }

  getComputedStats() {
    let pulseRadiusMultiplier = 1;
    let cooldownMultiplier = 1;
    let extraLives = 0;
    let magnetRadius = 40;
    let chainReaction = false;
    let essenceBonus = 0;
    let resonance = false;

    this.save.unlockedUpgrades.forEach(id => {
      const upg = CONFIG.UPGRADES.find(u => u.id === id);
      if (!upg) return;
      const e = upg.effect;
      if (e.pulseRadius) pulseRadiusMultiplier += e.pulseRadius;
      if (e.cooldownReduction) cooldownMultiplier -= e.cooldownReduction;
      if (e.extraLife) extraLives += e.extraLife;
      if (e.magnetRadius) magnetRadius += e.magnetRadius;
      if (e.chainReaction) chainReaction = true;
      if (e.essenceBonus) essenceBonus += e.essenceBonus;
      if (e.resonance) resonance = true;
    });

    return {
      pulseRadius: CONFIG.PULSE_RADIUS_BASE * pulseRadiusMultiplier,
      cooldown: CONFIG.COOLDOWN_BASE * Math.max(CONFIG.MIN_COOLDOWN_MULTIPLIER, cooldownMultiplier),
      extraLives,
      magnetRadius,
      chainReaction,
      essenceBonus,
      resonance,
    };
  }
}
