/** GitHub REST adapter. Token from env only; never persisted. */
export interface RepoSummary {
  id?: number; name: string; fullName: string; url: string;
  language: string | null; isPrivate: boolean; updatedAt: string; description: string | null; isFork: boolean; archived: boolean;
}
export class GitHubAdapter {
  constructor(
    private token = process.env.GITHUB_TOKEN,
    private owner = process.env.GITHUB_OWNER ?? "kmkirk83",
  ) {}
  get configured() { return Boolean(this.token); }
  private async get(path: string): Promise<unknown> {
    const res = await fetch(`https://api.github.com${path}`, {
      headers: {
        Accept: "application/vnd.github+json",
        ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
      },
    });
    if (!res.ok) throw new Error(`GitHub ${path} -> ${res.status}`);
    return res.json();
  }
  async listRepositories(): Promise<RepoSummary[]> {
    const out: RepoSummary[] = [];
    for (let page = 1; ; page++) {
      const data = (await this.get(
        `/search/repositories?q=user:${this.owner}&per_page=100&page=${page}`,
      )) as { items: Array<Record<string, unknown>> };
      for (const r of data.items) out.push({
        id: typeof r.id === "number" ? r.id : undefined, name: String(r.name), fullName: String(r.full_name),
        url: String(r.html_url), language: (r.language as string) ?? null,
        isPrivate: Boolean(r.private), updatedAt: String(r.updated_at), description: (r.description as string) ?? null, isFork: Boolean(r.fork), archived: Boolean(r.archived),
      });
      if (data.items.length < 100) break;
    }
    return out;
  }
  async listPortfolioRepositories(): Promise<RepoSummary[]> {
    const out: RepoSummary[] = [];
    for (let page = 1; ; page++) {
      const data = (await this.get(`/user/repos?affiliation=owner,collaborator,organization_member&per_page=100&page=${page}&sort=updated`)) as Array<Record<string, unknown>>;
      for (const r of data) out.push({
        id: typeof r.id === "number" ? r.id : undefined, name: String(r.name), fullName: String(r.full_name), url: String(r.html_url),
        language: (r.language as string) ?? null, isPrivate: Boolean(r.private),
        updatedAt: String(r.updated_at), description: (r.description as string) ?? null,
        isFork: Boolean(r.fork), archived: Boolean(r.archived),
      });
      if (data.length < 100) break;
    }
    return out;
  }
  async openPullRequests(repo: string): Promise<number> {
    const data = (await this.get(
      `/repos/${this.owner}/${repo}/pulls?state=open&per_page=100`,
    )) as unknown[];
    return data.length;
  }
}
