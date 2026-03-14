class SaveSystem {
  static KEY = 'voidpulse_save';

  static defaultSave() {
    return {
      totalEssence: 0,
      spentEssence: 0,
      currentEssence: 0,
      highScore: 0,
      bestTime: 0,
      totalPulses: 0,
      totalKills: 0,
      prismKills: 0,
      unlockedUpgrades: [],
      unlockedAchievements: [],
      stats: {
        gamesPlayed: 0,
        totalEssenceEarned: 0,
        totalTimePlayed: 0,
      },
      level: 1,
      xp: 0,
    };
  }

  static load() {
    try {
      const raw = localStorage.getItem(this.KEY);
      if (!raw) return this.defaultSave();
      const parsed = JSON.parse(raw);
      const def = this.defaultSave();
      // Deep merge stats
      if (parsed.stats) {
        parsed.stats = Object.assign(def.stats, parsed.stats);
      }
      return Object.assign(def, parsed);
    } catch (e) {
      return this.defaultSave();
    }
  }

  static save(data) {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Save failed:', e);
    }
  }

  static reset() {
    localStorage.removeItem(this.KEY);
  }
}
