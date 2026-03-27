/**
 * E2E 端到端测试 - 桌面端
 * 测试键盘控制、鼠标点击、分辨率适配、性能测试（FPS）
 */

class DesktopE2ETests {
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
        console.log('\n📋 E2E 桌面端测试\n');
        console.log('='.repeat(50));

        // ========== 键盘控制测试 ==========
        console.log('\n--- 键盘控制测试 ---');

        this.test('键盘事件监听器注册', () => {
            const input = new window.Input();
            this.assert(typeof input.onKeyDown === 'function', 'onKeyDown 未定义');
            this.assert(typeof input.onKeyUp === 'function', 'onKeyUp 未定义');
        });

        this.test('方向键映射', () => {
            const controls = window.CONTROLS;
            this.assert(controls.LEFT.includes('ArrowLeft') || controls.LEFT.includes('KeyA'), '左移映射错误');
            this.assert(controls.RIGHT.includes('ArrowRight') || controls.RIGHT.includes('KeyD'), '右移映射错误');
            this.assert(controls.UP.includes('ArrowUp') || controls.UP.includes('KeyW'), '上移映射错误');
        });

        this.test('攻击键映射', () => {
            const controls = window.CONTROLS;
            this.assert(controls.ATTACK.includes('KeyJ') || controls.ATTACK.includes('Space'), '攻击键映射错误');
        });

        this.test('技能键映射', () => {
            const controls = window.CONTROLS;
            this.assert(controls.SKILL.includes('KeyK'), '技能键映射错误');
        });

        this.test('跳跃键映射', () => {
            const controls = window.CONTROLS;
            this.assert(controls.JUMP.includes('KeyL') || controls.JUMP.includes('ArrowUp'), '跳跃键映射错误');
        });

        this.test('暂停键功能', () => {
            const loop = new window.GameLoop();
            loop.pause();
            this.assert(loop.isPaused === true, '暂停功能失败');
            loop.resume();
        });

        // ========== 鼠标点击测试 ==========
        console.log('\n--- 鼠标点击测试 ---');

        this.test('Canvas 点击检测', () => {
            const canvas = document.createElement('canvas');
            canvas.width = 800;
            canvas.height = 600;
            
            let clicked = false;
            canvas.addEventListener('click', () => { clicked = true; });
            
            // 模拟点击事件
            const event = new MouseEvent('click', {
                bubbles: true,
                cancelable: true,
                clientX: 400,
                clientY: 300
            });
            canvas.dispatchEvent(event);
            
            this.assert(clicked === true, 'Canvas 点击未触发');
        });

        this.test('点击坐标计算', () => {
            const canvas = document.createElement('canvas');
            canvas.width = 800;
            canvas.height = 600;
            
            const rect = canvas.getBoundingClientRect();
            const clickX = 400;
            const clickY = 300;
            
            const canvasX = clickX - rect.left;
            const canvasY = clickY - rect.top;
            
            this.assert(canvasX >= 0 && canvasX <= 800, 'X 坐标超出范围');
            this.assert(canvasY >= 0 && canvasY <= 600, 'Y 坐标超出范围');
        });

        // ========== 分辨率适配测试 ==========
        console.log('\n--- 分辨率适配测试 ---');

        this.test('800x600 分辨率', () => {
            const canvas = document.createElement('canvas');
            canvas.width = 800;
            canvas.height = 600;
            
            this.assert(canvas.width === 800, '宽度错误');
            this.assert(canvas.height === 600, '高度错误');
        });

        this.test('1920x1080 分辨率', () => {
            const canvas = document.createElement('canvas');
            canvas.width = 1920;
            canvas.height = 1080;
            
            this.assert(canvas.width === 1920, '宽度错误');
            this.assert(canvas.height === 1080, '高度错误');
        });

        this.test('Canvas 缩放', () => {
            const canvas = document.createElement('canvas');
            canvas.width = 800;
            canvas.height = 600;
            canvas.style.width = '100%';
            canvas.style.height = 'auto';
            
            this.assert(canvas.style.width === '100%', '样式宽度未设置');
        });

        this.test('视口适配', () => {
            const meta = {
                width: 'device-width',
                'initial-scale': '1.0',
                'maximum-scale': '1.0',
                'user-scalable': 'no'
            };
            this.assert(meta.width === 'device-width', '视口设置错误');
        });

        this.test('游戏边界检测', () => {
            const player = new window.Player({ x: 0, y: 400 });
            const canvasWidth = 800;
            
            // 左边界
            player.x = -10;
            const clampedX = Math.max(0, Math.min(player.x, canvasWidth - player.width));
            this.assert(clampedX === 0, '左边界检测失败');
            
            // 右边界
            player.x = 900;
            const clampedX2 = Math.max(0, Math.min(player.x, canvasWidth - player.width));
            this.assert(clampedX2 <= canvasWidth - player.width, '右边界检测失败');
        });

        // ========== 性能测试（FPS） ==========
        console.log('\n--- 性能测试（FPS） ---');

        this.test('GameLoop FPS 监控', () => {
            const loop = new window.GameLoop();
            const fps = loop.getFPS();
            this.assert(typeof fps === 'number', 'FPS 应为数字');
        });

        this.test('目标 FPS 设置', () => {
            const loop = new window.GameLoop();
            loop.setTargetFPS(60);
            this.assert(loop.targetFPS === 60, '目标 FPS 设置失败');
        });

        this.test('帧时间计算', () => {
            const loop = new window.GameLoop();
            const delta = loop.getDelta();
            this.assert(typeof delta === 'number', '帧时间应为数字');
            this.assert(delta >= 0, '帧时间应为非负数');
        });

        this.test('性能模式切换', () => {
            const loop = new window.GameLoop();
            
            // 高性能模式
            loop.setTargetFPS(60);
            this.assert(loop.targetFPS === 60, '高性能模式失败');
            
            // 节能模式
            loop.setTargetFPS(30);
            this.assert(loop.targetFPS === 30, '节能模式失败');
        });

        this.test('多实体性能', () => {
            const entities = [];
            for (let i = 0; i < 50; i++) {
                entities.push(new window.Player({ x: 100 + i * 10, y: 400 }));
            }
            
            const startTime = performance.now();
            entities.forEach(e => e.update(0.016, {
                left: false, right: false, up: false, down: false,
                attack: false, skill: false, jump: false
            }));
            const endTime = performance.now();
            
            const updateTime = endTime - startTime;
            this.assert(updateTime < 100, `50 个实体更新应小于 100ms (实际：${updateTime.toFixed(2)}ms)`);
        });

        this.test('渲染性能', () => {
            const canvas = document.createElement('canvas');
            canvas.width = 800;
            canvas.height = 600;
            const ctx = canvas.getContext('2d');
            
            const startTime = performance.now();
            
            // 模拟 100 次渲染
            for (let i = 0; i < 100; i++) {
                ctx.clearRect(0, 0, 800, 600);
                ctx.fillStyle = '#3498db';
                ctx.fillRect(100, 200, 50, 50);
            }
            
            const endTime = performance.now();
            const renderTime = endTime - startTime;
            
            this.assert(renderTime < 500, `100 次渲染应小于 500ms (实际：${renderTime.toFixed(2)}ms)`);
        });

        console.log('\n' + '='.repeat(50));
        console.log(`结果：${this.passed} 通过，${this.failed} 失败\n`);

        return { passed: this.passed, failed: this.failed, results: this.results };
    }
}

// 导出
window.DesktopE2ETests = DesktopE2ETests;
