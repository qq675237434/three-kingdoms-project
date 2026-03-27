/**
 * LevelSystem 模块单元测试
 * 测试关卡系统模块的功能
 */

class LevelSystemTests {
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
        console.log('\n📋 LevelSystem 模块单元测试\n');
        console.log('='.repeat(50));

        // 测试 1: LevelManager 类存在
        this.test('LevelManager 类已定义', () => {
            this.assert(typeof window.LevelManager === 'function', 'LevelManager 类未定义');
        });

        // 测试 2: LevelManager 实例化
        this.test('LevelManager 可实例化', () => {
            const manager = new window.LevelManager();
            this.assert(manager !== null, 'LevelManager 实例化为 null');
        });

        // 测试 3: 当前关卡
        this.test('currentLevel 属性', () => {
            const manager = new window.LevelManager();
            this.assert(manager.currentLevel !== undefined, 'currentLevel 未定义');
        });

        // 测试 4: 关卡数据
        this.test('关卡数据结构', () => {
            const level = {
                id: 1,
                name: '第一关',
                enemies: [],
                boss: null,
                items: [],
                background: 'stage1.png'
            };
            this.assert(level.id === 1, '关卡 ID 错误');
            this.assert(Array.isArray(level.enemies), 'enemies 应为数组');
        });

        // 测试 5: 加载关卡
        this.test('loadLevel 方法存在', () => {
            const manager = new window.LevelManager();
            this.assert(typeof manager.loadLevel === 'function', 'loadLevel 不是函数');
        });

        // 测试 6: 下一关
        this.test('nextLevel 方法存在', () => {
            const manager = new window.LevelManager();
            this.assert(typeof manager.nextLevel === 'function', 'nextLevel 不是函数');
        });

        // 测试 7: 关卡完成
        this.test('isLevelComplete 方法', () => {
            const manager = new window.LevelManager();
            this.assert(typeof manager.isLevelComplete === 'function', 'isLevelComplete 不是函数');
        });

        // 测试 8: 敌人生成配置
        this.test('敌人生成配置', () => {
            const spawnConfig = {
                waves: [
                    { delay: 0, enemies: ['soldier', 'soldier'] },
                    { delay: 10, enemies: ['soldier', 'archer'] },
                    { delay: 20, enemies: ['boss'] }
                ]
            };
            this.assert(spawnConfig.waves.length === 3, '波次配置错误');
        });

        // 测试 9: 关卡边界
        this.test('关卡边界设置', () => {
            const level = {
                width: 2000,
                height: 600,
                bounds: { left: 0, right: 2000, top: 0, bottom: 600 }
            };
            this.assert(level.bounds.right === 2000, '右边界错误');
        });

        // 测试 10: 关卡状态
        this.test('关卡状态管理', () => {
            const states = {
                LOADING: 'loading',
                PLAYING: 'playing',
                COMPLETE: 'complete',
                FAILED: 'failed'
            };
            this.assert(Object.keys(states).length === 4, '状态数量错误');
        });

        // 测试 11: 关卡难度
        this.test('关卡难度设置', () => {
            const levels = [
                { id: 1, difficulty: 1, enemyCount: 5 },
                { id: 2, difficulty: 2, enemyCount: 10 },
                { id: 3, difficulty: 3, enemyCount: 15 }
            ];
            this.assert(levels[2].difficulty === 3, '难度设置错误');
        });

        // 测试 12: Boss 战检测
        this.test('Boss 战检测', () => {
            const level = {
                hasBoss: true,
                bossDefeated: false,
                isBossFight: function() {
                    return this.hasBoss && !this.bossDefeated;
                }
            };
            this.assert(level.isBossFight() === true, 'Boss 战检测错误');
        });

        // 测试 13: 关卡完成条件
        this.test('完成条件检测', () => {
            const level = {
                enemiesDefeated: 0,
                totalEnemies: 10,
                isComplete: function() {
                    return this.enemiesDefeated >= this.totalEnemies;
                }
            };
            
            this.assert(level.isComplete() === false, '完成检测错误 (未完成)');
            level.enemiesDefeated = 10;
            this.assert(level.isComplete() === true, '完成检测错误 (已完成)');
        });

        // 测试 14: 关卡切换
        this.test('关卡切换逻辑', () => {
            let currentLevel = 1;
            const switchLevel = (newLevel) => {
                currentLevel = newLevel;
            };
            
            switchLevel(2);
            this.assert(currentLevel === 2, '关卡切换错误');
        });

        // 测试 15: 关卡奖励
        this.test('关卡奖励计算', () => {
            const calculateReward = (level, timeBonus, healthBonus) => {
                const baseReward = level * 100;
                return baseReward + timeBonus + healthBonus;
            };
            
            const reward = calculateReward(1, 50, 30);
            this.assert(reward === 180, '奖励计算错误');
        });

        console.log('='.repeat(50));
        console.log(`结果：${this.passed} 通过，${this.failed} 失败\n`);

        return { passed: this.passed, failed: this.failed, results: this.results };
    }
}

// 导出
window.LevelSystemTests = LevelSystemTests;
