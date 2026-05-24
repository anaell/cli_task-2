import {
  buildGithubOAuthUrl,
  generateCodeChallenge,
  generateCodeVerifier,
  generateState,
} from "./oauth";
import axios from "axios";
import open from "open";
import { env } from "../../config/env";
import { saveCredentials } from "./token_store";
import { startCallBackServer } from "./callback_server";

export const LoginService = async (): Promise<void> => {
  const state = generateState();
  const code_verifier = generateCodeVerifier();
  // The code_challenge is the hashed code_verifier
  const code_challenge = generateCodeChallenge(code_verifier);

  // Start server and get a Promise that resolves when callback arrives
  const callbackPromise = startCallBackServer(state);

  // Open GitHub OAuth page
  const github_auth_url = buildGithubOAuthUrl(state, code_challenge);
  await open(github_auth_url);
  console.log("Opened Github login in your browser...");

  // Wait for the callback to provide the temporary code
  let github_tmp_code: string;
  try {
    github_tmp_code = await callbackPromise;
  } catch (err: any) {
    console.error("Failed to receive OAuth callback:", err.message);
    return;
  }

  // To send github_tmp_code + code_verifier to backend
  try {
    const response = await axios.post(`${env.backendUrl}/auth/github/cli`, {
      code: github_tmp_code,
      code_verifier,
    });

    const { access_token, refresh_token, username } = await response.data;

    // Save tokens locally
    await saveCredentials(access_token, refresh_token, username);

    console.log(`Logged in as @${username}`);
  } catch (error: any) {
    console.error(`Login failed:\n ${error.message}`);
  }
};
