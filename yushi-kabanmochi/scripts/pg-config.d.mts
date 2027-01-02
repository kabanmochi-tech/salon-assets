export function pgConnection(
  url: string,
  override?: string,
): { connectionString: string; ssl: false | { rejectUnauthorized: boolean }; sslMode: "disable" | "require" | "verify" };
export function describeTarget(url: string): string;
