#!/bin/bash
# git push 전 npm run build 성공 여부 확인
# 빌드 실패 시 push 차단

INPUT=$(cat)
COMMAND=$(echo "$INPUT" | jq -r '.tool_input.command // empty')

# git push 명령 감지
if echo "$COMMAND" | grep -qE 'git\s+push'; then
  echo "git push 감지: 빌드 확인 중..."
  cd "$CLAUDE_PROJECT_DIR" || exit 1

  if ! npm run build > /dev/null 2>&1; then
    echo "차단: npm run build 실패. 빌드 오류를 수정한 후 push하세요." >&2
    exit 2
  fi

  echo "빌드 성공. push를 진행합니다."
fi

exit 0
