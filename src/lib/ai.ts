/** Provider-independent AI layer. Adapters activate only when their key is set. */
export type AiRole = "portfolio-reasoning" | "project-analysis" | "code-implementation" | "code-review" | "testing-analysis" | "security-review" | "business-prioritization";
export interface AiProvider {
  name: string;
  configured: boolean;
  complete(role: AiRole, prompt: string): Promise<string>;
}
function httpProvider(name: string, keyEnv: string, url: string, model: string, headers: (k: string) => Record<string, string>, body: (m: string, p: string) => unknown, parse: (j: unknown) => string): AiProvider {
  const key = process.env[keyEnv];
  return {
    name, configured: Boolean(key),
    async complete(_role, prompt) {
      if (!key) throw new Error(`${name} not configured: set ${keyEnv}`);
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...headers(key) }, body: JSON.stringify(body(model, prompt)) });
      if (!res.ok) throw new Error(`${name} -> ${res.status}`);
      return parse(await res.json());
    },
  };
}
export const providers: AiProvider[] = [
  httpProvider("anthropic", "ANTHROPIC_API_KEY", "https://api.anthropic.com/v1/messages", "claude-sonnet-4-5",
    (k) => ({ "x-api-key": k, "anthropic-version": "2023-06-01" }),
    (m, p) => ({ model: m, max_tokens: 2048, messages: [{ role: "user", content: p }] }),
    (j) => (j as { content: Array<{ text: string }> }).content[0].text),
  httpProvider("openai", "OPENAI_API_KEY", "https://api.openai.com/v1/chat/completions", "gpt-4o",
    (k) => ({ Authorization: `Bearer ${k}` }),
    (m, p) => ({ model: m, messages: [{ role: "user", content: p }] }),
    (j) => (j as { choices: Array<{ message: { content: string } }> }).choices[0].message.content),
  httpProvider("xai-grok", "XAI_API_KEY", "https://api.x.ai/v1/chat/completions", "grok-4",
    (k) => ({ Authorization: `Bearer ${k}` }),
    (m, p) => ({ model: m, messages: [{ role: "user", content: p }] }),
    (j) => (j as { choices: Array<{ message: { content: string } }> }).choices[0].message.content),
];
/** Tries configured providers in order; preserves caller context across fallback. */
export async function completeWithFallback(role: AiRole, prompt: string): Promise<{ provider: string; text: string }> {
  const configured = providers.filter((p) => p.configured);
  if (!configured.length) throw new Error("No AI provider configured (set ANTHROPIC_API_KEY, OPENAI_API_KEY, or XAI_API_KEY)");
  let lastError: Error | undefined;
  for (const p of configured) {
    try { return { provider: p.name, text: await p.complete(role, prompt) }; }
    catch (e) { lastError = e as Error; }
  }
  throw lastError ?? new Error("All providers failed");
}
