import { describe, expect, it, vi } from "vitest";
import custom from "./index.ts";

describe("imessage_local catalog and provider loader", () => {
  it("exposes only read actions and no proxy", async () => {
    const module = await custom.load();
    expect(module.executors["imessage_local.send"]).toBeUndefined();
    expect(module.executors["other.read_messages"]).toBeUndefined();
    expect(module.proxy).toBeUndefined();
  });

  it("maps rejected action input to a sanitized execution error before opening a database", async () => {
    const execute = (await custom.load()).executors["imessage_local.read_messages"];
    const credentialReader = vi.fn(async () => undefined);
    const result = await execute!(
      { chatId: 1, command: "send", db: "/private/do-not-read" },
      { getCredential: credentialReader },
    );
    expect(result).toMatchObject({
      ok: false,
      error: { code: "invalid_input", details: { status: 400, details: { reason: "invalid_input" } } },
    });
    expect(JSON.stringify(result)).not.toContain("/private/do-not-read");
    expect(credentialReader).not.toHaveBeenCalled();
  });
});
