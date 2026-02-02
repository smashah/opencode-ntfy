/**
 * Configuration utilities for the OpenCode ntfy plugin.
 */

export function getCallbackUrl(): string {
  return process.env.NTFY_CALLBACK_URL || "http://localhost:9876";
}

export function getServerPort(): number {
  return Number(process.env.NTFY_RESPONSE_PORT) || 9876;
}

const TOPIC_FILE = ".opencode/ntfy-topic.txt";

/**
 * Saves the ntfy topic to a local file for persistence.
 */
export async function saveTopic(topic: string): Promise<void> {
  await Bun.write(TOPIC_FILE, topic);
}

/**
 * Loads the ntfy topic from the local file.
 */
export async function loadTopic(): Promise<string | null> {
  const file = Bun.file(TOPIC_FILE);
  if (await file.exists()) {
    return (await file.text()).trim();
  }
  return null;
}

/**
 * Logs setup instructions to the console.
 */
export function logTopicInstructions(topic: string): void {
  const url = `https://ntfy.sh/${topic}`;
  console.log("\n🔔 opencode-ntfy-plugin Setup");
  console.log("----------------------------");
  console.log(`1. Subscribe to your topic: ${url}`);
  console.log("2. (Recommended) Install ntfy app on your phone");
  console.log(`3. Open this URL in your browser to test: ${url}`);
  console.log("----------------------------\n");
}
