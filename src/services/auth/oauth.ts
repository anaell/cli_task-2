import crypto from "crypto";
import { env } from "../../config/env";

/**
 * This function below returns a random string (like a3f9c2...).
 * It’s used to check that the login request and the callback belong together.
 * Prevents someone from hijacking the login flow.
 */
export function generateState(): string {
  return crypto.randomBytes(16).toString("hex");
}

/**
 * This function returns the “secret password” (the code_verifier) the CLI makes up.
 * Example: abc123xyz789.
 * This is never send this directly at first — it is kept safe until the final step in the oauth.
 */
export function generateCodeVerifier(): string {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * This function takes the verifier and scrambles it using SHA‑256.
 * Example:
 * Verifier: abc123xyz789
 * Challenge: XyZ9...longHash...
 * This scrambled version is sent to GitHub when starting login.
 */
export function generateCodeChallenge(verifier: string): string {
  return crypto.createHash("sha256").update(verifier).digest("base64url");
}

// The function below builds the github oauth url
export function buildGithubOAuthUrl(
  state: string,
  code_challenge: string,
): string {
  const params = new URLSearchParams({
    client_id: env.githubClientId,
    redirect_uri: env.githubCallbackUrl,
    state,
    code_challenge,
    code_challenge_method: "S256",
  });

  return `${env.githubAuthUrl}?${params.toString()}`;

  // return `${env.githubAuthUrl}?client_id=${env.githubClientId}&redirect_uri=${env.githubCallbackUrl}&state=${state}&code_challenge=${code_challenge}&code_challenge_method=S256`;
}
