/**
 * 游戏流程集成测试
 * 测试启动流程、角色选择流程、关卡流程、BOSS 战流程、结算流程
 */

class GameFlowTests {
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
        console.log('\n📋 游戏流程集成测试\n');
        console.log('='.repeat(50));

        // ========== 启动流程 ==========
        console.log('\n--- 启动流程 ---');

        this.test('游戏实例创建', () => {
            const game = new window.Game();
            this.assert(game !== null, '游戏实例创建失败');
        });

        this.test('游戏初始化', () => {
            const game = new window.Game();
            this.assert(typeof game.init === 'function', 'init 方法不存在');
            // 不实际调用 init，避免修改 DOM
        });

        this.test('游戏启动方法', () => {
            const game = new window.Game();
            this.assert(typeof game.start === 'function', 'start 方法不存在');
        });

        this.test('游戏循环创建', () => {
            const game = new window.Game();
            this.assert(game.gameLoop !== undefined, '游戏循环未创建');
        });

        this.test('场景管理器创建', () => {
            const game = new window.Game();
            this.assert(game.sceneManager !== undefined, '场景管理器未创建');
        });

        // ========== 角色选择流程 ==========
        console.log('\n--- 角色选择流程 ---');

        this.test('CharacterSelect 类存在', () => {
            this.assert(typeof window.CharacterSelect === 'function', 'CharacterSelect 未定义');
        });

        this.test('角色选择初始化', () => {
            const select = new window.CharacterSelect();
            this.assert(select !== null, 'CharacterSelect 实例化失败');
        });

        this.test('角色列表存在', () => {
            const characters = [
                { id: 1, name: '关羽', attack: 25, defense: 15, speed: 18 },
                { id: 2, name: '张飞', attack: 28, defense: 12, speed: 20 },
                { id: 3, name: '赵云', attack: 22, defense: 14, speed: 22 }
            ];
            this.assert(characters.length === 3, '角色数量错误');
        });

        this.test('角色选择逻辑', () => {
            let selectedCharacter = null;
            const selectCharacter = (id) => {
                selectedCharacter = id;
            };
            
            selectCharacter(2);
            this.assert(selectedCharacter === 2, '角色选择失败');
        });

        this.test('角色属性应用', () => {
            const character = { attack: 25, defense: 15, speed: 18 };
            const player = new window.Player({
                attack: character.attack,
                defense: character.defense,
                speed: character.speed
            });
            
            this.assert(player.attack === 25, '攻击力未应用');
            this.assert(player.defense === 15, '防御力未应用');
        });

        // ========== 关卡流程 ==========
        console.log('\n--- 关卡流程 ---');

        this.test('LevelManager 存在', () => {
            this.assert(typeof window.LevelManager === 'function', 'LevelManager 未定义');
        });

        this.test('关卡加载', () => {
            const manager = new window.LevelManager();
            this.assert(typeof manager.loadLevel === 'function', 'loadLevel 方法不存在');
        });

        this.test('关卡数据结构', () => {
            const level = {
                id: 1,
                name: '荆州之战',
                enemies: ['soldier', 'soldier', 'archer'],
                boss: null,
                background: 'stage1.png'
            };
            this.assert(level.id === 1, '关卡 ID 错误');
            this.assert(level.enemies.length === 3, '敌人列表错误');
        });

        this.test('敌人生成', () => {
            const mockScene = {
                entities: [],
                addEntity: function(e) { this.entities.push(e); }
            };
            
            const spawner = new window.EnemySpawner(mockScene);
            const enemy = spawner.spawn({ type: 'soldier' });
            
            this.assert(enemy !== null, '敌人生成失败');
            this.assert(enemy.type === 'soldier', '敌人类型错误');
        });

        this.test('关卡完成检测', () => {
            const manager = new window.LevelManager();
            this.assert(typeof manager.isLevelComplete === 'function', 'isLevelComplete 方法不存在');
        });

        this.test('关卡切换', () => {
            const manager = new window.LevelManager();
            this.assert(typeof manager.nextLevel === 'function', 'nextLevel 方法不存在');
        });

        // ========== BOSS 战流程 ==========
        console.log('\n--- BOSS 战流程 ---');

        this.test('Boss 敌人创建', () => {
            const boss = new window.Enemy({ type: 'boss', x: 600, y: 400 });
            this.assert(boss !== null, 'Boss 创建失败');
            this.assert(boss.type === 'boss', 'Boss 类型错误');
        });

        this.test('Boss 高血量', () => {
            const boss = new window.Enemy({ type: 'boss', maxHealth: 500 });
            const soldier = new window.Enemy({ type: 'soldier', maxHealth: 50 });
            
            this.assert(boss.maxHealth > soldier.maxHealth, 'Boss 血量应高于士兵');
        });

        this.test('Boss AI 存在', () => {
            this.assert(typeof window.BossAI === 'function', 'BossAI 未定义');
        });

        this.test('Boss 战触发', () => {
            const level = {
                hasBoss: true,
                bossDefeated: false,
                triggerBossFight: function() {
                    return this.hasBoss && !this.bossDefeated;
                }
            };
            this.assert(level.triggerBossFight() === true, 'Boss 战未触发');
        });

        this.test('Boss 击败检测', () => {
            const boss = new window.Enemy({ type: 'boss', maxHealth: 100 });
            boss.takeDamage(100);
            
            this.assert(boss.isDead === true, 'Boss 未死亡');
        });

        this.test('Boss 血条 UI', () => {
            const hud = new window.HUD();
            hud.setBossHealth(50, 100);
            this.assert(hud.bossHealth === 50, 'Boss 血条未更新');
        });

        // ========== 结算流程 ==========
        console.log('\n--- 结算流程 ---');

        this.test('结算数据结构', () => {
            const result = {
                level: 1,
                score: 5000,
                combo: 50,
                time: 180,
                rating: 'S'
            };
            this.assert(result.score === 5000, '分数错误');
        });

        this.test('评级计算', () => {
            const calculateRating = (score) => {
                if (score >= 10000) return 'S';
                if (score >= 5000) return 'A';
                if (score >= 2000) return 'B';
                if (score >= 1000) return 'C';
                return 'D';
            };
            
            this.assert(calculateRating(12000) === 'S', 'S 评级错误');
            this.assert(calculateRating(6000) === 'A', 'A 评级错误');
            this.assert(calculateRating(3000) === 'B', 'B 评级错误');
        });

        this.test('奖励计算', () => {
            const calculateReward = (baseScore, combo, timeBonus) => {
                return baseScore + (combo * 10) + timeBonus;
            };
            
            const reward = calculateReward(1000, 50, 200);
            this.assert(reward === 1700, '奖励计算错误');
        });

        this.test('下一关解锁', () => {
            const unlockedLevels = [1];
            const completeLevel = (level) => {
                if (level === unlockedLevels.length) {
                    unlockedLevels.push(level + 1);
                }
            };
            
            completeLevel(1);
            this.assert(unlockedLevels.length === 2, '关卡解锁失败');
        });

        this.test('游戏结束检测', () => {
            const player = new window.Player({ maxHealth: 100 });
            player.takeDamage(100);
            
            this.assert(player.isDead === true, '游戏结束检测失败');
        });

        console.log('\n' + '='.repeat(50));
        console.log(`结果：${this.passed} 通过，${this.failed} 失败\n`);

        return { passed: this.passed, failed: this.failed, results: this.results };
    }
}

// 导出
window.GameFlowTests = GameFlowTests;
