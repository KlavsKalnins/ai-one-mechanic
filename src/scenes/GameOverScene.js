class GameOverScene extends Phaser.Scene {
  constructor() { super('GameOverScene'); }

  init(data) {
    this.gameData = data || {};
  }

  create() {
    this.save = SaveSystem.load();

    this.add.rectangle(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT, 0x050510, 0.97).setOrigin(0, 0);

    // Stars background
    for (let i = 0; i < 60; i++) {
      this.add.circle(
        Phaser.Math.Between(0, CONFIG.WIDTH),
        Phaser.Math.Between(0, CONFIG.HEIGHT),
        Phaser.Math.FloatBetween(0.5, 1.5),
        0xffffff,
        Phaser.Math.FloatBetween(0.1, 0.5)
      );
    }

    const cx = CONFIG.WIDTH / 2;

    this.add.text(cx, 100, 'GAME OVER', {
      fontSize: '44px',
      fontFamily: 'monospace',
      color: '#ff4444',
      stroke: '#880000',
      strokeThickness: 4,
    }).setOrigin(0.5);

    const score = this.gameData.score || 0;
    const gameTime = this.gameData.time || 0;
    const wave = this.gameData.wave || 1;
    const essence = this.gameData.essence || 0;

    const isNewHighScore = score >= this.save.highScore && score > 0;
    const isNewBestTime = gameTime >= this.save.bestTime && gameTime > 0;

    const stats = [
      ['SCORE', score + (isNewHighScore ? ' ★' : ''), isNewHighScore ? '#ffdd44' : '#ffffff'],
      ['TIME', `${Math.floor(gameTime)}s` + (isNewBestTime ? ' ★' : ''), isNewBestTime ? '#ffdd44' : '#ffffff'],
      ['WAVE REACHED', wave, '#ffffff'],
      ['ESSENCE EARNED', essence, '#ffdd44'],
      [null, null, null],
      ['HIGH SCORE', this.save.highScore, '#aaaacc'],
      ['BEST TIME', `${Math.floor(this.save.bestTime)}s`, '#aaaacc'],
      ['TOTAL KILLS', this.save.totalKills, '#aaaacc'],
    ];

    let rowY = 200;
    stats.forEach(([label, value, color]) => {
      if (!label) { rowY += 16; return; }
      this.add.text(cx - 110, rowY, label + ':', {
        fontSize: '14px', fontFamily: 'monospace', color: '#8888aa',
      });
      this.add.text(cx + 110, rowY, String(value), {
        fontSize: '14px', fontFamily: 'monospace', color: color,
      }).setOrigin(1, 0);
      rowY += 36;
    });

    this.add.text(cx, rowY + 10, `💎 ${this.save.currentEssence} Essence Available`, {
      fontSize: '16px', fontFamily: 'monospace', color: '#ffdd44',
    }).setOrigin(0.5);

    const btnY = rowY + 70;
    this.createButton(cx, btnY, 'PLAY AGAIN', () => this.scene.start('GameScene'));
    this.createButton(cx, btnY + 68, 'UPGRADES', () => this.scene.start('CraftingScene'));
    this.createButton(cx, btnY + 136, 'MENU', () => this.scene.start('MenuScene'));
  }

  createButton(x, y, label, callback) {
    const btn = this.add.rectangle(x, y, 230, 50, 0x0d0d1e).setInteractive({ useHandCursor: true });
    btn.setStrokeStyle(2, 0x4466ff, 1);
    const txt = this.add.text(x, y, label, {
      fontSize: '18px', fontFamily: 'monospace', color: '#ffffff',
    }).setOrigin(0.5);

    btn.on('pointerover', () => {
      btn.setStrokeStyle(3, 0x8899ff, 1);
      this.tweens.add({ targets: [btn, txt], scaleX: 1.04, scaleY: 1.04, duration: 100 });
    });
    btn.on('pointerout', () => {
      btn.setStrokeStyle(2, 0x4466ff, 1);
      this.tweens.add({ targets: [btn, txt], scaleX: 1, scaleY: 1, duration: 100 });
    });
    btn.on('pointerdown', callback);
  }
}
