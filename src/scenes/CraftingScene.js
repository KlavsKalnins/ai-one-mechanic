class CraftingScene extends Phaser.Scene {
  constructor() { super('CraftingScene'); }

  create() {
    this.save = SaveSystem.load();
    this.crafting = new CraftingSystem(this.save);
    this.cardObjects = [];

    // Background
    this.add.rectangle(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT, 0x050510).setOrigin(0, 0);

    const cx = CONFIG.WIDTH / 2;

    // Header (fixed)
    this.add.rectangle(cx, 45, CONFIG.WIDTH, 90, 0x080820).setDepth(25);
    this.add.text(cx, 22, 'CRAFTING', {
      fontSize: '28px', fontFamily: 'monospace', color: '#ffffff',
      stroke: '#4466ff', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(26);

    this.essenceDisplay = this.add.text(cx, 56, `💎 ${this.save.currentEssence} Essence`, {
      fontSize: '18px', fontFamily: 'monospace', color: '#ffdd44',
    }).setOrigin(0.5).setDepth(26);

    // Back button
    const backBtn = this.add.text(22, 22, '← BACK', {
      fontSize: '14px', fontFamily: 'monospace', color: '#8888aa',
    }).setInteractive({ useHandCursor: true }).setOrigin(0, 0.5).setDepth(27);
    backBtn.on('pointerdown', () => this.scene.start('MenuScene'));
    backBtn.on('pointerover', () => backBtn.setColor('#ffffff'));
    backBtn.on('pointerout', () => backBtn.setColor('#8888aa'));

    // Scrollable content zone
    this.contentY = 90;
    this.setupScrollZone();
    this.renderUpgrades();
  }

  setupScrollZone() {
    // Create a container for scrollable content
    this.scrollContainer = this.add.container(0, 0);

    // Calculate total content height
    const cardH = 90;
    const gap = 10;
    const totalH = CONFIG.UPGRADES.length * (cardH + gap) + 20;

    // Input for scroll
    this.scrollY = 0;
    this.maxScrollY = Math.max(0, totalH - (CONFIG.HEIGHT - this.contentY - 10));

    // Touch/mouse drag scroll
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

    this.scrollContainer.y = this.contentY;
  }

  renderUpgrades() {
    // Clear old cards
    this.cardObjects.forEach(o => {
      if (o && o.destroy) o.destroy();
    });
    this.cardObjects = [];
    this.scrollContainer.removeAll(false);

    const cx = CONFIG.WIDTH / 2;
    const cardH = 90;
    const gap = 10;

    CONFIG.UPGRADES.forEach((upg, i) => {
      const y = i * (cardH + gap);
      const isOwned = this.crafting.isUnlocked(upg.id);
      const isAvail = this.crafting.isAvailable(upg.id);
      const canAfford = this.crafting.canAfford(upg.id);

      let borderColor = 0x222244;
      let bgColor = 0x080818;
      let nameColor = '#445566';
      let alpha = 1;

      if (isOwned) {
        borderColor = 0x44ff88;
        bgColor = 0x081808;
        nameColor = '#44ff88';
      } else if (isAvail && canAfford) {
        borderColor = 0x4466ff;
        bgColor = 0x0c0c25;
        nameColor = '#ffffff';
      } else if (isAvail) {
        borderColor = 0x334466;
        bgColor = 0x080818;
        nameColor = '#aaaacc';
      }

      const card = this.add.rectangle(cx, y + cardH / 2, CONFIG.WIDTH - 30, cardH, bgColor);
      card.setStrokeStyle(2, borderColor, 1);

      const nameText = this.add.text(20, y + 12, upg.name, {
        fontSize: '16px', fontFamily: 'monospace', color: nameColor,
      });

      const descText = this.add.text(20, y + 36, upg.desc, {
        fontSize: '12px', fontFamily: 'monospace', color: '#667788',
      });

      const costStr = isOwned ? '' : `Cost: ${upg.cost} 💎`;
      const costText = this.add.text(20, y + 60, costStr, {
        fontSize: '12px', fontFamily: 'monospace', color: '#ffdd44',
      });

      const statusText = isOwned ? '✓ OWNED' : isAvail && canAfford ? '▶ CRAFT' : isAvail ? 'NEED MORE 💎' : '🔒 LOCKED';
      const statusColor = isOwned ? '#44ff88' : isAvail && canAfford ? '#88aaff' : '#444466';
      const statusT = this.add.text(CONFIG.WIDTH - 20, y + cardH / 2, statusText, {
        fontSize: '13px', fontFamily: 'monospace', color: statusColor,
      }).setOrigin(1, 0.5);

      this.scrollContainer.add([card, nameText, descText, costText, statusT]);
      this.cardObjects.push(card, nameText, descText, costText, statusT);

      if (upg.requires) {
        const reqUpg = CONFIG.UPGRADES.find(u => u.id === upg.requires);
        const reqText = this.add.text(CONFIG.WIDTH - 20, y + 70, `Req: ${reqUpg ? reqUpg.name : upg.requires}`, {
          fontSize: '10px', fontFamily: 'monospace', color: '#334455',
        }).setOrigin(1, 0);
        this.scrollContainer.add(reqText);
        this.cardObjects.push(reqText);
      }

      if (isAvail && canAfford) {
        // Make card interactive
        card.setInteractive({ useHandCursor: true });
        card.on('pointerdown', () => {
          if (this.crafting.purchase(upg.id)) {
            this.save = SaveSystem.load();
            this.crafting = new CraftingSystem(this.save);
            this.essenceDisplay.setText(`💎 ${this.save.currentEssence} Essence`);
            // Check upgrade achievements
            const achSys = new AchievementSystem(this.save, null);
            achSys.check('upgrades', this.save.unlockedUpgrades.length);
            achSys.check('allUpgrades', true);
            SaveSystem.save(this.save);
            this.renderUpgrades();
          }
        });
        card.on('pointerover', () => {
          card.setFillStyle(0x111135);
        });
        card.on('pointerout', () => {
          card.setFillStyle(bgColor);
        });

        // Pulse animation on purchasable cards
        this.tweens.add({
          targets: card,
          alpha: 0.85,
          duration: 700,
          yoyo: true,
          repeat: -1,
        });
      }
    });

    // Recalculate scroll max
    const totalH = CONFIG.UPGRADES.length * (cardH + gap) + 20;
    this.maxScrollY = Math.max(0, totalH - (CONFIG.HEIGHT - this.contentY - 10));
  }
}
