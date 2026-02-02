import { $ } from "bun";
import { getCallbackUrl } from "./config";

/**
 * Interface for ntfy action buttons.
 */
export interface NtfyAction {
  action: "http" | "view";
  label: string;
  url: string;
  method?: string;
  body?: string;
}

/**
 * Options for publishing a notification via ntfy CLI.
 */
export interface PublishOptions {
  topic: string;
  message: string;
  title?: string;
  tags?: string[];
  priority?: number;
  actions?: NtfyAction[];
}

/**
 * Formats action buttons for ntfy CLI header format.
 * Up to 3 actions are supported by ntfy.
 * Format: action=http, label=Yes, url=http://..., method=GET; action=...
 */
export function buildActionsHeader(actions: NtfyAction[]): string {
  if (!actions || actions.length === 0) return "";

  // ntfy supports up to 3 actions
  const limitedActions = actions.slice(0, 3);

  return limitedActions
    .map((a) => {
      const parts = [`action=${a.action}`, `label=${a.label}`, `url=${a.url}`];
      if (a.action === "http") {
        if (a.method) parts.push(`method=${a.method}`);
        if (a.body) parts.push(`body=${a.body}`);
      }
      return parts.join(", ");
    })
    .join("; ");
}

/**
 * Publishes a notification using the ntfy CLI.
 * Returns the notification ID on success, null on failure.
 * 
 * Uses Bun shell ($) to execute: ntfy publish <topic> <message> --json
 */
export async function publishNotification(
  options: PublishOptions
): Promise<string | null> {
  const { topic, message, title, tags, priority, actions } = options;

  try {
    // Start with base command
    let cmd = $`ntfy publish ${topic} ${message} --json`;

    if (title) {
      cmd = $`${cmd} --title ${title}`;
    }

    if (tags && tags.length > 0) {
      cmd = $`${cmd} --tags ${tags.join(",")}`;
    }

    if (priority) {
      cmd = $`${cmd} --priority ${priority.toString()}`;
    }

    if (actions && actions.length > 0) {
      const actionsHeader = buildActionsHeader(actions);
      cmd = $`${cmd} --actions ${actionsHeader}`;
    }

    const result = await cmd.json();
    
    if (result && result.id) {
      return result.id;
    }
    
    return null;
  } catch (error) {
    console.error("[ntfy] Failed to publish notification via CLI:", error);
    return null;
  }
}
