/**
 * 三国战记游戏 - 玩法系统示例
 * 演示玩家、敌人、技能系统的使用
 */

const { Player, PlayerState, CharacterConfig } = require('./Player');
const { Enemy, EnemyState, EnemyType } = require('./Enemy');
const { Skill, Item, SkillSystem, SkillType } = require('./Skill');

// ==================== 游戏示例 ====================

function gameExample() {
  console.log('=== 三国战记游戏系统示例 ===\n');
  
  // 1. 创建玩家角色（关羽）
  console.log('1. 创建玩家角色 - 关羽');
  const player = new Player('GUANYU', 100, 200);
  console.log(`   角色：${player.name}, 武器：${player.weapon}`);
  console.log(`   血量：${player.currentHP}/${player.maxHP}`);
  console.log(`   能量：${player.currentMP}/${player.maxMP}`);
  console.log(`   攻击力：${player.attackDamage}, 攻击范围：${player.attackRange}\n`);
  
  // 2. 创建敌人
  console.log('2. 创建敌人');
  const enemy1 = new Enemy('SOLDIER', 300, 200);
  const enemy2 = new Enemy('ARCHER', 400, 200);
  const boss = new Enemy('BOSS', 600, 200);
  
  console.log(`   敌人 1: ${enemy1.name}, 血量：${enemy1.currentHP}`);
  console.log(`   敌人 2: ${enemy2.name}, 血量：${enemy2.currentHP}`);
  console.log(`   Boss: ${boss.name}, 血量：${boss.currentHP}\n`);
  
  // 3. 创建技能系统
  console.log('3. 初始化技能系统');
  const skillSystem = new SkillSystem(player);
  skillSystem.addItem('HEALTH_POTION');
  skillSystem.addItem('MP_POTION');
  skillSystem.addItem('ATTACK_BOOST');
  
  console.log('   已学习技能:');
  skillSystem.getSkillsInfo().forEach(skill => {
    console.log(`   - ${skill.name} (${skill.description})`);
  });
  
  console.log('   道具栏:');
  skillSystem.getItemsInfo().forEach(item => {
    console.log(`   - ${item.name} (${item.description})`);
  });
  console.log();
  
  // 4. 模拟战斗
  console.log('4. 模拟战斗场景');
  const enemies = [enemy1, enemy2, boss];
  
  // 玩家移动
  console.log('\n   [玩家行动] 向右移动');
  player.move(50, 0);
  console.log(`   新位置：(${player.x}, ${player.y})`);
  
  // 普通攻击
  console.log('\n   [玩家行动] 普通攻击 - 青龙斩');
  const attackResult = skillSystem.useNormalAttack(enemies);
  if (attackResult.success) {
    console.log(`   攻击命中 ${attackResult.hitEnemies.length} 个敌人`);
    attackResult.hitEnemies.forEach(hit => {
      console.log(`   - ${hit.enemy.name} 受到 ${hit.damage} 点伤害，剩余 HP: ${hit.enemy.currentHP}`);
    });
  }
  
  // 敌人行动
  console.log('\n   [敌人行动] 敌人追击并攻击');
  const deltaTime = 100; // 100ms
  enemies.forEach(enemy => {
    enemy.update(deltaTime, player);
    if (enemy.currentState === EnemyState.ATTACK) {
      if (enemy.checkAttackCollision(player)) {
        player.takeDamage(enemy.attackDamage, enemy.facing * 30, -10);
        console.log(`   ${enemy.name} 攻击命中玩家，造成 ${enemy.attackDamage} 点伤害`);
      }
    }
  });
  
  console.log(`\n   玩家剩余血量：${player.currentHP}/${player.maxHP}`);
  
  // 使用必杀技
  console.log('\n   [玩家行动] 必杀技 - 狂龙出海');
  const specialResult = skillSystem.useSpecialSkill(enemies);
  if (specialResult.success) {
    console.log(`   必杀技命中 ${specialResult.hitEnemies.length} 个敌人`);
    specialResult.hitEnemies.forEach(hit => {
      console.log(`   - ${hit.enemy.name} 受到 ${hit.damage} 点伤害，剩余 HP: ${hit.enemy.currentHP}`);
    });
  }
  console.log(`   玩家剩余能量：${player.currentMP}/${player.maxMP}`);
  
  // 使用道具
  console.log('\n   [玩家行动] 使用金创药');
  const itemResult = skillSystem.useItem('HEALTH_POTION');
  if (itemResult.success) {
    console.log(`   ${itemResult.message}`);
    console.log(`   玩家血量：${player.currentHP}/${player.maxHP}`);
  }
  
  // 碰撞检测示例
  console.log('\n5. 碰撞检测示例');
  const testEnemy = new Enemy('SOLDIER', 150, 200);
  const isColliding = player.checkCollision(testEnemy);
  console.log(`   玩家与测试敌人是否碰撞：${isColliding}`);
  
  // 状态信息
  console.log('\n6. 角色状态信息');
  console.log('   玩家状态:', player.getInfo());
  console.log('   敌人状态:', enemy1.getInfo());
  
  console.log('\n=== 示例结束 ===');
}

// 运行示例
if (require.main === module) {
  gameExample();
}

// 导出所有类
module.exports = {
  Player,
  PlayerState,
  CharacterConfig,
  Enemy,
  EnemyState,
  EnemyType,
  Skill,
  Item,
  SkillSystem,
  SkillType
};
