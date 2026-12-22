/** GitHub REST adapter. Token from env only; never persisted. */
export interface RepoSummary {
  name: string; fullName: string; url: string;
  language: string | null; isPrivate: boolean; updatedAt: string;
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
        name: String(r.name), fullName: String(r.full_name),
        url: String(r.html_url), language: (r.language as string) ?? null,
        isPrivate: Boolean(r.private), updatedAt: String(r.updated_at),
      });
      if (data.items.length < 100) break;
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
