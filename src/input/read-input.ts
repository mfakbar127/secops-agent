import { readFile } from "node:fs/promises";
import { SecopsAgentError } from "../utils.js";

export type InputArgs = {
  input?: string;
  file?: string;
};

export async function readInput(args: InputArgs, stdin = process.stdin): Promise<string> {
  const sources = [args.input !== undefined, args.file !== undefined, !stdin.isTTY].filter(Boolean);
  if (sources.length > 1) {
    throw new SecopsAgentError("Use only one input source: --input, --file, or stdin.", 2);
  }

  if (args.input !== undefined) {
    return args.input;
  }

  if (args.file !== undefined) {
    try {
      return await readFile(args.file, "utf8");
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new SecopsAgentError(`Unable to read input file ${args.file}: ${message}`);
    }
  }

  if (!stdin.isTTY) {
    return await readStdin(stdin);
  }

  throw new SecopsAgentError("Provide input with --input, --file, or stdin.", 2);
}

async function readStdin(stdin: NodeJS.ReadStream): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of stdin) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
  }
  return Buffer.concat(chunks).toString("utf8");
}
