#!/bin/bash
# scripts/check.sh
# 完了の条件となるチェック。クリーンな clone から動き、失敗時は非ゼロで終了する。
# 遅いチェック（E2E など）はここに入れず CI に置く。
set -euo pipefail
cd "$(dirname "$0")/.."

npm ci
npm run lint
npm run format:check
npm run build
