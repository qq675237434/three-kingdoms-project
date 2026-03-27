/**
 * Input.js - 键盘输入处理
 * 监听方向键和攻击键 (J/K/L)
 */

class Input {
  constructor() {
    // 按键状态映射
    this.keys = {
      // 方向键
      up: false,
      down: false,
      left: false,
      right: false,
      
      // 攻击键
      attack: false,      // J
      jump: false,        // K
      special: false,     // L
      
      // 功能键
      start: false,       // Enter
      select: false       // Space
    };

    // 按键映射配置
    this.keyMap = {
      'ArrowUp': 'up',
      'ArrowDown': 'down',
      'ArrowLeft': 'left',
      'ArrowRight': 'right',
      'KeyJ': 'attack',
      'KeyK': 'jump',
      'KeyL': 'special',
      'Enter': 'start',
      'Space': 'select'
    };

    // 按键事件回调
    this.onKeyDownCallbacks = [];
    this.onKeyUpCallbacks = [];

    // 绑定事件监听器
    this.bindEvents();
  }

  /**
   * 绑定键盘事件监听器
   */
  bindEvents() {
    // 按键按下
    this.handleKeyDown = this.handleKeyDown.bind(this);
    window.addEventListener('keydown', this.handleKeyDown);

    // 按键释放
    this.handleKeyUp = this.handleKeyUp.bind(this);
    window.addEventListener('keyup', this.handleKeyUp);

    // 防止方向键滚动页面
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
    });
  }

  /**
   * 处理按键按下事件
   * @param {KeyboardEvent} e 
   */
  handleKeyDown(e) {
    const keyName = this.keyMap[e.code];
    if (keyName && !this.keys[keyName]) {
      this.keys[keyName] = true;
      this.notifyKeyDown(e.code, keyName);
    }
  }

  /**
   * 处理按键释放事件
   * @param {KeyboardEvent} e 
   */
  handleKeyUp(e) {
    const keyName = this.keyMap[e.code];
    if (keyName) {
      this.keys[keyName] = false;
      this.notifyKeyUp(e.code, keyName);
    }
  }

  /**
   * 通知按键按下回调
   * @param {string} code - 原始键码
   * @param {string} name - 映射后的键名
   */
  notifyKeyDown(code, name) {
    this.onKeyDownCallbacks.forEach(cb => cb(code, name, this.keys));
  }

  /**
   * 通知按键释放回调
   * @param {string} code - 原始键码
   * @param {string} name - 映射后的键名
   */
  notifyKeyUp(code, name) {
    this.onKeyUpCallbacks.forEach(cb => cb(code, name, this.keys));
  }

  /**
   * 注册按键按下回调
   * @param {Function} callback - (code, name, keys) => void
   */
  onKeyDown(callback) {
    this.onKeyDownCallbacks.push(callback);
  }

  /**
   * 注册按键释放回调
   * @param {Function} callback - (code, name, keys) => void
   */
  onKeyUp(callback) {
    this.onKeyUpCallbacks.push(callback);
  }

  /**
   * 检查按键是否按下
   * @param {string} keyName - 键名 (up/down/left/right/attack/jump/special)
   * @returns {boolean}
   */
  isPressed(keyName) {
    return this.keys[keyName] || false;
  }

  /**
   * 检查方向键输入
   * @returns {object} { x: number, y: number } 方向向量
   */
  getDirection() {
    let x = 0;
    let y = 0;

    if (this.keys.left) x -= 1;
    if (this.keys.right) x += 1;
    if (this.keys.up) y -= 1;
    if (this.keys.down) y += 1;

    // 归一化对角线移动
    if (x !== 0 && y !== 0) {
      const length = Math.sqrt(x * x + y * y);
      x /= length;
      y /= length;
    }

    return { x, y };
  }

  /**
   * 检查是否有任何按键按下
   * @returns {boolean}
   */
  anyKeyPressed() {
    return Object.values(this.keys).some(key => key === true);
  }

  /**
   * 获取所有按键状态
   * @returns {object}
   */
  getKeys() {
    return { ...this.keys };
  }

  /**
   * 重置所有按键状态
   */
  reset() {
    Object.keys(this.keys).forEach(key => {
      this.keys[key] = false;
    });
  }

  /**
   * 销毁输入监听器
   */
  destroy() {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    this.onKeyDownCallbacks = [];
    this.onKeyUpCallbacks = [];
  }
}

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Input;
}
