#!/bin/bash
cd /data/research-startup-idea/audit-fn/apps/web
export PORT="${1:-4300}"
echo "Starting audit.fn web (Analog.js + UnoCSS) on port $PORT..."
exec node_modules/.bin/vite --config vite.config.ts --port "$PORT" --host 0.0.0.0
