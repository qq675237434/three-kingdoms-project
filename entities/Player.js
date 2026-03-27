/**
 * Player.js - 玩家角色类
 * 支持关羽、张飞、赵云三个角色
 * 实现状态机、碰撞检测、血量/能量系统
 */

// 角色状态枚举
const PlayerState = {
  IDLE: 'idle',
  WALK: 'walk',
  ATTACK: 'attack',
  HURT: 'hurt',
  DEAD: 'dead',
  SKILL: 'skill'
};

// 角色类型配置
const CharacterConfig = {
  GUANYU: {
    name: '关羽',
    weapon: '青龙偃月刀',
    attackRange: 80,    // 攻击范围大
    attackDamage: 25,
    moveSpeed: 5,
    maxHP: 1000,
    maxMP: 100,
    color: '#2E8B57'
  },
  ZHANGFEI: {
    name: '张飞',
    weapon: '蛇矛',
    attackRange: 60,
    attackDamage: 35,   // 攻击力高
    moveSpeed: 4.5,
    maxHP: 1200,
    maxMP: 100,
    color: '#8B0000'
  },
  ZHAOYUN: {
    name: '赵云',
    weapon: '枪',
    attackRange: 70,
    attackDamage: 28,
    moveSpeed: 6.5,     // 速度快
    maxHP: 900,
    maxMP: 120,
    color: '#4169E1'
  }
};

class Player {
  /**
   * @param {string} characterType - 角色类型：GUANYU, ZHANGFEI, ZHAOYUN
   * @param {number} x - 初始 x 坐标
   * @param {number} y - 初始 y 坐标
   */
  constructor(characterType = 'GUANYU', x = 0, y = 0) {
    const config = CharacterConfig[characterType];
    if (!config) {
      throw new Error(`Invalid character type: ${characterType}`);
    }

    // 基础属性
    this.characterType = characterType;
    this.name = config.name;
    this.weapon = config.weapon;
    this.color = config.color;
    
    // 位置
    this.x = x;
    this.y = y;
    this.width = 50;
    this.height = 80;
    
    // 战斗属性
    this.attackRange = config.attackRange;
    this.attackDamage = config.attackDamage;
    this.moveSpeed = config.moveSpeed;
    
    // 血量/能量系统
    this.maxHP = config.maxHP;
    this.currentHP = config.maxHP;
    this.maxMP = config.maxMP;
    this.currentMP = config.maxMP;
    
    // 状态机
    this.currentState = PlayerState.IDLE;
    this.stateTimer = 0;
    this.facing = 1; // 1: 右，-1: 左
    
    // 技能冷却
    this.skillCooldowns = {
      normal: 0,
      special: 0,
      item: 0
    };
    this.skillCooldownTime = {
      normal: 500,    // ms
      special: 3000,
      item: 5000
    };
    
    // 碰撞盒
    this.hitBox = {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height
    };
    
    // 攻击判定盒
    this.attackBox = null;
    
    // 无敌时间
    this.invincible = false;
    this.invincibleTimer = 0;
  }

  /**
   * 更新玩家状态
   * @param {number} deltaTime - 帧间隔时间 (ms)
   */
  update(deltaTime) {
    // 更新状态计时器
    if (this.stateTimer > 0) {
      this.stateTimer -= deltaTime;
      if (this.stateTimer <= 0) {
        this._onStateEnd();
      }
    }
    
    // 更新技能冷却
    for (let skill in this.skillCooldowns) {
      if (this.skillCooldowns[skill] > 0) {
        this.skillCooldowns[skill] -= deltaTime;
      }
    }
    
    // 更新无敌时间
    if (this.invincible) {
      this.invincibleTimer -= deltaTime;
      if (this.invincibleTimer <= 0) {
        this.invincible = false;
      }
    }
    
    // 更新碰撞盒
    this._updateHitBox();
  }

  /**
   * 移动玩家
   * @param {number} dx - x 方向移动距离
   * @param {number} dy - y 方向移动距离
   */
  move(dx, dy) {
    if (this.currentState === PlayerState.DEAD || 
        this.currentState === PlayerState.HURT) {
      return;
    }

    this.x += dx * this.moveSpeed;
    this.y += dy * this.moveSpeed;
    
    // 设置移动状态
    if (dx !== 0 || dy !== 0) {
      this._setState(PlayerState.WALK);
      // 设置面向方向
      if (dx > 0) this.facing = 1;
      if (dx < 0) this.facing = -1;
    } else {
      this._setState(PlayerState.IDLE);
    }
  }

  /**
   * 普通攻击
   * @returns {boolean} 是否成功释放
   */
  attack() {
    if (this.currentState === PlayerState.DEAD || 
        this.currentState === PlayerState.HURT) {
      return false;
    }
    
    if (this.skillCooldowns.normal > 0) {
      return false;
    }
    
    this._setState(PlayerState.ATTACK);
    this.skillCooldowns.normal = this.skillCooldownTime.normal;
    
    // 创建攻击判定盒
    this.attackBox = {
      x: this.facing === 1 ? this.x + this.width : this.x - this.attackRange,
      y: this.y,
      width: this.attackRange,
      height: this.height,
      damage: this.attackDamage
    };
    
    return true;
  }

  /**
   * 释放必杀技
   * @param {Function} skillEffect - 技能效果函数
   * @returns {boolean} 是否成功释放
   */
  useSpecialSkill(skillEffect) {
    if (this.currentState === PlayerState.DEAD || 
        this.currentState === PlayerState.HURT) {
      return false;
    }
    
    if (this.skillCooldowns.special > 0) {
      return false;
    }
    
    if (this.currentMP < 30) {
      return false;
    }
    
    this._setState(PlayerState.SKILL);
    this.skillCooldowns.special = this.skillCooldownTime.special;
    this.currentMP -= 30;
    
    // 执行技能效果
    if (skillEffect) {
      skillEffect(this);
    }
    
    return true;
  }

  /**
   * 使用道具
   * @param {Object} item - 道具对象
   * @returns {boolean} 是否成功使用
   */
  useItem(item) {
    if (this.currentState === PlayerState.DEAD) {
      return false;
    }
    
    if (this.skillCooldowns.item > 0) {
      return false;
    }
    
    this.skillCooldowns.item = this.skillCooldownTime.item;
    
    // 应用道具效果
    if (item) {
      item.apply(this);
    }
    
    return true;
  }

  /**
   * 受到伤害
   * @param {number} damage - 伤害值
   * @param {number} knockbackX - 击退 x 方向
   * @param {number} knockbackY - 击退 y 方向
   */
  takeDamage(damage, knockbackX = 0, knockbackY = 0) {
    if (this.currentState === PlayerState.DEAD || this.invincible) {
      return;
    }
    
    this.currentHP = Math.max(0, this.currentHP - damage);
    
    // 击退效果
    this.x += knockbackX;
    this.y += knockbackY;
    
    // 设置受伤状态
    this._setState(PlayerState.HURT);
    this.invincible = true;
    this.invincibleTimer = 1000; // 1 秒无敌时间
    
    // 检查死亡
    if (this.currentHP <= 0) {
      this._setState(PlayerState.DEAD);
    }
  }

  /**
   * 恢复血量
   * @param {number} amount - 恢复量
   */
  heal(amount) {
    this.currentHP = Math.min(this.maxHP, this.currentHP + amount);
  }

  /**
   * 恢复能量
   * @param {number} amount - 恢复量
   */
  recoverMP(amount) {
    this.currentMP = Math.min(this.maxMP, this.currentMP + amount);
  }

  /**
   * AABB 碰撞检测
   * @param {Object} other - 另一个碰撞盒
   * @returns {boolean} 是否碰撞
   */
  checkCollision(other) {
    return this.hitBox.x < other.x + other.width &&
           this.hitBox.x + this.hitBox.width > other.x &&
           this.hitBox.y < other.y + other.height &&
           this.hitBox.y + this.hitBox.height > other.y;
  }

  /**
   * 攻击碰撞检测
   * @param {Object} target - 目标对象
   * @returns {boolean} 是否命中
   */
  checkAttackCollision(target) {
    if (!this.attackBox) {
      return false;
    }
    
    return this.attackBox.x < target.x + target.width &&
           this.attackBox.x + this.attackBox.width > target.x &&
           this.attackBox.y < target.y + target.height &&
           this.attackBox.y + this.attackBox.height > target.y;
  }

  /**
   * 清除攻击判定盒
   */
  clearAttackBox() {
    this.attackBox = null;
  }

  /**
   * 获取角色信息
   */
  getInfo() {
    return {
      name: this.name,
      weapon: this.weapon,
      hp: `${this.currentHP}/${this.maxHP}`,
      mp: `${this.currentMP}/${this.maxMP}`,
      state: this.currentState,
      position: { x: this.x, y: this.y }
    };
  }

  /**
   * 设置状态
   * @private
   */
  _setState(newState) {
    if (this.currentState === newState) {
      return;
    }
    
    this.currentState = newState;
    
    // 设置状态持续时间
    switch (newState) {
      case PlayerState.ATTACK:
        this.stateTimer = 500;
        break;
      case PlayerState.HURT:
        this.stateTimer = 800;
        break;
      case PlayerState.SKILL:
        this.stateTimer = 1000;
        break;
      default:
        this.stateTimer = 0;
    }
  }

  /**
   * 状态结束回调
   * @private
   */
  _onStateEnd() {
    switch (this.currentState) {
      case PlayerState.ATTACK:
      case PlayerState.SKILL:
        this.clearAttackBox();
        this._setState(PlayerState.IDLE);
        break;
      case PlayerState.HURT:
        this._setState(PlayerState.IDLE);
        break;
    }
  }

  /**
   * 更新碰撞盒
   * @private
   */
  _updateHitBox() {
    this.hitBox.x = this.x;
    this.hitBox.y = this.y;
    this.hitBox.width = this.width;
    this.hitBox.height = this.height;
  }
}

// 导出
module.exports = { Player, PlayerState, CharacterConfig };
