import { describe, it, expect } from "vitest";
import { checkTitle } from "../src/rules/title-check";
import { checkDebugCode } from "../src/rules/debug-code";
import { checkDocAndTests } from "../src/rules/doc-test-check";

describe("checkTitle", () => {
  it("应该通过规范的 Conventional Commits 标题", () => {
    const result = checkTitle("feat: add user login");
    expect(result.some((r) => r.severity === "error")).toBe(false);
    expect(result.some((r) => r.category === "title" && r.title.includes("✅"))).toBe(true);
  });

  it("应该通过带 scope 的规范标题", () => {
    const result = checkTitle("fix(api): handle timeout error");
    expect(result.some((r) => r.severity === "error")).toBe(false);
  });

  it("应该警告非规范标题", () => {
    const result = checkTitle("some random title");
    expect(result.some((r) => r.category === "title" && r.severity === "warning")).toBe(true);
  });

  it("应该报错空标题", () => {
    const result = checkTitle("");
    expect(result.some((r) => r.severity === "error")).toBe(true);
  });

  it("应该识别未知的提交类型", () => {
    const result = checkTitle("wtf: something strange");
    expect(result.some((r) => r.title.includes("未知的提交类型"))).toBe(true);
  });
});

describe("checkDebugCode", () => {
  const cleanDiff = `diff --git a/src/index.ts b/src/index.ts
index abc..def 100644
--- a/src/index.ts
+++ b/src/index.ts
@@ -1,3 +1,5 @@
-const a = 1;
+const a = 2;
+function hello() {
+  return "world";
+}`;

  const debuggerDiff = `diff --git a/src/app.ts b/src/app.ts
--- a/src/app.ts
+++ b/src/app.ts
@@ -1,3 +1,5 @@
+function test() {
+  debugger;
+  return 42;
+}`;

  const consoleDiff = `diff --git a/src/app.ts b/src/app.ts
--- a/src/app.ts
+++ b/src/app.ts
@@ -1,3 +1,6 @@
+console.log("debug info");
+const x = 1;
+console.debug("another one");`;

  it("应该不报错干净的 diff", () => {
    const result = checkDebugCode(cleanDiff);
    expect(result.filter((r) => r.severity === "error" || r.severity === "warning")).toHaveLength(0);
  });

  it("应该检测 debugger 语句", () => {
    const result = checkDebugCode(debuggerDiff);
    expect(result.some((r) => r.category === "debug-code" && r.severity === "error")).toBe(true);
  });

  it("应该检测 console.log 残留", () => {
    const result = checkDebugCode(consoleDiff);
    const consoleIssues = result.filter((r) => r.title.includes("console.log"));
    expect(consoleIssues.length).toBeGreaterThan(0);
  });

  it("应该处理空 diff", () => {
    const result = checkDebugCode("");
    expect(result).toHaveLength(0);
  });
});

describe("checkDocAndTests", () => {
  it("应该提示未更新 CHANGELOG", () => {
    const result = checkDocAndTests(["src/index.ts"], "");
    expect(result.some((r) => r.title.includes("CHANGELOG"))).toBe(true);
  });

  it("应该不提示 CHANGELOG 当已更新", () => {
    const result = checkDocAndTests(["src/index.ts", "CHANGELOG.md"], "");
    expect(result.some((r) => r.title.includes("CHANGELOG"))).toBe(false);
  });

  it("应该提示大变更缺少测试", () => {
    const diff = Array(300).fill("+new line of code").join("\n");
    const result = checkDocAndTests(["src/index.ts"], diff);
    expect(result.some((r) => r.category === "tests" && r.severity === "warning")).toBe(true);
  });

  it("不应该提示只有测试文件变更", () => {
    const result = checkDocAndTests(["src/index.test.ts"], "");
    expect(result.some((r) => r.category === "tests")).toBe(false);
  });
});
