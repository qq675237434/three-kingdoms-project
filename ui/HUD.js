/**
 * HUD.js - 三国战记游戏界面渲染系统
 * 负责绘制所有 UI 元素：血条、能量条、分数、时间、头像、连击数
 */

class HUD {
  constructor(canvas, game) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.game = game;
    
    // UI 配置
    this.config = {
      // 顶部栏高度
      topBarHeight: 80,
      // 底部栏高度
      bottomBarHeight: 60,
      // 血条配置
      healthBarWidth: 200,
      healthBarHeight: 20,
      // 能量条配置
      energyBarWidth: 150,
      energyBarHeight: 12,
      // 字体配置
      fontFamily: 'Arial, sans-serif',
      // 颜色配置
      colors: {
        health: '#e74c3c',
        healthBg: '#2c3e50',
        energy: '#3498db',
        energyBg: '#2c3e50',
        text: '#ffffff',
        textShadow: '#000000',
        combo: '#f39c12',
        time: '#2ecc71'
      }
    };
    
    // 响应式缩放因子
    this.scale = 1;
    this.calculateScale();
    
    // Combo 动画
    this.comboPulse = 0;
    this.lastComboCount = 0;
  }
  
  /**
   * 计算响应式缩放因子
   */
  calculateScale() {
    const baseWidth = 800;
    const baseHeight = 600;
    this.scale = Math.min(
      this.canvas.width / baseWidth,
      this.canvas.height / baseHeight
    );
  }
  
  /**
   * 缩放坐标
   */
  scaleValue(value) {
    return value * this.scale;
  }
  
  /**
   * 绘制整个 HUD
   */
  render() {
    this.ctx.save();
    
    // 清空的 UI 区域（可选，如果游戏主循环已经清屏）
    // this.clearUIAreas();
    
    // 绘制顶部栏
    this.renderTopBar();
    
    // 绘制底部栏
    this.renderBottomBar();
    
    // 绘制连击数（屏幕中央）
    this.renderCombo();
    
    this.ctx.restore();
  }
  
  /**
   * 绘制顶部信息栏
   */
  renderTopBar() {
    const ctx = this.ctx;
    const scale = this.scale;
    const barHeight = this.scaleValue(this.config.topBarHeight);
    
    // 顶部背景
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, this.canvas.width, barHeight);
    
    // 绘制玩家信息（左侧）
    this.renderPlayerInfo(20 * scale, 10 * scale);
    
    // 绘制分数（右侧）
    this.renderScore(this.canvas.width - 20 * scale, 10 * scale);
  }
  
  /**
   * 绘制玩家信息（血条、能量条、头像）
   */
  renderPlayerInfo(x, y) {
    const scale = this.scale;
    const config = this.config;
    
    // 角色头像
    this.renderAvatar(x, y);
    
    const avatarSize = 50 * scale;
    const infoX = x + avatarSize + 15 * scale;
    
    // 血条
    this.renderHealthBar(infoX, y, config.healthBarWidth * scale, config.healthBarHeight * scale);
    
    // 能量条
    const energyY = y + config.healthBarHeight * scale + 8 * scale;
    this.renderEnergyBar(infoX, energyY, config.energyBarWidth * scale, config.energyBarHeight * scale);
    
    // 生命数
    const livesY = y + config.healthBarHeight * scale + 8 * scale;
    const livesX = infoX + config.energyBarWidth * scale + 20 * scale;
    this.renderLives(livesX, livesY);
  }
  
  /**
   * 绘制角色头像
   */
  renderAvatar(x, y) {
    const ctx = this.ctx;
    const scale = this.scale;
    const size = 50 * scale;
    
    // 头像边框
    ctx.fillStyle = '#34495e';
    ctx.fillRect(x, y, size, size);
    
    // 头像背景
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(x + 2 * scale, y + 2 * scale, size - 4 * scale, size - 4 * scale);
    
    // 绘制角色（如果有角色图像则绘制，否则绘制占位符）
    if (this.game && this.game.player && this.game.player.avatar) {
      // 绘制角色头像图像
      ctx.drawImage(this.game.player.avatar, x + 5 * scale, y + 5 * scale, size - 10 * scale, size - 10 * scale);
    } else {
      // 占位符 - 绘制一个简单的角色图标
      ctx.fillStyle = '#95a5a6';
      ctx.beginPath();
      ctx.arc(x + size / 2, y + size / 2 - 5 * scale, size / 4, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.beginPath();
      ctx.arc(x + size / 2, y + size * 0.7, size / 3, Math.PI, 0);
      ctx.fill();
    }
    
    // 边框高亮
    ctx.strokeStyle = '#f39c12';
    ctx.lineWidth = 2 * scale;
    ctx.strokeRect(x + 1 * scale, y + 1 * scale, size - 2 * scale, size - 2 * scale);
  }
  
  /**
   * 绘制血条
   */
  renderHealthBar(x, y, width, height) {
    const ctx = this.ctx;
    const config = this.config;
    
    // 血条背景
    ctx.fillStyle = config.colors.healthBg;
    ctx.fillRect(x, y, width, height);
    
    // 血条边框
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1 * this.scale;
    ctx.strokeRect(x, y, width, height);
    
    // 当前血量
    const maxHealth = this.game && this.game.player ? this.game.player.maxHealth : 100;
    const currentHealth = this.game && this.game.player ? this.game.player.health : 100;
    const healthPercent = Math.max(0, Math.min(1, currentHealth / maxHealth));
    
    // 血量渐变
    const gradient = ctx.createLinearGradient(x, y, x + width, y);
    gradient.addColorStop(0, '#e74c3c');
    gradient.addColorStop(0.5, '#e67e22');
    gradient.addColorStop(1, '#f39c12');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(x + 2 * this.scale, y + 2 * this.scale, (width - 4 * this.scale) * healthPercent, height - 4 * this.scale);
    
    // 血量文字
    ctx.font = `bold ${12 * this.scale}px ${config.fontFamily}`;
    ctx.fillStyle = config.colors.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = config.colors.textShadow;
    ctx.shadowBlur = 3;
    ctx.fillText(`${Math.floor(currentHealth)}/${maxHealth}`, x + width / 2, y + height / 2);
    ctx.shadowBlur = 0;
    
    // 血条标签
    ctx.font = `${10 * this.scale}px ${config.fontFamily}`;
    ctx.textAlign = 'left';
    ctx.fillText('HP', x - 25 * this.scale, y + height / 2);
  }
  
  /**
   * 绘制能量条
   */
  renderEnergyBar(x, y, width, height) {
    const ctx = this.ctx;
    const config = this.config;
    
    // 能量条背景
    ctx.fillStyle = config.colors.energyBg;
    ctx.fillRect(x, y, width, height);
    
    // 能量条边框
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1 * this.scale;
    ctx.strokeRect(x, y, width, height);
    
    // 当前能量
    const maxEnergy = this.game && this.game.player ? this.game.player.maxEnergy : 100;
    const currentEnergy = this.game && this.game.player ? this.game.player.energy : 0;
    const energyPercent = Math.max(0, Math.min(1, currentEnergy / maxEnergy));
    
    // 能量渐变
    const gradient = ctx.createLinearGradient(x, y, x + width, y);
    gradient.addColorStop(0, '#3498db');
    gradient.addColorStop(0.5, '#2980b9');
    gradient.addColorStop(1, '#1abc9c');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(x + 2 * this.scale, y + 2 * this.scale, (width - 4 * this.scale) * energyPercent, height - 4 * this.scale);
    
    // 能量文字
    ctx.font = `bold ${10 * this.scale}px ${config.fontFamily}`;
    ctx.fillStyle = config.colors.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = config.colors.textShadow;
    ctx.shadowBlur = 3;
    ctx.fillText(`${Math.floor(currentEnergy)}`, x + width / 2, y + height / 2);
    ctx.shadowBlur = 0;
    
    // 能量条标签
    ctx.font = `${10 * this.scale}px ${config.fontFamily}`;
    ctx.textAlign = 'left';
    ctx.fillText('MP', x - 25 * this.scale, y + height / 2);
  }
  
  /**
   * 绘制生命数
   */
  renderLives(x, y) {
    const ctx = this.ctx;
    const scale = this.scale;
    const config = this.config;
    
    const lives = this.game && this.game.player ? this.game.player.lives : 3;
    
    ctx.font = `bold ${14 * scale}px ${config.fontFamily}`;
    ctx.fillStyle = config.colors.text;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = config.colors.textShadow;
    ctx.shadowBlur = 3;
    ctx.fillText(`× ${lives}`, x, y);
    ctx.shadowBlur = 0;
  }
  
  /**
   * 绘制分数
   */
  renderScore(x, y) {
    const ctx = this.ctx;
    const scale = this.scale;
    const config = this.config;
    
    const score = this.game && this.game.score ? this.game.score : 0;
    
    // 分数标签
    ctx.font = `bold ${14 * scale}px ${config.fontFamily}`;
    ctx.fillStyle = config.colors.text;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.shadowColor = config.colors.textShadow;
    ctx.shadowBlur = 3;
    ctx.fillText('SCORE', x, y);
    
    // 分数值
    ctx.font = `bold ${24 * scale}px ${config.fontFamily}`;
    ctx.fillStyle = '#f39c12';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText(score.toLocaleString(), x, y + 20 * scale);
    ctx.shadowBlur = 0;
  }
  
  /**
   * 绘制底部信息栏
   */
  renderBottomBar() {
    const ctx = this.ctx;
    const scale = this.scale;
    const barHeight = this.scaleValue(this.config.bottomBarHeight);
    const y = this.canvas.height - barHeight;
    
    // 底部背景
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, y, this.canvas.width, barHeight);
    
    // 绘制时间（左侧）
    this.renderTime(20 * scale, y + 10 * scale);
    
    // 绘制关卡信息（右侧）
    this.renderLevelInfo(this.canvas.width - 20 * scale, y + 10 * scale);
  }
  
  /**
   * 绘制时间
   */
  renderTime(x, y) {
    const ctx = this.ctx;
    const scale = this.scale;
    const config = this.config;
    
    const time = this.game && this.game.time !== undefined ? this.game.time : 99;
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    
    // 时间背景
    ctx.fillStyle = 'rgba(46, 204, 113, 0.3)';
    ctx.fillRect(x - 10 * scale, y - 5 * scale, 120 * scale, 40 * scale);
    
    // 时间边框
    ctx.strokeStyle = config.colors.time;
    ctx.lineWidth = 2 * scale;
    ctx.strokeRect(x - 10 * scale, y - 5 * scale, 120 * scale, 40 * scale);
    
    // 时间标签
    ctx.font = `bold ${12 * scale}px ${config.fontFamily}`;
    ctx.fillStyle = config.colors.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.shadowColor = config.colors.textShadow;
    ctx.shadowBlur = 3;
    ctx.fillText('TIME', x + 50 * scale, y);
    
    // 时间值
    ctx.font = `bold ${28 * scale}px ${config.fontFamily}`;
    ctx.fillStyle = config.colors.time;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(timeStr, x + 50 * scale, y + 15 * scale);
    ctx.shadowBlur = 0;
    
    // 时间警告（时间少于 10 秒）
    if (time < 10) {
      ctx.fillStyle = `rgba(231, 76, 60, ${0.5 + Math.sin(Date.now() / 100) * 0.3})`;
      ctx.fillRect(x - 10 * scale, y - 5 * scale, 120 * scale, 40 * scale);
    }
  }
  
  /**
   * 绘制关卡信息
   */
  renderLevelInfo(x, y) {
    const ctx = this.ctx;
    const scale = this.scale;
    const config = this.config;
    
    const level = this.game && this.game.level ? this.game.level : 1;
    const stage = this.game && this.game.stage ? this.game.stage : 1;
    
    ctx.font = `bold ${14 * scale}px ${config.fontFamily}`;
    ctx.fillStyle = config.colors.text;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.shadowColor = config.colors.textShadow;
    ctx.shadowBlur = 3;
    ctx.fillText(`LEVEL ${level}-${stage}`, x, y);
    
    ctx.font = `${12 * scale}px ${config.fontFamily}`;
    ctx.fillStyle = '#95a5a6';
    ctx.textAlign = 'right';
    ctx.fillText('三国战记', x, y + 20 * scale);
    ctx.shadowBlur = 0;
  }
  
  /**
   * 绘制连击数
   */
  renderCombo() {
    const ctx = this.ctx;
    const scale = this.scale;
    const config = this.config;
    
    const combo = this.game && this.game.combo ? this.game.combo.count : 0;
    
    // 检测 Combo 变化，触发脉冲动画
    if (combo > this.lastComboCount && combo > 1) {
      this.comboPulse = 1;
    }
    this.lastComboCount = combo;
    
    // 不显示低连击
    if (combo < 2) {
      this.comboPulse = 0;
      return;
    }
    
    // 脉冲衰减
    this.comboPulse = Math.max(0, this.comboPulse - 0.05);
    
    const x = this.canvas.width / 2;
    const y = this.canvas.height / 2 - 50 * scale;
    
    // Combo 背景光晕
    const glowSize = (60 + this.comboPulse * 30) * scale;
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, glowSize);
    gradient.addColorStop(0, `rgba(243, 156, 18, ${0.3 + this.comboPulse * 0.3})`);
    gradient.addColorStop(1, 'rgba(243, 156, 18, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(x - glowSize, y - glowSize, glowSize * 2, glowSize * 2);
    
    // Combo 文字
    ctx.font = `bold ${48 * scale}px ${config.fontFamily}`;
    ctx.fillStyle = config.colors.combo;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#000000';
    ctx.shadowBlur = 10 + this.comboPulse * 10;
    
    const scaleBoost = 1 + this.comboPulse * 0.2;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scaleBoost, scaleBoost);
    ctx.fillText(`${combo} HITS`, 0, 0);
    ctx.restore();
    ctx.shadowBlur = 0;
    
    // Combo 评价
    let rating = '';
    if (combo >= 50) rating = 'GODLIKE!';
    else if (combo >= 30) rating = 'PERFECT!';
    else if (combo >= 20) rating = 'EXCELLENT!';
    else if (combo >= 10) rating = 'GREAT!';
    else if (combo >= 5) rating = 'GOOD!';
    
    if (rating) {
      ctx.font = `bold ${20 * scale}px ${config.fontFamily}`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(rating, x, y + 40 * scale);
    }
  }
  
  /**
   * 绘制敌人血条（Boss 战时使用）
   */
  renderEnemyHealthBar(enemy) {
    const ctx = this.ctx;
    const scale = this.scale;
    const config = this.config;
    
    const barWidth = 400 * scale;
    const barHeight = 25 * scale;
    const x = (this.canvas.width - barWidth) / 2;
    const y = this.scaleValue(this.config.topBarHeight) + 10 * scale;
    
    // 敌人名称
    ctx.font = `bold ${16 * scale}px ${config.fontFamily}`;
    ctx.fillStyle = config.colors.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.shadowColor = config.colors.textShadow;
    ctx.shadowBlur = 3;
    ctx.fillText(enemy.name || 'ENEMY', this.canvas.width / 2, y - 5 * scale);
    ctx.shadowBlur = 0;
    
    // 血条背景
    ctx.fillStyle = config.colors.healthBg;
    ctx.fillRect(x, y, barWidth, barHeight);
    
    // 血条边框
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 2 * scale;
    ctx.strokeRect(x, y, barWidth, barHeight);
    
    // 当前血量
    const healthPercent = Math.max(0, Math.min(1, enemy.health / enemy.maxHealth));
    
    // Boss 血量渐变（红色系）
    const gradient = ctx.createLinearGradient(x, y, x + barWidth, y);
    gradient.addColorStop(0, '#c0392b');
    gradient.addColorStop(0.5, '#e74c3c');
    gradient.addColorStop(1, '#e67e22');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(x + 3 * scale, y + 3 * scale, (barWidth - 6 * scale) * healthPercent, barHeight - 6 * scale);
  }
  
  /**
   * 显示道具获得提示
   */
  showItemGet(itemName, duration = 2000) {
    // 可以在这里实现道具获得动画
    console.log(`Item Get: ${itemName}`);
  }
  
  /**
   * 显示伤害数字
   */
  showDamage(x, y, damage, isCritical = false) {
    // 可以在这里实现伤害数字飘字效果
    console.log(`Damage: ${damage} at (${x}, ${y})`);
  }
  
  /**
   * 更新 HUD（每帧调用）
   */
  update(deltaTime) {
    // 更新 Combo 动画
    if (this.comboPulse > 0) {
      this.comboPulse -= deltaTime * 0.001;
      if (this.comboPulse < 0) this.comboPulse = 0;
    }
  }
  
  /**
   * 重置 HUD 状态
   */
  reset() {
    this.comboPulse = 0;
    this.lastComboCount = 0;
  }
}

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
  module.exports = HUD;
}
