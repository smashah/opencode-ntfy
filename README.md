# opencode-ntfy 🔔

An OpenCode plugin that provides bidirectional integration with [ntfy.sh](https://ntfy.sh), allowing you to receive push notifications on your phone for OpenCode session activity and respond to permission requests remotely.

[![OpenCode Plugin](https://img.shields.io/badge/OpenCode-Plugin-blue)](https://opencode.ai)
[![Bun](https://img.shields.io/badge/Bun-%23000000.svg?style=flat&logo=bun&logoColor=white)](https://bun.sh)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle-ORM-blueviolet)](https://orm.drizzle.team)
[![SQLite](https://img.shields.io/badge/SQLite-07405E?style=flat&logo=sqlite&logoColor=white)](https://sqlite.org)

## ✨ Features

- **Real-time Notifications**: Get alerted when a session goes idle, encounters an error, or requires permission.
- **Remote Response**: Tap action buttons (Yes/No) directly on your phone to send responses back to OpenCode.
- **Persistent Tracking**: Full history of notifications and responses stored in a local SQLite database using Drizzle ORM.
- **Smart Throttling**: Built-in rate limiting (6s interval) and automatic message truncation (3500 bytes) to stay within ntfy limits.
- **Zero-Auth Setup**: Uses the ntfy CLI to leverage your existing system configuration.
- **LAN-Ready**: Automatically detects your LAN IP to ensure your phone can communicate back to your computer.

## 📋 Prerequisites

1.  **Bun**: The plugin runs on the Bun runtime. [Install Bun](https://bun.sh).
2.  **ntfy CLI**: Install the CLI on your computer.
    ```bash
    brew install ntfy # macOS
    sudo apt install ntfy # Linux
    ```
3.  **ntfy App**: Install the `ntfy` app on your [iOS](https://apps.apple.com/app/ntfy/id1625396347) or [Android](https://play.google.com/store/apps/details?id=io.heckel.ntfy) device.

## 🚀 Installation

1.  Clone the repository or copy the files into your OpenCode project:
    ```bash
    git clone https://github.com/smashah/opencode-ntfy.git
    ```

2.  Install dependencies:
    ```bash
    bun install
    ```

## ⚙️ Configuration

### 1. Set up Environment
Your phone needs to know your computer's IP address to send responses back. Use the provided helper script:

```bash
source ./.opencode/plugins/ntfy/setup-env.sh
```
This script detects your LAN IP and exports `NTFY_CALLBACK_URL`. For persistence, add the output `export` command to your `~/.zshrc` or `~/.bashrc`.

### 2. Topic Discovery
The plugin generates a secure, random topic on first run. 
- Watch the OpenCode logs for: `[ntfy] Subscribe to topic: opencode-xxxxxxxx`
- Or find it in: `.opencode/ntfy-topic.txt`

### 3. Subscribe on Phone
Open the ntfy app on your phone and **Subscribe to a topic** using the name found in the step above.

## 🧪 Testing

Use the built-in diagnostic tool to verify your setup:

```bash
./.opencode/plugins/ntfy/test-setup.sh
```

This will check:
- If the response server is listening.
- If the `NTFY_CALLBACK_URL` is set correctly.
- If the topic file exists.
- Provides a test command to send a notification to your phone.

## 🛠️ Architecture

The plugin consists of several specialized modules in `.opencode/plugins/ntfy/`:

- **`plugin.ts`**: The main entry point that hooks into OpenCode events (`session.idle`, `session.error`, `permission.asked`).
- **`server.ts`**: A high-performance `Bun.serve` HTTP server that listens for action callbacks from your phone.
- **`ntfy.ts`**: A wrapper for the ntfy CLI that builds complex action headers and handles publishing.
- **`db/`**: Handles persistence using Drizzle ORM and Bun's native SQLite driver.
- **`utils.ts`**: Implements the `RateLimiter` and UTF-8 safe `truncateMessage` logic.

### Response Flow
1. OpenCode asks for permission.
2. Plugin sends a ntfy notification with `Yes`/`No` buttons.
3. You tap a button on your phone.
4. Your phone sends a `GET` request to your computer's IP (the callback URL).
5. The local server records your choice in the SQLite database.

> **Note**: Responses are currently informational. OpenCode plugins do not yet support programmatic permission approval, so you must still manually approve/deny in the OpenCode UI.

## 🔧 Environment Variables

| Variable | Description | Default |
| :--- | :--- | :--- |
| `NTFY_CALLBACK_URL` | The URL your phone uses to talk back to your computer. | `http://localhost:9876` |
| `NTFY_RESPONSE_PORT` | The port the local callback server listens on. | `9876` |

## 📄 License

MIT © [Mohammed Shah](https://github.com/smashah)
