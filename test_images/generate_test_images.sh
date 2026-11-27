#!/usr/bin/env zsh
set -euo pipefail

mkdir -p A B
FONT=/System/Library/Fonts/HelveticaNeue.ttc

for n in 0000 0001 0002 0007 0012 0100 1000 1234; do
  magick -size 600x400 xc:white -font "$FONT" -gravity center -pointsize 120 -fill black -annotate 0 "A/$n" "A/IMG_$n.jpg"
done

for n in 0003 0004 0099 9999; do
  magick -size 600x400 xc:lightblue -font "$FONT" -gravity center -pointsize 120 -fill black -annotate 0 "B/$n" "B/IMG_$n.jpg"
done
