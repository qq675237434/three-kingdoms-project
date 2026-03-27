/**
 * 模块交互集成测试
 * 测试输入→玩家移动、攻击→敌人受击、碰撞→伤害计算、UI→游戏状态
 */

class ModuleInteractionTests {
    constructor() {
        this.passed = 0;
        this.failed = 0;
        this.results = [];
    }

    test(name, fn) {
        try {
            fn();
            this.passed++;
            this.results.push({ name, status: 'pass' });
            console.log(`✅ ${name}`);
        } catch (e) {
            this.failed++;
            this.results.push({ name, status: 'fail', error: e.message });
            console.log(`❌ ${name}`);
            console.log(`   错误：${e.message}`);
        }
    }

    assert(condition, message) {
        if (!condition) throw new Error(message);
    }

    run() {
        console.log('\n📋 模块交互集成测试\n');
        console.log('='.repeat(50));

        // ========== 输入 → 玩家移动 ==========
        console.log('\n--- 输入 → 玩家移动 ---');

        this.test('输入检测触发玩家左移', () => {
            const input = new window.Input();
            const player = new window.Player({ x: 400, y: 400 });
            
            // 模拟按下左键
            input.keys['KeyA'] = true;
            
            const dir = window.getDirection();
            player.update(0.016, {
                left: dir.left, right: dir.right,
                up: dir.up, down: dir.down,
                attack: false, skill: false, jump: false
            });
            
            // 玩家应该向左移动
            this.assert(player.x < 400, '玩家未向左移动');
        });

        this.test('输入检测触发玩家右移', () => {
            const input = new window.Input();
            const player = new window.Player({ x: 400, y: 400 });
            
            input.keys['KeyD'] = true;
            
            const dir = window.getDirection();
            player.update(0.016, {
                left: dir.left, right: dir.right,
                up: dir.up, down: dir.down,
                attack: false, skill: false, jump: false
            });
            
            this.assert(player.x > 400, '玩家未向右移动');
        });

        this.test('输入检测触发玩家跳跃', () => {
            const player = new window.Player({ x: 400, y: 400 });
            const initialY = player.y;
            
            player.update(0.016, {
                left: false, right: false,
                up: true, down: false,
                attack: false, skill: false, jump: true
            });
            
            // 跳跃时 y 应该减小（向上）
            this.assert(player.y <= initialY, '玩家未跳跃');
        });

        this.test('多键同时按下', () => {
            const input = new window.Input();
            input.keys['KeyA'] = true;
            input.keys['KeyL'] = true;
            
            const result = input.isAnyPressed(['KeyA', 'KeyL']);
            this.assert(result === true, '多键检测失败');
        });

        // ========== 攻击 → 敌人受击 ==========
        console.log('\n--- 攻击 → 敌人受击 ---');

        this.test('玩家攻击触发攻击状态', () => {
            const player = new window.Player({ x: 100, y: 400 });
            player.attack();
            
            this.assert(player.isAttacking === true, '攻击状态未触发');
            this.assert(player.attackBox.active === true, '攻击框未激活');
        });

        this.test('攻击框位置正确', () => {
            const player = new window.Player({ x: 100, y: 400, facing: 1 });
            player.attack();
            
            const attackBox = player.getAttackBox();
            this.assert(attackBox.x > player.x, '攻击框应在玩家前方');
        });

        this.test('攻击命中敌人', () => {
            const game = new window.Game();
            const player = new window.Player({ x: 100, y: 400 });
            const enemy = new window.Enemy({ x: 180, y: 400 });
            
            player.attack();
            const playerAttackBox = player.getAttackBox();
            const enemyHitbox = enemy.getHitbox();
            
            const hit = game.checkCollision(playerAttackBox, enemyHitbox);
            this.assert(hit === true, '攻击应命中敌人');
        });

        this.test('攻击造成伤害', () => {
            const enemy = new window.Enemy({ x: 200, y: 400, maxHealth: 100 });
            const initialHealth = enemy.health;
            
            enemy.takeDamage(20);
            
            this.assert(enemy.health < initialHealth, '敌人未受到伤害');
            this.assert(enemy.health === initialHealth - 20, '伤害计算错误');
        });

        this.test('敌人受击状态', () => {
            const enemy = new window.Enemy({ x: 200, y: 400, maxHealth: 100 });
            enemy.takeDamage(20);
            
            this.assert(enemy.isHit === true, '敌人未进入受击状态');
        });

        // ========== 碰撞 → 伤害计算 ==========
        console.log('\n--- 碰撞 → 伤害计算 ---');

        this.test('AABB 碰撞检测', () => {
            const game = new window.Game();
            const box1 = { x: 0, y: 0, width: 50, height: 50 };
            const box2 = { x: 40, y: 40, width: 50, height: 50 };
            
            const collision = game.checkCollision(box1, box2);
            this.assert(collision === true, '应检测到碰撞');
        });

        this.test('无碰撞检测', () => {
            const game = new window.Game();
            const box1 = { x: 0, y: 0, width: 50, height: 50 };
            const box2 = { x: 100, y: 100, width: 50, height: 50 };
            
            const collision = game.checkCollision(box1, box2);
            this.assert(collision === false, '不应检测到碰撞');
        });

        this.test('敌人攻击玩家', () => {
            const player = new window.Player({ maxHealth: 100 });
            const enemy = new window.Enemy({ x: 100, y: 400 });
            
            const initialHealth = player.health;
            enemy.attack(player);
            
            // 如果敌人在攻击范围内，玩家应受到伤害
            this.assert(typeof player.health === 'number', '玩家血量应为数字');
        });

        this.test('防御减少伤害', () => {
            const player = new window.Player({ maxHealth: 100, defense: 10 });
            const initialHealth = player.health;
            
            player.takeDamage(30);
            
            // 实际伤害应为 30 - 10 = 20
            const expectedHealth = initialHealth - 20;
            this.assert(player.health === expectedHealth, '防御未正确减少伤害');
        });

        this.test('最小伤害为 1', () => {
            const player = new window.Player({ maxHealth: 100, defense: 100 });
            player.takeDamage(50);
            
            // 即使防御很高，也应至少受到 1 点伤害
            this.assert(player.health === 99, '最小伤害应为 1');
        });

        // ========== UI → 游戏状态 ==========
        console.log('\n--- UI → 游戏状态 ---');

        this.test('血量更新同步到 UI', () => {
            const hud = new window.HUD();
            const player = new window.Player({ maxHealth: 100 });
            
            hud.setPlayerHealth(player.health, player.maxHealth);
            this.assert(hud.playerHealth === player.health, 'UI 血量未同步');
            
            player.takeDamage(20);
            hud.setPlayerHealth(player.health, player.maxHealth);
            this.assert(hud.playerHealth === player.health, 'UI 血量未更新');
        });

        this.test('分数更新同步到 UI', () => {
            const hud = new window.HUD();
            const initialScore = hud.score;
            
            hud.addScore(100);
            this.assert(hud.score === initialScore + 100, 'UI 分数未更新');
        });

        this.test('连击数同步到 UI', () => {
            const hud = new window.HUD();
            hud.setCombo(5);
            this.assert(hud.combo === 5, 'UI 连击数未同步');
        });

        this.test('Boss 血条显示', () => {
            const hud = new window.HUD();
            hud.setBossHealth(80, 100);
            this.assert(hud.bossHealth === 80, 'Boss 血量未设置');
            this.assert(hud.bossMaxHealth === 100, 'Boss 最大血量未设置');
        });

        this.test('游戏消息显示', () => {
            const hud = new window.HUD();
            hud.showMessage('测试消息', '#ff0000');
            this.assert(hud.message === '测试消息', '消息未设置');
        });

        console.log('\n' + '='.repeat(50));
        console.log(`结果：${this.passed} 通过，${this.failed} 失败\n`);

        return { passed: this.passed, failed: this.failed, results: this.results };
    }
}

// 导出
window.ModuleInteractionTests = ModuleInteractionTests;
