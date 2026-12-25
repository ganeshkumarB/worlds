#!/bin/bash
# bake_all.sh 0 1 2 ...: one world after the other (never together), then fill the seams and hand it to the page
cd "$(dirname "$0")"; H=$PWD; mkdir -p out/models
for w in "$@"; do rm -f out/w$w.glb; s=4096; [ $w = 5 ] && s=2048
ONE=$w /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P make.py -- bake $H/out $s 150 > out/log$w.txt 2>&1
[ -f out/w$w.glb ] || { echo "world $w FAILED"; continue; }
(cd out && node ../../fill_seams.js . $w); rm -f page/models/w$w.glb page/models/w$w.webp page/models/w${w}s.webp; cp out/w$w.glb out/models/w$w.webp page/models/; [ $w = 5 ] || node ../game/small.js $H/page/models $w; echo "world $w ok"; done; echo ALLDONE
