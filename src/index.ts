import { Command } from "commander";
import { loginCommand } from "./commands/login";

const program = new Command();

program.name("insighta").description("Insighta Labs CLI").version("1.0.0");

// program
//   .command("login")
//   .description("Authenticate with Github")
//   .action(LoginAction);

program.addCommand(loginCommand);

program.parseAsync();
