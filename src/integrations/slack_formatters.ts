export function stripBotMention(text: string): string {
  return (text || "").replace(/^<@[^>]+>\s*/, "").trim();
}

export function stripLeadingUserMention(text: string): string {
  return (text || "")
    .replace(/^(<@[^>]+>|@[^\s,:：，]+)[\s,:：，-]*/, "")
    .trim();
}
