#!/usr/bin/env bash
set -euo pipefail

OUT_DIR="_site"
rm -rf "$OUT_DIR"
mkdir -p "$OUT_DIR"

# Copy static web assets if present (never copies tests/, tools/, docs/, steps/)
for dir in css js content assets; do
  if [ -d "$dir" ]; then
    cp -R "$dir" "$OUT_DIR/$dir"
  fi
done

for file in index.html play.html privacy.html; do
  if [ -f "$file" ]; then
    cp "$file" "$OUT_DIR/$file"
  fi
done

# Placeholder index.html inside _site only (until S21 creates real index.html)
if [ ! -f "$OUT_DIR/index.html" ]; then
  cat > "$OUT_DIR/index.html" << 'HTML'
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Nabee — Đang xây dựng (@Nhungnoitiengtrung)</title>
</head>
<body style="font-family:system-ui,sans-serif;max-width:600px;margin:48px auto;padding:0 16px;line-height:1.6;">
  <h1>Nabee — CI &amp; GitHub Pages Sẵn Sàng (S02)</h1>
  <p>Dự án thuộc <strong>Nhung nói tiếng Trung</strong> (<code>@Nhungnoitiengtrung</code>).</p>
  <p>Hệ thống tự kiểm tra tầng kiến trúc và unit test đang hoạt động. Giao diện học tập sẽ mở ở bước <strong>S21</strong>.</p>
</body>
</html>
HTML
fi

echo "OK: Built static site -> $OUT_DIR"
