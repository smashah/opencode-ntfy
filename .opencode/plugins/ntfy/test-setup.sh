#!/bin/bash

PORT=${NTFY_RESPONSE_PORT:-9876}
HEALTH_URL="http://localhost:$PORT/health"
TOPIC_FILE=".opencode/ntfy-topic.txt"

echo "--- ntfy Plugin Setup Tester ---"

# Check if server is running
if curl -s --max-time 2 "$HEALTH_URL" | grep -q "OK"; then
    echo "✅ Server is running on port $PORT"
else
    echo "❌ Server is NOT running on port $PORT (or health check failed)"
    echo "   Try running: bun run index.ts"
    # Don't exit here, still show other info
fi

# Show Callback URL
if [ -z "$NTFY_CALLBACK_URL" ]; then
    echo "⚠️  NTFY_CALLBACK_URL environment variable is NOT set."
    echo "   Run 'source ./.opencode/plugins/ntfy/setup-env.sh' (or similar) to fix this."
else
    echo "✅ NTFY_CALLBACK_URL is set to: $NTFY_CALLBACK_URL"
fi

# Show Topic
if [ -f "$TOPIC_FILE" ]; then
    TOPIC=$(cat "$TOPIC_FILE")
    echo "✅ ntfy Topic: $TOPIC"
else
    echo "⚠️  Topic file not found at $TOPIC_FILE"
    TOPIC="[YOUR_TOPIC]"
fi

echo ""
echo "--- Phone Testing Instructions ---"
echo "1. Install 'ntfy' app on your phone (iOS/Android)"
echo "2. Subscribe to the topic: $TOPIC"
echo "3. Send a test notification to your phone with a response button:"
echo "   ntfy publish --click=\"$NTFY_CALLBACK_URL/response?id=test-1&choice=yes\" --actions=\"view, Yes, $NTFY_CALLBACK_URL/response?id=test-1&choice=yes\" $TOPIC \"Can you see this?\""
echo "4. Tap 'Yes' on your phone."
echo "5. Check your server console for the received response."
