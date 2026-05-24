import fs from "fs/promises";
import path from "path";
import os from "os";

// Save tokens locally
export const saveCredentials = async (
  access_token: string,
  refresh_token: string,
  username: string,
) => {
  const credentials_path = path.join(
    os.homedir(),
    ".insighta",
    "credentials.json",
  );
  await fs.mkdir(path.dirname(credentials_path), { recursive: true });
  await fs.writeFile(
    credentials_path,
    JSON.stringify({ access_token, refresh_token, username }, null, 2),
  );
};
