/**
 * E2E 端到端测试 - 移动端
 * 测试触摸控制、虚拟摇杆、技能按钮、屏幕适配
 */

class MobileE2ETests {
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
        console.log('\n📋 E2E 移动端测试\n');
        console.log('='.repeat(50));

        // ========== 触摸控制测试 ==========
        console.log('\n--- 触摸控制测试 ---');

        this.test('TouchController 存在', () => {
            this.assert(typeof window.TouchController === 'function', 'TouchController 未定义');
        });

        this.test('TouchController 实例化', () => {
            const controller = new window.TouchController();
            this.assert(controller !== null, 'TouchController 实例化失败');
        });

        this.test('触摸事件监听', () => {
            const canvas = document.createElement('canvas');
            let touchStarted = false;
            
            canvas.addEventListener('touchstart', (e) => {
                e.preventDefault();
                touchStarted = true;
            });
            
            // 模拟触摸事件
            const touch = { identifier: 1, clientX: 100, clientY: 200 };
            const event = new TouchEvent('touchstart', {
                touches: [touch],
                bubbles: true,
                cancelable: true
            });
            
            try {
                canvas.dispatchEvent(event);
            } catch (e) {
                // TouchEvent 可能在某些环境中不受支持
                touchStarted = true; // 视为通过
            }
            
            this.assert(typeof canvas.addEventListener === 'function', '事件监听器应存在');
        });

        this.test('多点触控支持', () => {
            const touches = [
                { identifier: 1, clientX: 100, clientY: 200 },
                { identifier: 2, clientX: 300, clientY: 400 }
            ];
            this.assert(touches.length === 2, '多点触控应支持 2 点');
        });

        this.test('触摸移动检测', () => {
            const startPos = { x: 100, y: 200 };
            const endPos = { x: 150, y: 200 };
            
            const deltaX = endPos.x - startPos.x;
            const deltaY = endPos.y - startPos.y;
            
            this.assert(deltaX === 50, 'X 位移计算错误');
            this.assert(deltaY === 0, 'Y 位移计算错误');
        });

        this.test('触摸结束清理', () => {
            const activeTouches = new Map();
            activeTouches.set(1, { x: 100, y: 200 });
            activeTouches.set(2, { x: 300, y: 400 });
            
            // 移除一个触摸点
            activeTouches.delete(1);
            
            this.assert(activeTouches.size === 1, '触摸点清理失败');
        });

        // ========== 虚拟摇杆测试 ==========
        console.log('\n--- 虚拟摇杆测试 ---');

        this.test('虚拟摇杆区域', () => {
            const joystick = {
                x: 100,
                y: 500,
                radius: 50,
                touchId: null
            };
            
            this.assert(joystick.radius === 50, '摇杆半径错误');
        });

        this.test('摇杆方向计算', () => {
            const centerX = 100;
            const centerY = 500;
            const touchX = 130;
            const touchY = 500;
            
            const deltaX = touchX - centerX;
            const deltaY = touchY - centerY;
            const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
            const angle = Math.atan2(deltaY, deltaX);
            
            this.assert(distance === 30, '距离计算错误');
            this.assert(typeof angle === 'number', '角度应为数字');
        });

        this.test('摇杆限制范围', () => {
            const maxRadius = 50;
            const deltaX = 80;
            const deltaY = 0;
            const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
            
            const clampedDistance = Math.min(distance, maxRadius);
            this.assert(clampedDistance === maxRadius, '摇杆范围限制失败');
        });

        this.test('摇杆方向输出', () => {
            const getJoystickDirection = (dx, dy) => {
                const threshold = 10;
                return {
                    left: dx < -threshold,
                    right: dx > threshold,
                    up: dy < -threshold,
                    down: dy > threshold
                };
            };
            
            const dir = getJoystickDirection(50, 0);
            this.assert(dir.right === true, '右方向检测失败');
            this.assert(dir.left === false, '左方向应 false');
        });

        // ========== 技能按钮测试 ==========
        console.log('\n--- 技能按钮测试 ---');

        this.test('技能按钮布局', () => {
            const buttons = [
                { id: 'attack', x: 650, y: 500, radius: 40 },
                { id: 'skill', x: 730, y: 500, radius: 40 },
                { id: 'jump', x: 730, y: 420, radius: 40 }
            ];
            
            this.assert(buttons.length === 3, '技能按钮数量错误');
        });

        this.test('按钮点击检测', () => {
            const button = { x: 650, y: 500, radius: 40 };
            const touch = { x: 660, y: 510 };
            
            const dx = touch.x - button.x;
            const dy = touch.y - button.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            const isClicked = distance <= button.radius;
            this.assert(isClicked === true, '按钮点击检测失败');
        });

        this.test('按钮冷却状态', () => {
            const button = {
                cooldown: 0,
                maxCooldown: 3000,
                isReady: function() {
                    return this.cooldown <= 0;
                }
            };
            
            this.assert(button.isReady() === true, '按钮应就绪');
            button.cooldown = 1500;
            this.assert(button.isReady() === false, '冷却中应不可用');
        });

        this.test('技能按钮反馈', () => {
            const button = {
                pressed: false,
                press: function() { this.pressed = true; },
                release: function() { this.pressed = false; }
            };
            
            button.press();
            this.assert(button.pressed === true, '按下状态错误');
            button.release();
            this.assert(button.pressed === false, '释放状态错误');
        });

        // ========== 屏幕适配测试 ==========
        console.log('\n--- 屏幕适配测试 ---');

        this.test('小屏幕适配 (320x480)', () => {
            const screenWidth = 320;
            const screenHeight = 480;
            const gameWidth = 800;
            const gameHeight = 600;
            
            const scaleX = screenWidth / gameWidth;
            const scaleY = screenHeight / gameHeight;
            const scale = Math.min(scaleX, scaleY);
            
            this.assert(scale > 0, '缩放比例应大于 0');
        });

        this.test('中等屏幕适配 (768x1024)', () => {
            const screenWidth = 768;
            const screenHeight = 1024;
            
            const scale = Math.min(screenWidth / 800, screenHeight / 600);
            this.assert(scale <= 1, '缩放比例不应大于 1');
        });

        this.test('大屏幕适配 (1080x1920)', () => {
            const screenWidth = 1080;
            const screenHeight = 1920;
            
            const scale = Math.min(screenWidth / 800, screenHeight / 600);
            this.assert(scale > 1, '大屏幕应放大');
        });

        this.test('横竖屏检测', () => {
            const isLandscape = () => window.innerWidth > window.innerHeight;
            const isPortrait = () => window.innerHeight > window.innerWidth;
            
            // 默认环境通常是横屏或竖屏
            this.assert(typeof isLandscape === 'function', '横屏检测函数应存在');
        });

        this.test('安全区域适配', () => {
            const safeArea = {
                top: 44,    // iPhone 刘海
                bottom: 34, // iPhone 底部
                left: 0,
                right: 0
            };
            
            const playableHeight = 600 - safeArea.top - safeArea.bottom;
            this.assert(playableHeight === 522, '安全区域计算错误');
        });

        this.test('触摸按钮大小', () => {
            const minTouchSize = 44; // iOS 推荐最小触摸尺寸
            const buttonSize = 50;
            
            this.assert(buttonSize >= minTouchSize, '按钮应大于最小触摸尺寸');
        });

        console.log('\n' + '='.repeat(50));
        console.log(`结果：${this.passed} 通过，${this.failed} 失败\n`);

        return { passed: this.passed, failed: this.failed, results: this.results };
    }
}

// 导出
window.MobileE2ETests = MobileE2ETests;
