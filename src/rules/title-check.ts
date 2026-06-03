/**
 * 规则：检查 PR 标题是否符合 Conventional Commits 规范
 *
 * 格式: <type>(<scope>): <description>
 * 类型: feat|fix|docs|style|refactor|perf|test|chore|ci|build|revert
 */

import { ReviewIssue } from "../types";

const CONVENTIONAL_TYPES = [
  "feat",
  "fix",
  "docs",
  "style",
  "refactor",
  "perf",
  "test",
  "chore",
  "ci",
  "build",
  "revert",
];

const TITLE_PATTERN = /^(?<type>\w+)(\((?<scope>[\w-]+)\))?!?:\s(?<description>.+)$/;

export function checkTitle(title: string): ReviewIssue[] {
  const issues: ReviewIssue[] = [];

  if (!title || title.trim().length === 0) {
    issues.push({
      severity: "error",
      category: "title",
      title: "PR 标题为空",
      description: "请为你的 PR 添加一个有意义的标题。",
      suggestion: "例如：`feat: 添加用户登录功能`",
    });
    return issues;
  }

  const match = title.match(TITLE_PATTERN);

  if (!match) {
    // 检查是否像常规提交但格式不对
    const firstColon = title.indexOf(":");
    if (firstColon > 0 && firstColon < 20) {
      const maybeType = title.substring(0, firstColon).split("(")[0].split("!")[0].trim();
      if (!CONVENTIONAL_TYPES.includes(maybeType)) {
        issues.push({
          severity: "warning",
          category: "title",
          title: `未知的提交类型「${maybeType}」`,
          description: `「${maybeType}」不是 Conventional Commits 标准类型。`,
          suggestion: `建议使用: ${CONVENTIONAL_TYPES.join(", ")}`,
        });
      }
    }

    issues.push({
      severity: "warning",
      category: "title",
      title: "PR 标题不符合 Conventional Commits 格式",
      description: "规范的标题能让 CHANGELOG 自动生成更顺利。",
      suggestion:
        "推荐格式：`<type>(<scope>): <description>`\n" +
        "例如：`feat: 添加用户注册功能` 或 `fix(api): 修复登录接口超时`\n" +
        "常见类型：feat(新功能) / fix(修复) / docs(文档) / refactor(重构) / test(测试) / chore(杂务)",
    });
  } else {
    // 格式正确，给出鼓励
    issues.push({
      severity: "info",
      category: "title",
      title: "✅ PR 标题符合 Conventional Commits 规范",
      description: `类型: **${match.groups!.type}**${
        match.groups!.scope ? ` | 范围: **${match.groups!.scope}**` : ""
      }`,
    });
  }

  return issues;
}
