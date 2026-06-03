/**
 * 规则：扫描 diff 中的调试代码残留
 *
 * 检测项:
 *  - console.log / console.debug / console.warn（非正式场景）
 *  - debugger 语句
 *  - print()（Python）
 *  - 注释掉的测试代码
 *  - TODO/FIXME/HACK 标记（提示，非错误）
 */

import { ReviewIssue } from "../types";

interface DebugPattern {
  regex: RegExp;
  severity: "error" | "warning" | "info";
  label: string;
  message: string;
  suggestion?: string;
}

const DEBUG_PATTERNS: DebugPattern[] = [
  {
    regex: /^\+.*\bdebugger\b/gm,
    severity: "error",
    label: "debugger 语句",
    message: "代码中包含 `debugger` 语句，这会阻塞浏览器执行。",
    suggestion: "删除 debugger 语句，或使用条件断点替代。",
  },
  {
    regex: /^\+.*\bconsole\.(log|debug|trace)\s*\(/gm,
    severity: "warning",
    label: "console.log / console.debug 残留",
    message: "代码中包含调试日志输出。",
    suggestion: "考虑删除或使用正式的日志框架（如 winston、pino）替代。",
  },
  {
    regex: /^\+.*\bprint\s*\(/gm,
    severity: "warning",
    label: "print() 调试输出 (Python)",
    message: "代码中包含 print() 调用，可能是调试残留。",
    suggestion: "考虑使用 logging 模块替代 print() 进行调试输出。",
  },
  {
    regex: /^\+.*\bdd\b.*\b/gm,
    severity: "info",
    label: "疑似调试输出 (Ruby)",
    message: "代码中包含 `dd` 调用（Ruby 调试常用）。",
    suggestion: "确认这是有意保留的调试代码还是残留。",
  },
  {
    regex: /^\+.*\bvar_dump\b/gm,
    severity: "warning",
    label: "var_dump() 调试输出 (PHP)",
    message: "代码中包含 var_dump() 调用。",
    suggestion: "使用正式的日志或调试工具替代。",
  },
  {
    regex: /^\+.*\bconsole\.warn\s*\(/gm,
    severity: "info",
    label: "console.warn 使用",
    message: "代码中包含 console.warn() 调用。",
    suggestion: "如果用于生产告警，考虑使用正式的告警框架。",
  },
  {
    regex: /^\+.*\bconsole\.error\s*\(/gm,
    severity: "info",
    label: "console.error 使用",
    message: "代码中包含 console.error() 调用。",
    suggestion: "如果用于生产错误记录，考虑使用 Sentry 等错误追踪工具。",
  },
];

const NOTE_PATTERNS: DebugPattern[] = [
  {
    regex: /^\+.*\bTODO\b/gm,
    severity: "info",
    label: "TODO 标记",
    message: "代码中有 TODO 注释。",
  },
  {
    regex: /^\+.*\bFIXME\b/gm,
    severity: "info",
    label: "FIXME 标记",
    message: "代码中有 FIXME 注释，可能有已知问题待处理。",
  },
  {
    regex: /^\+.*\bHACK\b/gm,
    severity: "info",
    label: "HACK 标记",
    message: "代码中有 HACK 标记，可能存在技术债务。",
  },
  {
    regex: /^\+.*\bXXX\b/gm,
    severity: "info",
    label: "XXX 标记",
    message: "代码中有 XXX 标记，通常表示需要特别注意的地方。",
  },
];

export function checkDebugCode(diff: string): ReviewIssue[] {
  const issues: ReviewIssue[] = [];
  const addedLines = extractAddedLines(diff);

  if (!addedLines) return issues;

  // 调试语句检查
  for (const pattern of DEBUG_PATTERNS) {
    const matches = addedLines.match(pattern.regex);
    if (matches) {
      issues.push({
        severity: pattern.severity,
        category: "debug-code",
        title: `发现 ${matches.length} 处 ${pattern.label}`,
        description: pattern.message,
        suggestion: pattern.suggestion,
      });
    }
  }

  // 标记注释检查（仅 info 级别）
  for (const pattern of NOTE_PATTERNS) {
    const matches = addedLines.match(pattern.regex);
    if (matches) {
      issues.push({
        severity: pattern.severity,
        category: "convention",
        title: `发现 ${matches.length} 处 ${pattern.label}`,
        description: pattern.message,
      });
    }
  }

  return issues;
}

/**
 * 从 diff 中提取被添加的行（以 + 开头，排除 +++ 文件头）
 */
function extractAddedLines(diff: string): string {
  if (!diff) return "";
  return diff
    .split("\n")
    .filter((line) => line.startsWith("+") && !line.startsWith("+++"))
    .join("\n");
}
