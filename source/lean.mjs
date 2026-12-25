// Lighter delivery copies of the worlds: fewer triangles where the eye cannot tell, same shapes, names and picture coordinates.
// node lean.mjs <in.glb> <out.glb> <ratio> <error>
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS, KHRDracoMeshCompression } from '@gltf-transform/extensions'; import { weld, simplify, draco, meshopt } from '@gltf-transform/functions'; import draco3d from 'draco3dgltf'; import { MeshoptSimplifier, MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'; import zlib from 'zlib'; import fs from 'fs';
const [, , a, b, ratio, error, kind = 'draco'] = process.argv; await MeshoptSimplifier.ready; await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule(), 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const d = await io.read(a), tris = () => d.getRoot().listMeshes().reduce((n, m) => n + m.listPrimitives().reduce((k, p) => k + p.getIndices().getCount() / 3, 0), 0), t0 = tris();
d.getRoot().listExtensionsUsed().filter(e => e.extensionName === 'KHR_draco_mesh_compression').forEach(e => e.dispose());
await d.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: +ratio, error: +error, lockBorder: false }));
await d.transform(kind === 'draco' ? draco({ method: 'edgebreaker', encodeSpeed: 0, decodeSpeed: 5, quantizePosition: 13, quantizeNormal: 8, quantizeTexcoord: 14 }) : meshopt({ encoder: MeshoptEncoder, level: 'high', quantizePosition: 14, quantizeTexcoord: 14, quantizeNormal: 8 }));
await io.write(b, d); const s = fs.readFileSync(b); console.log(b, kind, 'tris', t0, '->', tris(), 'kB', s.length / 1e3 | 0, 'gz', zlib.gzipSync(s).length / 1e3 | 0);
