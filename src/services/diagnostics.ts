import { type ExecError } from "../integrations/codex_client.js";

export function diagnoseFailure(err: ExecError): string {
  const msg = `${err?.message ?? ""}\n${err?.stderr ?? ""}`.toLowerCase();
  if (msg.includes("bwrap: unknown option --perms")) {
    return "Codex sandbox failed because the host bubblewrap is too old for the CLI's sandbox flags. Upgrade `bwrap`, or run Codex with `CODEX_SANDBOX=danger-full-access` / `CODEX_BYPASS_SANDBOX=1` if that is acceptable on this host.";
  }
  if (msg.includes("enoent") || msg.includes("spawn codex")) {
    return "Codex CLI not found. Make sure `codex` is installed and on PATH.";
  }
  if (
    msg.includes("login") ||
    msg.includes("not logged in") ||
    msg.includes("auth")
  ) {
    return "Codex CLI authentication required. Run `codex login` and try again.";
  }
  if (msg.includes("timed out")) {
    return "Codex timed out. Shorten the request or increase the timeout.";
  }
  return "Codex execution failed. Check server stderr for details.";
}
