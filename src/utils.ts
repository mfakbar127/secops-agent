export class SecopsAgentError extends Error {
  constructor(message: string, readonly exitCode = 1) {
    super(message);
    this.name = "SecopsAgentError";
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${String(value)}`);
}
