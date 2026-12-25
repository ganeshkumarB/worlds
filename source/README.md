# The worlds in the clean finish

- `kit.py` shared shapes, `w0.py` Portfolio, `w1.py` UI Gallery, `w2.py` Mascot, `w3.py` Prompt, `w5.py` sky, `w6.py` Camp, `finish.py` light, picture and bake.
- One picture: `ONE=0 Blender -b --factory-startup -P make.py -- still $PWD/a.png 1200 24`
- Into the page: `./bake_all.sh 0 1 2 3 5 6` (one at a time; needs Blender, and sharp from the prompt-gallery folder).
- `page/` is the web page (serve the repo over http). `lib` and the mascots are links to `../worlds3d`. The live copy is `worlds-preview/` on main: raise its `?v=` on every deploy.
- `old/` earlier versions; `old/full/` the busier one, before small things were taken out.
