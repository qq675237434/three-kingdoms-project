/**
 * Scene.js - 场景管理
 * 负责关卡管理、背景渲染、视口滚动、图层管理
 */

class Scene {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    
    // 场景状态
    this.currentLevel = null;
    this.layers = [];
    this.entities = [];
    
    // 视口/相机
    this.viewport = {
      x: 0,
      y: 0,
      width: canvas.width,
      height: canvas.height
    };
    
    // 背景
    this.background = {
      color: '#000000',
      image: null,
      parallax: 0.5  // 视差滚动系数
    };
    
    // 关卡数据
    this.levels = new Map();
  }

  /**
   * 注册关卡
   * @param {string} name - 关卡名称
   * @param {object} config - 关卡配置
   */
  registerLevel(name, config) {
    this.levels.set(name, {
      name,
      background: config.background || null,
      backgroundColor: config.backgroundColor || '#000000',
      width: config.width || 2000,
      height: config.height || 600,
      layers: config.layers || [],
      entities: config.entities || [],
      spawnPoint: config.spawnPoint || { x: 100, y: 300 }
    });
  }

  /**
   * 加载关卡
   * @param {string} levelName - 关卡名称
   */
  loadLevel(levelName) {
    const level = this.levels.get(levelName);
    if (!level) {
      console.error(`Level "${levelName}" not found`);
      return false;
    }

    this.currentLevel = level;
    this.layers = [];
    this.entities = [];

    // 设置背景
    if (level.background) {
      this.setBackground(level.background);
    } else {
      this.setBackgroundColor(level.backgroundColor);
    }

    // 创建图层
    level.layers.forEach(layerConfig => {
      this.addLayer(layerConfig);
    });

    // 创建实体
    level.entities.forEach(entityConfig => {
      this.addEntity(entityConfig);
    });

    // 设置视口位置
    this.setViewport(level.spawnPoint.x, level.spawnPoint.y);

    console.log(`Level loaded: ${levelName}`);
    return true;
  }

  /**
   * 添加图层
   * @param {object} config - 图层配置
   */
  addLayer(config) {
    const layer = {
      name: config.name || 'layer_' + this.layers.length,
      type: config.type || 'static',  // static, parallax, foreground
      parallax: config.parallax || 0,
      image: config.image || null,
      color: config.color || null,
      tiles: config.tiles || [],
      visible: config.visible !== false,
      zIndex: config.zIndex || this.layers.length
    };

    this.layers.push(layer);
    this.layers.sort((a, b) => a.zIndex - b.zIndex);
    
    return layer;
  }

  /**
   * 添加实体
   * @param {object} config - 实体配置
   */
  addEntity(config) {
    const entity = {
      id: config.id || 'entity_' + this.entities.length,
      type: config.type || 'enemy',
      x: config.x || 0,
      y: config.y || 0,
      width: config.width || 50,
      height: config.height || 50,
      sprite: config.sprite || null,
      color: config.color || '#ff0000',
      health: config.health || 100,
      attack: config.attack || 10,
      state: config.state || 'idle',
      visible: config.visible !== false
    };

    this.entities.push(entity);
    return entity;
  }

  /**
   * 设置背景图片
   * @param {HTMLImageElement|string} image - 图片对象或 URL
   */
  setBackground(image) {
    if (typeof image === 'string') {
      this.background.image = new Image();
      this.background.image.src = image;
    } else {
      this.background.image = image;
    }
  }

  /**
   * 设置背景颜色
   * @param {string} color 
   */
  setBackgroundColor(color) {
    this.background.color = color;
    this.background.image = null;
  }

  /**
   * 设置视口位置
   * @param {number} x 
   * @param {number} y 
   */
  setViewport(x, y) {
    if (!this.currentLevel) return;

    // 限制视口在关卡范围内
    this.viewport.x = Math.max(0, Math.min(x, this.currentLevel.width - this.viewport.width));
    this.viewport.y = Math.max(0, Math.min(y, this.currentLevel.height - this.viewport.height));
  }

  /**
   * 移动视口 (用于跟随玩家)
   * @param {number} dx - X 轴偏移
   * @param {number} dy - Y 轴偏移
   */
  moveViewport(dx, dy) {
    this.setViewport(this.viewport.x + dx, this.viewport.y + dy);
  }

  /**
   * 更新场景 (每帧调用)
   * @param {number} dt - 时间增量
   * @param {object} player - 玩家对象
   */
  update(dt, player) {
    // 更新实体
    this.entities.forEach(entity => {
      if (entity.update) {
        entity.update(dt, player);
      }
    });

    // 视口跟随玩家 (如果玩家存在)
    if (player && this.currentLevel) {
      const targetX = player.x - this.viewport.width / 2;
      const targetY = player.y - this.viewport.height / 2;
      this.setViewport(targetX, targetY);
    }
  }

  /**
   * 渲染场景 (每帧调用)
   */
  render() {
    // 清空画布
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 绘制背景
    this.renderBackground();

    // 绘制图层
    this.layers.forEach(layer => {
      if (layer.visible) {
        this.renderLayer(layer);
      }
    });

    // 绘制实体
    this.entities.forEach(entity => {
      if (entity.visible) {
        this.renderEntity(entity);
      }
    });
  }

  /**
   * 渲染背景
   */
  renderBackground() {
    const { x, y, width, height } = this.viewport;

    // 填充背景色
    this.ctx.fillStyle = this.background.color;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // 绘制背景图片 (支持视差)
    if (this.background.image) {
      const parallaxX = x * this.background.parallax;
      const parallaxY = y * this.background.parallax;
      
      this.ctx.save();
      this.ctx.translate(-parallaxX, -parallaxY);
      this.ctx.drawImage(this.background.image, 0, 0);
      this.ctx.restore();
    }
  }

  /**
   * 渲染图层
   * @param {object} layer 
   */
  renderLayer(layer) {
    this.ctx.save();

    // 应用视差滚动
    const parallaxX = this.viewport.x * layer.parallax;
    const parallaxY = this.viewport.y * layer.parallax;
    this.ctx.translate(-parallaxX, -parallaxY);

    // 绘制图层背景色
    if (layer.color) {
      if (this.currentLevel) {
        this.ctx.fillStyle = layer.color;
        this.ctx.fillRect(0, 0, this.currentLevel.width, this.currentLevel.height);
      }
    }

    // 绘制图层图片
    if (layer.image) {
      this.ctx.drawImage(layer.image, 0, 0);
    }

    // 绘制瓦片
    if (layer.tiles && layer.tiles.length > 0) {
      layer.tiles.forEach(tile => {
        if (tile.image) {
          this.ctx.drawImage(tile.image, tile.x, tile.y);
        } else if (tile.color) {
          this.ctx.fillStyle = tile.color;
          this.ctx.fillRect(tile.x, tile.y, tile.width || 32, tile.height || 32);
        }
      });
    }

    this.ctx.restore();
  }

  /**
   * 渲染实体
   * @param {object} entity 
   */
  renderEntity(entity) {
    this.ctx.save();

    // 计算屏幕坐标
    const screenX = entity.x - this.viewport.x;
    const screenY = entity.y - this.viewport.y;

    // 只渲染视口内的实体
    if (screenX + entity.width < 0 || screenX > this.canvas.width ||
        screenY + entity.height < 0 || screenY > this.canvas.height) {
      this.ctx.restore();
      return;
    }

    // 绘制精灵或色块
    if (entity.sprite) {
      this.ctx.drawImage(entity.sprite, screenX, screenY, entity.width, entity.height);
    } else {
      this.ctx.fillStyle = entity.color;
      this.ctx.fillRect(screenX, screenY, entity.width, entity.height);
    }

    // 绘制血条 (如果有)
    if (entity.health !== undefined && entity.health < 100) {
      this.ctx.fillStyle = '#ff0000';
      this.ctx.fillRect(screenX, screenY - 10, entity.width, 5);
      this.ctx.fillStyle = '#00ff00';
      this.ctx.fillRect(screenX, screenY - 10, entity.width * (entity.health / 100), 5);
    }

    this.ctx.restore();
  }

  /**
   * 获取关卡信息
   * @returns {object|null}
   */
  getCurrentLevel() {
    return this.currentLevel;
  }

  /**
   * 获取视口信息
   * @returns {object}
   */
  getViewport() {
    return { ...this.viewport };
  }

  /**
   * 检查实体碰撞
   * @param {object} rect1 - 矩形 1 {x, y, width, height}
   * @param {object} rect2 - 矩形 2 {x, y, width, height}
   * @returns {boolean}
   */
  checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
  }

  /**
   * 移除实体
   * @param {string} entityId 
   */
  removeEntity(entityId) {
    this.entities = this.entities.filter(e => e.id !== entityId);
  }

  /**
   * 清空场景
   */
  clear() {
    this.currentLevel = null;
    this.layers = [];
    this.entities = [];
    this.setViewport(0, 0);
  }
}

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Scene;
}
