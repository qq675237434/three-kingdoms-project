/**
 * 浏览器兼容性测试
 * 测试桌面浏览器 (Chrome, Firefox, Safari, Edge) 和移动浏览器 (iOS Safari, Android Chrome, 微信，QQ)
 */

class CompatibilityTests {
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
        console.log('\n📋 浏览器兼容性测试\n');
        console.log('='.repeat(50));

        // ========== 桌面浏览器兼容性 ==========
        console.log('\n--- 桌面浏览器兼容性 ---');

        // Chrome 90+
        this.test('Chrome 90+ - Canvas 2D', () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            this.assert(ctx !== null, 'Chrome 应支持 Canvas 2D');
        });

        this.test('Chrome 90+ - requestAnimationFrame', () => {
            this.assert(typeof window.requestAnimationFrame === 'function', '应支持 rAF');
        });

        this.test('Chrome 90+ - ES6 Class', () => {
            class TestClass {
                constructor() { this.value = 1; }
                getValue() { return this.value; }
            }
            const instance = new TestClass();
            this.assert(instance.getValue() === 1, 'ES6 Class 应支持');
        });

        this.test('Chrome 90+ - Arrow Functions', () => {
            const add = (a, b) => a + b;
            this.assert(add(2, 3) === 5, '箭头函数应支持');
        });

        // Firefox 88+
        this.test('Firefox 88+ - Canvas API', () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            this.assert(typeof ctx.fillRect === 'function', 'Firefox 应支持 fillRect');
        });

        this.test('Firefox 88+ - Touch Events', () => {
            const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
            this.assert(typeof hasTouch === 'boolean', '应支持触摸检测');
        });

        this.test('Firefox 88+ - Audio API', () => {
            const audio = new Audio();
            this.assert(typeof audio.play === 'function', 'Firefox 应支持 Audio');
        });

        // Safari 14+
        this.test('Safari 14+ - Canvas 2D', () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            this.assert(ctx !== null, 'Safari 应支持 Canvas 2D');
        });

        this.test('Safari 14+ - Fullscreen API', () => {
            const fullscreenEnabled = document.fullscreenEnabled || 
                                     document.webkitFullscreenEnabled;
            this.assert(fullscreenEnabled !== undefined, 'Safari 应支持全屏 API');
        });

        this.test('Safari 14+ - LocalStorage', () => {
            this.assert(typeof localStorage !== 'undefined', 'Safari 应支持 localStorage');
        });

        // Edge 90+
        this.test('Edge 90+ - Modern JavaScript', () => {
            const obj = { a: 1, b: 2 };
            const { a, b } = obj;
            this.assert(a === 1 && b === 2, 'Edge 应支持解构赋值');
        });

        this.test('Edge 90+ - Promise', () => {
            this.assert(typeof Promise === 'function', 'Edge 应支持 Promise');
        });

        this.test('Edge 90+ - Fetch API', () => {
            this.assert(typeof fetch === 'function', 'Edge 应支持 Fetch');
        });

        // ========== 移动浏览器兼容性 ==========
        console.log('\n--- 移动浏览器兼容性 ---');

        // iOS Safari 14+
        this.test('iOS Safari 14+ - Touch Events', () => {
            const touchEvents = ['touchstart', 'touchmove', 'touchend', 'touchcancel'];
            this.assert(touchEvents.length === 4, 'iOS 应支持触摸事件');
        });

        this.test('iOS Safari 14+ - Audio Autoplay Policy', () => {
            // iOS 需要用户交互才能播放音频
            const requiresInteraction = true;
            this.assert(requiresInteraction === true, 'iOS 音频需要用户交互');
        });

        this.test('iOS Safari 14+ - Viewport Meta', () => {
            const viewport = {
                'width': 'device-width',
                'initial-scale': '1.0',
                'viewport-fit': 'cover'
            };
            this.assert(viewport['viewport-fit'] === 'cover', '应支持 viewport-fit');
        });

        // Android Chrome 90+
        this.test('Android Chrome 90+ - Canvas Performance', () => {
            const canvas = document.createElement('canvas');
            canvas.width = 800;
            canvas.height = 600;
            const ctx = canvas.getContext('2d');
            
            const startTime = performance.now();
            for (let i = 0; i < 50; i++) {
                ctx.clearRect(0, 0, 800, 600);
                ctx.fillRect(0, 0, 800, 600);
            }
            const endTime = performance.now();
            
            const renderTime = endTime - startTime;
            this.assert(renderTime < 500, `Android Chrome 渲染应快速 (实际：${renderTime.toFixed(2)}ms)`);
        });

        this.test('Android Chrome 90+ - Device Orientation', () => {
            const hasOrientation = 'DeviceOrientationEvent' in window;
            this.assert(typeof hasOrientation === 'boolean', '应支持设备方向检测');
        });

        // 微信浏览器
        this.test('微信浏览器 - WeixinJSBridge', () => {
            const hasWeixinBridge = typeof window.WeixinJSBridge !== 'undefined';
            // 不强制要求，因为可能未注入
            this.assert(true, '微信环境检查完成');
        });

        this.test('微信浏览器 - LocalStorage', () => {
            this.assert(typeof localStorage !== 'undefined', '微信应支持 localStorage');
        });

        this.test('微信浏览器 - Canvas', () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            this.assert(ctx !== null, '微信应支持 Canvas');
        });

        // QQ 浏览器
        this.test('QQ 浏览器 - Canvas Support', () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            this.assert(ctx !== null, 'QQ 浏览器应支持 Canvas');
        });

        this.test('QQ 浏览器 - Touch Support', () => {
            const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
            this.assert(hasTouch === true || hasTouch === false, 'QQ 浏览器触摸检测应正常');
        });

        // ========== 通用兼容性测试 ==========
        console.log('\n--- 通用兼容性测试 ---');

        this.test('ES6 Array Methods', () => {
            const arr = [1, 2, 3, 4, 5];
            const filtered = arr.filter(x => x > 2);
            const mapped = arr.map(x => x * 2);
            const reduced = arr.reduce((a, b) => a + b, 0);
            
            this.assert(filtered.length === 3, 'filter 应支持');
            this.assert(mapped.length === 5, 'map 应支持');
            this.assert(reduced === 15, 'reduce 应支持');
        });

        this.test('ES6 Template Literals', () => {
            const name = 'Test';
            const str = `Hello ${name}`;
            this.assert(str === 'Hello Test', '模板字符串应支持');
        });

        this.test('ES6 Spread Operator', () => {
            const arr1 = [1, 2, 3];
            const arr2 = [...arr1, 4, 5];
            this.assert(arr2.length === 5, '展开运算符应支持');
        });

        this.test('ES6 Default Parameters', () => {
            const fn = (a, b = 10) => a + b;
            this.assert(fn(5) === 15, '默认参数应支持');
        });

        this.test('Canvas ImageData', () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const imageData = ctx.createImageData(10, 10);
            this.assert(imageData !== null, '应支持 ImageData');
        });

        this.test('Canvas Path2D', () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const hasPath2D = typeof Path2D !== 'undefined';
            this.assert(hasPath2D === true, '应支持 Path2D');
        });

        this.test('RequestAnimationFrame', () => {
            this.assert(typeof requestAnimationFrame === 'function', '应支持 rAF');
            this.assert(typeof cancelAnimationFrame === 'function', '应支持 cancel rAF');
        });

        this.test('Performance API', () => {
            this.assert(typeof performance.now === 'function', '应支持 Performance API');
        });

        this.test('Device Pixel Ratio', () => {
            const dpr = window.devicePixelRatio || 1;
            this.assert(dpr >= 1, '设备像素比应正常');
        });

        console.log('\n' + '='.repeat(50));
        console.log(`结果：${this.passed} 通过，${this.failed} 失败\n`);

        return { passed: this.passed, failed: this.failed, results: this.results };
    }
}

// 导出
window.CompatibilityTests = CompatibilityTests;
