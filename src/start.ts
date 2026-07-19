import { createStart, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

// Server-side monitoring: log suspicious probes (scanners hitting /.env,
// /wp-admin, SQLi/XSS payloads, etc.) and alert when the same client trips
// the threshold. Runs on every server request but is a couple of regex tests
// — negligible overhead on the hot path.
const monitorMiddleware = createMiddleware().server(async ({ next, request }) => {
  try {
    const { inspectRequest } = await import("./lib/monitor.server");
    inspectRequest(request);
  } catch {
    /* monitoring must never break the request */
  }
  return next();
});

export const startInstance = createStart(() => ({
  requestMiddleware: [monitorMiddleware, errorMiddleware],
}));
