import { describe, expect, it, vi } from "vitest";
import { AzureDevOpsClient, AzureDevOpsApiError } from "../../src/clients/azureDevOpsClient.js";

function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...headers } });
}

describe("AzureDevOpsClient", () => {
  it("sends a Basic auth header derived from the PAT, and pins api-version", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse({ value: [] }));
    const client = new AzureDevOpsClient({
      organization: "my-org",
      project: "my-project",
      personalAccessToken: "secret-pat",
      fetchImpl
    });

    await client.getProject("/_apis/teams");

    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toContain("https://dev.azure.com/my-org/my-project/_apis/teams");
    expect(url).toContain("api-version=7.1");
    const headers = init.headers as Record<string, string>;
    expect(headers.Authorization).toBe(`Basic ${Buffer.from(":secret-pat").toString("base64")}`);
  });

  it("throws a redacted AzureDevOpsApiError on 401 without leaking the PAT", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse({ message: "unauthorized" }, 401));
    const client = new AzureDevOpsClient({
      organization: "my-org",
      project: "my-project",
      personalAccessToken: "secret-pat",
      fetchImpl
    });

    await expect(client.getProject("/_apis/teams")).rejects.toThrow(AzureDevOpsApiError);
    try {
      await client.getProject("/_apis/teams");
    } catch (err) {
      expect((err as Error).message).not.toContain("secret-pat");
      expect((err as AzureDevOpsApiError).isAuthError).toBe(true);
    }
  });

  it("retries on a 429 and eventually succeeds", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({}, 429, { "Retry-After": "0" }))
      .mockResolvedValueOnce(jsonResponse({ value: [] }));

    const client = new AzureDevOpsClient({
      organization: "my-org",
      project: "my-project",
      personalAccessToken: "secret-pat",
      fetchImpl
    });

    const result = await client.getProject<{ value: unknown[] }>("/_apis/teams");
    expect(result.value).toEqual([]);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it("gives up after exhausting retries on repeated 5xx and throws AzureDevOpsApiError", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse({}, 503));
    const client = new AzureDevOpsClient({
      organization: "my-org",
      project: "my-project",
      personalAccessToken: "secret-pat",
      fetchImpl
    });

    await expect(client.getProject("/_apis/teams")).rejects.toThrow(AzureDevOpsApiError);
    expect(fetchImpl).toHaveBeenCalledTimes(3);
  });
});
