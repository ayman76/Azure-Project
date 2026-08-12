const API_VERSION = "7.1";
const MAX_RETRIES = 3;
const RETRY_BASE_DELAY_MS = 500;
const REQUEST_TIMEOUT_MS = 15000;

export class AzureDevOpsApiError extends Error {
  readonly status: number | null;
  readonly isAuthError: boolean;
  readonly isNotFound: boolean;

  constructor(message: string, status: number | null) {
    super(message);
    this.name = "AzureDevOpsApiError";
    this.status = status;
    this.isAuthError = status === 401 || status === 403;
    this.isNotFound = status === 404;
  }
}

export interface AzureDevOpsClientConfig {
  organization: string;
  project: string;
  personalAccessToken: string;
  fetchImpl?: typeof fetch;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class AzureDevOpsClient {
  private readonly organization: string;
  private readonly project: string;
  private readonly authHeader: string;
  private readonly fetchImpl: typeof fetch;

  constructor(config: AzureDevOpsClientConfig) {
    this.organization = config.organization;
    this.project = config.project;
    this.authHeader = `Basic ${Buffer.from(`:${config.personalAccessToken}`).toString("base64")}`;
    this.fetchImpl = config.fetchImpl ?? fetch;
  }

  private orgUrl(pathname: string, query?: Record<string, string>): string {
    const url = new URL(`https://dev.azure.com/${this.organization}${pathname}`);
    url.searchParams.set("api-version", API_VERSION);
    for (const [key, value] of Object.entries(query ?? {})) {
      url.searchParams.set(key, value);
    }
    return url.toString();
  }

  private teamUrl(team: string, pathname: string, query?: Record<string, string>): string {
    return this.orgUrl(`/${encodeURIComponent(this.project)}/${encodeURIComponent(team)}${pathname}`, query);
  }

  private projectUrl(pathname: string, query?: Record<string, string>): string {
    return this.orgUrl(`/${encodeURIComponent(this.project)}${pathname}`, query);
  }

  private async request<T>(url: string, init: RequestInit, attempt = 1): Promise<T> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    let response: Response;
    try {
      response = await this.fetchImpl(url, {
        ...init,
        signal: controller.signal,
        headers: {
          Authorization: this.authHeader,
          "Content-Type": "application/json",
          Accept: "application/json",
          ...(init.headers ?? {})
        }
      });
    } catch (err) {
      clearTimeout(timeout);
      if (attempt < MAX_RETRIES) {
        await sleep(RETRY_BASE_DELAY_MS * attempt);
        return this.request<T>(url, init, attempt + 1);
      }
      throw new AzureDevOpsApiError(
        `Failed to reach Azure DevOps (network error or timeout) after ${attempt} attempt(s).`,
        null
      );
    }
    clearTimeout(timeout);

    if (response.status === 429 || response.status >= 500) {
      if (attempt < MAX_RETRIES) {
        const retryAfterHeader = response.headers.get("Retry-After");
        const retryAfterMs = retryAfterHeader ? Number(retryAfterHeader) * 1000 : RETRY_BASE_DELAY_MS * attempt;
        await sleep(Number.isFinite(retryAfterMs) ? retryAfterMs : RETRY_BASE_DELAY_MS * attempt);
        return this.request<T>(url, init, attempt + 1);
      }
    }

    if (!response.ok) {
      const message =
        response.status === 401 || response.status === 403
          ? "Azure DevOps rejected the request — check that AZURE_DEVOPS_PAT is valid and has not expired."
          : response.status === 404
            ? "Azure DevOps resource not found — check AZURE_DEVOPS_ORG/AZURE_DEVOPS_PROJECT and the team identifier."
            : `Azure DevOps API request failed with status ${response.status}.`;
      throw new AzureDevOpsApiError(message, response.status);
    }

    if (response.status === 204) {
      return undefined as T;
    }
    return (await response.json()) as T;
  }

  async getOrg<T>(pathname: string, query?: Record<string, string>): Promise<T> {
    return this.request<T>(this.orgUrl(pathname, query), { method: "GET" });
  }

  async getProject<T>(pathname: string, query?: Record<string, string>): Promise<T> {
    return this.request<T>(this.projectUrl(pathname, query), { method: "GET" });
  }

  async getTeam<T>(team: string, pathname: string, query?: Record<string, string>): Promise<T> {
    return this.request<T>(this.teamUrl(team, pathname, query), { method: "GET" });
  }

  async postTeam<T>(team: string, pathname: string, body: unknown, query?: Record<string, string>): Promise<T> {
    return this.request<T>(this.teamUrl(team, pathname, query), {
      method: "POST",
      body: JSON.stringify(body)
    });
  }

  async postOrg<T>(pathname: string, body: unknown, query?: Record<string, string>): Promise<T> {
    return this.request<T>(this.orgUrl(pathname, query), {
      method: "POST",
      body: JSON.stringify(body)
    });
  }
}
