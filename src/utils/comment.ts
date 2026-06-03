/**
 * 构建 PR 审查评论（Markdown 格式）
 */

import { ReviewIssue } from "../types";

const SEVERITY_ICONS: Record<string, string> = {
  error: "🛑",
  warning: "⚠️",
  info: "ℹ️",
};

const SEVERITY_LABELS: Record<string, string> = {
  error: "需要修复",
  warning: "建议处理",
  info: "仅供参考",
};

const CATEGORY_LABELS: Record<string, string> = {
  title: "标题规范",
  "debug-code": "调试代码",
  documentation: "文档",
  tests: "测试",
  convention: "代码习惯",
};

export function buildComment(
  issues: ReviewIssue[],
  prTitle: string,
  author?: string
): string {
  const greeting = author
    ? `Hi @${author}，感谢你的贡献！👋`
    : "感谢你的贡献！👋";

  // 按严重程度分组
  const sorted = [...issues].sort((a, b) => {
    const order = { error: 0, warning: 1, info: 2 };
    return order[a.severity] - order[b.severity];
  });

  const errors = issues.filter((i) => i.severity === "error");
  const warnings = issues.filter((i) => i.severity === "warning");
  const infos = issues.filter((i) => i.severity === "info");

  // 构建各部分
  const parts: string[] = [
    "<!-- pr-reviewer -->",
    `## 🤖 PR 审查报告`,
    `${greeting}`,
  ];

  // 总结徽章
  const badgeParts: string[] = [];
  if (errors.length) badgeParts.push(`🛑 ${errors.length}个问题`);
  if (warnings.length) badgeParts.push(`⚠️ ${warnings.length}个建议`);
  if (infos.length) badgeParts.push(`ℹ️ ${infos.length}条提醒`);
  if (badgeParts.length === 0) {
    parts.push("");
    parts.push("### 🎉 完美！没有发现问题");
    parts.push("你的 PR 质量很棒，继续保持！");
    parts.push("");
    parts.join("\n");
  }

  if (badgeParts.length > 0) {
    parts.push("");
    parts.push(`**摘要:** ${badgeParts.join(" · ")}`);
    parts.push("");
  }

  // 问题列表
  if (sorted.length > 0) {
    for (const issue of sorted) {
      const icon = SEVERITY_ICONS[issue.severity] || "•";
      const label = SEVERITY_LABELS[issue.severity] || "";
      const categoryLabel = CATEGORY_LABELS[issue.category] || issue.category;

      parts.push(
        `### ${icon} ${issue.title}`,
        `> **${label}** · ${categoryLabel}`,
        "",
        issue.description,
        ""
      );

      if (issue.suggestion) {
        parts.push(
          "**💡 建议:**",
          "",
          issue.suggestion,
          ""
        );
      }

      parts.push("---", "");
    }
  }

  // 页脚
  parts.push(
    "",
    "> 💬 _我是 PR Reviewer 机器人，由 [Probot](https://probot.github.io/) 驱动。",
    "> 如果你觉得这个审查有帮助，欢迎给 [pr-reviewer](https://github.com/YOUR_USERNAME/pr-reviewer) ⭐ 收藏！_"
  );

  return parts.join("\n");
}
