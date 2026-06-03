# PR Reviewer

> 自动审查你的 Pull Request，发现质量问题、规范问题、遗漏文档，并给出友好的改进建议。

[![GitHub Stars](https://img.shields.io/github/stars/foweh/pr-reviewer?style=social)]()
[![Node.js](https://img.shields.io/badge/Node.js-18+-green)]()
[![License MIT](https://img.shields.io/badge/license-MIT-blue)]()
[![Docker](https://img.shields.io/badge/docker-ready-blue)]()

---

## 功能

| 检查项 | 说明 | 严重级别 |
|--------|------|---------|
| PR 标题规范 | 是否符合 Conventional Commits 格式 | warning |
| 调试代码残留 | console.log / debugger / print() 等 | error |
| CHANGELOG 更新 | 是否忘了更新变更日志 | info |
| 测试覆盖率 | 大变更是否缺少测试更新 | warning |
| 文档同步 | API/接口变更是否忘了更新文档 | info |
| 代码标记 | TODO / FIXME / HACK 标记提醒 | info |

> 友好至上 -- 不是冷冰冰的 CI 失败，而是像 Code Review 伙伴一样的温馨提醒。

---

## 从零创建 GitHub App（完整指南）

按照以下步骤，10 分钟就能把 PR Reviewer 跑起来。

### 第一步：注册 GitHub App

1. 打开 [GitHub Settings > Developer settings > GitHub Apps](https://github.com/settings/apps/new)
2. 填写以下字段：

| 字段 | 值 |
|------|------|
| **GitHub App name** | `pr-reviewer`（或其他名字） |
| **Homepage URL** | `https://github.com/foweh/pr-reviewer` |
| **Webhook URL** | 部署后再填，先填 `https://example.com` |
| **Webhook secret** | 点 Generate，复制保存 |
| **Permissions** | 见下表 |
| **Subscribe to events** | 勾选 **Pull requests** |

### 第二步：设置权限

在 Permissions 页面设置：

| 权限 | 级别 |
|------|------|
| Pull requests | Read & write |
| Checks | Read & write |
| Issues | Read & write |
| Contents | Read-only |
| Metadata | Read-only |

### 第三步：生成私钥

1. 页面滚动到底部，点击 **Generate a private key**
2. 下载 `.pem` 文件，安全保存
3. 记下页面上方的 **App ID**（纯数字）

### 第四步：安装 App

1. 在 App 设置页左侧，点击 **Install App**
2. 选择你要安装的仓库（可以选所有仓库或指定仓库）
3. 记下 Installation ID（URL 中的数字）

---

## 部署

### 方式一：部署到 Fly.io（推荐，免费额度够用）

```bash
# 安装 flyctl
curl -fsSL https://fly.io/install.sh | sh

# 登录
fly auth login

# 在项目目录下部署
cd pr-reviewer
fly launch --immediate

# 设置环境变量（用你的 GitHub App 信息）
fly secrets set APP_ID=your_app_id
fly secrets set WEBHOOK_SECRET=your_webhook_secret
fly secrets set PRIVATE_KEY="$(cat /path/to/your-private-key.pem)"
```

部署完成后，回到 GitHub App 设置页，把 **Webhook URL** 更新为 `https://你的应用名.fly.dev/api/github/webhooks`。

### 方式二：部署到 Railway

一键部署：

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/template/xxx)

或者手动：

```bash
# 安装 Railway CLI
npm i -g @railway/cli

# 登录
railway login

# 在项目目录
railway init
railway up

# 设置环境变量
railway secrets set APP_ID=your_app_id
railway secrets set WEBHOOK_SECRET=your_webhook_secret
railway secrets set PRIVATE_KEY="$(cat /path/to/your-private-key.pem)"
```

### 方式三：部署到 Render

1. 在 [Render Dashboard](https://dashboard.render.com/) 点击 **New + > Web Service**
2. 连接你的 GitHub 仓库
3. 选择 Docker 作为运行时
4. 设置环境变量（同上）
5. 部署后更新 Webhook URL

### 方式四：Docker 部署（任意 VPS）

```bash
docker build -t pr-reviewer .
docker run -d \
  -p 3000:3000 \
  -e APP_ID=your_app_id \
  -e WEBHOOK_SECRET=your_webhook_secret \
  -e PRIVATE_KEY="$(cat /path/to/your-private-key.pem)" \
  pr-reviewer
```

---

## 本地开发

```bash
# 克隆
git clone https://github.com/foweh/pr-reviewer.git
cd pr-reviewer

# 安装依赖
npm install

# 复制环境变量模板
cp .env.example .env
# 编辑 .env 填入你的 GitHub App 信息

# 使用 smee.io 转发 webhook 到本地
npx smee -u https://smee.io/your-channel -t http://localhost:3000/api/github/webhooks

# 启动开发服务
npm run dev
```

---

## 自定义规则

除了内置规则，你可以通过 `.pr-reviewer.yml` 在仓库中配置自定义规则：

```yaml
rules:
  ignore:
    - debug-code
    - changelog-check

  custom:
    - pattern: "api_key|password|secret"
      message: "检测到疑似敏感信息，请确认没有泄露密钥"
      severity: error
```

### 规则配置项

| 参数 | 类型 | 说明 |
|------|------|------|
| `ignore` | string[] | 禁用的内置规则名称 |
| `custom[].pattern` | string | 正则表达式 |
| `custom[].message` | string | 提示文案 |
| `custom[].severity` | string | error / warning / info |

---

## 测试

```bash
npm test            # 运行测试
npm run test:watch  # 监听模式
```

## 项目结构

```
pr-reviewer/
├── Dockerfile
├── fly.toml
├── railway.json
├── src/
│   ├── index.ts              # Probot 入口
│   ├── types.ts              # 类型定义
│   ├── rules/
│   │   ├── index.ts          # 规则引擎入口
│   │   ├── title-check.ts    # 标题规范检查
│   │   ├── debug-code.ts     # 调试代码检测
│   │   └── doc-test-check.ts # 文档/测试检查
│   └── utils/
│       └── comment.ts        # 评论生成器
├── tests/
│   ├── rules.test.ts         # 规则单元测试
│   └── fixtures/             # 测试夹具
├── package.json
└── tsconfig.json
```

## 贡献

欢迎 PR！请确保：
1. 添加对应测试
2. 通过 `npm test`
3. 遵守 Conventional Commits

## License

MIT
