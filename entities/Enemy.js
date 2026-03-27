/**
 * Enemy.js - 敌人基础类
 * 实现敌人 AI 行为、状态机、碰撞检测
 */

// 敌人状态枚举
const EnemyState = {
  IDLE: 'idle',
  PATROL: 'patrol',
  CHASE: 'chase',
  ATTACK: 'attack',
  HURT: 'hurt',
  DEAD: 'dead'
};

// 敌人类型配置
const EnemyType = {
  SOLDIER: {
    name: '士兵',
    width: 45,
    height: 75,
    maxHP: 200,
    attackDamage: 15,
    moveSpeed: 3,
    attackRange: 50,
    color: '#8B4513',
    exp: 10
  },
  ARCHER: {
    name: '弓箭手',
    width: 40,
    height: 70,
    maxHP: 150,
    attackDamage: 20,
    moveSpeed: 4,
    attackRange: 200,  // 远程攻击
    color: '#556B2F',
    exp: 15
  },
  BOSS: {
    name: 'Boss',
    width: 80,
    height: 120,
    maxHP: 2000,
    attackDamage: 40,
    moveSpeed: 2.5,
    attackRange: 100,
    color: '#800080',
    exp: 500
  }
};

class Enemy {
  /**
   * @param {string} type - 敌人类型：SOLDIER, ARCHER, BOSS
   * @param {number} x - 初始 x 坐标
   * @param {number} y - 初始 y 坐标
   */
  constructor(type = 'SOLDIER', x = 0, y = 0) {
    const config = EnemyType[type];
    if (!config) {
      throw new Error(`Invalid enemy type: ${type}`);
    }

    // 基础属性
    this.type = type;
    this.name = config.name;
    this.color = config.color;
    this.exp = config.exp;
    
    // 位置
    this.x = x;
    this.y = y;
    this.width = config.width;
    this.height = config.height;
    
    // 战斗属性
    this.maxHP = config.maxHP;
    this.currentHP = config.maxHP;
    this.attackDamage = config.attackDamage;
    this.moveSpeed = config.moveSpeed;
    this.attackRange = config.attackRange;
    
    // 状态机
    this.currentState = EnemyState.IDLE;
    this.stateTimer = 0;
    this.facing = -1; // 默认面向左
    
    // AI 参数
    this.detectionRange = 300;  // 检测范围
    this.attackCooldown = 0;
    this.attackCooldownTime = 1500; // ms
    
    // 巡逻参数
    this.patrolStart = { x: x - 100, y: y };
    this.patrolEnd = { x: x + 100, y: y };
    this.patrolDirection = 1;
    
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
    
    // 目标引用
    this.target = null;
  }

  /**
   * 更新敌人状态
   * @param {number} deltaTime - 帧间隔时间 (ms)
   * @param {Object} player - 玩家对象
   */
  update(deltaTime, player) {
    this.target = player;
    
    // 更新状态计时器
    if (this.stateTimer > 0) {
      this.stateTimer -= deltaTime;
      if (this.stateTimer <= 0 && this.currentState !== EnemyState.DEAD) {
        this._onStateEnd();
      }
    }
    
    // 更新攻击冷却
    if (this.attackCooldown > 0) {
      this.attackCooldown -= deltaTime;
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
    
    // 死亡状态不执行 AI
    if (this.currentState === EnemyState.DEAD) {
      return;
    }
    
    // 执行 AI 行为
    this._updateAI(deltaTime);
  }

  /**
   * 更新 AI 行为
   * @private
   */
  _updateAI(deltaTime) {
    if (!this.target || this.target.currentState === 'dead') {
      this._setState(EnemyState.IDLE);
      return;
    }
    
    const distance = this._getDistanceToTarget();
    
    switch (this.currentState) {
      case EnemyState.IDLE:
        // 检测玩家进入范围
        if (distance < this.detectionRange) {
          this._setState(EnemyState.CHASE);
        }
        break;
        
      case EnemyState.PATROL:
        this._updatePatrol();
        // 检测玩家进入范围
        if (distance < this.detectionRange) {
          this._setState(EnemyState.CHASE);
        }
        break;
        
      case EnemyState.CHASE:
        this._updateChase(distance);
        break;
        
      case EnemyState.ATTACK:
        // 攻击中保持面向目标
        this._faceTarget();
        break;
        
      case EnemyState.HURT:
        // 受伤时不移动
        break;
    }
  }

  /**
   * 更新巡逻行为
   * @private
   */
  _updatePatrol() {
    const currentX = this.x;
    
    // 到达巡逻点则改变方向
    if (this.patrolDirection === 1 && currentX >= this.patrolEnd.x) {
      this.patrolDirection = -1;
    } else if (this.patrolDirection === -1 && currentX <= this.patrolStart.x) {
      this.patrolDirection = 1;
    }
    
    // 移动
    this.x += this.patrolDirection * this.moveSpeed;
    this.facing = this.patrolDirection;
  }

  /**
   * 更新追击行为
   * @private
   */
  _updateChase(distance) {
    if (!this.target) return;
    
    // 面向目标
    this._faceTarget();
    
    // 在攻击范围内则攻击
    if (distance <= this.attackRange && this.attackCooldown <= 0) {
      this._setState(EnemyState.ATTACK);
      return;
    }
    
    // 追击玩家
    const dx = this.target.x - this.x;
    const dy = this.target.y - this.y;
    
    // 归一化并移动
    const length = Math.sqrt(dx * dx + dy * dy);
    if (length > 0) {
      this.x += (dx / length) * this.moveSpeed;
      this.y += (dy / length) * this.moveSpeed;
    }
  }

  /**
   * 攻击
   * @returns {boolean} 是否成功攻击
   */
  attack() {
    if (this.currentState === EnemyState.DEAD || 
        this.currentState === EnemyState.HURT) {
      return false;
    }
    
    if (this.attackCooldown > 0) {
      return false;
    }
    
    this._setState(EnemyState.ATTACK);
    this.attackCooldown = this.attackCooldownTime;
    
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
   * 受到伤害
   * @param {number} damage - 伤害值
   * @param {number} knockbackX - 击退 x 方向
   * @param {number} knockbackY - 击退 y 方向
   */
  takeDamage(damage, knockbackX = 0, knockbackY = 0) {
    if (this.currentState === EnemyState.DEAD || this.invincible) {
      return;
    }
    
    this.currentHP = Math.max(0, this.currentHP - damage);
    
    // 击退效果
    this.x += knockbackX;
    this.y += knockbackY;
    
    // 设置受伤状态
    this._setState(EnemyState.HURT);
    this.invincible = true;
    this.invincibleTimer = 500; // 0.5 秒无敌时间
    
    // 检查死亡
    if (this.currentHP <= 0) {
      this._setState(EnemyState.DEAD);
    }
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
   * 获取敌人信息
   */
  getInfo() {
    return {
      name: this.name,
      type: this.type,
      hp: `${this.currentHP}/${this.maxHP}`,
      state: this.currentState,
      position: { x: this.x, y: this.y },
      exp: this.exp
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
      case EnemyState.ATTACK:
        this.stateTimer = 600;
        break;
      case EnemyState.HURT:
        this.stateTimer = 500;
        break;
      case EnemyState.DEAD:
        this.stateTimer = 0;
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
      case EnemyState.ATTACK:
        this.clearAttackBox();
        if (this.target && this._getDistanceToTarget() < this.detectionRange) {
          this._setState(EnemyState.CHASE);
        } else {
          this._setState(EnemyState.IDLE);
        }
        break;
      case EnemyState.HURT:
        if (this.target && this._getDistanceToTarget() < this.detectionRange) {
          this._setState(EnemyState.CHASE);
        } else {
          this._setState(EnemyState.IDLE);
        }
        break;
    }
  }

  /**
   * 面向目标
   * @private
   */
  _faceTarget() {
    if (!this.target) return;
    
    if (this.target.x > this.x) {
      this.facing = 1;
    } else {
      this.facing = -1;
    }
  }

  /**
   * 获取到目标的距离
   * @private
   */
  _getDistanceToTarget() {
    if (!this.target) return Infinity;
    
    const dx = this.target.x - this.x;
    const dy = this.target.y - this.y;
    return Math.sqrt(dx * dx + dy * dy);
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
module.exports = { Enemy, EnemyState, EnemyType };
