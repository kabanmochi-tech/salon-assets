// Calls the health endpoint on a schedule. Holds no secrets and stores nothing.
export default {
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(tick(env));
  },
  // No public address: anything that reaches fetch gets a plain 404.
  async fetch() {
    return new Response("not found", { status: 404 });
  },
};

async function tick(env) {
  const url = env.HEALTH_URL;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url, { headers: { "user-agent": "yushi-kabanmochi-tick" }, signal: AbortSignal.timeout(20_000) });
      const body = await response.json().catch(() => null);
      if (response.ok && body?.ok) {
        console.log(JSON.stringify({ evt: "tick_ok", backlog: body.notifyBacklog ?? null }));
        return;
      }
      console.log(JSON.stringify({ evt: "tick_unhealthy", status: response.status, attempt }));
    } catch (error) {
      console.log(JSON.stringify({ evt: "tick_failed", error: String(error?.name ?? error), attempt }));
    }
    await new Promise((resolve) => setTimeout(resolve, 5_000));
  }
}
