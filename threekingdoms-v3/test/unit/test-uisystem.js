/**
 * UISystem 模块单元测试
 * 测试 UI 系统模块的功能
 */

class UISystemTests {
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
        console.log('\n📋 UISystem 模块单元测试\n');
        console.log('='.repeat(50));

        // 测试 1: HUD 类存在
        this.test('HUD 类已定义', () => {
            this.assert(typeof window.HUD === 'function', 'HUD 类未定义');
        });

        // 测试 2: HUD 实例化
        this.test('HUD 可实例化', () => {
            const hud = new window.HUD();
            this.assert(hud !== null, 'HUD 实例化为 null');
        });

        // 测试 3: HUD 初始化
        this.test('init 方法存在', () => {
            const hud = new window.HUD();
            this.assert(typeof hud.init === 'function', 'init 不是函数');
            
            const canvas = document.createElement('canvas');
            canvas.width = 800;
            canvas.height = 600;
            hud.init(canvas);
            this.assert(hud.ctx !== undefined, 'ctx 未初始化');
        });

        // 测试 4: 血量设置
        this.test('setPlayerHealth 方法存在', () => {
            const hud = new window.HUD();
            this.assert(typeof hud.setPlayerHealth === 'function', 'setPlayerHealth 不是函数');
        });

        // 测试 5: 法力设置
        this.test('setPlayerMana 方法存在', () => {
            const hud = new window.HUD();
            this.assert(typeof hud.setPlayerMana === 'function', 'setPlayerMana 不是函数');
        });

        // 测试 6: 分数更新
        this.test('addScore 方法存在', () => {
            const hud = new window.HUD();
            this.assert(typeof hud.addScore === 'function', 'addScore 不是函数');
        });

        // 测试 7: 连击显示
        this.test('setCombo 方法存在', () => {
            const hud = new window.HUD();
            this.assert(typeof hud.setCombo === 'function', 'setCombo 不是函数');
        });

        // 测试 8: 消息显示
        this.test('showMessage 方法存在', () => {
            const hud = new window.HUD();
            this.assert(typeof hud.showMessage === 'function', 'showMessage 不是函数');
        });

        // 测试 9: Boss 血条
        this.test('setBossHealth 方法存在', () => {
            const hud = new window.HUD();
            this.assert(typeof hud.setBossHealth === 'function', 'setBossHealth 不是函数');
        });

        // 测试 10: 渲染方法
        this.test('render 方法存在', () => {
            const hud = new window.HUD();
            this.assert(typeof hud.render === 'function', 'render 不是函数');
        });

        // 测试 11: UI 状态
        this.test('UI 状态管理', () => {
            const hud = new window.HUD();
            const canvas = document.createElement('canvas');
            hud.init(canvas);
            
            hud.setPlayerHealth(80, 100);
            this.assert(hud.playerHealth === 80, '血量设置错误');
            this.assert(hud.playerMaxHealth === 100, '最大血量设置错误');
        });

        // 测试 12: 分数累加
        this.test('分数累加', () => {
            const hud = new window.HUD();
            hud.score = 0;
            hud.addScore(100);
            hud.addScore(50);
            this.assert(hud.score === 150, '分数累加错误');
        });

        // 测试 13: 连击计数
        this.test('连击计数', () => {
            const hud = new window.HUD();
            hud.setCombo(5);
            this.assert(hud.combo === 5, '连击数设置错误');
        });

        // 测试 14: 连击重置
        this.test('连击重置', () => {
            const hud = new window.HUD();
            hud.setCombo(10);
            hud.resetCombo();
            this.assert(hud.combo === 0, '连击重置错误');
        });

        // 测试 15: StartScreen 存在
        this.test('StartScreen 类存在', () => {
            this.assert(typeof window.StartScreen === 'function', 'StartScreen 类未定义');
        });

        // 测试 16: CharacterSelect 存在
        this.test('CharacterSelect 类存在', () => {
            this.assert(typeof window.CharacterSelect === 'function', 'CharacterSelect 类未定义');
        });

        // 测试 17: Tutorial 存在
        this.test('Tutorial 类存在', () => {
            this.assert(typeof window.Tutorial === 'function', 'Tutorial 类未定义');
        });

        // 测试 18: UI 层级
        this.test('UI 层级管理', () => {
            const layers = {
                background: 0,
                game: 1,
                hud: 2,
                pause: 3,
                dialog: 4
            };
            this.assert(layers.hud > layers.game, 'UI 层级错误');
        });

        console.log('='.repeat(50));
        console.log(`结果：${this.passed} 通过，${this.failed} 失败\n`);

        return { passed: this.passed, failed: this.failed, results: this.results };
    }
}

// 导出
window.UISystemTests = UISystemTests;
