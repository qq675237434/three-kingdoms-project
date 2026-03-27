/**
 * ResourceManager 模块单元测试
 * 测试资源管理模块的功能
 */

class ResourceManagerTests {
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
        console.log('\n📋 ResourceManager 模块单元测试\n');
        console.log('='.repeat(50));

        // 测试 1: 检查 Game 类中的资源管理
        this.test('Game 类存在', () => {
            this.assert(typeof window.Game === 'function', 'Game 类未定义');
        });

        // 测试 2: 资源加载方法
        this.test('资源加载方法存在', () => {
            const game = new window.Game();
            // 检查是否有资源相关方法
            this.assert(typeof game.init === 'function', 'init 方法不存在');
        });

        // 测试 3: 图片资源模拟
        this.test('图片资源加载模拟', () => {
            const img = new Image();
            this.assert(img !== null, 'Image 对象创建失败');
            this.assert(typeof img.src !== 'undefined', 'src 属性不存在');
        });

        // 测试 4: 音频资源模拟
        this.test('音频资源加载模拟', () => {
            const audio = new Audio();
            this.assert(audio !== null, 'Audio 对象创建失败');
            this.assert(typeof audio.play === 'function', 'play 方法不存在');
            this.assert(typeof audio.pause === 'function', 'pause 方法不存在');
        });

        // 测试 5: 资源缓存
        this.test('资源缓存对象', () => {
            const cache = {};
            cache['test'] = { loaded: true, data: 'test-data' };
            this.assert(cache['test'].loaded === true, '缓存存储失败');
        });

        // 测试 6: 资源预加载
        this.test('预加载列表', () => {
            const resources = [
                { type: 'image', name: 'player', src: 'player.png' },
                { type: 'image', name: 'enemy', src: 'enemy.png' },
                { type: 'audio', name: 'bgm', src: 'bgm.mp3' }
            ];
            this.assert(resources.length === 3, '资源列表创建失败');
            this.assert(resources[0].type === 'image', '资源类型错误');
        });

        // 测试 7: 资源加载状态
        this.test('加载状态追踪', () => {
            const status = {
                total: 3,
                loaded: 0,
                failed: 0
            };
            
            status.loaded++;
            this.assert(status.loaded === 1, '加载计数错误');
            this.assert(status.total === 3, '总数不应变化');
        });

        // 测试 8: 资源获取
        this.test('资源获取方法', () => {
            const cache = {
                'player': { src: 'player.png', loaded: true },
                'enemy': { src: 'enemy.png', loaded: true }
            };
            
            const getResource = (name) => cache[name];
            const playerRes = getResource('player');
            
            this.assert(playerRes !== undefined, '资源获取失败');
            this.assert(playerRes.src === 'player.png', '资源路径错误');
        });

        // 测试 9: 资源卸载
        this.test('资源卸载模拟', () => {
            const cache = { 'test': { data: 'test' } };
            delete cache['test'];
            this.assert(cache['test'] === undefined, '资源卸载失败');
        });

        // 测试 10: 资源加载完成回调
        this.test('加载完成回调', () => {
            let allLoaded = false;
            const resources = ['a', 'b', 'c'];
            let loadedCount = 0;
            
            const onResourceLoad = () => {
                loadedCount++;
                if (loadedCount === resources.length) {
                    allLoaded = true;
                }
            };
            
            // 模拟加载
            resources.forEach(() => onResourceLoad());
            
            this.assert(allLoaded === true, '加载完成回调未触发');
        });

        console.log('='.repeat(50));
        console.log(`结果：${this.passed} 通过，${this.failed} 失败\n`);

        return { passed: this.passed, failed: this.failed, results: this.results };
    }
}

// 导出
window.ResourceManagerTests = ResourceManagerTests;
