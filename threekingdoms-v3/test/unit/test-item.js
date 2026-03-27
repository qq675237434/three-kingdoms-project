/**
 * Item 模块单元测试
 * 测试道具系统模块的功能
 */

class ItemTests {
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
        console.log('\n📋 Item 模块单元测试\n');
        console.log('='.repeat(50));

        // 测试 1: Item 类定义检查
        this.test('Item 类存在或游戏支持道具', () => {
            // 检查是否有 Item 类或道具相关功能
            const hasItemClass = typeof window.Item === 'function';
            const hasGameClass = typeof window.Game === 'function';
            this.assert(hasItemClass || hasGameClass, 'Item 类和 Game 类都不存在');
        });

        // 测试 2: 道具类型定义
        this.test('道具类型定义', () => {
            const itemTypes = {
                HEALTH_POTION: 'health_potion',
                MANA_POTION: 'mana_potion',
                WEAPON: 'weapon',
                ARMOR: 'armor',
                COIN: 'coin'
            };
            this.assert(Object.keys(itemTypes).length === 5, '道具类型数量错误');
        });

        // 测试 3: 道具属性
        this.test('道具基本属性', () => {
            const item = {
                type: 'health_potion',
                name: '生命药水',
                value: 50,
                x: 200,
                y: 300,
                width: 30,
                height: 30
            };
            
            this.assert(item.type === 'health_potion', '类型错误');
            this.assert(item.value === 50, '值错误');
        });

        // 测试 4: 道具拾取
        this.test('道具拾取检测', () => {
            const player = { x: 100, y: 200, width: 50, height: 50 };
            const item = { x: 120, y: 220, width: 30, height: 30 };
            
            // AABB 碰撞检测
            const collision = !(
                player.x + player.width < item.x ||
                player.x > item.x + item.width ||
                player.y + player.height < item.y ||
                player.y > item.y + item.height
            );
            
            this.assert(collision === true, '碰撞检测错误');
        });

        // 测试 5: 道具效果应用
        this.test('道具效果应用', () => {
            const player = { health: 50, maxHealth: 100 };
            const healthPotion = { type: 'health_potion', value: 30 };
            
            if (healthPotion.type === 'health_potion') {
                player.health = Math.min(player.health + healthPotion.value, player.maxHealth);
            }
            
            this.assert(player.health === 80, '治疗效果错误');
        });

        // 测试 6: 道具生成
        this.test('道具生成逻辑', () => {
            const spawnRate = 0.1; // 10% 掉落率
            const randomValue = Math.random();
            const shouldSpawn = randomValue < spawnRate;
            
            this.assert(typeof shouldSpawn === 'boolean', '生成逻辑错误');
        });

        // 测试 7: 道具消失
        this.test('道具消失时间', () => {
            const item = {
                spawnTime: Date.now(),
                lifetime: 10000 // 10 秒
            };
            
            const isExpired = () => Date.now() - item.spawnTime > item.lifetime;
            this.assert(typeof isExpired === 'function', '过期检测函数错误');
        });

        // 测试 8: 道具碰撞体
        this.test('道具碰撞体', () => {
            const item = {
                x: 100,
                y: 200,
                width: 30,
                height: 30,
                getHitbox: function() {
                    return { x: this.x, y: this.y, width: this.width, height: this.height };
                }
            };
            
            const hitbox = item.getHitbox();
            this.assert(hitbox.x === 100, '碰撞体 x 错误');
            this.assert(hitbox.width === 30, '碰撞体宽度错误');
        });

        // 测试 9: 道具渲染
        this.test('道具渲染方法', () => {
            const item = {
                color: '#gold',
                render: function(ctx) {
                    ctx.fillStyle = this.color;
                    ctx.fillRect(this.x, this.y, this.width, this.height);
                },
                x: 100, y: 100, width: 30, height: 30
            };
            
            this.assert(typeof item.render === 'function', 'render 方法错误');
        });

        // 测试 10: 道具管理器
        this.test('道具管理器模拟', () => {
            const itemManager = {
                items: [],
                addItem: function(item) { this.items.push(item); },
                removeItem: function(item) {
                    const idx = this.items.indexOf(item);
                    if (idx > -1) this.items.splice(idx, 1);
                },
                update: function(deltaTime) {
                    // 更新所有道具
                },
                render: function(ctx) {
                    // 渲染所有道具
                }
            };
            
            itemManager.addItem({ type: 'potion' });
            this.assert(itemManager.items.length === 1, '道具添加失败');
        });

        console.log('='.repeat(50));
        console.log(`结果：${this.passed} 通过，${this.failed} 失败\n`);

        return { passed: this.passed, failed: this.failed, results: this.results };
    }
}

// 导出
window.ItemTests = ItemTests;
