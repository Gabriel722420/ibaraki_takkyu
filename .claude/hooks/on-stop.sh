#!/bin/bash
# .claude/hooks/on-stop.sh
# クラウドセッションの各ターン終了時に scripts/check.sh を実行する。
# 終了コード 0 = 停止してよい / 2 = 失敗内容を読んでやり直す。

# クラウドセッションでのみ実行する
[ "$CLAUDE_CODE_REMOTE" = "true" ] || exit 0
cd "$CLAUDE_PROJECT_DIR" || exit 2

# チェックが通れば停止してよい
if bash scripts/check.sh > /tmp/check.log 2>&1 < /dev/null; then
  rm -f /tmp/check.tries; exit 0
fi

# 3回やり直しても失敗なら停止を許し、その旨を表示する
echo try >> /tmp/check.tries
if [ "$(wc -l < /tmp/check.tries)" -gt 3 ]; then
  rm -f /tmp/check.tries
  echo '{"systemMessage": "scripts/check.sh is still failing after three tries"}'
  exit 0
fi

# 失敗内容を渡してやり直させる
echo "scripts/check.sh failed:" >&2
tail -n 80 /tmp/check.log | tail -c 8000 >&2
echo "If a check is wrong or you can't reach something, don't work around it. Say what's blocking you." >&2
echo "Checks failed"
exit 2
