#!/usr/bin/env bash
# Renders the social visuals of marketing/slides.html with headless Edge (or Chrome).
# Output: marketing/out/*.png, public/og.png, public/apple-touch-icon.png, and
# marketing/out/*.mp4 slideshows for TikTok and Reels when ffmpeg is installed.
set -euo pipefail
cd "$(dirname "$0")/.."
BROWSER="${BROWSER:-/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe}"
OUT=marketing/out
mkdir -p "$OUT"
SRC="file:///$(pwd -W 2>/dev/null || pwd)/marketing/slides.html"
PROFILE="$(mktemp -d)"

shot() { # set slide format width height file
  "$BROWSER" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --user-data-dir="$PROFILE" --window-size="$4,$5" --screenshot="$(pwd -W 2>/dev/null || pwd)/$6" \
    "$SRC?set=$1&s=$2&f=$3" >/dev/null 2>&1
}

for set in a b; do
  for s in 1 2 3 4 5 6 7; do
    shot "$set" "$s" post 1080 1350 "$OUT/carrousel-$set-$s.png"
    shot "$set" "$s" story 1080 1920 "$OUT/story-$set-$s.png"
  done
done
shot og 1 og 1200 630 public/og.png
shot avatar 1 avatar 1080 1080 "$OUT/avatar.png"
shot round 1 avatar 1080 1080 "$OUT/avatar-rond.png"
shot banner 1 banner 1584 396 "$OUT/banniere-linkedin.png"
shot cover 1 cover 1640 624 "$OUT/couverture-facebook.png"
shot avatar 1 avatar 180 180 public/apple-touch-icon.png

if command -v ffmpeg >/dev/null; then
  for set in a b; do
    ffmpeg -y -loglevel error -framerate 1/3 -i "$OUT/story-$set-%d.png" \
      -f lavfi -t 21 -i anullsrc=channel_layout=stereo:sample_rate=44100 \
      -vf "fps=30,format=yuv420p" -c:v libx264 -preset medium -crf 20 -c:a aac -shortest \
      -movflags +faststart "$OUT/video-$set.mp4"
  done
fi
rm -rf "$PROFILE"
ls -la "$OUT" public/og.png public/apple-touch-icon.png

# PDF carousels for LinkedIn document posts (one slide per page).
for set in a b; do
  html="$OUT/carrousel-$set.html"
  { echo '<!doctype html><meta charset="utf-8"><style>@page{size:1080px 1350px;margin:0}body{margin:0}img{display:block;width:1080px;height:1350px;break-after:page}</style>'
    for s in 1 2 3 4 5 6 7; do echo "<img src=\"carrousel-$set-$s.png\">"; done; } > "$html"
  PROFILE="$(mktemp -d)"
  "$BROWSER" --headless=new --disable-gpu --user-data-dir="$PROFILE" --no-pdf-header-footer \
    --print-to-pdf="$(pwd -W 2>/dev/null || pwd)/$OUT/carrousel-$set.pdf" "file:///$(pwd -W 2>/dev/null || pwd)/$html" >/dev/null 2>&1
  rm -rf "$PROFILE" "$html"
done
