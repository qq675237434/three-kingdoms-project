# 三国战记游戏 - 玩法系统

## 系统架构

本系统实现了三国战记游戏的核心玩法，包括玩家角色、敌人 AI 和技能系统。

## 文件结构

```
entities/
├── Player.js      # 玩家角色类
├── Enemy.js       # 敌人基础类
├── Skill.js       # 技能系统
├── index.js       # 入口文件和示例
└── README.md      # 文档
```

## 核心功能

### 1. Player.js - 玩家角色

**支持角色：**
- **关羽** - 青龙偃月刀，攻击范围大 (80)，攻击力 25，血量 1000
- **张飞** - 蛇矛，攻击力高 (35)，血量 1200，速度稍慢
- **赵云** - 枪，速度快 (6.5)，能量上限高 (120)

**状态机：**
```javascript
PlayerState = {
  IDLE: 'idle',      // 待机
  WALK: 'walk',      // 移动
  ATTACK: 'attack',  // 攻击
  HURT: 'hurt',      // 受伤
  DEAD: 'dead',      // 死亡
  SKILL: 'skill'     // 释放技能
}
```

**核心方法：**
- `move(dx, dy)` - 移动
- `attack()` - 普通攻击
- `useSpecialSkill(effect)` - 必杀技
- `useItem(item)` - 使用道具
- `takeDamage(damage, knockbackX, knockbackY)` - 受到伤害
- `checkCollision(other)` - 碰撞检测
- `checkAttackCollision(target)` - 攻击判定

### 2. Enemy.js - 敌人系统

**敌人类型：**
- **SOLDIER (士兵)** - 基础敌人，血量 200，伤害 15
- **ARCHER (弓箭手)** - 远程攻击，血量 150，攻击范围 200
- **BOSS** - 首领敌人，血量 2000，伤害 40

**AI 状态机：**
```javascript
EnemyState = {
  IDLE: 'idle',      // 待机
  PATROL: 'patrol',  // 巡逻
  CHASE: 'chase',    // 追击
  ATTACK: 'attack',  // 攻击
  HURT: 'hurt',      // 受伤
  DEAD: 'dead'       // 死亡
}
```

**AI 行为：**
- 巡逻：在指定范围内来回移动
- 检测：发现范围内玩家后进入追击状态
- 追击：追踪玩家位置
- 攻击：进入攻击范围后自动攻击

### 3. Skill.js - 技能系统

**技能类型：**
- **普通攻击** - 无消耗，短冷却
- **必杀技** - 消耗 30MP，长冷却，高伤害
- **道具** - 各种辅助效果

**角色专属技能：**

| 角色 | 普通攻击 | 必杀技 |
|------|---------|--------|
| 关羽 | 青龙斩 (25 伤害) | 狂龙出海 (150 伤害) |
| 张飞 | 蛇矛刺 (35 伤害) | 咆哮天下 (180 伤害) |
| 赵云 | 龙枪击 (28 伤害) | 七进七出 (120 伤害) |

**道具列表：**
- **金创药** - 恢复 300HP
- **魔力水** - 恢复 50MP
- **神行符** - 速度 +50%，持续 5 秒
- **战神符** - 攻击力 +50%，持续 5 秒
- **天书** - 无敌 3 秒

## 使用示例

### 创建玩家

```javascript
const { Player } = require('./entities/Player');

// 创建关羽角色
const player = new Player('GUANYU', 100, 200);

// 创建张飞角色
const zhangfei = new Player('ZHANGFEI', 150, 200);

// 创建赵云角色
const zhaoyun = new Player('ZHAOYUN', 200, 200);
```

### 创建敌人

```javascript
const { Enemy } = require('./entities/Enemy');

// 创建士兵
const soldier = new Enemy('SOLDIER', 300, 200);

// 创建弓箭手
const archer = new Enemy('ARCHER', 400, 200);

// 创建 Boss
const boss = new Enemy('BOSS', 600, 200);
```

### 技能系统

```javascript
const { SkillSystem } = require('./entities/Skill');

// 初始化技能系统
const skillSystem = new SkillSystem(player);

// 添加道具
skillSystem.addItem('HEALTH_POTION');
skillSystem.addItem('MP_POTION');

// 普通攻击
const enemies = [soldier, archer];
const attackResult = skillSystem.useNormalAttack(enemies);

// 必杀技
const specialResult = skillSystem.useSpecialSkill(enemies);

// 使用道具
const itemResult = skillSystem.useItem('HEALTH_POTION');
```

### 游戏循环

```javascript
// 游戏主循环示例
function gameLoop() {
  const deltaTime = 16; // ~60fps
  
  // 更新玩家
  player.update(deltaTime);
  
  // 更新敌人
  enemies.forEach(enemy => {
    enemy.update(deltaTime, player);
  });
  
  // 更新技能冷却
  skillSystem.update(deltaTime);
  
  // 碰撞检测
  enemies.forEach(enemy => {
    if (player.checkAttackCollision(enemy)) {
      enemy.takeDamage(player.attackDamage, player.facing * 50, -20);
    }
    
    if (enemy.checkAttackCollision(player)) {
      player.takeDamage(enemy.attackDamage, enemy.facing * 30, -10);
    }
  });
  
  requestAnimationFrame(gameLoop);
}

gameLoop();
```

## 碰撞检测

系统使用 **AABB (Axis-Aligned Bounding Box)** 碰撞检测算法：

```javascript
// 检测两个矩形是否相交
checkCollision(box1, box2) {
  return box1.x < box2.x + box2.width &&
         box1.x + box1.width > box2.x &&
         box1.y < box2.y + box2.height &&
         box1.y + box1.height > box2.y;
}
```

## 战斗系统特性

### 1. 血量/能量系统
- HP 归零时角色死亡
- MP 用于释放必杀技
- 支持血量和能量恢复

### 2. 状态机
- 每个状态有独立的持续时间
- 状态转换自动管理
- 受伤和死亡状态无法行动

### 3. 无敌时间
- 受伤后短暂无敌 (玩家 1 秒，敌人 0.5 秒)
- 防止连续受到伤害
- 道具可提供额外无敌时间

### 4. 击退效果
- 攻击可产生击退
- 击退方向和距离可配置
- 增强战斗打击感

### 5. 技能冷却
- 普通攻击：500ms
- 必杀技：3000ms
- 道具：5000-30000ms

## 运行测试

```bash
cd /root/.openclaw/workspace-codex
node entities/index.js
```

## 扩展开发

### 添加新角色

1. 在 `Player.js` 的 `CharacterConfig` 中添加配置
2. 在 `Skill.js` 的 `SkillConfig` 中添加技能

```javascript
// Player.js
CharacterConfig = {
  NEWCHAR: {
    name: '新角色',
    weapon: '武器名',
    attackRange: 70,
    attackDamage: 30,
    moveSpeed: 5,
    maxHP: 1000,
    maxMP: 100,
    color: '#FF0000'
  }
}

// Skill.js
SkillConfig = {
  NEWCHAR_NORMAL: {
    name: '普通攻击',
    damage: 30,
    range: 70,
    cooldown: 500,
    mpCost: 0
  },
  NEWCHAR_SPECIAL: {
    name: '必杀技',
    damage: 150,
    range: 100,
    cooldown: 3000,
    mpCost: 30
  }
}
```

### 添加新敌人

在 `Enemy.js` 的 `EnemyType` 中添加：

```javascript
EnemyType = {
  NEWENEMY: {
    name: '新敌人',
    width: 50,
    height: 80,
    maxHP: 300,
    attackDamage: 25,
    moveSpeed: 4,
    attackRange: 60,
    color: '#00FF00',
    exp: 20
  }
}
```

### 添加新道具

在 `Skill.js` 的 `ItemConfig` 中添加：

```javascript
ItemConfig = {
  NEW_ITEM: {
    name: '新道具',
    effect: 'heal',  // heal/recover/speed/attack/invincible
    value: 500,
    duration: 0,     // 持续效果需要设置
    cooldown: 10000,
    description: '道具描述'
  }
}
```

## 注意事项

1. **性能优化** - 大量敌人时建议实现对象池
2. **网络同步** - 多人游戏需要状态同步
3. **动画系统** - 可集成 Sprite 动画
4. **音效系统** - 攻击、受伤、技能音效
5. **粒子效果** - 技能特效、打击特效

## 技术栈

- ES6 Class 语法
- 状态机模式
- AABB 碰撞检测
- 组件化设计
- 模块化导出
