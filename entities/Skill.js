/**
 * Skill.js - 技能系统
 * 实现普通攻击、必杀技、道具使用
 */

// 技能类型枚举
const SkillType = {
  NORMAL: 'normal',      // 普通攻击
  SPECIAL: 'special',    // 必杀技
  ITEM: 'item'          // 道具
};

// 技能配置
const SkillConfig = {
  // 关羽技能
  GUANYU_NORMAL: {
    name: '青龙斩',
    type: SkillType.NORMAL,
    damage: 25,
    range: 80,
    cooldown: 500,
    mpCost: 0,
    description: '挥舞青龙偃月刀进行普通攻击'
  },
  GUANYU_SPECIAL: {
    name: '狂龙出海',
    type: SkillType.SPECIAL,
    damage: 150,
    range: 120,
    cooldown: 3000,
    mpCost: 30,
    description: '召唤青龙之力，对前方大范围敌人造成伤害'
  },
  
  // 张飞技能
  ZHANGFEI_NORMAL: {
    name: '蛇矛刺',
    type: SkillType.NORMAL,
    damage: 35,
    range: 60,
    cooldown: 500,
    mpCost: 0,
    description: '用蛇矛进行强力刺击'
  },
  ZHANGFEI_SPECIAL: {
    name: '咆哮天下',
    type: SkillType.SPECIAL,
    damage: 180,
    range: 100,
    cooldown: 3000,
    mpCost: 30,
    description: '发出震天咆哮，对周围敌人造成巨大伤害'
  },
  
  // 赵云技能
  ZHAOYUN_NORMAL: {
    name: '龙枪击',
    type: SkillType.NORMAL,
    damage: 28,
    range: 70,
    cooldown: 500,
    mpCost: 0,
    description: '快速的龙枪连击'
  },
  ZHAOYUN_SPECIAL: {
    name: '七进七出',
    type: SkillType.SPECIAL,
    damage: 120,
    range: 150,
    cooldown: 3000,
    mpCost: 30,
    description: '在敌阵中穿梭，对多个敌人造成伤害'
  }
};

// 道具配置
const ItemConfig = {
  HEALTH_POTION: {
    name: '金创药',
    type: SkillType.ITEM,
    effect: 'heal',
    value: 300,
    cooldown: 5000,
    description: '恢复 300 点生命值'
  },
  MP_POTION: {
    name: '魔力水',
    type: SkillType.ITEM,
    effect: 'recover',
    value: 50,
    cooldown: 5000,
    description: '恢复 50 点能量值'
  },
  SPEED_BOOST: {
    name: '神行符',
    type: SkillType.ITEM,
    effect: 'speed',
    value: 1.5,
    duration: 5000,
    cooldown: 10000,
    description: '5 秒内移动速度提升 50%'
  },
  ATTACK_BOOST: {
    name: '战神符',
    type: SkillType.ITEM,
    effect: 'attack',
    value: 1.5,
    duration: 5000,
    cooldown: 10000,
    description: '5 秒内攻击力提升 50%'
  },
  INVINCIBLE: {
    name: '天书',
    type: SkillType.ITEM,
    effect: 'invincible',
    duration: 3000,
    cooldown: 30000,
    description: '3 秒内无敌'
  }
};

class Skill {
  /**
   * @param {string} skillId - 技能 ID
   */
  constructor(skillId) {
    const config = SkillConfig[skillId];
    if (!config) {
      throw new Error(`Invalid skill ID: ${skillId}`);
    }
    
    this.id = skillId;
    this.name = config.name;
    this.type = config.type;
    this.damage = config.damage;
    this.range = config.range;
    this.cooldown = config.cooldown;
    this.mpCost = config.mpCost;
    this.description = config.description;
    
    // 当前冷却时间
    this.currentCooldown = 0;
  }

  /**
   * 检查是否可以使用
   * @param {Object} player - 玩家对象
   * @returns {boolean} 是否可以使用
   */
  canUse(player) {
    if (this.currentCooldown > 0) {
      return false;
    }
    
    if (player.currentMP < this.mpCost) {
      return false;
    }
    
    if (player.currentState === 'dead' || player.currentState === 'hurt') {
      return false;
    }
    
    return true;
  }

  /**
   * 使用技能
   * @param {Object} player - 玩家对象
   * @param {Array} enemies - 敌人数组
   * @returns {Object} 技能效果结果
   */
  use(player, enemies) {
    if (!this.canUse(player)) {
      return { success: false, reason: 'Cannot use skill' };
    }
    
    // 消耗能量
    player.currentMP -= this.mpCost;
    
    // 设置冷却
    this.currentCooldown = this.cooldown;
    
    // 创建攻击判定区域
    const attackBox = this._createAttackBox(player);
    
    // 检测命中的敌人
    const hitEnemies = [];
    for (const enemy of enemies) {
      if (this._checkCollision(attackBox, enemy.hitBox)) {
        enemy.takeDamage(this.damage, player.facing * 50, -20);
        hitEnemies.push({
          enemy: enemy,
          damage: this.damage
        });
      }
    }
    
    return {
      success: true,
      attackBox: attackBox,
      hitEnemies: hitEnemies,
      damage: this.damage
    };
  }

  /**
   * 更新冷却
   * @param {number} deltaTime - 帧间隔时间 (ms)
   */
  update(deltaTime) {
    if (this.currentCooldown > 0) {
      this.currentCooldown -= deltaTime;
    }
  }

  /**
   * 获取技能信息
   */
  getInfo() {
    return {
      name: this.name,
      type: this.type,
      damage: this.damage,
      range: this.range,
      cooldown: `${this.currentCooldown}/${this.cooldown}`,
      mpCost: this.mpCost,
      description: this.description
    };
  }

  /**
   * 创建攻击判定盒
   * @private
   */
  _createAttackBox(player) {
    return {
      x: player.facing === 1 ? player.x + player.width : player.x - this.range,
      y: player.y,
      width: this.range,
      height: player.height,
      damage: this.damage
    };
  }

  /**
   * AABB 碰撞检测
   * @private
   */
  _checkCollision(box1, box2) {
    return box1.x < box2.x + box2.width &&
           box1.x + box1.width > box2.x &&
           box1.y < box2.y + box2.height &&
           box1.y + box1.height > box2.y;
  }
}

class Item {
  /**
   * @param {string} itemId - 道具 ID
   */
  constructor(itemId) {
    const config = ItemConfig[itemId];
    if (!config) {
      throw new Error(`Invalid item ID: ${itemId}`);
    }
    
    this.id = itemId;
    this.name = config.name;
    this.type = config.type;
    this.effect = config.effect;
    this.value = config.value;
    this.duration = config.duration || 0;
    this.cooldown = config.cooldown;
    this.description = config.description;
    
    // 当前冷却时间
    this.currentCooldown = 0;
  }

  /**
   * 检查是否可以使用
   * @param {Object} player - 玩家对象
   * @returns {boolean} 是否可以使用
   */
  canUse(player) {
    if (this.currentCooldown > 0) {
      return false;
    }
    
    if (player.currentState === 'dead') {
      return false;
    }
    
    return true;
  }

  /**
   * 使用道具
   * @param {Object} player - 玩家对象
   * @returns {Object} 道具效果结果
   */
  use(player) {
    if (!this.canUse(player)) {
      return { success: false, reason: 'Cannot use item' };
    }
    
    // 设置冷却
    this.currentCooldown = this.cooldown;
    
    // 应用效果
    const result = this._applyEffect(player);
    
    return {
      success: true,
      effect: this.effect,
      ...result
    };
  }

  /**
   * 更新冷却
   * @param {number} deltaTime - 帧间隔时间 (ms)
   */
  update(deltaTime) {
    if (this.currentCooldown > 0) {
      this.currentCooldown -= deltaTime;
    }
  }

  /**
   * 获取道具信息
   */
  getInfo() {
    return {
      name: this.name,
      type: this.type,
      effect: this.effect,
      value: this.value,
      cooldown: `${this.currentCooldown}/${this.cooldown}`,
      description: this.description
    };
  }

  /**
   * 应用道具效果
   * @private
   */
  _applyEffect(player) {
    switch (this.effect) {
      case 'heal':
        player.heal(this.value);
        return { 
          message: `恢复 ${this.value} 点生命值`,
          value: this.value
        };
        
      case 'recover':
        player.recoverMP(this.value);
        return { 
          message: `恢复 ${this.value} 点能量值`,
          value: this.value
        };
        
      case 'speed':
        const originalSpeed = player.moveSpeed;
        player.moveSpeed *= this.value;
        setTimeout(() => {
          player.moveSpeed = originalSpeed;
        }, this.duration);
        return { 
          message: `速度提升 ${this.value * 100}%, 持续 ${this.duration}ms`,
          duration: this.duration
        };
        
      case 'attack':
        const originalDamage = player.attackDamage;
        player.attackDamage *= this.value;
        setTimeout(() => {
          player.attackDamage = originalDamage;
        }, this.duration);
        return { 
          message: `攻击力提升 ${this.value * 100}%, 持续 ${this.duration}ms`,
          duration: this.duration
        };
        
      case 'invincible':
        player.invincible = true;
        player.invincibleTimer = this.duration;
        return { 
          message: `无敌 ${this.duration}ms`,
          duration: this.duration
        };
        
      default:
        return { message: '未知效果' };
    }
  }
}

class SkillSystem {
  /**
   * @param {Object} player - 玩家对象
   */
  constructor(player) {
    this.player = player;
    this.skills = [];
    this.items = [];
    
    // 根据角色类型初始化技能
    this._initSkills();
  }

  /**
   * 初始化技能
   * @private
   */
  _initSkills() {
    let normalSkillId, specialSkillId;
    
    switch (this.player.characterType) {
      case 'GUANYU':
        normalSkillId = 'GUANYU_NORMAL';
        specialSkillId = 'GUANYU_SPECIAL';
        break;
      case 'ZHANGFEI':
        normalSkillId = 'ZHANGFEI_NORMAL';
        specialSkillId = 'ZHANGFEI_SPECIAL';
        break;
      case 'ZHAOYUN':
        normalSkillId = 'ZHAOYUN_NORMAL';
        specialSkillId = 'ZHAOYUN_SPECIAL';
        break;
      default:
        normalSkillId = 'GUANYU_NORMAL';
        specialSkillId = 'GUANYU_SPECIAL';
    }
    
    this.skills.push(new Skill(normalSkillId));
    this.skills.push(new Skill(specialSkillId));
  }

  /**
   * 添加道具
   * @param {string} itemId - 道具 ID
   */
  addItem(itemId) {
    this.items.push(new Item(itemId));
  }

  /**
   * 使用普通攻击
   * @param {Array} enemies - 敌人数组
   * @returns {Object} 攻击结果
   */
  useNormalAttack(enemies) {
    const normalSkill = this.skills.find(s => s.type === SkillType.NORMAL);
    if (!normalSkill) {
      return { success: false, reason: 'No normal attack skill' };
    }
    
    return normalSkill.use(this.player, enemies);
  }

  /**
   * 使用必杀技
   * @param {Array} enemies - 敌人数组
   * @returns {Object} 技能结果
   */
  useSpecialSkill(enemies) {
    const specialSkill = this.skills.find(s => s.type === SkillType.SPECIAL);
    if (!specialSkill) {
      return { success: false, reason: 'No special skill' };
    }
    
    return specialSkill.use(this.player, enemies);
  }

  /**
   * 使用道具
   * @param {string} itemId - 道具 ID
   * @returns {Object} 道具结果
   */
  useItem(itemId) {
    const item = this.items.find(i => i.id === itemId);
    if (!item) {
      return { success: false, reason: 'Item not found' };
    }
    
    return item.use(this.player);
  }

  /**
   * 更新所有技能和道具冷却
   * @param {number} deltaTime - 帧间隔时间 (ms)
   */
  update(deltaTime) {
    for (const skill of this.skills) {
      skill.update(deltaTime);
    }
    for (const item of this.items) {
      item.update(deltaTime);
    }
  }

  /**
   * 获取所有技能信息
   */
  getSkillsInfo() {
    return this.skills.map(s => s.getInfo());
  }

  /**
   * 获取所有道具信息
   */
  getItemsInfo() {
    return this.items.map(i => i.getInfo());
  }
}

// 导出
module.exports = { 
  Skill, 
  Item, 
  SkillSystem, 
  SkillType, 
  SkillConfig, 
  ItemConfig 
};
