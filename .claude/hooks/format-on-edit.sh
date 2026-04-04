#!/bin/bash
# 파일 편집 후 Prettier 자동 실행
# 코드 스타일(single quotes, no semicolons) + import 순서 자동 정렬

INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')

# 파일 경로가 없으면 무시
if [[ -z "$FILE_PATH" ]]; then
  exit 0
fi

# ts, tsx, js, jsx, css, json 파일만 포맷팅
if [[ "$FILE_PATH" =~ \.(ts|tsx|js|jsx|css|json)$ ]]; then
  # 파일이 존재할 때만 실행
  if [[ -f "$FILE_PATH" ]]; then
    npx prettier --write "$FILE_PATH" 2>/dev/null
  fi
fi

exit 0
