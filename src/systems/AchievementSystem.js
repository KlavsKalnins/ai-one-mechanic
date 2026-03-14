class AchievementSystem {
  constructor(saveData, onUnlock) {
    this.save = saveData;
    this.onUnlock = onUnlock;
    this.sessionStats = {
      pulses: 0,
      maxChainKill: 0,
      surviveSeconds: 0,
      prismKill: 0,
    };
  }

  check(stat, value) {
    CONFIG.ACHIEVEMENTS.forEach(ach => {
      if (this.save.unlockedAchievements.includes(ach.id)) return;
      if (this.evaluate(ach, stat, value)) {
        this.save.unlockedAchievements.push(ach.id);
        if (this.onUnlock) this.onUnlock(ach);
      }
    });
  }

  evaluate(ach, stat, value) {
    const c = ach.condition;
    if (c.pulses !== undefined && stat === 'pulses') return this.save.totalPulses >= c.pulses;
    if (c.surviveSeconds !== undefined && stat === 'surviveSeconds') return value >= c.surviveSeconds;
    if (c.chainKill !== undefined && stat === 'chainKill') return value >= c.chainKill;
    if (c.totalEssence !== undefined && stat === 'totalEssence') return this.save.stats.totalEssenceEarned >= c.totalEssence;
    if (c.upgrades !== undefined && stat === 'upgrades') return this.save.unlockedUpgrades.length >= c.upgrades;
    if (c.prismKill !== undefined && stat === 'prismKill') return this.save.prismKills >= c.prismKill;
    if (c.level !== undefined && stat === 'level') return this.save.level >= c.level;
    if (c.allUpgrades !== undefined && stat === 'allUpgrades') return this.save.unlockedUpgrades.length >= CONFIG.UPGRADES.length;
    return false;
  }
}
