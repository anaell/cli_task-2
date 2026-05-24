import { Command } from "commander";
import { LoginService } from "../services/auth/login.service";

export const loginCommand = new Command("login")
  .description("Authenticate with Github")
  .action(LoginService);
