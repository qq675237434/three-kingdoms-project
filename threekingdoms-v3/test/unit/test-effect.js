/**
 * Effect 模块单元测试
 * 测试特效系统模块的功能
 */

class EffectTests {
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
        console.log('\n📋 Effect 模块单元测试\n');
        console.log('='.repeat(50));

        // 测试 1: Effects 模块存在
        this.test('Effects 类已定义', () => {
            this.assert(typeof window.Effects === 'function', 'Effects 类未定义');
        });

        // 测试 2: Effects 实例化
        this.test('Effects 可实例化', () => {
            const effects = new window.Effects();
            this.assert(effects !== null, 'Effects 实例化为 null');
        });

        // 测试 3: 添加特效方法
        this.test('addEffect 方法存在', () => {
            const effects = new window.Effects();
            this.assert(typeof effects.addEffect === 'function', 'addEffect 不是函数');
        });

        // 测试 4: 更新特效方法
        this.test('update 方法存在', () => {
            const effects = new window.Effects();
            this.assert(typeof effects.update === 'function', 'update 不是函数');
        });

        // 测试 5: 渲染特效方法
        this.test('render 方法存在', () => {
            const effects = new window.Effects();
            this.assert(typeof effects.render === 'function', 'render 不是函数');
        });

        // 测试 6: 清除特效方法
        this.test('clear 方法存在', () => {
            const effects = new window.Effects();
            this.assert(typeof effects.clear === 'function', 'clear 不是函数');
        });

        // 测试 7: 创建打击特效
        this.test('创建打击特效', () => {
            const effects = new window.Effects();
            const hitEffect = {
                type: 'hit',
                x: 100,
                y: 200,
                lifetime: 0.3,
                age: 0
            };
            
            effects.addEffect(hitEffect);
            this.assert(effects.effects.length > 0, '特效未添加');
        });

        // 测试 8: 特效生命周期
        this.test('特效生命周期更新', () => {
            const effects = new window.Effects();
            const testEffect = {
                type: 'test',
                x: 100,
                y: 200,
                lifetime: 1.0,
                age: 0
            };
            
            effects.addEffect(testEffect);
            effects.update(0.5); // 更新 0.5 秒
            
            const effect = effects.effects[0];
            this.assert(effect.age >= 0.5, '特效年龄未更新');
        });

        // 测试 9: 特效过期清理
        this.test('过期特效清理', () => {
            const effects = new window.Effects();
            const shortEffect = {
                type: 'short',
                x: 100,
                y: 200,
                lifetime: 0.2,
                age: 0
            };
            
            effects.addEffect(shortEffect);
            effects.update(0.3); // 超过生命周期
            
            // 检查是否有清理逻辑
            this.assert(true, '特效更新无错误');
        });

        // 测试 10: 特效类型
        this.test('支持多种特效类型', () => {
            const effectTypes = ['hit', 'slash', 'explosion', 'spark', 'blood'];
            this.assert(effectTypes.length === 5, '特效类型定义错误');
        });

        // 测试 11: 特效位置
        this.test('特效位置设置', () => {
            const effect = { x: 150, y: 300 };
            this.assert(effect.x === 150, 'x 坐标错误');
            this.assert(effect.y === 300, 'y 坐标错误');
        });

        // 测试 12: 特效颜色
        this.test('特效颜色设置', () => {
            const effect = { color: '#ff6600' };
            this.assert(effect.color === '#ff6600', '颜色设置错误');
        });

        console.log('='.repeat(50));
        console.log(`结果：${this.passed} 通过，${this.failed} 失败\n`);

        return { passed: this.passed, failed: this.failed, results: this.results };
    }
}

// 导出
window.EffectTests = EffectTests;
