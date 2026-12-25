# ---------- light: one warm sun, one cool sky ----------
def light(kind, loc, to, en, c, size): l = D.lights.new('l', kind); l.energy = en; l.color = rgb(c); o = D.objects.new('l', l); S.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); setattr(l, {'SUN': 'angle', 'POINT': 'shadow_soft_size'}.get(kind, 'size'), size)
if ONE in (0, 1, 2, 3, 4): light('SUN', (-9.5, -6.2, 8.6), (0, 0, 0), 4.6, 'ffe2bd', .07)
S.world = D.worlds.new('w'); S.world.use_nodes = True; t = S.world.node_tree; bg = t.nodes['Background']; bg.inputs[0].default_value = (*rgb('bdc4ff'), 1); bg.inputs[1].default_value = .62
light('AREA', (9, -8, 1), (0, 0, 0), 170 if ONE != 6 else 90, 'ffc4d6', 8); light('AREA', (0, -12, -9), (0, 0, -2.5), 260 if ONE != 6 else 420, 'dcd0ff', 9)   # the second one opens up the shade under the island
if ONE == 5: light('SUN', (-7, -8, 10), (0, 0, 0), 2.9, 'fff3e4', .12); bg.inputs[0].default_value = (*rgb('eef0ff'), 1); bg.inputs[1].default_value = .92
if ONE == 6: light('SUN', (-9.5, -6.2, 8.6), (0, 0, 0), 2.3, 'ffb79a', .08); light('POINT', (0, -1.0, 1.0), (0, 0, 0), 190, 'ff9a55', .3); bg.inputs[0].default_value = (*rgb('a99cf0'), 1); bg.inputs[1].default_value = .55
cam = D.objects.new('c', D.cameras.new('c')); S.collection.objects.link(cam); S.camera = cam; cam.location = (0, -25, 5.6); cam.rotation_euler = (Vector((0, 0, .15)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.angle = .50
r = S.render; r.engine = 'CYCLES'; c = S.cycles; c.samples = SPP; c.use_denoising = True; c.max_bounces = 6; pr = C.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices(); [setattr(d, 'use', d.type != 'CPU') for d in pr.devices]; c.device = 'GPU'
T0 = time.time()
if MODE == 'still':
    import os
    if os.environ.get('NEAR'): x_, z_, a_ = map(float, os.environ['NEAR'].split(',')); cam.location = (x_, -25, z_ + 5.2); cam.rotation_euler = (Vector((x_, 0, z_)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.angle = a_
    lp, b2, mx = [t.nodes.new(k) for k in ('ShaderNodeLightPath', 'ShaderNodeBackground', 'ShaderNodeMixShader')]; b2.inputs[0].default_value = (*rgb('bcd3f7'), 1); L = t.links.new; L(lp.outputs['Is Camera Ray'], mx.inputs[0]); L(bg.outputs[0], mx.inputs[1]); L(b2.outputs[0], mx.inputs[2]); L(mx.outputs[0], t.nodes['World Output'].inputs[0])
    S.view_settings.view_transform = 'Khronos PBR Neutral'; r.resolution_x = W; r.resolution_y = round(W * .78); r.filepath = OUT; r.image_settings.file_format = 'PNG'; r.film_transparent = bool(os.environ.get('CUT')); r.image_settings.color_mode = 'RGBA' if r.film_transparent else 'RGB'; bpy.ops.render.render(write_still=True); print('STILL', round(time.time() - T0)); sys.exit()
# ---------- bake: light and colour into one picture, one mesh per part ----------
import numpy as np
C.view_layer.update(); dg = C.evaluated_depsgraph_get(); names = ['base']; piv = {'base': Matrix()}; made = []
def part_of(o):
    while o is not None and o != root:
        if o.get('part'): return o
        o = o.parent
for o in [o for o in D.objects if o.type in ('MESH', 'CURVE')]:
    e = part_of(o); n = e['part'] if e else 'base'
    if n not in names: names.append(n); piv[n] = e.matrix_world.copy()
    me = D.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg); me.transform(o.matrix_world); _f = me.attributes.new('fine', 'INT', 'FACE'); _f.data.foreach_set('value', [int(max(o.dimensions) < 1.6)] * len(me.polygons)); _e = me.attributes.new('lamp', 'INT', 'FACE'); _on = [int(m_.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value > .3) for m_ in me.materials]; _e.data.foreach_set('value', [_on[p_.material_index] for p_ in me.polygons]); a = me.attributes.new('part', 'INT', 'FACE'); a.data.foreach_set('value', [names.index(n)] * len(me.polygons)); made.append(D.objects.new('m', me)); o.hide_render = True
[S.collection.objects.link(o) for o in made]; bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in made]; C.view_layer.objects.active = made[0]; bpy.ops.object.join(); J = C.object
while J.data.uv_layers: J.data.uv_layers.remove(J.data.uv_layers[0])
J.data.uv_layers.new(name='UVMap'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.2, island_margin=.0012, area_weight=.2, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
# what people look at closely gets more of the picture than the plain rock
_l = J.data.uv_layers[0]; _u = np.empty(len(J.data.loops) * 2, dtype=np.float32); _l.data.foreach_get('uv', _u); _u = _u.reshape(-1, 2); _p = np.empty(len(J.data.polygons), dtype=np.int32); J.data.attributes['fine'].data.foreach_get('value', _p); _t = np.empty(len(J.data.polygons), dtype=np.int32); J.data.polygons.foreach_get('loop_total', _t); _k = np.repeat(_p, _t) > 0; _u[_k] = _u[_k] * 2.0 + 2; _l.data.foreach_set('uv', _u.ravel())
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, margin=.0012); bpy.ops.object.mode_set(mode='OBJECT'); print('TRIS', sum(len(p.vertices) - 2 for p in J.data.polygons), round(time.time() - T0))
im = D.images.new('bake', W, W, float_buffer=True, alpha=False)
for m in {s.material for s in J.material_slots}: q = m.node_tree; x = q.nodes.new('ShaderNodeTexImage'); x.image = im; [setattr(k, 'select', False) for k in q.nodes]; x.select = True; q.nodes.active = x
b = r.bake; b.margin = 0; b.view_from = 'ACTIVE_CAMERA'; b.use_pass_transmission = False; bpy.ops.object.select_all(action='DESELECT'); J.select_set(True); C.view_layer.objects.active = J
def run(den, n): c.use_denoising = den; c.samples = n; bpy.ops.object.bake(type='COMBINED'); p = np.empty(W * W * 4, dtype=np.float32); im.pixels.foreach_get(p); print('BAKED', den, round(time.time() - T0)); return p.reshape(W, W, 4)
px = run(False, SPP)
# places tucked inside another shape get no light at all: give them their own colour in soft shade, so a neighbour's colour never creeps along an edge
c.samples = 1; bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}); _q = np.empty(W * W * 4, dtype=np.float32); im.pixels.foreach_get(_q); _q = _q.reshape(W, W, 4); _h = (px[..., :3].sum(-1) < .02) & (_q[..., :3].sum(-1) > .02); px[_h, :3] = _q[_h, :3] * np.array((.46, .42, .66), dtype=np.float32); print('TUCKED', int(_h.sum()))
v = np.clip(px[..., :3] / 1.5, 0, 1); v = np.where(v <= .0031308, v * 12.92, 1.055 * np.power(v, 1 / 2.4) - .055); px[..., :3] = v; px[..., 3] = 1
o = D.images.new('o', W, W, alpha=False); o.colorspace_settings.name = 'Non-Color'; o.pixels.foreach_set(px.ravel()); o.filepath_raw = f'{OUT}/w{ONE}.png'; o.file_format = 'PNG'; o.save()
_l = J.data.uv_layers[0]; _l.data.foreach_get('uv', (_v := np.empty(len(J.data.loops) * 2, dtype=np.float32))); J.data.attributes['lamp'].data.foreach_get('value', _p); _v[0::2] += np.repeat(_p, _t); _l.data.foreach_set('uv', _v); bm0 = bmesh.new(); bm0.from_mesh(J.data); parts = []; blank = D.materials.new('plain')
for k, n in enumerate(names):
    bm = bm0.copy(); ly = bm.faces.layers.int['part']; bmesh.ops.delete(bm, geom=[f for f in bm.faces if f[ly] != k], context='FACES'); me = D.meshes.new(n); bm.to_mesh(me); bm.free(); me.materials.clear(); me.materials.append(blank); [setattr(p, 'material_index', 0) for p in me.polygons]; me.transform(piv[n].inverted() @ J.matrix_world); me.attributes.remove(me.attributes['part']); me.attributes.remove(me.attributes['fine']); me.attributes.remove(me.attributes['lamp']); q = D.objects.new(n, me); S.collection.objects.link(q); q.matrix_world = piv[n]; parts.append(q)
bpy.ops.object.select_all(action='DESELECT'); [p.select_set(True) for p in parts]; C.view_layer.objects.active = parts[0]
for p in parts:   # free the names from the empties so the page finds its parts
    n = names[parts.index(p)]; [setattr(e, 'name', 'x_' + n) for e in list(D.objects) if e.name == n and e != p]; p.name = n
bpy.ops.export_scene.gltf(filepath=f'{OUT}/w{ONE}.glb', use_selection=True, export_materials='PLACEHOLDER', export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7, export_draco_texcoord_quantization=15, export_animations=False, export_normals=True, export_texcoords=True, export_attributes=False); print('DONE', len(parts), round(time.time() - T0))
