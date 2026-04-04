#!/bin/bash
# CommonJS 문법(require, module.exports) 사용 차단
# ES modules(import/export)만 허용

INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')

# 파일 경로가 없으면 무시
if [[ -z "$FILE_PATH" ]]; then
  exit 0
fi

# ts, tsx, js, jsx 파일만 검사 (config 파일 제외)
if [[ "$FILE_PATH" =~ \.(ts|tsx|js|jsx)$ ]] && [[ "$FILE_PATH" != *".config."* ]] && [[ "$FILE_PATH" != *"vitest."* ]]; then
  if [[ -f "$FILE_PATH" ]]; then
    # require() 또는 module.exports 패턴 검사
    if grep -qE '(^|[^/])\brequire\s*\(|module\.exports' "$FILE_PATH" 2>/dev/null; then
      echo "차단: CommonJS 문법(require/module.exports)이 감지되었습니다. ES modules(import/export)만 사용하세요. 파일: $FILE_PATH" >&2
      exit 2
    fi
  fi
fi

exit 0
