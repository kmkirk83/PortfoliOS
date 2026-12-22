import { GitHubAdapter } from "./github";
import { rankProjects, type ScorableProject } from "./priority";
/** Central orchestration: discovery + prioritization (cycle 1 scope). */
export async function discoverRepositories() {
  return new GitHubAdapter().listRepositories();
}
export function prioritize<T extends ScorableProject>(projects: T[]): T[] {
  return rankProjects(projects);
}
