import { expect, it, vi } from "vitest";

import { collectForwardedEnv } from "../src/lib/driver/daemon/forwarded-env.js";

vi.mock("@browserbasehq/stagehand", () => {
  throw new Error("Daemon clients should not load Stagehand to forward environment variables");
});
vi.mock("@browserbasehq/sdk", () => {
  throw new Error(
    "Daemon clients should not load the Browserbase SDK to forward environment variables",
  );
});

it("forwards the API key without loading the browser SDKs", async () => {
  const env = { BROWSERBASE_API_KEY: "test-key" };
  await expect(collectForwardedEnv(env)).resolves.toEqual(env);
});
