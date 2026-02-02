import { updateNotificationResponse } from "./db/index";
import { getServerPort, loadTopic } from "./config";
import type { Server } from "bun";

/**
 * Starts the HTTP response server for handling ntfy action callbacks.
 */
export function startServer(): Server {
  const port = getServerPort();
  const server = Bun.serve({
    hostname: "0.0.0.0",
    port,
    routes: {
      "/respond": {
        GET: (req) => {
          const url = new URL(req.url);
          const id = url.searchParams.get("id");
          const response = url.searchParams.get("response");

          if (!id || !response) {
            return new Response("Missing id or response", { status: 400 });
          }

          console.log(`[ntfy] Response received: ${response} for notification ${id}`);
          
          try {
            updateNotificationResponse(id, response);
            return new Response(`Response "${response}" recorded for ${id}`, { status: 200 });
          } catch (error) {
            console.error(`[ntfy] Error updating response:`, error);
            return new Response("Internal Server Error", { status: 500 });
          }
        }
      },
      "/health": {
        GET: () => new Response("OK", { status: 200 })
      },
      "/topic": {
        GET: async () => {
          const topic = await loadTopic();
          return new Response(topic || "No topic set", { status: 200 });
        }
      }
    }
  });

  console.log(`[ntfy] Server listening on http://${server.hostname}:${server.port}`);
  return server;
}

/**
 * Stops the provided server instance.
 */
export function stopServer(server: Server) {
  server.stop();
  console.log("[ntfy] Server stopped");
}

// Allow running directly for testing
if (import.meta.main) {
  startServer();
}
