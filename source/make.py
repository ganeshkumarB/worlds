# ONE=0..6 Blender -b --factory-startup -P make.py -- still <out.png> <width> <samples>  |  bake <folder> <texture size> <samples>
# kit.py = shapes everyone shares, w<n>.py = one world, finish.py = light, picture, bake. 0 Portfolio, 1 UI Gallery, 2 Mascot, 3 Prompt, 5 sky, 6 Camp
import os
ONE = int(os.environ.get('ONE', 0)); H = os.path.dirname(os.path.abspath(__file__))
for f in ('kit.py', f'w{ONE}.py', 'finish.py'): exec(compile(open(os.path.join(H, f)).read(), f, 'exec'), globals())
