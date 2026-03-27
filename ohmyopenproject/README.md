# OpenCode 项目目录

**路径**: `/root/.openclaw/workspace-codex/ohmyopenproject`

---

## 🚀 启动方式

### 方式一：SSH 登录后启动（推荐）

```bash
# SSH 登录服务器
ssh root@119.91.207.116

# 切换到项目目录
cd /root/.openclaw/workspace-codex/ohmyopenproject

# 启动 OpenCode 交互模式
opencode
```

### 方式二：使用 tmux 或 screen

```bash
# 创建 tmux 会话
tmux new -s opencode

# 切换到项目目录
cd /root/.openclaw/workspace-codex/ohmyopenproject

# 启动 OpenCode
opencode
```

### 方式三：非交互式单次查询

```bash
cd /root/.openclaw/workspace-codex/ohmyopenproject
opencode -p "帮我创建一个 Python 项目结构" -q
```

---

## ⚙️ 配置说明

**配置文件位置**: `~/.config/opencode/config.json`

**已配置的模型**:
- MiniMax-M2.5 (默认)
- Kimi K2.5
- DeepSeek Chat/Reasoner
- 混元 TurboS/T1
- Qwen3.5 Plus/Max

---

## 📁 项目结构

```
ohmyopenproject/
├── .opencode/          # OpenCode 配置（可选）
│   └── config.json
└── src/                # 源代码目录
```

---

## 💡 使用提示

1. **交互式模式** - 直接运行 `opencode` 进入对话
2. **指定模型** - 使用 `--model minimax/MiniMax-M2.5` 指定模型
3. **项目级配置** - 在 `.opencode/config.json` 中配置项目特定设置

---

## 🔧 常见问题

**Q: 提示 "could not open a new TTY"**
A: 需要使用 SSH 登录或 tmux/screen 等终端复用器

**Q: 提示 "base url is not set"**
A: 检查 `~/.config/opencode/config.json` 配置是否正确

**Q: 想用其他模型**
A: 修改配置文件中的 `defaultModel` 或使用 `--model` 参数
