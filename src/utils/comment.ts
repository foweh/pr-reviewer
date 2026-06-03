/**
 * 构建 PR 审查评论（Markdown 格式）
 */

import { ReviewIssue } from "../types";

const SEVERITY_LABELS: Record<string, string> = {
  error: "[需要修复]",
  warning: "[建议处理]",
  info: "[仅供参考]",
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
    ? `Hi @${author}，感谢你的贡献！`
    : "感谢你的贡献！";

  const sorted = [...issues].sort((a, b) => {
    const order = { error: 0, warning: 1, info: 2 };
    return order[a.severity] - order[b.severity];
  });

  const errors = issues.filter((i) => i.severity === "error");
  const warnings = issues.filter((i) => i.severity === "warning");
  const infos = issues.filter((i) => i.severity === "info");

  const parts: string[] = [
    "<!-- pr-reviewer -->",
    "## PR 审查报告",
    `${greeting}`,
  ];

  const badgeParts: string[] = [];
  if (errors.length) badgeParts.push(`[错误] ${errors.length}个问题`);
  if (warnings.length) badgeParts.push(`[警告] ${warnings.length}个建议`);
  if (infos.length) badgeParts.push(`[提示] ${infos.length}条提醒`);
  if (badgeParts.length === 0) {
    parts.push("");
    parts.push("### 完美！没有发现问题");
    parts.push("你的 PR 质量很棒，继续保持！");
    parts.push("");
    parts.join("\n");
  }

  if (badgeParts.length > 0) {
    parts.push("");
    parts.push(`**摘要:** ${badgeParts.join(" | ")}`);
    parts.push("");
  }

  if (sorted.length > 0) {
    for (const issue of sorted) {
      const label = SEVERITY_LABELS[issue.severity] || "";
      const categoryLabel = CATEGORY_LABELS[issue.category] || issue.category;

      parts.push(
        `### ${issue.title}`,
        `> ${label} | ${categoryLabel}`,
        "",
        issue.description,
        ""
      );

      if (issue.suggestion) {
        parts.push(
          "**建议:**",
          "",
          issue.suggestion,
          ""
        );
      }

      parts.push("---", "");
    }
  }

  parts.push(
    "",
    "> 我是 PR Reviewer 机器人，由 [Probot](https://probot.github.io/) 驱动。",
    `> 如果你觉得这个审查有帮助，欢迎给 [pr-reviewer](https://github.com/foweh/pr-reviewer) Star 收藏！`
  );

  return parts.join("\n");
}
