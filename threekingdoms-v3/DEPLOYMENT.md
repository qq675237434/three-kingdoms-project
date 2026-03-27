# 三国战记 v3.0 - 部署说明

## ✅ 部署状态

| 项目 | 状态 | 地址 |
|------|------|------|
| **Vercel 部署** | ✅ 成功 | https://threekingdoms-v3.vercel.app |
| **自定义域名** | ⏳ 待转移 | https://threeking.bitsclock.com |

---

## 🔄 域名转移步骤

当前域名 `threeking.bitsclock.com` 绑定在旧项目 `threekingdoms` 上，需要手动转移到 v3 项目。

### 方法 1: Vercel 后台操作（推荐）

1. **访问 Vercel 控制台**
   - 打开 https://vercel.com/qq675237434s-projects/threekingdoms/settings/domains
   
2. **移除旧域名绑定**
   - 找到 `threeking.bitsclock.com`
   - 点击右侧的删除按钮 🗑️
   - 确认移除

3. **绑定到新项目**
   - 打开 https://vercel.com/qq675237434s-projects/threekingdoms-v3/settings/domains
   - 点击 "Add Domain"
   - 输入 `threeking.bitsclock.com`
   - 点击 "Add"

4. **等待 DNS 生效**
   - 通常 1-5 分钟
   - 最长 24 小时

### 方法 2: 使用 Vercel CLI

```bash
# 1. 进入旧项目目录
cd /root/.openclaw/workspace-codex/threekingdoms

# 2. 移除域名
vercel domains rm threeking.bitsclock.com --token <YOUR_VERCEL_TOKEN>

# 3. 进入新项目目录
cd /root/.openclaw/workspace-codex/threekingdoms-v3

# 4. 添加域名
vercel domains add threeking.bitsclock.com --token <YOUR_VERCEL_TOKEN>
```

---

## 📊 当前部署信息

### 新项目 (threekingdoms-v3)
- **项目 ID**: prj_vz41jbC7UFoKs2osekIiILP5zQuT
- **部署地址**: https://threekingdoms-v3.vercel.app
- **部署文件**: 58 个
- **部署大小**: 426KB

### 旧项目 (threekingdoms)
- **当前绑定域名**: threeking.bitsclock.com
- **需要**: 移除域名绑定

---

## ✅ 验证部署

域名转移后，访问以下地址验证：

1. **自定义域名**: https://threeking.bitsclock.com
2. **Vercel 地址**: https://threekingdoms-v3.vercel.app

两个地址都应该显示 v3.0 版本。

---

## 🚀 快速部署命令

```bash
# 进入项目目录
cd /root/.openclaw/workspace-codex/threekingdoms-v3

# 部署到 Vercel
vercel --prod --token <YOUR_VERCEL_TOKEN> --yes

# 查看部署状态
vercel ls --token <YOUR_VERCEL_TOKEN>
```

---

## 📝 注意事项

1. **DNS 生效时间**: 1-24 小时
2. **HTTPS 证书**: Vercel 自动申请，约 5-10 分钟
3. **缓存清除**: 可能需要清除浏览器缓存
4. **回滚**: 如需回滚，可在 Vercel 后台操作

---

**文档生成时间**: 2026-03-26 20:59  
**状态**: ✅ 部署完成，⏳ 等待域名转移
