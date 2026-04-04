#!/bin/bash
# Block "npm run dev" outside of tmux/Conductor to prevent orphan dev servers

INPUT=$(cat)
COMMAND=$(echo "$INPUT" | jq -r '.tool_input.command // empty')

# Check if command starts a dev server
if echo "$COMMAND" | grep -qE '(npm run dev|npx vite|yarn dev|pnpm dev)'; then
  # Allow if inside tmux
  if [ -n "$TMUX" ]; then
    exit 0
  fi
  # Allow if inside Conductor workspace
  if [ -n "$CONDUCTOR_WORKSPACE" ]; then
    exit 0
  fi
  echo "BLOCKED: dev 서버는 tmux 또는 Conductor 내에서만 실행하세요."
  echo "tmux에서 실행하거나, 빌드 확인만 필요하면 'npm run build'를 사용하세요."
  exit 2
fi

exit 0
