# 三国战记 v3.0 - 图片优化建议

## 📊 优化目标

- **加载速度**：减少初始加载时间
- **内存占用**：降低运行时内存使用
- **渲染性能**：提高帧率和流畅度
- **文件大小**：减小安装包体积

---

## 🎯 图片格式优化

### 1. PNG 优化（当前格式）

**工具推荐：**
- [pngquant](https://pngquant.org/) - 有损压缩，可减少 70% 体积
- [OptiPNG](http://optipng.sourceforge.net/) - 无损压缩
- [PNGGauntlet](https://pnggauntlet.com/) - Windows 优化工具

**优化命令：**
```bash
# pngquant 压缩（推荐）
pngquant --quality=65-80 --speed=1 *.png

# OptiPNG 无损优化
optipng -o7 *.png

# 批量处理
for file in *.png; do
    pngquant --ext .png --force --quality=65-80 "$file"
done
```

**预期效果：**
- 角色立绘：500KB → 150KB（减少 70%）
- 场景背景：800KB → 250KB（减少 69%）
- UI 元素：50KB → 20KB（减少 60%）
- 特效素材：100KB → 35KB（减少 65%）

---

### 2. WebP 格式（可选）

**优势：**
- 比 PNG 小 25-35%
- 支持透明背景
- 现代浏览器/引擎支持良好

**转换命令：**
```bash
# 使用 cwebp
cwebp -q 80 -lossless input.png -o output.webp

# 批量转换
for file in *.png; do
    cwebp -q 80 "$file" -o "${file%.png}.webp"
done
```

**Unity 中使用：**
```csharp
// 自动导入为 WebP
// 在 Texture Importer 中设置 Texture Format 为 ASTC 或 ETC2
```

---

### 3. ASTC/ETC2 压缩（移动端）

**Unity 设置：**
```
Texture Importer → Advanced
- Format: ASTC 6x6 (高质量) 或 ASTC 8x8 (平衡)
- Compression: High Quality
- Generate Mip Maps: 勾选（3D 场景）
```

**各平台推荐格式：**
| 平台 | 推荐格式 | 压缩比 |
|------|---------|--------|
| iOS | ASTC 6x6 | 4:1 |
| Android (Adreno) | ASTC 6x6 | 4:1 |
| Android (Mali) | ETC2 | 4:1 |
| PC | DXT5/BC3 | 4:1 |

---

## 📐 尺寸优化

### 1. 多级分辨率策略

**为不同设备生成多个版本：**

```
characters/
├── guanyu@2x.png    # 512x768 (高清设备)
├── guanyu@1x.png    # 256x384 (标准设备)
└── guanyu@0.5x.png  # 128x192 (低配设备)
```

**Unity 中设置 Sprite Atlas：**
```csharp
// 自动根据设备 DPI 选择
SpriteAtlas atlas = Resources.Load<SpriteAtlas>("Characters");
```

### 2. 九宫格切片（9-Slice）

**适用于 UI 元素：**
- 按钮背景
- 边框
- 对话框

**优势：**
- 任意拉伸不变形
- 只需一张小图
- 节省 90% 空间

**Unity 设置：**
```
Texture Importer → Sprite Mode: Multiple
→ Sprite Editor → Border 设置 (如：10,10,10,10)
```

---

## 🗂️ 资源打包策略

### 1. Sprite Atlas（Unity）

**创建 Atlas：**
```
Assets → Create → 2D → Sprite Atlas

配置：
- Include：拖入对应图片
- Packing Settings:
  - Maximum Size: 2048
  - Padding: 2
  - Enable Rotation: ✓
  - Tight Packing: ✓
```

**推荐分组：**
```
Atlas_Characters    # 角色立绘
Atlas_UI_Buttons    # UI 按钮
Atlas_UI_Icons      # UI 图标
Atlas_UI_Frames     # UI 边框
Atlas_Effects       # 特效素材
Atlas_Backgrounds   # 场景背景
```

**预期效果：**
- 减少 Draw Calls
- 提高渲染性能 30-50%
- 减少内存碎片

---

### 2. AssetBundle 分包

**按场景分包：**
```csharp
// 构建脚本示例
BuildPipeline.BuildAssetBundles(
    "AssetBundles",
    BuildAssetBundleOptions.None,
    BuildTarget.Android
);
```

**推荐分包方案：**
```
main.ab           # 核心 UI、通用资源
characters.ab     # 角色立绘
level1.ab         # 涿郡战场资源
level2.ab         # 虎牢关资源
level3.ab         # 赤壁战场资源
effects.ab        # 特效资源
```

**优势：**
- 初始包体减小 60%
- 按需下载
- 支持热更新

---

## ⚡ 加载优化

### 1. 异步加载

**Unity 示例：**
```csharp
// 异步加载 Sprite
IEnumerator LoadCharacterAsync()
{
    ResourceRequest request = Resources.LoadAsync<Sprite>("characters/guanyu");
    yield return request;
    Sprite character = request.asset as Sprite;
    // 使用 character
}

// 异步加载 AssetBundle
IEnumerator LoadAssetBundleAsync(string bundleName)
{
    UnityWebRequest request = UnityWebRequestAssetBundle.GetAssetBundle(url);
    yield return request.SendWebRequest();
    AssetBundle bundle = DownloadHandlerAssetBundle.GetContent(request);
}
```

### 2. 对象池（Object Pooling）

**适用于特效：**
```csharp
public class EffectPool : MonoBehaviour
{
    private Queue<GameObject> pool = new Queue<GameObject>();
    public GameObject effectPrefab;
    public int initialSize = 20;
    
    void Start()
    {
        for (int i = 0; i < initialSize; i++)
        {
            GameObject obj = Instantiate(effectPrefab);
            obj.SetActive(false);
            pool.Enqueue(obj);
        }
    }
    
    public GameObject GetFromPool()
    {
        if (pool.Count > 0)
        {
            GameObject obj = pool.Dequeue();
            obj.SetActive(true);
            return obj;
        }
        return Instantiate(effectPrefab);
    }
    
    public void ReturnToPool(GameObject obj)
    {
        obj.SetActive(false);
        pool.Enqueue(obj);
    }
}
```

**优势：**
- 避免运行时 Instantiate 开销
- 减少 GC 压力
- 提高特效流畅度

---

## 🎨 质量与性能平衡

### 1. 画质设置分级

```csharp
public enum QualityLevel
{
    Low,      // 50% 分辨率，低质量纹理
    Medium,   // 75% 分辨率，中质量纹理
    High,     // 100% 分辨率，高质量纹理
    Ultra     // 100% 分辨率，最高质量纹理
}
```

**各等级配置：**
| 等级 | 纹理质量 | 分辨率 | 适用设备 |
|------|---------|--------|---------|
| Low | 512x512 | 50% | 低端机 |
| Medium | 1024x1024 | 75% | 中端机 |
| High | 2048x2048 | 100% | 高端机 |
| Ultra | 4096x4096 | 100% | 旗舰机 |

### 2. 动态分辨率渲染

```csharp
// 根据帧率动态调整
void Update()
{
    if (fps < 30 && currentScale > 0.5f)
    {
        currentScale -= 0.05f;
        SetResolutionScale(currentScale);
    }
    else if (fps > 55 && currentScale < 1.0f)
    {
        currentScale += 0.05f;
        SetResolutionScale(currentScale);
    }
}
```

---

## 📦 具体优化方案

### 角色立绘优化

```bash
# 1. 使用 pngquant 压缩
pngquant --quality=65-80 --speed=1 characters/*.png

# 2. 创建 Sprite Atlas
# 在 Unity 中创建 Atlas_Characters

# 3. 设置纹理压缩格式
# iOS: ASTC 6x6
# Android: ASTC 6x6 或 ETC2
```

**优化前后对比：**
| 项目 | 优化前 | 优化后 | 提升 |
|------|--------|--------|------|
| 文件大小 | 1.5MB | 450KB | -70% |
| 加载时间 | 300ms | 100ms | -67% |
| 内存占用 | 6MB | 2MB | -67% |

---

### 场景背景优化

```bash
# 1. 降低不必要细节（AI 生成时控制）
# 2. 使用 JPEG 背景（不需要透明）
# 3. 创建多级 mipmaps

# Unity 设置：
# Texture Importer → Generate Mip Maps: ✓
# Compression: High Quality
```

---

### UI 元素优化

```bash
# 1. 使用 9-Slice 切片
# 2. 合并小图标到 Sprite Sheet
# 3. 使用矢量图（SVG）生成多分辨率

# 工具推荐：
# - TexturePacker: 合并 Sprite Sheet
# - Inkscape: SVG 编辑
```

---

### 特效素材优化

```bash
# 1. 使用粒子系统替代序列帧
# 2. 降低特效分辨率（256x256 足够）
# 3. 使用对象池复用

# Unity Particle System 设置：
# - Max Particles: 50-100
# - Simulation Space: Local
# - Prewarm: ✓
```

---

## 🔍 性能分析工具

### Unity Profiler

```
Window → Analysis → Profiler

关注指标：
- Rendering: Batches、SetPass Calls
- Memory: Texture Memory
- CPU: Rendering、GC Alloc
```

### Frame Debugger

```
Window → Analysis → Frame Debugger

分析：
- Draw Calls 数量
- 合批情况
- 过度绘制
```

### Memory Profiler

```
Window → Analysis → Memory Profiler

检查：
- 纹理内存占用
- 内存泄漏
- 资源未释放
```

---

## ✅ 优化检查清单

### 基础优化
- [ ] 所有 PNG 使用 pngquant 压缩
- [ ] 创建 Sprite Atlas 分组
- [ ] 设置正确的纹理压缩格式
- [ ] 启用 Mip Maps（3D 场景）

### 进阶优化
- [ ] 实现对象池（特效）
- [ ] 异步加载资源
- [ ] AssetBundle 分包
- [ ] 多级分辨率支持

### 性能监控
- [ ] 集成性能分析工具
- [ ] 设置 FPS 监控
- [ ] 内存使用监控
- [ ] 加载时间监控

---

## 📊 预期优化效果

| 指标 | 优化前 | 优化后 | 提升 |
|------|--------|--------|------|
| 安装包体积 | 50MB | 15MB | -70% |
| 初始加载时间 | 5s | 1.5s | -70% |
| 内存占用 | 200MB | 80MB | -60% |
| Draw Calls | 200+ | 50+ | -75% |
| 平均 FPS | 45 | 60 | +33% |

---

## 🛠️ 推荐工具清单

| 工具 | 用途 | 平台 |
|------|------|------|
| pngquant | PNG 压缩 | 全平台 |
| OptiPNG | PNG 无损优化 | 全平台 |
| TexturePacker | Sprite Sheet 打包 | 全平台 |
| Unity Sprite Atlas | Unity 资源打包 | Unity |
| cwebp | WebP 转换 | 全平台 |
| Inkscape | SVG 编辑 | 全平台 |
| Unity Profiler | 性能分析 | Unity |

---

## 📞 技术支持

优化过程中遇到问题，请参考 Unity 官方文档或联系技术团队。

**参考文档：**
- [Unity 纹理压缩指南](https://docs.unity3d.com/Manual/TextureFormats.html)
- [Unity Sprite Atlas 文档](https://docs.unity3d.com/Manual/SpriteAtlas.html)
- [Unity AssetBundle 指南](https://docs.unity3d.com/Manual/AssetBundlesIntro.html)
