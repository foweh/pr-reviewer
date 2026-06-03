# 🤖 PR Reviewer

> 自动审查你的 Pull Request，发现质量问题、规范问题、遗漏文档……并给出友好的改进建议。

[![GitHub Stars](https://img.shields.io/github/stars/YOUR_USERNAME/pr-reviewer?style=social)]()
[![Node.js](https://img.shields.io/badge/Node.js-18+-green)]()
[![License MIT](https://img.shields.io/badge/license-MIT-blue)]()

---

## ✨ 它能做什么

| 检查项 | 说明 | 严重级别 |
|--------|------|---------|
| **PR 标题规范** | 是否符合 Conventional Commits 格式 | ⚠️ warning |
| **调试代码残留** | console.log / debugger / print() 等 | 🛑 error |
| **CHANGELOG 更新** | 是否忘了更新变更日志 | ℹ️ info |
| **测试覆盖率** | 大变更是否缺少测试更新 | ⚠️ warning |
| **文档同步** | API/接口变更是否忘了更新文档 | ℹ️ info |
| **代码标记** | TODO / FIXME / HACK 标记提醒 | ℹ️ info |

> **友好至上** — 不是冷冰冰的 CI 失败，而是像 Code Review 伙伴一样的温馨提醒。

## 🚀 快速开始

### 作为 GitHub App 安装

1. 前往 [GitHub Apps 注册页](https://github.com/settings/apps/new) 创建一个新 App
2. 设置 Webhook URL 为 `https://your-deployed-url/api/github/webhooks`
3. 订阅 Pull Request 事件
4. 安装到你的仓库
5. 配置环境变量（见 `.env.example`）

### 本地开发

```bash
# 克隆
git clone https://github.com/YOUR_USERNAME/pr-reviewer.git
cd pr-reviewer

# 安装依赖
npm install

# 运行测试
npm test

# 本地开发（需要 smee.io 转发 webhook）
npm run dev
```

## 🔧 自定义规则

除了内置规则，你可以通过 `.pr-reviewer.yml` 在仓库中配置自定义规则：

```yaml
rules:
  # 忽略某些类型的检查
  ignore:
    - debug-code
    - changelog-check

  # 自定义关键词检测
  custom:
    - pattern: "api_key|password|secret"
      message: "⚠️ 检测到疑似敏感信息，请确认没有泄露密钥"
      severity: error
```

### 规则配置项

| 参数 | 类型 | 说明 |
|------|------|------|
| `ignore` | string[] | 禁用的内置规则名称 |
| `custom[].pattern` | string | 正则表达式 |
| `custom[].message` | string | 提示文案 |
| `custom[].severity` | string | error / warning / info |

## 🧪 测试

```bash
npm test            # 运行测试
npm run test:watch  # 监听模式
```

## 🏗 项目结构

```
pr-reviewer/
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

## 📦 部署

一键部署到 Railway / Fly.io / Render：

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/template/xxx)
[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy)

## 🤝 贡献

欢迎 PR！请确保：
1. 添加对应测试
2. 通过 `npm test`
3. 遵守 Conventional Commits

## 📄 License

MIT
