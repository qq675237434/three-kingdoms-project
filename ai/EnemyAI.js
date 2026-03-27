/**
 * 三国战记 - 敌人 AI 系统
 * 使用状态机模式 + 简单行为树实现敌人 AI 逻辑
 */

// ==================== 状态枚举 ====================
const EnemyState = {
  PATROL: 'patrol',      // 巡逻状态
  CHASE: 'chase',        // 追击状态
  ATTACK: 'attack',      // 攻击状态
  HIT: 'hit',           // 受击状态
  IDLE: 'idle'          // 空闲状态
};

// ==================== 敌人类型枚举 ====================
const EnemyType = {
  SOLDIER: 'soldier',    // 小兵
  ARCHER: 'archer',      // 弓箭手
  BOSS: 'boss'          // BOSS
};

// ==================== 行为树节点基类 ====================
class BehaviorNode {
  constructor(name) {
    this.name = name;
  }

  execute(enemy, player, deltaTime) {
    throw new Error('BehaviorNode.execute() must be implemented by subclasses');
  }
}

// ==================== 条件节点 ====================
class ConditionNode extends BehaviorNode {
  constructor(name, conditionFn) {
    super(name);
    this.conditionFn = conditionFn;
  }

  execute(enemy, player, deltaTime) {
    return this.conditionFn(enemy, player, deltaTime);
  }
}

// ==================== 动作节点 ====================
class ActionNode extends BehaviorNode {
  constructor(name, actionFn) {
    super(name);
    this.actionFn = actionFn;
  }

  execute(enemy, player, deltaTime) {
    return this.actionFn(enemy, player, deltaTime);
  }
}

// ==================== 选择节点（OR） ====================
class SelectorNode extends BehaviorNode {
  constructor(name, children) {
    super(name);
    this.children = children;
  }

  execute(enemy, player, deltaTime) {
    for (const child of this.children) {
      const result = child.execute(enemy, player, deltaTime);
      if (result) {
        return result;
      }
    }
    return null;
  }
}

// ==================== 序列节点（AND） ====================
class SequenceNode extends BehaviorNode {
  constructor(name, children) {
    super(name);
    this.children = children;
  }

  execute(enemy, player, deltaTime) {
    for (const child of this.children) {
      const result = child.execute(enemy, player, deltaTime);
      if (!result) {
        return null;
      }
    }
    return true;
  }
}

// ==================== 敌人 AI 基类 ====================
class EnemyAI {
  constructor(config = {}) {
    // 基础属性
    this.type = config.type || EnemyType.SOLDIER;
    this.position = config.position || { x: 0, y: 0 };
    this.velocity = { x: 0, y: 0 };
    
    // 状态相关
    this.currentState = EnemyState.IDLE;
    this.previousState = null;
    
    // 配置参数
    this.patrolSpeed = config.patrolSpeed || 50;
    this.chaseSpeed = config.chaseSpeed || 100;
    this.attackRange = config.attackRange || 80;
    this.detectionRange = config.detectionRange || 200;
    this.patrolPoints = config.patrolPoints || [];
    this.currentPatrolIndex = 0;
    
    // 战斗属性
    this.health = config.health || 100;
    this.maxHealth = config.health || 100;
    this.attackDamage = config.attackDamage || 10;
    this.attackCooldown = 0;
    this.attackInterval = config.attackInterval || 1000;
    
    // 受击状态
    this.hitDuration = 0;
    this.hitMaxDuration = config.hitDuration || 500;
    this.knockbackForce = config.knockbackForce || 150;
    
    // 行为树
    this.behaviorTree = this.buildBehaviorTree();
    
    // 计时器
    this.stateTimer = 0;
    this.patrolWaitTime = 0;
  }

  /**
   * 构建行为树
   */
  buildBehaviorTree() {
    // 高优先级：受击状态
    const hitCheck = new SelectorNode('HitCheck', [
      new SequenceNode('IsHit', [
        new ConditionNode('CheckHit', (enemy) => enemy.currentState === EnemyState.HIT),
        new ActionNode('HandleHit', (enemy, player, dt) => this.handleHit(enemy, dt))
      ]),
      
      // 中优先级：攻击状态
      new SequenceNode('AttackCheck', [
        new ConditionNode('InRange', (enemy, player) => this.isInAttackRange(enemy, player)),
        new ActionNode('Attack', (enemy, player, dt) => this.handleAttack(enemy, player, dt))
      ]),
      
      // 低优先级：追击状态
      new SequenceNode('ChaseCheck', [
        new ConditionNode('CanDetect', (enemy, player) => this.canDetectPlayer(enemy, player)),
        new ActionNode('Chase', (enemy, player, dt) => this.handleChase(enemy, player, dt))
      ]),
      
      // 默认：巡逻状态
      new ActionNode('Patrol', (enemy, player, dt) => this.handlePatrol(enemy, dt))
    ]);

    return hitCheck;
  }

  /**
   * 计算两点距离
   */
  distance(pos1, pos2) {
    const dx = pos2.x - pos1.x;
    const dy = pos2.y - pos1.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * 检测是否能发现玩家
   */
  canDetectPlayer(enemy, player) {
    const dist = this.distance(enemy.position, player.position);
    return dist <= enemy.detectionRange && dist > enemy.attackRange;
  }

  /**
   * 检测是否在攻击范围内
   */
  isInAttackRange(enemy, player) {
    const dist = this.distance(enemy.position, player.position);
    return dist <= enemy.attackRange;
  }

  /**
   * 处理受击状态
   */
  handleHit(enemy, deltaTime) {
    enemy.hitDuration += deltaTime;
    
    // 击退效果
    const knockbackX = this.velocity.x * enemy.knockbackForce;
    const knockbackY = this.velocity.y * enemy.knockbackForce;
    
    enemy.position.x -= knockbackX * deltaTime;
    enemy.position.y -= knockbackY * deltaTime;
    
    // 受击结束
    if (enemy.hitDuration >= enemy.hitMaxDuration) {
      enemy.hitDuration = 0;
      enemy.currentState = EnemyState.IDLE;
    }
    
    return true;
  }

  /**
   * 处理攻击状态
   */
  handleAttack(enemy, player, deltaTime) {
    enemy.stateTimer += deltaTime;
    
    // 攻击冷却
    if (enemy.attackCooldown > 0) {
      enemy.attackCooldown -= deltaTime;
      return true;
    }
    
    // 执行攻击
    if (enemy.stateTimer >= enemy.attackInterval) {
      this.performAttack(enemy, player);
      enemy.stateTimer = 0;
      enemy.attackCooldown = enemy.attackInterval;
    }
    
    return true;
  }

  /**
   * 执行攻击（子类可重写）
   */
  performAttack(enemy, player) {
    console.log(`${enemy.type} 发动攻击，造成 ${enemy.attackDamage} 点伤害`);
    // 这里应该调用游戏的伤害系统
    // game.damageSystem.dealDamage(player, enemy.attackDamage);
  }

  /**
   * 处理追击状态
   */
  handleChase(enemy, player, deltaTime) {
    const dx = player.position.x - enemy.position.x;
    const dy = player.position.y - enemy.position.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    if (dist > 0) {
      // 归一化方向向量
      const dirX = dx / dist;
      const dirY = dy / dist;
      
      // 移动到玩家位置
      enemy.velocity.x = dirX * enemy.chaseSpeed;
      enemy.velocity.y = dirY * enemy.chaseSpeed;
      
      enemy.position.x += dirX * enemy.chaseSpeed * deltaTime;
      enemy.position.y += dirY * enemy.chaseSpeed * deltaTime;
    }
    
    return true;
  }

  /**
   * 处理巡逻状态
   */
  handlePatrol(enemy, deltaTime) {
    if (enemy.patrolPoints.length === 0) {
      // 没有巡逻点，保持空闲
      enemy.currentState = EnemyState.IDLE;
      enemy.velocity.x = 0;
      enemy.velocity.y = 0;
      return true;
    }
    
    const targetPoint = enemy.patrolPoints[enemy.currentPatrolIndex];
    const dist = this.distance(enemy.position, targetPoint);
    
    if (dist < 10) {
      // 到达巡逻点，等待或切换到下一个点
      enemy.patrolWaitTime += deltaTime;
      if (enemy.patrolWaitTime >= 2000) { // 等待 2 秒
        enemy.patrolWaitTime = 0;
        enemy.currentPatrolIndex = (enemy.currentPatrolIndex + 1) % enemy.patrolPoints.length;
      }
      enemy.velocity.x = 0;
      enemy.velocity.y = 0;
    } else {
      // 移动到巡逻点
      const dx = targetPoint.x - enemy.position.x;
      const dy = targetPoint.y - enemy.position.y;
      const dirX = dx / dist;
      const dirY = dy / dist;
      
      enemy.velocity.x = dirX * enemy.patrolSpeed;
      enemy.velocity.y = dirY * enemy.patrolSpeed;
      
      enemy.position.x += dirX * enemy.patrolSpeed * deltaTime;
      enemy.position.y += dirY * enemy.patrolSpeed * deltaTime;
    }
    
    return true;
  }

  /**
   * 受到攻击
   */
  takeDamage(damage, knockbackDir = null) {
    this.health -= damage;
    this.currentState = EnemyState.HIT;
    this.hitDuration = 0;
    
    // 设置击退方向
    if (knockbackDir) {
      this.velocity.x = knockbackDir.x;
      this.velocity.y = knockbackDir.y;
    }
    
    console.log(`${this.type} 受到 ${damage} 点伤害，剩余生命：${this.health}`);
    
    if (this.health <= 0) {
      this.onDeath();
    }
  }

  /**
   * 死亡回调（子类可重写）
   */
  onDeath() {
    console.log(`${this.type} 被击败了！`);
    // 这里应该调用游戏的死亡系统
    // game.enemySystem.removeEnemy(this);
  }

  /**
   * 更新 AI 状态
   */
  update(deltaTime, player) {
    // 保存之前的状态
    this.previousState = this.currentState;
    
    // 执行行为树
    this.behaviorTree.execute(this, player, deltaTime);
    
    // 边界检查（防止走出地图）
    this.checkBounds();
  }

  /**
   * 边界检查
   */
  checkBounds() {
    // 子类可实现具体的边界逻辑
    const mapBounds = { minX: 0, maxX: 800, minY: 0, maxY: 600 };
    this.position.x = Math.max(mapBounds.minX, Math.min(mapBounds.maxX, this.position.x));
    this.position.y = Math.max(mapBounds.minY, Math.min(mapBounds.maxY, this.position.y));
  }

  /**
   * 获取当前状态
   */
  getState() {
    return this.currentState;
  }

  /**
   * 设置状态
   */
  setState(state) {
    this.currentState = state;
  }
}

// ==================== 小兵 AI ====================
class SoldierAI extends EnemyAI {
  constructor(config = {}) {
    super({
      type: EnemyType.SOLDIER,
      health: config.health || 50,
      attackDamage: config.attackDamage || 15,
      attackRange: config.attackRange || 60,
      detectionRange: config.detectionRange || 150,
      patrolSpeed: config.patrolSpeed || 40,
      chaseSpeed: config.chaseSpeed || 80,
      ...config
    });
  }

  performAttack(enemy, player) {
    console.log(`⚔️ 小兵挥刀攻击！造成 ${enemy.attackDamage} 点伤害`);
    // 小兵攻击逻辑：简单的近战攻击
  }

  onDeath() {
    console.log(`💀 小兵倒下了！`);
  }
}

// ==================== 弓箭手 AI ====================
class ArcherAI extends EnemyAI {
  constructor(config = {}) {
    super({
      type: EnemyType.ARCHER,
      health: config.health || 40,
      attackDamage: config.attackDamage || 12,
      attackRange: config.attackRange || 300,  // 远程攻击范围
      detectionRange: config.detectionRange || 350,
      patrolSpeed: config.patrolSpeed || 35,
      chaseSpeed: config.chaseSpeed || 60,
      attackInterval: config.attackInterval || 1500,  // 射击间隔
      ...config
    });
    
    // 弓箭手希望保持的距离
    this.preferredDistance = 200;
  }

  buildBehaviorTree() {
    // 弓箭手的行为树：优先保持距离
    const archerTree = new SelectorNode('ArcherBehavior', [
      // 受击状态
      new SequenceNode('IsHit', [
        new ConditionNode('CheckHit', (enemy) => enemy.currentState === EnemyState.HIT),
        new ActionNode('HandleHit', (enemy, player, dt) => this.handleHit(enemy, dt))
      ]),
      
      // 攻击状态（保持距离）
      new SequenceNode('AttackCheck', [
        new ConditionNode('InRange', (enemy, player) => this.canDetectPlayer(enemy, player)),
        new ActionNode('Attack', (enemy, player, dt) => this.handleArcherAttack(enemy, player, dt))
      ]),
      
      // 距离太近时后退
      new SequenceNode('TooClose', [
        new ConditionNode('CheckDistance', (enemy, player) => {
          const dist = this.distance(enemy.position, player.position);
          return dist < 100;
        }),
        new ActionNode('Retreat', (enemy, player, dt) => this.handleRetreat(enemy, player, dt))
      ]),
      
      // 追击（保持安全距离）
      new SequenceNode('ChaseCheck', [
        new ConditionNode('CanDetect', (enemy, player) => this.canDetectPlayer(enemy, player)),
        new ActionNode('Chase', (enemy, player, dt) => this.handleArcherChase(enemy, player, dt))
      ]),
      
      // 巡逻
      new ActionNode('Patrol', (enemy, player, dt) => this.handlePatrol(enemy, dt))
    ]);

    return archerTree;
  }

  handleArcherAttack(enemy, player, deltaTime) {
    enemy.stateTimer += deltaTime;
    
    if (enemy.attackCooldown > 0) {
      enemy.attackCooldown -= deltaTime;
      return true;
    }
    
    if (enemy.stateTimer >= enemy.attackInterval) {
      this.performAttack(enemy, player);
      enemy.stateTimer = 0;
      enemy.attackCooldown = enemy.attackInterval;
    }
    
    return true;
  }

  handleArcherChase(enemy, player, deltaTime) {
    const dist = this.distance(enemy.position, player.position);
    
    // 如果距离合适，不需要移动
    if (Math.abs(dist - enemy.preferredDistance) < 50) {
      enemy.velocity.x = 0;
      enemy.velocity.y = 0;
      return true;
    }
    
    // 否则调整位置
    const dx = player.position.x - enemy.position.x;
    const dy = player.position.y - enemy.position.y;
    const dirX = dx / dist;
    const dirY = dy / dist;
    
    if (dist > enemy.preferredDistance) {
      // 距离太远，靠近一点
      enemy.position.x += dirX * enemy.chaseSpeed * deltaTime * 0.5;
      enemy.position.y += dirY * enemy.chaseSpeed * deltaTime * 0.5;
    } else {
      // 距离太近，后退
      enemy.position.x -= dirX * enemy.chaseSpeed * deltaTime * 0.5;
      enemy.position.y -= dirY * enemy.chaseSpeed * deltaTime * 0.5;
    }
    
    return true;
  }

  handleRetreat(enemy, player, deltaTime) {
    const dx = player.position.x - enemy.position.x;
    const dy = player.position.y - enemy.position.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    if (dist > 0) {
      const dirX = dx / dist;
      const dirY = dy / dist;
      
      // 快速后退
      enemy.position.x -= dirX * enemy.chaseSpeed * deltaTime * 1.5;
      enemy.position.y -= dirY * enemy.chaseSpeed * deltaTime * 1.5;
    }
    
    return true;
  }

  performAttack(enemy, player) {
    console.log(`🏹 弓箭手射箭！造成 ${enemy.attackDamage} 点伤害`);
    // 弓箭手攻击逻辑：远程射击
    // 可以添加抛物线计算等
  }

  onDeath() {
    console.log(`💀 弓箭手被击败了！`);
  }
}

// ==================== BOSS AI ====================
class BossAI extends EnemyAI {
  constructor(config = {}) {
    super({
      type: EnemyType.BOSS,
      health: config.health || 1000,
      attackDamage: config.attackDamage || 50,
      attackRange: config.attackRange || 100,
      detectionRange: config.detectionRange || 400,
      patrolSpeed: config.patrolSpeed || 30,
      chaseSpeed: config.chaseSpeed || 70,
      attackInterval: config.attackInterval || 2000,
      hitDuration: config.hitDuration || 300,
      ...config
    });
    
    // BOSS 特殊状态
    this.phase = 1;  // 阶段
    this.specialAttackCooldown = 0;
    this.specialAttackInterval = 10000;  // 10 秒一次特殊攻击
    this.angerLevel = 0;  // 愤怒值
  }

  buildBehaviorTree() {
    // BOSS 的复杂行为树
    const bossTree = new SelectorNode('BossBehavior', [
      // 受击状态
      new SequenceNode('IsHit', [
        new ConditionNode('CheckHit', (enemy) => enemy.currentState === EnemyState.HIT),
        new ActionNode('HandleHit', (enemy, player, dt) => this.handleBossHit(enemy, dt))
      ]),
      
      // 特殊攻击（高优先级）
      new SequenceNode('SpecialAttack', [
        new ConditionNode('CanSpecialAttack', (enemy) => this.canUseSpecialAttack(enemy)),
        new ActionNode('SpecialAttack', (enemy, player, dt) => this.performSpecialAttack(enemy, player, dt))
      ]),
      
      // 普通攻击
      new SequenceNode('AttackCheck', [
        new ConditionNode('InRange', (enemy, player) => this.isInAttackRange(enemy, player)),
        new ActionNode('Attack', (enemy, player, dt) => this.handleBossAttack(enemy, player, dt))
      ]),
      
      // 追击
      new SequenceNode('ChaseCheck', [
        new ConditionNode('CanDetect', (enemy, player) => this.canDetectPlayer(enemy, player)),
        new ActionNode('Chase', (enemy, player, dt) => this.handleBossChase(enemy, player, dt))
      ]),
      
      // 巡逻
      new ActionNode('Patrol', (enemy, player, dt) => this.handleBossPatrol(enemy, dt))
    ]);

    return bossTree;
  }

  canUseSpecialAttack(enemy) {
    return enemy.specialAttackCooldown <= 0;
  }

  handleBossHit(enemy, deltaTime) {
    enemy.hitDuration += deltaTime;
    
    // BOSS 受击时增加愤怒值
    enemy.angerLevel = Math.min(100, enemy.angerLevel + 5);
    
    const knockbackX = this.velocity.x * enemy.knockbackForce * 0.5;  // BOSS 击退减弱
    const knockbackY = this.velocity.y * enemy.knockbackForce * 0.5;
    
    enemy.position.x -= knockbackX * deltaTime;
    enemy.position.y -= knockbackY * deltaTime;
    
    if (enemy.hitDuration >= enemy.hitMaxDuration) {
      enemy.hitDuration = 0;
      enemy.currentState = EnemyState.IDLE;
    }
    
    return true;
  }

  handleBossAttack(enemy, player, deltaTime) {
    enemy.stateTimer += deltaTime;
    
    if (enemy.attackCooldown > 0) {
      enemy.attackCooldown -= deltaTime;
      return true;
    }
    
    if (enemy.stateTimer >= enemy.attackInterval) {
      this.performAttack(enemy, player);
      enemy.stateTimer = 0;
      enemy.attackCooldown = enemy.attackInterval * (1 - enemy.angerLevel / 200);  // 愤怒时攻击更快
    }
    
    return true;
  }

  handleBossChase(enemy, player, deltaTime) {
    const dx = player.position.x - enemy.position.x;
    const dy = player.position.y - enemy.position.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    if (dist > 0) {
      const dirX = dx / dist;
      const dirY = dy / dist;
      
      // BOSS 追击速度随愤怒值提升
      const speedMultiplier = 1 + enemy.angerLevel / 100;
      
      enemy.position.x += dirX * enemy.chaseSpeed * speedMultiplier * deltaTime;
      enemy.position.y += dirY * enemy.chaseSpeed * speedMultiplier * deltaTime;
    }
    
    return true;
  }

  handleBossPatrol(enemy, deltaTime) {
    // BOSS 巡逻范围更大，移动更慢
    if (enemy.patrolPoints.length === 0) {
      enemy.currentState = EnemyState.IDLE;
      enemy.velocity.x = 0;
      enemy.velocity.y = 0;
      return true;
    }
    
    const targetPoint = enemy.patrolPoints[enemy.currentPatrolIndex];
    const dist = this.distance(enemy.position, targetPoint);
    
    if (dist < 20) {
      enemy.patrolWaitTime += deltaTime;
      if (enemy.patrolWaitTime >= 3000) {
        enemy.patrolWaitTime = 0;
        enemy.currentPatrolIndex = (enemy.currentPatrolIndex + 1) % enemy.patrolPoints.length;
      }
      enemy.velocity.x = 0;
      enemy.velocity.y = 0;
    } else {
      const dx = targetPoint.x - enemy.position.x;
      const dy = targetPoint.y - enemy.position.y;
      const dirX = dx / dist;
      const dirY = dy / dist;
      
      enemy.velocity.x = dirX * enemy.patrolSpeed;
      enemy.velocity.y = dirY * enemy.patrolSpeed;
      
      enemy.position.x += dirX * enemy.patrolSpeed * deltaTime;
      enemy.position.y += dirY * enemy.patrolSpeed * deltaTime;
    }
    
    return true;
  }

  performSpecialAttack(enemy, player, deltaTime) {
    enemy.specialAttackCooldown = enemy.specialAttackInterval;
    
    // 根据愤怒值选择特殊攻击
    const attackType = enemy.angerLevel > 50 ? 'rage' : 'normal';
    
    console.log(`🔥 BOSS 发动特殊攻击！类型：${attackType}, 愤怒值：${enemy.angerLevel}`);
    
    // 特殊攻击逻辑
    // - 普通：范围攻击
    // - 愤怒：多段攻击 + 击退
    
    // 重置愤怒值
    enemy.angerLevel = Math.max(0, enemy.angerLevel - 30);
  }

  performAttack(enemy, player) {
    const damage = enemy.attackDamage * (1 + enemy.angerLevel / 100);
    console.log(`👹 BOSS 重击！造成 ${damage.toFixed(1)} 点伤害（愤怒值：${enemy.angerLevel}）`);
  }

  update(deltaTime, player) {
    // 更新特殊攻击冷却
    if (this.specialAttackCooldown > 0) {
      this.specialAttackCooldown -= deltaTime;
    }
    
    // 检查阶段转换
    this.checkPhaseTransition();
    
    super.update(deltaTime, player);
  }

  checkPhaseTransition() {
    const healthPercent = this.health / this.maxHealth;
    
    if (healthPercent < 0.3 && this.phase === 1) {
      this.phase = 2;
      console.log(`⚠️ BOSS 进入第二阶段！攻击力和速度提升！`);
      this.attackDamage *= 1.3;
      this.chaseSpeed *= 1.2;
    } else if (healthPercent < 0.6 && this.phase === 0) {
      this.phase = 1;
      console.log(`⚠️ BOSS 进入第二阶段！`);
    }
  }

  onDeath() {
    console.log(`👑 BOSS 被击败了！恭喜通关！`);
    // 触发通关逻辑
    // game.levelSystem.completeLevel();
  }
}

// ==================== AI 管理器 ====================
class EnemyAIManager {
  constructor() {
    this.enemies = [];
  }

  /**
   * 创建敌人
   */
  createEnemy(type, config) {
    let enemy;
    
    switch (type) {
      case EnemyType.SOLDIER:
        enemy = new SoldierAI(config);
        break;
      case EnemyType.ARCHER:
        enemy = new ArcherAI(config);
        break;
      case EnemyType.BOSS:
        enemy = new BossAI(config);
        break;
      default:
        enemy = new SoldierAI(config);
    }
    
    this.enemies.push(enemy);
    return enemy;
  }

  /**
   * 更新所有敌人 AI
   */
  updateAll(deltaTime, player) {
    for (const enemy of this.enemies) {
      enemy.update(deltaTime, player);
    }
  }

  /**
   * 移除敌人
   */
  removeEnemy(enemy) {
    const index = this.enemies.indexOf(enemy);
    if (index > -1) {
      this.enemies.splice(index, 1);
    }
  }

  /**
   * 获取所有敌人
   */
  getAllEnemies() {
    return this.enemies;
  }

  /**
   * 清除所有敌人
   */
  clear() {
    this.enemies = [];
  }
}

// ==================== 导出 ====================
export {
  EnemyState,
  EnemyType,
  EnemyAI,
  SoldierAI,
  ArcherAI,
  BossAI,
  EnemyAIManager,
  BehaviorNode,
  ConditionNode,
  ActionNode,
  SelectorNode,
  SequenceNode
};

// ==================== 使用示例 ====================
/*
// 创建 AI 管理器
const aiManager = new EnemyAIManager();

// 创建巡逻点
const patrolPoints = [
  { x: 100, y: 300 },
  { x: 300, y: 300 },
  { x: 300, y: 100 },
  { x: 100, y: 100 }
];

// 创建小兵
const soldier = aiManager.createEnemy(EnemyType.SOLDIER, {
  position: { x: 200, y: 300 },
  patrolPoints: patrolPoints,
  health: 50,
  attackDamage: 15
});

// 创建弓箭手
const archer = aiManager.createEnemy(EnemyType.ARCHER, {
  position: { x: 400, y: 200 },
  patrolPoints: [{ x: 400, y: 200 }, { x: 500, y: 200 }],
  health: 40,
  attackDamage: 12
});

// 创建 BOSS
const boss = aiManager.createEnemy(EnemyType.BOSS, {
  position: { x: 400, y: 300 },
  patrolPoints: [{ x: 300, y: 300 }, { x: 500, y: 300 }],
  health: 1000,
  attackDamage: 50
});

// 游戏循环中更新
function gameLoop(deltaTime) {
  const player = { position: { x: 250, y: 300 } };
  aiManager.updateAll(deltaTime, player);
}

// 敌人受到攻击
soldier.takeDamage(10, { x: 1, y: 0 });
*/
