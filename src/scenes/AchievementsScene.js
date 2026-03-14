class AchievementsScene extends Phaser.Scene {
  constructor() { super('AchievementsScene'); }

  create() {
    this.save = SaveSystem.load();

    this.add.rectangle(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT, 0x050510).setOrigin(0, 0);

    const cx = CONFIG.WIDTH / 2;

    // Fixed header background
    this.add.rectangle(cx, 45, CONFIG.WIDTH, 90, 0x080820).setDepth(25);

    this.add.text(cx, 20, 'ACHIEVEMENTS', {
      fontSize: '26px', fontFamily: 'monospace', color: '#ffffff',
      stroke: '#4466ff', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(26);

    const unlocked = this.save.unlockedAchievements.length;
    this.add.text(cx, 56, `${unlocked} / ${CONFIG.ACHIEVEMENTS.length} Unlocked`, {
      fontSize: '14px', fontFamily: 'monospace', color: '#aaaacc',
    }).setOrigin(0.5).setDepth(26);

    const backBtn = this.add.text(22, 22, '← BACK', {
      fontSize: '14px', fontFamily: 'monospace', color: '#8888aa',
    }).setInteractive({ useHandCursor: true }).setOrigin(0, 0.5).setDepth(27);
    backBtn.on('pointerdown', () => this.scene.start('MenuScene'));
    backBtn.on('pointerover', () => backBtn.setColor('#ffffff'));
    backBtn.on('pointerout', () => backBtn.setColor('#8888aa'));

    // Scrollable content
    this.contentY = 90;
    this.scrollContainer = this.add.container(0, this.contentY);

    const cardH = 64;
    const gap = 6;

    CONFIG.ACHIEVEMENTS.forEach((ach, i) => {
      const y = i * (cardH + gap);
      const isUnlocked = this.save.unlockedAchievements.includes(ach.id);

      const bg = this.add.rectangle(cx, y + cardH / 2, CONFIG.WIDTH - 30, cardH,
        isUnlocked ? 0x081408 : 0x080818);
      bg.setStrokeStyle(1, isUnlocked ? 0x44ff88 : 0x1a1a33, 1);

      const nameT = this.add.text(20, y + 10, `${ach.icon} ${ach.name}`, {
        fontSize: '15px', fontFamily: 'monospace',
        color: isUnlocked ? '#ffffff' : '#334455',
      });

      const descT = this.add.text(20, y + 36, ach.desc, {
        fontSize: '12px', fontFamily: 'monospace',
        color: isUnlocked ? '#aaaacc' : '#222244',
      });

      this.scrollContainer.add([bg, nameT, descT]);

      if (isUnlocked) {
        const check = this.add.text(CONFIG.WIDTH - 22, y + cardH / 2, '✓', {
          fontSize: '22px', fontFamily: 'monospace', color: '#44ff88',
        }).setOrigin(1, 0.5);
        this.scrollContainer.add(check);
      }
    });

    // Scroll support
    const totalH = CONFIG.ACHIEVEMENTS.length * (cardH + gap);
    this.scrollY = 0;
    this.maxScrollY = Math.max(0, totalH - (CONFIG.HEIGHT - this.contentY - 10));

    this.input.on('wheel', (pointer, gameObjects, deltaX, deltaY) => {
      this.scrollY = Phaser.Math.Clamp(this.scrollY + deltaY * 0.8, 0, this.maxScrollY);
      this.scrollContainer.y = this.contentY - this.scrollY;
    });

    let startY = 0;
    let startScrollY = 0;
    this.input.on('pointerdown', (pointer) => {
      if (pointer.y < this.contentY) return;
      startY = pointer.y;
      startScrollY = this.scrollY;
    });
    this.input.on('pointermove', (pointer) => {
      if (!pointer.isDown || pointer.y < this.contentY) return;
      const dy = startY - pointer.y;
      this.scrollY = Phaser.Math.Clamp(startScrollY + dy, 0, this.maxScrollY);
      this.scrollContainer.y = this.contentY - this.scrollY;
    });
  }
}
