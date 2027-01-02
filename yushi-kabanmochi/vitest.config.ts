import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // The real package throws outside a React Server build; tests run in plain Node.
      "server-only": fileURLToPath(new URL("./tests/stubs/server-only.ts", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    setupFiles: ["tests/setup.ts"],
    testTimeout: 30_000,
    hookTimeout: 60_000,
    // Tests never reach a real database, webhook or mail API.
    env: {
      DATABASE_URL: "",
      DATABASE_URL_UNPOOLED: "",
      RENDER: "",
      CURSOR_APP_ID: "",
      APP_BASE_URL: "",
      RENDER_EXTERNAL_URL: "",
      APPLY_NOTIFY_WEBHOOK_URL: "",
      APPLY_NOTIFY_WEBHOOK_SECRET: "",
      RESEND_API_KEY: "",
      RESEND_FROM_EMAIL: "",
      RESEND_REPLY_TO: "",
      KABANMOCHI_ADMIN_PASSWORD: "",
    },
  },
});
