#!/bin/bash

# Detect LAN IP
if command -v ip >/dev/null 2>&1; then
    IP_ADDR=$(ip addr show | grep -w inet | grep -v 127.0.0.1 | awk '{print $2}' | cut -d/ -f1 | head -n 1)
elif command -v ifconfig >/dev/null 2>&1; then
    # On macOS, ifconfig output has 'inet ' followed by the IP
    IP_ADDR=$(ifconfig | grep -w inet | grep -v 127.0.0.1 | awk '{print $2}' | head -n 1)
else
    echo "Error: Could not find 'ip' or 'ifconfig' to detect LAN IP."
    exit 1
fi

if [ -z "$IP_ADDR" ]; then
    echo "Error: Could not detect LAN IP address."
    exit 1
fi

PORT=${NTFY_RESPONSE_PORT:-9876}
CALLBACK_URL="http://$IP_ADDR:$PORT"

echo "Detected LAN IP: $IP_ADDR"
echo "Suggested NTFY_CALLBACK_URL: $CALLBACK_URL"
echo ""
echo "To set this for your current session, run:"
echo "export NTFY_CALLBACK_URL=\"$CALLBACK_URL\""
echo ""
echo "To make this permanent, add the following line to your ~/.bashrc or ~/.zshrc:"
echo "export NTFY_CALLBACK_URL=\"$CALLBACK_URL\""
