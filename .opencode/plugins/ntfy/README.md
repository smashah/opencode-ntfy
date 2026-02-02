# ntfy Plugin for OpenCode

This plugin allows OpenCode to send notifications to your phone via [ntfy.sh](https://ntfy.sh) and receive interactive responses.

## Prerequisites

1.  **ntfy CLI**: Install it on your machine.
    ```bash
    # macOS
    brew install ntfy
    # Linux
    sudo apt install ntfy
    ```
2.  **ntfy Phone App**: Install the `ntfy` app on your iOS or Android device.

## Quick Start

### 1. Setup Environment
Detect your LAN IP and set the callback URL so your phone can talk back to this server.
```bash
./.opencode/plugins/ntfy/setup-env.sh
```
Follow the instructions to export `NTFY_CALLBACK_URL`.

### 2. Start the Server
```bash
bun run index.ts
```

### 3. Subscribe on Phone
Open the ntfy app on your phone and subscribe to the topic found in:
`.opencode/ntfy-topic.txt`

### 4. Test Connectivity
Run the test script to verify everything is working:
```bash
./.opencode/plugins/ntfy/test-setup.sh
```

## How it Works
- The server listens for HTTP GET requests at `/response`.
- When you send a notification with a button (action), the URL points back to your computer.
- When you tap the button on your phone, your phone sends a request to your computer.
- OpenCode receives the `id` and `choice` from the URL parameters.

## Configuration
- `NTFY_RESPONSE_PORT`: Port the server listens on (default: 9876).
- `NTFY_CALLBACK_URL`: The URL your phone uses to reach this server (detected by setup-env.sh).
