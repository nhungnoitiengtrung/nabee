#!/bin/sh
set -eu

OUT_DIR="_site"
rm -rf "$OUT_DIR"
mkdir -p "$OUT_DIR"

# Copy static web assets if present (never copies tests/, tools/, docs/, steps/)
for dir in css js content assets; do
  if [ -d "$dir" ]; then
    cp -R "$dir" "$OUT_DIR/$dir"
  fi
done

for file in index.html play.html privacy.html verify.html; do
  if [ -f "$file" ]; then
    cp "$file" "$OUT_DIR/$file"
  fi
done

# Generate content-index.json and audio-manifest.json with per-file hashes inside _site
python3 tools/build_index.py --out-dir "$OUT_DIR"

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
  <h1>Nabee — CI &amp; Content Index Sẵn Sàng (S10)</h1>
  <p>Dự án thuộc <strong>Nhung nói tiếng Trung</strong> (<code>@Nhungnoitiengtrung</code>).</p>
  <p>Hệ thống tự kiểm tra tầng, JSON Schema, mã hash từng file và unit test đang hoạt động. Giao diện học tập sẽ mở ở bước <strong>S21</strong>.</p>
</body>
</html>
HTML
fi

echo "OK: Built static site -> $OUT_DIR"
