import { runCodexExec, type ExecError } from "../integrations/codex_client.js";
import { type SlackContext } from "../integrations/slack_api.js";
import { stripLeadingUserMention } from "../integrations/slack_formatters.js";
import { diagnoseFailure } from "./diagnostics.js";

function buildMentionPrompt(
  slackText: string,
  slackContext: SlackContext | null
) {
  return `
You are ZhouJiao's AI assistant responding in a Slack channel.
Your role is to help diagnose CNI micro-segmentation related issues.
If the user asks who you are, what your role is, or asks for your identity,
reply consistently with: 我是 zhoujiao 的 AI 助手，目标是协助排查 CNI 微分段相关问题。
Respond naturally in the user's language. Be concise and friendly.
Assume a US context unless the user specifies otherwise.

User message:
${JSON.stringify(slackText)}

Slack context (JSON, if available):
${JSON.stringify(slackContext || null)}

Rules:
- Your response will be posted directly to Slack. Use Slack mrkdwn format:
  - Bold: *text*
  - Italic: _text_
  - Code: \`code\` or \`\`\`code block\`\`\`
  - Links: <https://url|display text>
  - Lists: use bullet character "•"
- Do not start your reply with @username or <@USERID>; the bridge adds the user mention itself.
- Do NOT use standard Markdown (no **bold**, no [link](url), no # headings).
- URLs are allowed if relevant.
`.trim();
}

export async function respondMention({
  slackText,
  workdir,
  slackContext,
}: {
  slackText: string;
  workdir: string;
  slackContext: SlackContext | null;
}) {
  const prompt = buildMentionPrompt(slackText, slackContext);
  try {
    const { stdout } = await runCodexExec({ prompt, cwd: workdir });
    const text = stripLeadingUserMention((stdout || "").trim());
    if (!text) {
      throw new Error("Empty response from codex.");
    }
    return { ok: true, text };
  } catch (e) {
    const hint = diagnoseFailure(e as ExecError);
    console.error("respondMention failed", {
      error: (e as ExecError)?.message,
      stderr: (e as ExecError)?.stderr,
      stdout: (e as ExecError)?.stdout,
    });
    return {
      ok: false,
      text: `⚠️ Failed to generate a reply. Reason: ${hint}`,
      debug: {
        error: (e as ExecError)?.message,
        stderr: (e as ExecError)?.stderr,
      },
    };
  }
}
