import { applySecurityHeaders } from "../src/lib/headers";
import { runWithEnv, type RuntimeEnv } from "../src/lib/runtime";

export type PagesContext = {
  request: Request;
  env: RuntimeEnv;
  waitUntil: (promise: Promise<unknown>) => void;
  params: Record<string, string>;
  next: () => Promise<Response>;
};

export async function handle(context: PagesContext, run: () => Promise<Response> | Response): Promise<Response> {
  const response = await runWithEnv(context.env, context.waitUntil.bind(context), run);
  return applySecurityHeaders(response, new URL(context.request.url).pathname);
}
