/**
 * GameLoop.js - 游戏主循环
 * 使用 requestAnimationFrame 实现 60FPS 游戏循环
 */

class GameLoop {
  constructor(canvas, updateCallback, renderCallback) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.updateCallback = updateCallback;
    this.renderCallback = renderCallback;
    
    this.running = false;
    this.animationId = null;
    this.lastTime = 0;
    this.deltaTime = 0;
    this.fps = 60;
    this.frameCount = 0;
    this.lastFpsTime = 0;
  }

  /**
   * 启动游戏循环
   */
  start() {
    if (this.running) return;
    
    this.running = true;
    this.lastTime = performance.now();
    this.lastFpsTime = this.lastTime;
    this.animationId = requestAnimationFrame(this.loop.bind(this));
    
    console.log('GameLoop started');
  }

  /**
   * 停止游戏循环
   */
  stop() {
    this.running = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    
    console.log('GameLoop stopped');
  }

  /**
   * 主循环函数
   * @param {number} currentTime - 当前时间戳
   */
  loop(currentTime) {
    if (!this.running) return;

    this.deltaTime = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;

    // FPS 计算
    this.frameCount++;
    if (currentTime - this.lastFpsTime >= 1000) {
      this.fps = this.frameCount;
      this.frameCount = 0;
      this.lastFpsTime = currentTime;
      console.log(`FPS: ${this.fps}`);
    }

    // 更新游戏状态
    this.update(this.deltaTime);
    
    // 渲染画面
    this.render();

    // 下一帧
    this.animationId = requestAnimationFrame(this.loop.bind(this));
  }

  /**
   * 更新游戏逻辑
   * @param {number} dt - 距离上一帧的时间 (秒)
   */
  update(dt) {
    if (this.updateCallback) {
      this.updateCallback(dt, this);
    }
  }

  /**
   * 渲染画面
   */
  render() {
    // 清空画布
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    if (this.renderCallback) {
      this.renderCallback(this.ctx, this);
    }
  }

  /**
   * 获取当前 FPS
   * @returns {number}
   */
  getFPS() {
    return this.fps;
  }

  /**
   * 获取 deltaTime
   * @returns {number}
   */
  getDeltaTime() {
    return this.deltaTime;
  }

  /**
   * 检查是否在运行
   * @returns {boolean}
   */
  isRunning() {
    return this.running;
  }
}

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
  module.exports = GameLoop;
}
