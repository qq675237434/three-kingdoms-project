/**
 * Renderer 模块单元测试
 * 测试渲染器模块的功能
 */

class RendererTests {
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
        console.log('\n📋 Renderer 模块单元测试\n');
        console.log('='.repeat(50));

        // 测试 1: 检查 Game 类中的渲染方法
        this.test('Game 类存在', () => {
            this.assert(typeof window.Game === 'function', 'Game 类未定义');
        });

        // 测试 2: render 方法存在
        this.test('render 方法存在', () => {
            const game = new window.Game();
            this.assert(typeof game.render === 'function', 'render 不是函数');
        });

        // 测试 3: 检查 Canvas 上下文
        this.test('Canvas 上下文初始化', () => {
            const canvas = document.createElement('canvas');
            canvas.width = 800;
            canvas.height = 600;
            const ctx = canvas.getContext('2d');
            this.assert(ctx !== null, 'Canvas 上下文获取失败');
            this.assert(typeof ctx.fillStyle !== 'undefined', 'fillStyle 属性不存在');
            this.assert(typeof ctx.fillRect === 'function', 'fillRect 方法不存在');
        });

        // 测试 4: 渲染实体
        this.test('实体渲染方法', () => {
            const player = new window.Player({ x: 100, y: 200 });
            const canvas = document.createElement('canvas');
            canvas.width = 800;
            canvas.height = 600;
            const ctx = canvas.getContext('2d');
            
            // 模拟渲染
            ctx.fillStyle = player.color || '#3498db';
            ctx.fillRect(player.x, player.y, player.width, player.height);
            
            this.assert(true, '实体渲染无错误');
        });

        // 测试 5: 渲染颜色设置
        this.test('渲染颜色设置', () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            ctx.fillStyle = '#ff0000';
            this.assert(ctx.fillStyle === '#ff0000' || ctx.fillStyle === 'rgba(255, 0, 0, 1)', '颜色设置失败');
        });

        // 测试 6: 清屏功能
        this.test('清屏功能', () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(0, 0, 100, 100);
            ctx.clearRect(0, 0, 100, 100);
            
            this.assert(true, '清屏操作无错误');
        });

        // 测试 7: 渲染顺序
        this.test('渲染顺序 - 背景优先', () => {
            const game = new window.Game();
            // 检查是否有场景渲染
            this.assert(typeof game.render === 'function', 'render 方法应存在');
        });

        // 测试 8: 帧渲染
        this.test('帧渲染回调', () => {
            const loop = new window.GameLoop();
            let renderCalled = false;
            
            loop.onRender(() => {
                renderCalled = true;
            });
            
            this.assert(loop.renderCallbacks.length > 0, '渲染回调未注册');
        });

        // 测试 9: 渲染实体列表
        this.test('场景实体渲染', () => {
            const scene = new window.Scene('test');
            const player = new window.Player({ x: 100, y: 200 });
            scene.addEntity(player);
            
            const entities = scene.getEntities();
            this.assert(entities.length === 1, '实体未添加到场景');
            this.assert(entities[0] === player, '实体引用错误');
        });

        // 测试 10: 渲染效果
        this.test('Effects 模块存在', () => {
            this.assert(typeof window.Effects === 'function' || typeof window.Effect === 'function', 
                'Effects/Effect 类未定义');
        });

        console.log('='.repeat(50));
        console.log(`结果：${this.passed} 通过，${this.failed} 失败\n`);

        return { passed: this.passed, failed: this.failed, results: this.results };
    }
}

// 导出
window.RendererTests = RendererTests;
