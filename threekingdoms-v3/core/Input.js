/**
 * Input.js - 统一输入系统 v3.0
 * 将键盘、触摸、鼠标统一抽象为游戏输入事件
 * ES5 语法，最大兼容性
 */

var Input = (function() {
    'use strict';
    
    var instance = null;
    
    /**
     * Input 构造函数
     */
    function Input() {
        this.keys = {};      // 按键状态 {keyCode: isPressed}
        this.touches = {};   // 触摸点 {identifier: {x, y, startX, startY}}
        this.virtualJoystick = null;  // 虚拟摇杆数据
        this.actionButtons = {};      // 动作按钮状态
        this.listeners = [];
        
        this._bindEvents();
        console.log('✅ Input 系统已初始化');
    }
    
    Input.prototype = {
        /**
         * 判断按键是否按下
         * @param {Number|String} key - 键码或动作名
         * @returns {Boolean}
         */
        isPressed: function(key) {
            if (typeof key === 'string') {
                return this.actionButtons[key] || false;
            }
            return this.keys[key] || false;
        },
        
        /**
         * 判断按键是否刚按下
         * @param {Number} keyCode - 键码
         * @returns {Boolean}
         */
        isJustPressed: function(keyCode) {
            return this.keys[keyCode] === 'just';
        },
        
        /**
         * 获取触摸点位置
         * @param {Number} identifier - 触摸点 ID
         * @returns {Object|null} {x, y}
         */
        getTouch: function(identifier) {
            return this.touches[identifier] || null;
        },
        
        /**
         * 获取虚拟摇杆数据
         * @returns {Object} {x, y, angle, distance}
         */
        getJoystick: function() {
            return this.virtualJoystick || {x: 0, y: 0, angle: 0, distance: 0};
        },
        
        /**
         * 获取所有输入（合并键盘和触摸）
         * @returns {Object} 统一输入对象
         */
        getAllInput: function() {
            var joystick = this.getJoystick();
            return {
                left: this.keys[37] || this.keys[65] || joystick.x < -0.5 || false,  // Left/A
                right: this.keys[39] || this.keys[68] || joystick.x > 0.5 || false,  // Right/D
                up: this.keys[38] || this.keys[87] || joystick.y < -0.5 || false,    // Up/W
                down: this.keys[40] || this.keys[83] || joystick.y > 0.5 || false,   // Down/S
                attack: this.keys[74] || this.actionButtons.attack || false,         // J
                skill: this.keys[75] || this.actionButtons.skill || false,           // K
                jump: this.keys[76] || this.keys[32] || this.actionButtons.jump || false  // L/Space
            };
        },
        
        /**
         * 注册输入事件监听
         * @param {String} event - 事件类型
         * @param {Function} callback - 回调函数
         */
        on: function(event, callback) {
            this.listeners.push({event: event, callback: callback});
        },
        
        /**
         * 触发事件
         * @private
         */
        _trigger: function(event, data) {
            for (var i = 0; i < this.listeners.length; i++) {
                if (this.listeners[i].event === event) {
                    this.listeners[i].callback(data);
                }
            }
        },
        
        /**
         * 绑定输入事件
         * @private
         */
        _bindEvents: function() {
            var self = this;
            
            // 键盘事件
            document.addEventListener('keydown', function(e) {
                if (!self.keys[e.keyCode]) {
                    self.keys[e.keyCode] = 'just';
                }
                self._trigger('keydown', e);
            });
            
            document.addEventListener('keyup', function(e) {
                self.keys[e.keyCode] = false;
                self._trigger('keyup', e);
            });
            
            // 触摸事件
            document.addEventListener('touchstart', function(e) {
                e.preventDefault();
                for (var i = 0; i < e.changedTouches.length; i++) {
                    var touch = e.changedTouches[i];
                    self.touches[touch.identifier] = {
                        x: touch.clientX,
                        y: touch.clientY,
                        startX: touch.clientX,
                        startY: touch.clientY
                    };
                }
                self._trigger('touchstart', e);
            }, {passive: false});
            
            document.addEventListener('touchmove', function(e) {
                e.preventDefault();
                for (var i = 0; i < e.changedTouches.length; i++) {
                    var touch = e.changedTouches[i];
                    if (self.touches[touch.identifier]) {
                        self.touches[touch.identifier].x = touch.clientX;
                        self.touches[touch.identifier].y = touch.clientY;
                    }
                }
                self._trigger('touchmove', e);
            }, {passive: false});
            
            document.addEventListener('touchend', function(e) {
                e.preventDefault();
                for (var i = 0; i < e.changedTouches.length; i++) {
                    delete self.touches[e.changedTouches[i].identifier];
                }
                self._trigger('touchend', e);
            });
        },
        
        /**
         * 更新输入状态 (每帧调用)
         */
        update: function() {
            for (var key in this.keys) {
                if (this.keys[key] === 'just') {
                    this.keys[key] = true;
                }
            }
        },
        
        /**
         * 设置虚拟摇杆数据
         * @param {Object} data - 摇杆数据
         */
        setJoystick: function(data) {
            this.virtualJoystick = data;
        },
        
        /**
         * 设置动作按钮状态
         * @param {String} name - 按钮名
         * @param {Boolean} pressed - 是否按下
         */
        setActionButton: function(name, pressed) {
            this.actionButtons[name] = pressed;
            if (pressed) {
                this._trigger('action', {name: name, pressed: true});
            }
        },
        
        /**
         * 清空所有输入状态
         */
        reset: function() {
            this.keys = {};
            this.touches = {};
            this.virtualJoystick = null;
            this.actionButtons = {};
        }
    };
    
    return {
        /**
         * 获取单例实例
         * @returns {Input}
         */
        getInstance: function() {
            if (!instance) {
                instance = new Input();
            }
            return instance;
        },
        
        /**
         * 创建新实例
         * @returns {Input}
         */
        create: function() {
            return new Input();
        }
    };
})();

// 导出到全局
window.Input = Input;
console.log('📦 Input 模块已加载');
