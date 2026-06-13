import { SecopsAgentError } from "../utils.js";

const ENV_PATTERN = /\$\{([A-Z0-9_]+)\}/g;

export function interpolateEnv<T>(value: T, source = "configuration"): T {
  if (typeof value === "string") {
    return value.replace(ENV_PATTERN, (_match, name: string) => {
      const envValue = process.env[name];
      if (envValue === undefined || envValue === "") {
        throw new SecopsAgentError(`Missing environment value ${name} referenced in ${source}.`);
      }
      return envValue;
    }) as T;
  }

  if (Array.isArray(value)) {
    return value.map((item) => interpolateEnv(item, source)) as T;
  }

  if (typeof value === "object" && value !== null) {
    return Object.fromEntries(
      Object.entries(value).map(([key, entryValue]) => [key, interpolateEnv(entryValue, source)]),
    ) as T;
  }

  return value;
}
