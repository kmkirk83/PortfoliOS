import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import GitHub from "next-auth/providers/github";
import Apple from "next-auth/providers/apple";
import MicrosoftEntraID from "next-auth/providers/microsoft-entra-id";
import Discord from "next-auth/providers/discord";
// Env-gated: a provider is enabled only when its client ID + secret exist.
// No env = honest "not configured" in UI, never fake auth success.
export const PROVIDERS = [
  { id: "google", label: "Google", env: ["AUTH_GOOGLE_ID", "AUTH_GOOGLE_SECRET"] },
  { id: "github", label: "GitHub", env: ["AUTH_GITHUB_ID", "AUTH_GITHUB_SECRET"] },
  { id: "apple", label: "Apple", env: ["AUTH_APPLE_ID", "AUTH_APPLE_SECRET"] },
  { id: "microsoft-entra-id", label: "Microsoft", env: ["AUTH_MICROSOFT_ENTRA_ID_ID", "AUTH_MICROSOFT_ENTRA_ID_SECRET"] },
  { id: "discord", label: "Discord", env: ["AUTH_DISCORD_ID", "AUTH_DISCORD_SECRET"] },
] as const;
export const configuredProviders = () => PROVIDERS.filter((p) => p.env.every((k) => process.env[k]?.trim()));
const impl: Record<string, () => unknown> = {
  google: () => Google, github: () => GitHub, apple: () => Apple,
  "microsoft-entra-id": () => MicrosoftEntraID, discord: () => Discord,
};
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: configuredProviders().map((p) => impl[p.id]()) as never[],
  pages: { signIn: "/signin" },
  trustHost: true,
});
