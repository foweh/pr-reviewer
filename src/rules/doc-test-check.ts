/**
 * 规则：检查代码变更时是否忘了更新文档或测试文件
 *
 * 逻辑:
 *  - 如果变更了 src/ 下的代码、但没有变更对应的 .test./.spec. 文件 → 提示
 *  - 如果变更了接口/函数签名、但没有变更 .md 文档 → 提示
 *  - 如果变更内容很大（+100行以上）、但没有新测试 → 提示
 *  - 检查是否漏了 CHANGELOG.md 更新
 */

import { ReviewIssue } from "../types";

export function checkDocAndTests(
  changedFiles: string[],
  diff: string
): ReviewIssue[] {
  const issues: ReviewIssue[] = [];

  if (!changedFiles || changedFiles.length === 0) return issues;

  // --- 1. CHANGELOG 检查 ---
  const hasChangelogUpdate = changedFiles.some((f) =>
    f.toLowerCase().includes("changelog")
  );
  if (!hasChangelogUpdate) {
    issues.push({
      severity: "info",
      category: "documentation",
      title: "CHANGELOG 未更新",
      description: "这个 PR 没有更新 CHANGELOG 文件。",
      suggestion:
        "如果是功能变更或修复，建议在 CHANGELOG 中记录一下，方便用户了解更新内容。",
    });
  }

  // --- 2. 代码文件变更 → 测试文件检查 ---
  const codeFiles = changedFiles.filter(
    (f) =>
      !f.includes("test") &&
      !f.includes("spec") &&
      !f.includes(".md") &&
      !f.includes("CHANGELOG") &&
      !f.includes("config") &&
      !f.includes(".json") &&
      !f.includes(".yml") &&
      !f.includes(".yaml")
  );

  const testFiles = changedFiles.filter(
    (f) =>
      f.includes(".test.") ||
      f.includes(".spec.") ||
      f.includes("__tests__") ||
      f.includes("tests/") ||
      f.includes("test/")
  );

  const hasCodeChanged = codeFiles.length > 0;
  const hasTestsChanged = testFiles.length > 0;

  if (hasCodeChanged && !hasTestsChanged) {
    // 检查 diff 大小的严重程度
    const addedLines = countAddedLines(diff);

    if (addedLines > 200) {
      issues.push({
        severity: "warning",
        category: "tests",
        title: `大范围代码变更（+${addedLines}行）但没有测试更新`,
        description:
          "你变更了较多代码，但没有新增或修改测试文件。建议为新增功能补充测试用例。",
        suggestion: "至少为主逻辑路径添加单元测试，确保回归安全。",
      });
    } else if (addedLines > 50) {
      issues.push({
        severity: "info",
        category: "tests",
        title: "代码有变更但测试未更新",
        description: `变更了 ${codeFiles.length} 个源文件（+${addedLines}行），但未检测到测试文件变更。`,
        suggestion: "如果有新功能，建议为其添加测试用例。",
      });
    }
  }

  // --- 3. API/接口变更 → 文档检查 ---
  const apiFiles = changedFiles.filter(
    (f) =>
      f.includes("api") ||
      f.includes("router") ||
      f.includes("controller") ||
      f.includes("handler") ||
      f.includes("service") ||
      f.includes("schema")
  );

  const docFiles = changedFiles.filter((f) => f.endsWith(".md"));

  if (apiFiles.length > 0 && docFiles.length === 0) {
    issues.push({
      severity: "info",
      category: "documentation",
      title: "API/接口文件有变更但文档未更新",
      description: `变更了 ${apiFiles.length} 个接口相关文件，但 README 或 API 文档没有同步更新。`,
      suggestion: "如果修改了接口行为或新增了接口，请更新相关文档。",
    });
  }

  // --- 4. README 检查（如果新增了主要功能）---
  const hasReadmeUpdate = changedFiles.some(
    (f) => f.toLowerCase() === "readme.md"
  );
  // 只在有新增文件时才提示 README
  const addedFiles = changedFiles.filter((f) => {
    // diff 中不包含新增文件的信息，我们用 listFiles 的结果
    return true; // 简化处理
  });

  return issues;
}

function countAddedLines(diff: string): number {
  if (!diff) return 0;
  return diff
    .split("\n")
    .filter((line) => line.startsWith("+") && !line.startsWith("+++")).length;
}
