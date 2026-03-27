/**
 * GameLoop.js - 游戏主循环模块 v3.0
 * 负责游戏帧更新、时间管理、状态同步
 * 稳定性优先，ES5 语法，最大兼容性
 */

var GameLoop = (function() {
    'use strict';
    
    var instance = null;
    
    /**
     * GameLoop 构造函数
     */
    function GameLoop() {
        this.lastTime = 0;
        this.deltaTime = 0;
        this.fps = 60;
        this.frameCount = 0;
        this.isRunning = false;
        this.updateCallbacks = [];
        this.renderCallbacks = [];
        this.fpsHistory = [];
        this.targetFps = 60;
    }
    
    GameLoop.prototype = {
        /**
         * 启动游戏循环
         * @param {Number} targetFps - 目标帧率
         */
        start: function(targetFps) {
            this.targetFps = targetFps || 60;
            this.isRunning = true;
            this.lastTime = Date.now();
            this._loop();
            console.log('✅ 游戏循环已启动，目标 FPS:', this.targetFps);
        },
        
        /**
         * 停止游戏循环
         */
        stop: function() {
            this.isRunning = false;
            console.log('⏹️ 游戏循环已停止');
        },
        
        /**
         * 暂停游戏循环
         */
        pause: function() {
            this.isRunning = false;
            console.log('⏸️ 游戏循环已暂停');
        },
        
        /**
         * 恢复游戏循环
         */
        resume: function() {
            this.isRunning = true;
            this.lastTime = Date.now();
            console.log('▶️ 游戏循环已恢复');
        },
        
        /**
         * 注册更新回调
         * @param {Function} callback - 更新函数
         */
        onUpdate: function(callback) {
            if (typeof callback === 'function') {
                this.updateCallbacks.push(callback);
            }
        },
        
        /**
         * 注册渲染回调
         * @param {Function} callback - 渲染函数
         */
        onRender: function(callback) {
            if (typeof callback === 'function') {
                this.renderCallbacks.push(callback);
            }
        },
        
        /**
         * 获取帧间隔时间 (秒)
         * @returns {Number}
         */
        getDeltaTime: function() {
            return this.deltaTime;
        },
        
        /**
         * 获取当前 FPS
         * @returns {Number}
         */
        getFPS: function() {
            return this.fps;
        },
        
        /**
         * 获取平均 FPS
         * @returns {Number}
         */
        getAverageFPS: function() {
            if (this.fpsHistory.length === 0) return 0;
            var sum = 0;
            for (var i = 0; i < this.fpsHistory.length; i++) {
                sum += this.fpsHistory[i];
            }
            return Math.round(sum / this.fpsHistory.length);
        },
        
        /**
         * 游戏主循环
         * @private
         */
        _loop: function() {
            if (!this.isRunning) return;
            
            var now = Date.now();
            this.deltaTime = (now - this.lastTime) / 1000;
            this.lastTime = now;
            
            // 限制最大帧间隔，避免卡顿后跳跃
            if (this.deltaTime > 0.25) {
                this.deltaTime = 0.25;
            }
            
            // 更新阶段
            for (var i = 0; i < this.updateCallbacks.length; i++) {
                try {
                    this.updateCallbacks[i](this.deltaTime);
                } catch (e) {
                    console.error('更新回调错误:', e);
                }
            }
            
            // 渲染阶段
            for (var j = 0; j < this.renderCallbacks.length; j++) {
                try {
                    this.renderCallbacks[j]();
                } catch (e) {
                    console.error('渲染回调错误:', e);
                }
            }
            
            // 计算 FPS
            this.frameCount++;
            if (this.frameCount % 10 === 0) {
                this.fps = Math.round(1 / this.deltaTime);
                this.fpsHistory.push(this.fps);
                if (this.fpsHistory.length > 30) {
                    this.fpsHistory.shift();
                }
            }
            
            requestAnimationFrame(this._loop.bind(this));
        }
    };
    
    return {
        /**
         * 获取单例实例
         * @returns {GameLoop}
         */
        getInstance: function() {
            if (!instance) {
                instance = new GameLoop();
            }
            return instance;
        },
        
        /**
         * 创建新实例
         * @returns {GameLoop}
         */
        create: function() {
            return new GameLoop();
        }
    };
})();

// 导出到全局
window.GameLoop = GameLoop;
console.log('📦 GameLoop 模块已加载');
