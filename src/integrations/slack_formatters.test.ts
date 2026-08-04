import { describe, it, expect } from "vitest";
import {
  stripBotMention,
  stripLeadingUserMention,
} from "./slack_formatters.js";

describe("stripBotMention", () => {
  it("removes leading bot mention", () => {
    expect(stripBotMention("<@U123ABC> hello")).toBe("hello");
  });

  it("returns empty string for mention-only text", () => {
    expect(stripBotMention("<@U123ABC>")).toBe("");
  });

  it("handles empty input", () => {
    expect(stripBotMention("")).toBe("");
  });

  it("does not remove mid-text mentions", () => {
    expect(stripBotMention("hey <@U123ABC> check this")).toBe(
      "hey <@U123ABC> check this"
    );
  });
});

describe("stripLeadingUserMention", () => {
  it("removes leading slack user mention", () => {
    expect(stripLeadingUserMention("<@U123ABC> hello")).toBe("hello");
  });

  it("removes leading @name mention", () => {
    expect(stripLeadingUserMention("@ZhouJiao 可以，我再试一次")).toBe(
      "可以，我再试一次"
    );
  });

  it("removes punctuation after mention", () => {
    expect(stripLeadingUserMention("@ZhouJiao: hello")).toBe("hello");
  });

  it("does not remove non-leading mentions", () => {
    expect(stripLeadingUserMention("hello @ZhouJiao")).toBe(
      "hello @ZhouJiao"
    );
  });
});
