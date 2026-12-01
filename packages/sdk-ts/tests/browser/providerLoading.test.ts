import { expect, it, vi } from "vitest";

it("loads the Browserbase SDK on the first hosted operation", async () => {
  const reply = { query: "test", requestId: "test-request", results: [] };
  const loadSdk = vi.fn(() => ({
    default: class {
      search = { web: async () => reply };
    },
  }));
  vi.doMock("@browserbasehq/sdk", loadSdk);
  try {
    const { browserbase } = await import("../../src/index.js");
    expect(loadSdk).not.toHaveBeenCalled();

    await expect(browserbase.search({ apiKey: "test-key", query: "test" })).resolves.toEqual(reply);
    expect(loadSdk).toHaveBeenCalledOnce();
  } finally {
    vi.doUnmock("@browserbasehq/sdk");
  }
});
