# puts each loading idea into a copy of the front page of the preview: /load-a.html and /load-b.html (add ?slow=1200 to see it)
import re, pathlib, shutil
H = pathlib.Path(__file__).parent; J = H.parent.parent / 'portfolio-motion-journey/_site'; t = (J / 'index.html').read_text()
m = re.search(r'<div class="load" id="load">.*?<i id="bar"></i></div></div>', t, re.S); assert m
for k in 'ab': (J / f'load-{k}.html').write_text(t.replace(m.group(0), (H / f'{k}.html').read_text()))
for f in H.glob('isle*.webp'): shutil.copy(f, J / 'worlds/img')
