import { configDotenv } from "dotenv";
import {
  generateCodeChallenge,
  generateCodeVerifier,
  generateState,
} from "./oauth";
configDotenv();
import express, { Request, Response } from "express";
import axios from "axios";
import path from "path";
import os from "os";
import fs from "fs";

export const LoginService = async () => {
  const state = generateState();
  const code_verifier = generateCodeVerifier();
  // The code_challenge is the hashed code_verifier
  const code_challenge = generateCodeChallenge(code_verifier);

  const app = express();
  const port = process.env.PORT;

  // Start server
  const server = app.listen(port, () => {
    console.log(
      `Server has started.\nListening on http://localhost:${port}/callback`,
    );
  });

  // Handle callback
  app.get("/callback", async (req: Request, res: Response) => {
    const query = req.query;
    const { code: github_tmp_code, state: returned_state } = query;

    if (returned_state !== state) {
      res.send("State mismatch. Possible attack");
      return;
    }

    res.send("Login successful! You can close this tab");
    server.close();
    // To send github_tmp_code + code_verifier to backend
    try {
      const response = await axios.post(
        `${process.env.BACKEND_URL}/auth/github/cli`,
        { code: github_tmp_code, code_verifier },
      );

      const { access_token, refresh_token, username } = await response.data;

      // Save tokens locally
      const credentials_path = path.join(
        os.homedir(),
        ".insighta",
        "credentials.json",
      );
      fs.mkdirSync(path.dirname(credentials_path), { recursive: true });
      fs.writeFileSync(
        credentials_path,
        JSON.stringify({ access_token, refresh_token, username }, null, 2),
      );

      console.log(`Logged in as @${username}`);
    } catch (error: any) {
      console.error(`Login failed:\n ${error.message}`);
    }
  });

  // Open Github OAuth Page
  const github_auth_url = `${process.env.GITHUB_AUTH_URL}?client_id=${process.env.GITHUB_CLIENT_ID}&redirect_uri=${process.env.GITHUB_CALLBACK_URL}&state=${state}&code_challenge=${code_challenge}&code_method=S256`;

  await open(github_auth_url);
  console.log("Opened Github login in your browser...");
};
