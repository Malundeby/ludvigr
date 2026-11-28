#!/bin/sh
# Lager ferdige bilder av kartene (store bilder for eldre og trege enheter, lite i minikartet, mid i det store kartet).
# Kjør fra mappen maihaugenspillet: sh verktoy/lag-kartbilder.sh
# Trenger rsvg-convert (librsvg) og convert (ImageMagick).
set -e
cd "$(dirname "$0")/.."
mkdir -p bilder
for f in kart*.svg; do
  k="${f%.svg}"
  rsvg-convert -w 2400 -h 1650 "$f" -o /tmp/$k.png
  convert /tmp/$k.png -strip -quality 84 -interlace none bilder/$k.jpg
  convert /tmp/$k.png -strip -resize 400x275 -quality 80 bilder/$k-lite.jpg
  convert /tmp/$k.png -strip -resize 900x619 -quality 80 bilder/$k-mid.jpg
  rm /tmp/$k.png
  echo "$k ferdig"
done
