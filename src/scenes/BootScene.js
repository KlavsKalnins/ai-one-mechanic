class BootScene extends Phaser.Scene {
  constructor() { super('BootScene'); }

  preload() {
    // No external assets - all procedurally generated
  }

  create() {
    this.scene.start('MenuScene');
  }
}
