import { createFileRoute } from "@tanstack/react-router";
import { getMonitorSnapshot } from "@/lib/monitor.server";

// Operator-only snapshot of recent suspicious requests + repeated fetch
// failures. Gated by MONITOR_ADMIN_TOKEN via `?token=` or
// `Authorization: Bearer <token>`. Returns 404 when unset so the endpoint
// is invisible on projects that haven't configured monitoring.
export const Route = createFileRoute("/api/public/monitor")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const expected = process.env.MONITOR_ADMIN_TOKEN;
        if (!expected) return new Response("Not found", { status: 404 });

        const url = new URL(request.url);
        const provided =
          url.searchParams.get("token") ??
          request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ??
          "";
        if (provided !== expected) return new Response("Unauthorized", { status: 401 });

        return Response.json({
          generatedAt: new Date().toISOString(),
          ...getMonitorSnapshot(),
        });
      },
    },
  },
});
