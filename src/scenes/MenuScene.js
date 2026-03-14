class MenuScene extends Phaser.Scene {
  constructor() { super('MenuScene'); }

  create() {
    this.save = SaveSystem.load();
    this.createBackground();
    this.createAnimatedCore();
    this.createUI();
  }

  createBackground() {
    this.add.rectangle(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT, 0x050510).setOrigin(0, 0);

    // Subtle grid
    const graphics = this.add.graphics();
    graphics.lineStyle(1, 0x111133, 0.25);
    for (let x = 0; x <= CONFIG.WIDTH; x += 40) {
      graphics.lineBetween(x, 0, x, CONFIG.HEIGHT);
    }
    for (let y = 0; y <= CONFIG.HEIGHT; y += 40) {
      graphics.lineBetween(0, y, CONFIG.WIDTH, y);
    }

    // Stars
    for (let i = 0; i < 100; i++) {
      const x = Phaser.Math.Between(0, CONFIG.WIDTH);
      const y = Phaser.Math.Between(0, CONFIG.HEIGHT);
      const size = Phaser.Math.FloatBetween(0.5, 2);
      const star = this.add.circle(x, y, size, 0xffffff, Phaser.Math.FloatBetween(0.3, 1));
      this.tweens.add({
        targets: star,
        alpha: Phaser.Math.FloatBetween(0.1, 0.5),
        duration: Phaser.Math.Between(1000, 3000),
        yoyo: true,
        repeat: -1,
        delay: Phaser.Math.Between(0, 2000),
      });
    }
  }

  createAnimatedCore() {
    const cx = CONFIG.WIDTH / 2;
    const cy = CONFIG.HEIGHT / 2 - 60;

    // Expanding pulse rings
    for (let i = 3; i > 0; i--) {
      const ring = this.add.circle(cx, cy, 40 + i * 15, 0x0);
      ring.setStrokeStyle(2, 0x4466ff, 0.4);
      this.tweens.add({
        targets: ring,
        scaleX: 2.5 + i * 0.3,
        scaleY: 2.5 + i * 0.3,
        alpha: 0,
        duration: 1800 + i * 400,
        repeat: -1,
        delay: i * 600,
        ease: 'Power2',
      });
    }

    // Glow backdrop
    const glow = this.add.circle(cx, cy, 55, 0x2233bb, 0.18);
    this.tweens.add({
      targets: glow,
      alpha: 0.06,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Core circle
    const core = this.add.circle(cx, cy, 30, 0x2244cc);
    core.setStrokeStyle(3, 0x88aaff, 1);
    this.tweens.add({
      targets: core,
      scaleX: 1.1,
      scaleY: 1.1,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Inner bright spot
    this.add.circle(cx, cy, 12, 0xaaccff, 0.9);
  }

  createUI() {
    const cx = CONFIG.WIDTH / 2;

    // Title
    this.add.text(cx, 110, 'VOID PULSE', {
      fontSize: '48px',
      fontFamily: 'monospace',
      color: '#ffffff',
      stroke: '#4466ff',
      strokeThickness: 4,
    }).setOrigin(0.5);

    this.add.text(cx, 168, 'Tap to pulse. Survive. Ascend.', {
      fontSize: '15px',
      fontFamily: 'monospace',
      color: '#8888aa',
    }).setOrigin(0.5);

    // Stats row
    const levelText = `LV ${this.save.level}  |  💎 ${this.save.currentEssence}  |  BEST: ${Math.floor(this.save.bestTime)}s`;
    this.add.text(cx, 546, levelText, {
      fontSize: '13px',
      fontFamily: 'monospace',
      color: '#aaaacc',
    }).setOrigin(0.5);

    // High score
    this.add.text(cx, 566, `HIGH SCORE: ${this.save.highScore}`, {
      fontSize: '13px',
      fontFamily: 'monospace',
      color: '#aaaacc',
    }).setOrigin(0.5);

    this.createButton(cx, 618, 'PLAY', '#1a1a3a', '#4466ff', () => this.scene.start('GameScene'));
    this.createButton(cx, 688, 'UPGRADES', '#1a1a2a', '#3355aa', () => this.scene.start('CraftingScene'));
    this.createButton(cx, 748, 'ACHIEVEMENTS', '#1a1a2a', '#3355aa', () => this.scene.start('AchievementsScene'));
  }

  createButton(x, y, label, bg, border, callback) {
    const borderInt = parseInt(border.replace('#', ''), 16);
    const btn = this.add.rectangle(x, y, 230, 52, 0x0d0d1e).setInteractive({ useHandCursor: true });
    btn.setStrokeStyle(2, borderInt, 1);
    const txt = this.add.text(x, y, label, {
      fontSize: '20px',
      fontFamily: 'monospace',
      color: '#ffffff',
    }).setOrigin(0.5);

    btn.on('pointerover', () => {
      btn.setStrokeStyle(3, 0x8899ff, 1);
      this.tweens.add({ targets: [btn, txt], scaleX: 1.05, scaleY: 1.05, duration: 100 });
    });
    btn.on('pointerout', () => {
      btn.setStrokeStyle(2, borderInt, 1);
      this.tweens.add({ targets: [btn, txt], scaleX: 1, scaleY: 1, duration: 100 });
    });
    btn.on('pointerdown', callback);
    return btn;
  }
}
