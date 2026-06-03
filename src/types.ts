/**
 * PR Reviewer 类型定义
 */

export interface ReviewIssue {
  /** 问题严重性 */
  severity: "error" | "warning" | "info";
  /** 分类标签 */
  category: "title" | "debug-code" | "documentation" | "tests" | "convention";
  /** 标题 */
  title: string;
  /** 详细描述（markdown） */
  description: string;
  /** 可选：修复建议 */
  suggestion?: string;
}
