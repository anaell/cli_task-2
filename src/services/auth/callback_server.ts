// auth/callback_server.ts
import express, { Request, Response } from "express";
import { env } from "../../config/env";

export function startCallBackServer(
  state: string,
  timeoutMs = 120000,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const app = express();
    const port = env.port;
    let settled: boolean = false; // To prevent multiple resolutions/rejections

    const server = app.listen(port, () => {
      console.log(
        `Server has started.\nListening on http://localhost:${port}/callback`,
      );
    });

    const timer = setTimeout(() => {
      // Prevent double-settlement issue that results from race conditions
      if (settled) return;
      settled = true;

      server.close();
      reject(new Error("Timed out waiting for OAuth callback"));
    }, timeoutMs);

    app.get("/callback", (req: Request, res: Response) => {
      try {
        const query = req.query;
        const { code: github_tmp_code, state: returned_state } = query as {
          code?: string;
          state?: string;
        };

        if (!github_tmp_code || !returned_state) {
          clearTimeout(timer);
          server.close();
          res.status(400).send("Missing code or state");
          return reject(new Error("Missing code or state in callback"));
        }

        if (returned_state !== state) {
          res.status(400).send("State mismatch. Possible attack");
          clearTimeout(timer);
          server.close();
          reject(new Error("State mismatch"));
          return;
        }

        // Prevent double-settlement issue that results from race conditions
        if (settled) return;
        settled = true;

        // Respond to the browser immediately with a neutral message
        res.send(
          "Callback received. You can close this tab and return to the CLI.",
        );

        // Resolve the promise for the CLI flow and close the server
        clearTimeout(timer);
        server.close();
        resolve(String(github_tmp_code));
      } catch (error: any) {
        clearTimeout(timer);
        server.close();
        reject(error);
      }
    });

    server.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}
