import type { Server } from "bun";
import { initDb, upsertSession, insertNotification } from "./db/index";
import { generateTopic, truncateMessage, RateLimiter } from "./utils";
import { getCallbackUrl, saveTopic, loadTopic, logTopicInstructions } from "./config";
import { publishNotification, type NtfyAction } from "./ntfy";
import { startServer, stopServer } from "./server";

/**
 * OpenCode ntfy Plugin
 * 
 * Sends push notifications for session events via ntfy.sh
 * Responses to permission requests are informational only -
 * the user must still approve/deny in the OpenCode UI.
 */
export const Plugin = async ({
  project,
  client,
  $,
  directory,
  worktree,
}: {
  project: { id: string };
  client: unknown;
  $: unknown;
  directory: string;
  worktree: string;
}) => {
  // Initialize database
  initDb();

  // Load or generate topic
  let topic = await loadTopic();
  if (!topic) {
    topic = generateTopic();
    await saveTopic(topic);
  }

  // Start HTTP server for response callbacks
  const server: Server = startServer();

  // Initialize rate limiter (6s interval)
  const rateLimiter = new RateLimiter(6000);

  // Get callback URL for action buttons
  const callbackUrl = getCallbackUrl();

  // Log startup information
  console.log(`[ntfy] Subscribe to topic: ${topic}`);
  console.log(`[ntfy] Callback URL: ${callbackUrl}`);
  logTopicInstructions(topic);

  // Register cleanup handler
  const cleanup = () => {
    console.log("[ntfy] Shutting down...");
    stopServer(server);
  };

  process.on("exit", cleanup);
  process.on("SIGINT", cleanup);
  process.on("SIGTERM", cleanup);

  return {
    event: async ({ event }: { event: { type: string; [key: string]: unknown } }) => {
      const sessionId = (event.sessionId as string) || project.id;

      if (event.type === "session.created") {
        // Log session start, ensure topic is set
        console.log(`[ntfy] Session created: ${sessionId}`);
        upsertSession(sessionId, topic);
      }

      if (event.type === "session.idle") {
        // Send "Session ready" notification if rate limiter allows
        if (!rateLimiter.canSend()) {
          console.log(`[ntfy] Rate limited, skipping idle notification (wait ${rateLimiter.getWaitTime()}ms)`);
          return;
        }

        const message = "Session is ready and waiting for input.";
        const notificationId = await publishNotification({
          topic,
          message,
          title: "OpenCode Session Ready",
          tags: ["computer", "checkmark"],
          priority: 3,
        });

        if (notificationId) {
          rateLimiter.recordSend();
          insertNotification({
            id: notificationId,
            sessionId,
            type: "idle",
            content: message,
            status: "sent",
            createdAt: Math.floor(Date.now() / 1000),
          });
          console.log(`[ntfy] Sent idle notification: ${notificationId}`);
        }
      }

      if (event.type === "session.error") {
        // Send error notification with high priority
        const errorMsg = (event.error as string) || (event.message as string) || "An error occurred";
        const truncatedMessage = truncateMessage(errorMsg);

        const notificationId = await publishNotification({
          topic,
          message: truncatedMessage,
          title: "OpenCode Error",
          tags: ["warning", "x"],
          priority: 5, // Highest priority for errors
        });

        if (notificationId) {
          rateLimiter.recordSend();
          insertNotification({
            id: notificationId,
            sessionId,
            type: "error",
            content: truncatedMessage,
            status: "sent",
            createdAt: Math.floor(Date.now() / 1000),
          });
          console.log(`[ntfy] Sent error notification: ${notificationId}`);
        }
      }

      if (event.type === "permission.asked") {
        // Send notification with Yes/No action buttons
        const permissionType = (event.permissionType as string) || "action";
        const description = (event.description as string) || (event.message as string) || "Permission requested";
        const truncatedMessage = truncateMessage(`[${permissionType}] ${description}`);

        // Generate a unique ID for tracking the response
        const trackingId = `perm_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

        // Build action buttons using callbackUrl (not hardcoded localhost)
        const actions: NtfyAction[] = [
          {
            action: "http",
            label: "Yes",
            url: `${callbackUrl}/respond?id=${trackingId}&response=yes`,
            method: "GET",
          },
          {
            action: "http",
            label: "No",
            url: `${callbackUrl}/respond?id=${trackingId}&response=no`,
            method: "GET",
          },
        ];

        const notificationId = await publishNotification({
          topic,
          message: truncatedMessage,
          title: "OpenCode Permission Request",
          tags: ["question", "key"],
          priority: 4, // High priority for permissions
          actions,
        });

        if (notificationId) {
          rateLimiter.recordSend();
          insertNotification({
            id: notificationId,
            sessionId,
            type: "permission",
            content: truncatedMessage,
            status: "pending",
            createdAt: Math.floor(Date.now() / 1000),
          });
          console.log(`[ntfy] Sent permission notification: ${notificationId} (tracking: ${trackingId})`);
        }

        // Note: Responses are INFORMATIONAL only.
        // User must still approve/deny in OpenCode UI manually.
        // OpenCode plugin API does NOT have permission.reply() method.
      }
    },
  };
};

// Default export for OpenCode plugin loader
export default Plugin;
