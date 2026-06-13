import pc from "picocolors";
import { SecopsAgentError } from "../utils.js";

export function handleCliError(error: unknown): never {
  if (error instanceof SecopsAgentError) {
    console.error(pc.red(error.message));
    process.exit(error.exitCode);
  }

  if (error instanceof Error) {
    console.error(pc.red(error.message));
    process.exit(1);
  }

  console.error(pc.red(String(error)));
  process.exit(1);
}
