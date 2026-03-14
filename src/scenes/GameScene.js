class GameScene extends Phaser.Scene {
  constructor() { super('GameScene'); }

  create() {
    this.save = SaveSystem.load();
    this.crafting = new CraftingSystem(this.save);
    this.stats = this.crafting.getComputedStats();

    // Game state
    this.lives = 3 + this.stats.extraLives;
    this.score = 0;
    this.sessionEssence = 0;
    this.elapsedTime = 0;
    this.wave = 1;
    this.waveTimer = 0;
    this.pulseCount = 0;
    this.lastPulseTime = -9999;
    this.isGameOver = false;
    this.enemies = [];
    this.essenceOrbs = [];

    this.createBackground();
    this.createCore();
    this.createHUD();
    this.createAchievementSystem();
    this.startSpawning();

    this.input.on('pointerdown', this.onTap, this);
    this.cameras.main.setBounds(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
  }

  createBackground() {
    this.add.rectangle(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT, 0x050510).setOrigin(0, 0);
    const graphics = this.add.graphics();
    graphics.lineStyle(1, 0x111133, 0.3);
    for (let x = 0; x <= CONFIG.WIDTH; x += 40) { graphics.lineBetween(x, 0, x, CONFIG.HEIGHT); }
    for (let y = 0; y <= CONFIG.HEIGHT; y += 40) { graphics.lineBetween(0, y, CONFIG.WIDTH, y); }
    for (let i = 0; i < 80; i++) {
      const x = Phaser.Math.Between(0, CONFIG.WIDTH);
      const y = Phaser.Math.Between(0, CONFIG.HEIGHT);
      this.add.circle(x, y, Phaser.Math.FloatBetween(0.5, 1.5), 0xffffff, Phaser.Math.FloatBetween(0.2, 0.7));
    }
  }

  createCore() {
    this.cx = CONFIG.WIDTH / 2;
    this.cy = CONFIG.HEIGHT / 2;

    this.coreGlow = this.add.circle(this.cx, this.cy, 50, 0x2244cc, 0.15);
    this.coreRing = this.add.circle(this.cx, this.cy, 35, 0x0);
    this.coreRing.setStrokeStyle(3, 0x4466ff, 1);
    this.coreBody = this.add.circle(this.cx, this.cy, 25, 0x2244cc);
    this.coreInner = this.add.circle(this.cx, this.cy, 12, 0xaaccff, 0.9);

    // Life indicators around core
    this.lifeIndicators = [];
    for (let i = 0; i < this.lives; i++) {
      const angle = (i / this.lives) * Math.PI * 2 - Math.PI / 2;
      const lx = this.cx + Math.cos(angle) * 48;
      const ly = this.cy + Math.sin(angle) * 48;
      const dot = this.add.circle(lx, ly, 5, 0x44ff88, 1).setDepth(10);
      this.lifeIndicators.push(dot);
    }

    this.tweens.add({
      targets: this.coreBody,
      scaleX: 1.08, scaleY: 1.08,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  createHUD() {
    const style = { fontSize: '14px', fontFamily: 'monospace', color: '#aaaacc' };
    const boldStyle = { fontSize: '18px', fontFamily: 'monospace', color: '#ffffff' };

    this.scoreText = this.add.text(10, 10, 'SCORE: 0', boldStyle).setDepth(20);
    this.timeText = this.add.text(CONFIG.WIDTH - 10, 10, '0s', boldStyle).setOrigin(1, 0).setDepth(20);
    this.waveText = this.add.text(CONFIG.WIDTH / 2, 10, 'WAVE 1', style).setOrigin(0.5, 0).setDepth(20);
    this.essenceText = this.add.text(10, 35, '💎 0', style).setDepth(20);
    this.levelText = this.add.text(CONFIG.WIDTH - 10, 35, `LV ${this.save.level}`, style).setOrigin(1, 0).setDepth(20);

    // Cooldown bar at bottom
    const barY = CONFIG.HEIGHT - 30;
    this.add.rectangle(CONFIG.WIDTH / 2, barY, 202, 14, 0x080820).setDepth(20);
    this.cooldownBar = this.add.rectangle(CONFIG.WIDTH / 2 - 100, barY, 0, 10, 0x4466ff).setOrigin(0, 0.5).setDepth(21);
    this.add.text(CONFIG.WIDTH / 2, barY + 14, 'PULSE CHARGE', {
      fontSize: '10px', fontFamily: 'monospace', color: '#445566',
    }).setOrigin(0.5, 0).setDepth(20);

    this.comboText = this.add.text(CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 - 100, '', {
      fontSize: '28px', fontFamily: 'monospace', color: '#ffdd44',
      stroke: '#884400', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(30).setAlpha(0);
  }

  createAchievementSystem() {
    this.achievements = new AchievementSystem(this.save, (ach) => {
      this.showAchievementUnlock(ach);
    });
  }

  showAchievementUnlock(ach) {
    const banner = this.add.rectangle(CONFIG.WIDTH / 2, 90, 300, 52, 0x1a1a3a, 0.95).setDepth(50);
    banner.setStrokeStyle(2, 0xffdd44, 1);
    const t1 = this.add.text(CONFIG.WIDTH / 2, 78, `🏆 ${ach.name}`, {
      fontSize: '14px', fontFamily: 'monospace', color: '#ffdd44',
    }).setOrigin(0.5).setDepth(51);
    const t2 = this.add.text(CONFIG.WIDTH / 2, 98, ach.desc, {
      fontSize: '11px', fontFamily: 'monospace', color: '#aaaacc',
    }).setOrigin(0.5).setDepth(51);

    this.time.delayedCall(2500, () => {
      banner.destroy();
      t1.destroy();
      t2.destroy();
    });
  }

  startSpawning() {
    this.spawnTimer = this.time.addEvent({
      delay: CONFIG.SPAWN_DELAY_BASE,
      callback: this.spawnEnemy,
      callbackScope: this,
      loop: true,
    });

    this.specialTimer = this.time.addEvent({
      delay: 8000,
      callback: this.spawnSpecialEnemy,
      callbackScope: this,
      loop: true,
    });
  }

  spawnEnemy() {
    if (this.isGameOver) return;
    const types = ['DRIFT', 'DRIFT', 'DRIFT', 'SPARK', 'SHARD'];
    if (this.wave >= 3) types.push('HIVE');
    if (this.wave >= 5) types.push('SPARK', 'SHARD');
    const typeName = Phaser.Utils.Array.GetRandom(types);
    this.createEnemy(typeName);
  }

  spawnSpecialEnemy() {
    if (this.isGameOver) return;
    if (Math.random() < 0.3) {
      this.createEnemy('PRISM');
    }
  }

  createEnemy(typeName) {
    const type = CONFIG.ENEMY_TYPES[typeName];
    const angle = Math.random() * Math.PI * 2;
    const spawnRadius = Math.max(CONFIG.WIDTH, CONFIG.HEIGHT) * 0.75;
    const x = this.cx + Math.cos(angle) * spawnRadius;
    const y = this.cy + Math.sin(angle) * spawnRadius;

    const enemy = {
      typeName,
      type,
      hp: type.hp * (1 + (this.wave - 1) * CONFIG.ENEMY_HP_WAVE_SCALE),
      maxHp: type.hp * (1 + (this.wave - 1) * CONFIG.ENEMY_HP_WAVE_SCALE),
      x, y,
      speed: type.speed * (1 + (this.wave - 1) * CONFIG.ENEMY_SPEED_WAVE_SCALE),
      sprite: this.add.circle(x, y, type.size, type.color, 1).setDepth(5),
      reachedCore: false,
    };

    if (typeName === 'PRISM') {
      enemy.glowRing = this.add.circle(x, y, type.size + 5, type.color, 0.35).setDepth(4);
      // Pulsing glow for PRISM
      this.tweens.add({
        targets: enemy.glowRing,
        scaleX: 1.4, scaleY: 1.4,
        alpha: 0.1,
        duration: 600,
        yoyo: true,
        repeat: -1,
      });
    }

    if (typeName === 'SHARD') {
      enemy.sprite.setStrokeStyle(2, 0xffaa66, 0.8);
    }

    if (typeName === 'HIVE') {
      enemy.sprite.setStrokeStyle(2, 0x88ffaa, 0.6);
    }

    this.enemies.push(enemy);
    return enemy;
  }

  onTap() {
    if (this.isGameOver) return;

    const now = this.time.now;
    const cooldown = this.stats.cooldown;
    if (now - this.lastPulseTime < cooldown) return;

    this.lastPulseTime = now;
    this.pulseCount++;
    this.save.totalPulses++;

    this.firePulse(this.cx, this.cy, this.stats.pulseRadius, false);
    this.achievements.check('pulses', this.save.totalPulses);
  }

  firePulse(x, y, radius, isChain) {
    const ring = this.add.circle(x, y, 10, 0x0).setDepth(15);
    ring.setStrokeStyle(isChain ? 2 : 4, isChain ? 0x44aaff : 0x8899ff, 1);

    this.tweens.add({
      targets: ring,
      scaleX: radius / 10,
      scaleY: radius / 10,
      alpha: 0,
      duration: isChain ? 300 : 500,
      ease: 'Power2',
      onComplete: () => ring.destroy(),
    });

    if (!isChain) {
      const flash = this.add.rectangle(this.cx, this.cy, CONFIG.WIDTH, CONFIG.HEIGHT, 0x4466ff, 0.07).setDepth(40);
      this.tweens.add({ targets: flash, alpha: 0, duration: 200, onComplete: () => flash.destroy() });
      this.cameras.main.shake(150, 0.004);
    }

    // Detect hits
    let killCount = 0;
    let cooldownRefund = 0;
    const toRemove = [];

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      const dist = Phaser.Math.Distance.Between(x, y, enemy.x, enemy.y);
      if (dist <= radius) {
        enemy.hp -= 1;
        if (enemy.hp <= 0) {
          toRemove.push(enemy);
          killCount++;
          if (this.stats.resonance) cooldownRefund += CONFIG.RESONANCE_REFUND_MS;
        } else {
          // Flash hit on multi-hp enemies
          this.tweens.add({ targets: enemy.sprite, alpha: 0.2, duration: 80, yoyo: true });
        }
      }
    }

    if (cooldownRefund > 0) {
      this.lastPulseTime -= cooldownRefund;
    }

    toRemove.forEach(enemy => this.killEnemy(enemy, isChain));

    if (killCount >= 3 && !isChain) {
      const label = killCount >= 10 ? `VOID STORM! x${killCount}` : killCount >= 5 ? `CHAIN! x${killCount}` : `COMBO x${killCount}`;
      this.comboText.setText(label);
      this.comboText.setAlpha(1);
      this.comboText.y = CONFIG.HEIGHT / 2 - 100;
      this.tweens.add({
        targets: this.comboText,
        alpha: 0,
        y: CONFIG.HEIGHT / 2 - 140,
        duration: 1000,
      });
      this.achievements.check('chainKill', killCount);
    }

    this.save.totalKills += killCount;
  }

  killEnemy(enemy, fromChain) {
    const idx = this.enemies.indexOf(enemy);
    if (idx === -1) return;
    this.enemies.splice(idx, 1);

    const type = enemy.type;
    const essenceGained = Math.max(1, Math.floor(type.essence * (1 + this.stats.essenceBonus)));

    if (enemy.typeName === 'PRISM') {
      this.save.prismKills++;
      this.achievements.check('prismKill', this.save.prismKills);
    }

    this.spawnEssenceOrb(enemy.x, enemy.y, essenceGained);
    this.score += type.score + (this.wave - 1) * CONFIG.ENEMY_SCORE_WAVE_BONUS;
    this.scoreText.setText(`SCORE: ${this.score}`);
    this.createExplosion(enemy.x, enemy.y, type.color);

    // Hive mini-spawns
    if (enemy.typeName === 'HIVE' && type.spawnsOnDeath && !fromChain) {
      for (let i = 0; i < type.spawnsOnDeath; i++) {
        const mini = this.createEnemy('DRIFT');
        if (mini) {
          mini.x = enemy.x + Phaser.Math.Between(-25, 25);
          mini.y = enemy.y + Phaser.Math.Between(-25, 25);
          mini.sprite.setPosition(mini.x, mini.y);
        }
      }
    }

    // Chain reaction upgrade
    if (this.stats.chainReaction && !fromChain && Math.random() < 0.4) {
      this.time.delayedCall(120, () => {
        this.firePulse(enemy.x, enemy.y, 60, true);
      });
    }

    if (enemy.glowRing) enemy.glowRing.destroy();
    enemy.sprite.destroy();
  }

  spawnEssenceOrb(x, y, amount) {
    const orb = {
      x, y,
      amount,
      sprite: this.add.circle(x, y, 5, 0xffdd44, 1).setDepth(6),
      age: 0,
      collected: false,
    };
    orb.sprite.setStrokeStyle(1, 0xffffff, 0.5);
    this.essenceOrbs.push(orb);

    this.tweens.add({
      targets: orb.sprite,
      y: y - 18,
      duration: 500,
      ease: 'Power1',
    });
  }

  createExplosion(x, y, color) {
    const count = 8;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const speed = Phaser.Math.Between(40, 110);
      const particle = this.add.circle(x, y, 3, color, 1).setDepth(10);
      this.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * speed,
        y: y + Math.sin(angle) * speed,
        alpha: 0,
        scaleX: 0,
        scaleY: 0,
        duration: Phaser.Math.Between(400, 700),
        ease: 'Power2',
        onComplete: () => particle.destroy(),
      });
    }
  }

  update(time, delta) {
    if (this.isGameOver) return;

    const dt = delta / 1000;
    this.elapsedTime += dt;
    this.waveTimer += dt;

    this.timeText.setText(`${Math.floor(this.elapsedTime)}s`);

    // Cooldown bar
    const cooldown = this.stats.cooldown;
    const elapsed = Math.min(time - this.lastPulseTime, cooldown);
    const chargePercent = Math.max(0, Math.min(1, elapsed / cooldown));
    this.cooldownBar.width = 200 * chargePercent;
    this.cooldownBar.setFillStyle(chargePercent >= 1 ? 0x44ff88 : 0x4466ff);

    // Core color based on charge
    if (chargePercent >= 1) {
      this.coreBody.setFillStyle(0x4488ff);
      this.coreGlow.setAlpha(0.28 + Math.sin(time / 200) * 0.1);
    } else {
      this.coreBody.setFillStyle(0x2244cc);
      this.coreGlow.setAlpha(0.08);
    }

    // Wave advancement every 30 seconds
    if (this.waveTimer >= CONFIG.WAVE_DURATION) {
      this.waveTimer = 0;
      this.wave++;
      this.waveText.setText(`WAVE ${this.wave}`);
      // Increase spawn speed each wave
      const newDelay = Math.max(CONFIG.SPAWN_DELAY_MIN, CONFIG.SPAWN_DELAY_BASE - (this.wave - 1) * CONFIG.SPAWN_DELAY_STEP);
      this.spawnTimer.delay = newDelay;
      this.spawnTimer.reset({
        delay: newDelay,
        callback: this.spawnEnemy,
        callbackScope: this,
        loop: true,
      });
      this.showWaveText();
    }

    // Move enemies toward core
    const toRemove = [];
    for (let i = 0; i < this.enemies.length; i++) {
      const enemy = this.enemies[i];
      if (enemy.reachedCore) {
        toRemove.push(i);
        continue;
      }

      const dx = this.cx - enemy.x;
      const dy = this.cy - enemy.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 30) {
        this.enemyReachedCore(enemy);
        toRemove.push(i);
        continue;
      }

      const nx = dx / dist;
      const ny = dy / dist;
      enemy.x += nx * enemy.speed * dt;
      enemy.y += ny * enemy.speed * dt;
      enemy.sprite.setPosition(enemy.x, enemy.y);
      if (enemy.glowRing) enemy.glowRing.setPosition(enemy.x, enemy.y);
    }

    // Remove enemies that reached core (reverse order to preserve indices)
    for (let i = toRemove.length - 1; i >= 0; i--) {
      this.enemies.splice(toRemove[i], 1);
    }

    this.updateEssenceOrbs(dt);
    this.achievements.check('surviveSeconds', this.elapsedTime);
    this.achievements.check('level', this.save.level);
    this.updateXP();
  }

  enemyReachedCore(enemy) {
    enemy.reachedCore = true;

    this.cameras.main.shake(300, 0.012);
    const flash = this.add.rectangle(this.cx, this.cy, CONFIG.WIDTH, CONFIG.HEIGHT, 0xff0000, 0.15).setDepth(40);
    this.tweens.add({ targets: flash, alpha: 0, duration: 400, onComplete: () => flash.destroy() });

    this.lives--;
    if (this.lifeIndicators.length > 0) {
      const dot = this.lifeIndicators.pop();
      this.tweens.add({
        targets: dot,
        alpha: 0,
        scaleX: 3,
        scaleY: 3,
        duration: 300,
        onComplete: () => dot.destroy(),
      });
    }

    if (enemy.glowRing) enemy.glowRing.destroy();
    enemy.sprite.destroy();

    if (this.lives <= 0) {
      this.gameOver();
    }
  }

  updateEssenceOrbs(dt) {
    const toRemove = [];
    for (let i = 0; i < this.essenceOrbs.length; i++) {
      const orb = this.essenceOrbs[i];
      orb.age += dt;

      const dx = this.cx - orb.x;
      const dy = this.cy - orb.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < this.stats.magnetRadius) {
        const t = 1 - (dist / this.stats.magnetRadius);
        const speed = t * 220 + 50;
        orb.x += (dx / dist) * speed * dt;
        orb.y += (dy / dist) * speed * dt;
        orb.sprite.setPosition(orb.x, orb.y);
      }

      if (dist < CONFIG.ESSENCE_COLLECT_DIST || orb.age > CONFIG.ESSENCE_ORB_LIFETIME) {
        if (dist < CONFIG.ESSENCE_COLLECT_DIST) this.collectEssence(orb.amount);
        toRemove.push(i);
        orb.sprite.destroy();
      }
    }

    for (let i = toRemove.length - 1; i >= 0; i--) {
      this.essenceOrbs.splice(toRemove[i], 1);
    }
  }

  collectEssence(amount) {
    this.sessionEssence += amount;
    this.save.currentEssence += amount;
    this.save.stats.totalEssenceEarned += amount;
    this.essenceText.setText(`💎 ${this.sessionEssence}`);
    this.save.xp += amount;
    this.achievements.check('totalEssence', this.save.stats.totalEssenceEarned);
  }

  updateXP() {
    const thresholds = CONFIG.LEVEL_THRESHOLDS;
    let newLevel = 1;
    for (let i = thresholds.length - 1; i >= 0; i--) {
      if (this.save.xp >= thresholds[i]) {
        newLevel = i + 1;
        break;
      }
    }
    if (newLevel > this.save.level) {
      this.save.level = newLevel;
      this.levelText.setText(`LV ${this.save.level}`);
      this.showLevelUp();
      this.achievements.check('level', this.save.level);
    }
  }

  showLevelUp() {
    const txt = this.add.text(CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 + 80, `LEVEL UP!\nLV ${this.save.level}`, {
      fontSize: '32px', fontFamily: 'monospace', color: '#ffdd44', align: 'center',
      stroke: '#884400', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(50);
    this.tweens.add({
      targets: txt,
      alpha: 0,
      y: txt.y - 70,
      duration: 1500,
      onComplete: () => txt.destroy(),
    });
  }

  showWaveText() {
    const txt = this.add.text(CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 + 60, `WAVE ${this.wave}`, {
      fontSize: '40px', fontFamily: 'monospace', color: '#ff8844',
      stroke: '#441100', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(50);
    this.tweens.add({
      targets: txt,
      alpha: 0,
      y: txt.y - 50,
      duration: 1200,
      onComplete: () => txt.destroy(),
    });
  }

  gameOver() {
    if (this.isGameOver) return;
    this.isGameOver = true;

    // Stop spawning
    if (this.spawnTimer) this.spawnTimer.remove();
    if (this.specialTimer) this.specialTimer.remove();

    if (this.elapsedTime > this.save.bestTime) this.save.bestTime = this.elapsedTime;
    if (this.score > this.save.highScore) this.save.highScore = this.score;
    this.save.stats.gamesPlayed++;
    this.save.stats.totalTimePlayed += this.elapsedTime;
    SaveSystem.save(this.save);

    // Big flash
    const flash = this.add.rectangle(CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2, CONFIG.WIDTH, CONFIG.HEIGHT, 0xff0000, 0.3).setDepth(60);
    this.tweens.add({ targets: flash, alpha: 0, duration: 600 });

    this.time.delayedCall(800, () => {
      this.scene.start('GameOverScene', {
        score: this.score,
        essence: this.sessionEssence,
        time: this.elapsedTime,
        wave: this.wave,
      });
    });
  }

  shutdown() {
    this.input.off('pointerdown', this.onTap, this);
    // Clean up any remaining enemies
    this.enemies.forEach(e => {
      if (e.sprite) e.sprite.destroy();
      if (e.glowRing) e.glowRing.destroy();
    });
    this.essenceOrbs.forEach(o => {
      if (o.sprite) o.sprite.destroy();
    });
  }
}
