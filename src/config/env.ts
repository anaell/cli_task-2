import { configDotenv } from "dotenv";

configDotenv();

export const env = {
  backendUrl: process.env.BACKEND_URL!,
  githubClientId: process.env.GITHUB_CLIENT_ID!,
  githubAuthUrl: process.env.GITHUB_AUTH_URL!,
  githubCallbackUrl: process.env.GITHUB_CALLBACK_URL!,
  port: process.env.PORT || "34010",
};
