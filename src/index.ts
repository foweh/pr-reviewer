/**
 * PR Reviewer 🤖 — Probot GitHub App
 *
 * 自动审查 Pull Request：
 *  - 检查 PR 标题是否符合 Conventional Commits
 *  - 扫描 diff 中的调试代码残留 (console.log / print / debugger)
 *  - 检测是否忘了更新文档或测试文件
 *  - 给出友好评论
 */

import { Probot } from "probot";
import { checkTitle } from "./rules/title-check";
import { checkDebugCode } from "./rules/debug-code";
import { checkDocAndTests } from "./rules/doc-test-check";
import { buildComment } from "./utils/comment";

export default (app: Probot) => {
  app.log.info("PR Reviewer 已启动！");

  app.on(["pull_request.opened", "pull_request.synchronize"], async (ctx) => {
    const { pull_request, repository } = ctx.payload;
    const pr = pull_request;
    const owner = repository.owner.login;
    const repo = repository.name;
    const prNumber = pr.number;

    app.log.info(`审查 PR #${prNumber}: ${pr.title}`);

    // 1. 获取 PR 的 diff
    const diffResponse = await ctx.octokit.pulls.get({
      owner,
      repo,
      pull_number: prNumber,
      mediaType: { format: "diff" },
    });
    const diff = String(diffResponse.data);

    // 2. 获取 PR 所涉及的文件列表
    const filesResponse = await ctx.octokit.pulls.listFiles({
      owner,
      repo,
      pull_number: prNumber,
    });
    const changedFiles = filesResponse.data.map((f: any) => f.filename);

    // 3. 运行所有检查规则
    const results = await Promise.all([
      checkTitle(pr.title),
      checkDebugCode(diff),
      checkDocAndTests(changedFiles, diff),
    ]);

    const allIssues = results.flat();
    const comment = buildComment(allIssues, pr.title, pr.user?.login);

    // 4. 发表审查评论（只保留最新一条，避免刷屏）
    const existingComments = await ctx.octokit.issues.listComments({
      owner,
      repo,
      issue_number: prNumber,
    });

    const botComment = existingComments.data.find(
      (c: any) =>
        c.user?.type === "Bot" && c.body?.includes("<!-- pr-reviewer -->")
    );

    if (botComment) {
      await ctx.octokit.issues.updateComment({
        owner,
        repo,
        comment_id: botComment.id,
        body: comment,
      });
    } else {
      await ctx.octokit.issues.createComment({
        owner,
        repo,
        issue_number: prNumber,
        body: comment,
      });
    }

    // 5. 如果有严重问题，添加一个 check run
    const hasErrors = allIssues.some((i) => i.severity === "error");
    if (hasErrors) {
      await ctx.octokit.checks.create({
        owner,
        repo,
        name: "PR Reviewer",
        head_sha: pr.head.sha,
        status: "completed",
        conclusion: "action_required",
        output: {
          title: "PR 审查发现问题",
          summary: `发现 ${allIssues.length} 个问题，其中 ${allIssues.filter((i) => i.severity === "error").length} 个严重问题。`,
        },
      });
    }
  });
};
