// Four clay worlds on a ring (the version with the Lab is in _lab/). Light is baked in Blender (bake.py); everything that moves is live.
// Blender (x, y, z) is three (x, z, -y). Units match the scene file.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder.module.js';
import { RoomEnvironment } from './lib/RoomEnvironment.js';
import { clone as cloneRig } from './lib/utils/SkeletonUtils.js';

const $ = id => document.getElementById(id), RING = 16.5, TAU = Math.PI * 2, V = (x, y, z) => new T.Vector3(x, z, -y);
const mod = (a, b) => ((a % b) + b) % b, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), damp = (a, b, k, dt) => mix(a, b, 1 - Math.exp(-k * dt));
let N = 4;   // five once the hidden world opens
if (document.body.classList.contains('isflat')) throw new Error('No 3D here: the plain page is shown');
const q = new URLSearchParams(location.search), still = q.has('still') ? { matches: true } : matchMedia('(prefers-reduced-motion: reduce)'), ROOT = 'https://ganeshuxcraft.in/';
const CASES = { console: ['Operator console', 'case-operator-console.html', 'operator-console', 'From a crowded console to a focused workspace.', '#3b6fe0'], zobot: ['Zobot', 'case-zobot.html', 'zobot', 'From a basic bot flow to a complete chatbot builder.', '#27304a'], dsys: ['Design system', 'case-design-system.html', 'design-system', 'One system across products, design and code.', '#f0654a'], reports: ['Reports', 'case-reports.html', 'reports', 'A reporting experience built for clarity and action.', '#3b6fe0'], brand: ['Brand configuration', 'case-brand-configuration.html', 'brand-configuration', 'Brand setup, rebuilt as self-service.', '#1f7a6d'], outbound: ['Outbound messages', 'case-outbound.html', 'outbound', 'Starting conversations, before customers do.', '#f0654a'], feedback: ['Rating and feedback', 'case-feedback.html', 'feedback', 'What happens when the chat ends.', '#d99a1f'] };
// sky top, sky bottom, text colour, where Sunny, Puppy and the host stand
const W = [
  { name: 'Portfolio', text: 'Seven case studies on one mountain. Every building is one of them.', go: ['See my work', ROOT + 'portfolio.html#work'], sky: ['#93bdf3', '#e6effb'], ink: '#10264f', sunny: [-.95, -3.2], pup: [-2.1, -2.9], host: ['wisy', 2.42, -3.15, .82, 'Wisy'], lamps: [] },
  { name: 'UI Gallery', text: 'Buttons, switches and sliders to copy and use. Press the ones on the island.', go: ['Open UI Gallery', 'https://gallery.ganeshuxcraft.in/'], sky: ['#c4bbf6', '#fcebf2'], ink: '#251a5e', sunny: [-1.1, -2.2], pup: [.05, -2.55], host: ['chroma', 1.4, -2.2, .95, 'Chroma'], lamps: [] },
  { name: 'Mascot Gallery', text: 'Twenty mascots share one house.', go: ['Meet the mascots', ROOT + 'mascots/'], sky: ['#ffc6ae', '#fff2df'], ink: '#4a1a0c', sunny: [-.95, -1.75], pup: [.85, -2.3], host: ['lumi', 2.15, -1.65, .95, 'Lumi'], lamps: [[-2.2, -3, 0]] },
  { name: 'Prompt Gallery', text: 'AI prompts, each shown with the result it made.', go: ['Open Prompt Gallery', 'https://prompts.ganeshuxcraft.in/'], sky: ['#a5dacd', '#f7f8e6'], ink: '#07362f', sunny: [-1.45, -2.2], pup: [-.2, -2.7], host: ['pixi', 1.55, -2.2, .95, 'Pixi'], lamps: [[2.5, -2.55, 0]] }
];
const SECRET = { name: 'Camp', text: 'You found the hidden world. Everyone is here, and Sunny saved you a seat.', go: ['Say hello to Ganesh', ROOT + 'portfolio.html#contact'], sky: ['#3c3678', '#8a5c8c'], ink: '#ffffff', on: '#10264f', sunny: [-1.55, -2.55], pup: [1.3, -2.7], lamps: [], camp: [[0, -3.5, -1.0], [1, -2.65, -1.9], [2, 2.1, .3], [3, 3, -1.2]] };
const FLOOR = .04;

// ---------- renderer ----------
$('gl').addEventListener('webglcontextlost', () => setTimeout(() => { if (gl.getContext().isContextLost()) window.flat(); }, 3000));   // the 3D died: show the plain page
const cv = $('gl'), gl = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); gl.toneMapping = T.NeutralToneMapping;
let dpr = Math.min(devicePixelRatio, 2); const scene = new T.Scene(), cam = new T.PerspectiveCamera(31, 1, .5, 200); let dist = 25;
{ const pm = new T.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), .05).texture; scene.environmentIntensity = .42; }
scene.fog = new T.Fog('#ffffff', 29.5, 52);
const key = new T.DirectionalLight('#ffe9c8', 2.3), hemi = new T.HemisphereLight('#ffffff', '#ffe2c0', 1.0); key.position.set(-9, 9, 9); scene.add(key, hemi); for (const [c_, x_, k_] of [['#bcd0ff', 10, 1.5], ['#ffcf96', -10, 1.1]]) { const r_ = new T.DirectionalLight(c_, k_); r_.position.set(x_, 7, -9); scene.add(r_); }
const skyM = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() }, st: { value: 0 }, t: { value: 0 }, r: { value: 1 }, sun: { value: 1 }, moon: { value: 0 }, off: { value: new T.Vector2() } },
  vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader: `varying vec2 v;uniform vec3 a,b;uniform float st,t,r,sun,moon;uniform vec2 off;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){vec3 c=mix(b,a,smoothstep(.02,1.,v.y));vec2 s=(v-vec2(.14,.86))*vec2(r,1.);c+=vec3(1.,.86,.62)*sun*.30*exp(-dot(s,s)*7.);
  vec2 g=(v*vec2(r,1.)+off)*34.,i=floor(g);float k=h(i);vec2 o=vec2(h(i+3.),h(i+7.))*.7+.15;float d=length(fract(g)-o);c+=st*step(.80,k)*smoothstep(.085*k,.0,d)*(.65+.35*sin(t*1.3+k*60.))*smoothstep(.15,.6,v.y);
  if(moon>.01){vec2 q=(v-vec2(r<1.?.70:.885,r<1.?.862:.80))*vec2(r,1.);float R=r<1.?.034:.052,m=length(q);float cr=smoothstep(.30,.22,length(q/R-vec2(-.30,.28)))+smoothstep(.22,.15,length(q/R-vec2(.34,-.10)))+smoothstep(.17,.11,length(q/R-vec2(-.12,-.45)));
  c+=moon*vec3(.55,.62,1.)*(.34*exp(-m*m/(R*R*7.))+.16*exp(-m*m/(R*R*60.)));c=mix(c,vec3(1.,.94,.78)-cr*vec3(.13,.13,.10),moon*smoothstep(R+.0016,R-.0016,m));}
  c+=(h(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(c,1.);#include <colorspace_fragment>
  }`.replace(';#include', ';\n#include') });
const skyMesh = new T.Mesh(new T.PlaneGeometry(2, 2), skyM); skyMesh.frustumCulled = false; skyMesh.renderOrder = -10; scene.add(skyMesh);

const seaM = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { lo: { value: new T.Color() }, hi: { value: new T.Color() }, sh: { value: new T.Color() }, t: { value: 0 }, x: { value: 0 }, sky: { value: new T.Color() }, rf: { value: null }, rm: { value: new T.Matrix4() }, ro: { value: 0 }, w: { value: Array.from({ length: 5 }, () => new T.Vector2(0, 99)) } },
  vertexShader: 'varying vec3 p;varying vec4 ru;uniform mat4 rm;void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;ru=rm*q;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader: `varying vec3 p;varying vec4 ru;uniform vec3 lo,hi,sh,sky;uniform float t,x,ro;uniform sampler2D rf;uniform vec2 w[5];vec2 h(vec2 q){return fract(sin(vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))))*43758.5453);}
  float puff(vec2 q){vec2 i=floor(q),f=fract(q);float s=0.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){vec2 g=vec2(a,b),o=h(i+g)*.8+.1;vec2 d=g+o-f;s+=exp(-7.*dot(d,d));}return s;}
  void main(){vec2 q=p.xz+vec2(t*.22-x,0.);float a=puff(q*.21),b=puff(q*.5+vec2(t*.03,7.)),k=.62*smoothstep(.30,1.5,a*.80+b*.16);vec2 m=(p.xz-w[0]-vec2(0.,1.))/vec2(1.,1.);
  float clear=0.;for(int i=0;i<5;i++){vec2 d=(p.xz-w[i])/vec2(13.,8.);clear+=exp(-dot(d,d));}k*=1.-.62*min(clear,1.);float wet=smoothstep(.62,.18,k);
  float rip=sin(p.z*2.3+t*.9+sin(p.x*.7+t*.4)*1.4);vec3 wa=mix(lo,sky,.62)+rip*.012;vec4 rr=texture2D(rf,ru.xy/ru.w+vec2(rip*.0035,0.));wa=mix(wa,rr.rgb/max(rr.a,.01),rr.a*ro);vec3 c=mix(mix(lo,hi,smoothstep(.1,.8,k)),wa,wet);float s=0.;for(int i=0;i<5;i++){vec2 d=(p.xz-w[i])/vec2(4.6,3.4);s+=exp(-dot(d,d));}c=mix(c,sh,min(s,1.)*.34);
  float far=smoothstep(-46.,-14.,p.z),side=smoothstep(34.,18.,abs(p.x));gl_FragColor=vec4(c,mix(.30+.62*k,.86,wet)*far*side);
  #include <colorspace_fragment>
  }` });
const sea = new T.Mesh(new T.PlaneGeometry(80, 120), seaM); sea.rotation.x = -Math.PI / 2; sea.position.set(0, -6.3, 8); sea.renderOrder = -5; scene.add(sea);

const REFLECT = false && !matchMedia('(pointer: coarse)').matches && innerWidth >= 720, mir = REFLECT && new T.WebGLRenderTarget(720, 480, { type: T.HalfFloatType }), mcam = new T.PerspectiveCamera(70, 1.5, 1, 90), BIAS = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1), mA = new T.Vector3(), mB = new T.Vector3(); let mt0 = 0;
if (mir) seaM.uniforms.rf.value = mir.texture;
function mirror() {   // every second frame, small, and only the worlds: skipped on phones and on slow machines
  if (!mir || dpr <= 1 && slow > .024) { seaM.uniforms.ro.value = 0; return; } if (mt0++ % 2) return; const h = sea.position.y * 2; cam.getWorldDirection(mB); mcam.position.set(cam.position.x, h - cam.position.y, cam.position.z); mA.set(cam.position.x + mB.x, h - cam.position.y - mB.y, cam.position.z + mB.z); mcam.up.set(0, 1, 0); mcam.lookAt(mA); mcam.updateMatrixWorld(); seaM.uniforms.rm.value.copy(BIAS).multiply(mcam.projectionMatrix).multiply(mcam.matrixWorldInverse); seaM.uniforms.ro.value = .5;
  const off = scene.children.filter(o => o !== ring && !o.isLight && o.visible); off.forEach(o => { o.visible = false; }); gl.setRenderTarget(mir); gl.setClearColor(0, 0); gl.clear(); gl.render(scene, mcam); gl.setRenderTarget(null); off.forEach(o => { o.visible = true; });
}

const gltf = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('lib/draco/')).setMeshoptDecoder(MeshoptDecoder), tl = new T.TextureLoader();
// a picture that fails to arrive is asked for again, up to three times
addEventListener('error', e => { const o = e.target; if (o.tagName !== 'IMG' || (o.tries = (o.tries || 0) + 1) > 3) return; setTimeout(() => { o.src = o.src.split('?')[0] + '?r' + o.tries; }, 500 * o.tries); }, true);
const load = f => gltf.loadAsync(`models/${f}.glb?v=7`); const again = async f => { try { return await load(f); } catch { await new Promise(r => setTimeout(r, 500)); return load(f); } };
// phones and tablets get the half-size picture: four times less memory, no visible loss on a small screen
const SMALL = i => i !== 5 && (matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 820) ? 's' : '';
async function bake(i) { const f = `models/w${i}${SMALL(i)}.webp?v=7`, [g, m] = await Promise.all([again('w' + i), tl.loadAsync(f).catch(() => tl.loadAsync(f + '&r=1'))]); m.flipY = false; if (i !== 5) { m.userData.marked = 1; m.wrapS = T.RepeatWrapping; } m.colorSpace = T.SRGBColorSpace; m.anisotropy = 8; return [g, m]; }
// haze that reaches the worlds beside you early but never wipes out the far ones
const haze = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>', 'float hz = .84 * pow(clamp((vFogDepth - fogNear) / (fogFar - fogNear), 0., 1.), .7); gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, hz);'); };
// after dark the light turns blue; windows, lamps and other warm bright spots keep glowing
const lit = sh => { haze(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  vec3 px = texture2D(emissiveMap, vEmissiveMapUv).rgb; float warm = smoothstep(.40, .62, min(px.r, px.g)) * smoothstep(.24, .36, px.r - px.b) * smoothstep(-.04, .04, px.r - px.g), late = clamp((emissive.b - emissive.r) * 2.2, 0., 1.);
  totalEmissiveRadiance = mix(totalEmissiveRadiance, px * vec3(1.75, 1.45, 1.0), warm * late);`); };
// worlds in the clean finish mark their lamps and windows: their place in the picture is one width along
// every lamp and window also lights what is round it: [x, up, front, reach, colour]. Kept as a short list per world, worked out in the picture itself, no real lights
const NL = 9, WARM = '#ffb85c', LAMPS = [
  [[-3.1, .75, 2.0, 2.3, WARM], [1.25, 1.0, 3.75, 2.5, WARM], [3.62, 1.75, 1.75, 2.6, '#ffd98a'], [-1.95, 2.2, 1.0, 2.0, '#6ff0cf'], [1.75, 2.3, 1.2, 1.9, WARM], [0, 4.3, -.6, 3.0, '#7fa8ff']],
  [[-2.95, 2.9, -.5, 2.8, '#b79cff'], [2.95, 3.3, -.6, 2.8, '#ff9a78'], [-.9, 2.5, .4, 2.6, WARM], [1.0, 2.6, .2, 2.2, '#7fe6d0'], [.25, .8, 3.9, 2.2, WARM]],
  [[1.35, 2.3, .55, 3.2, WARM], [-2.2, 1.1, 3.0, 3.6, WARM], [3.2, .7, 1.9, 1.8, WARM]],
  [[2.5, 1.1, 2.55, 3.4, WARM], [-1.8, 2.6, -.4, 2.7, '#ff9f86'], [1.8, 3.1, -.5, 2.9, '#7fe6d0'], [0, 2.2, .2, 2.4, WARM]], []];
// small round garden lights that come up after dark: [x, front]
const GARDEN = [[[-1.35, 4.05], [2.55, 3.75], [-4.2, 2.1]], [[-3.0, 2.95], [3.1, 2.95], [-1.3, 4.05], [1.9, 3.95]], [[2.5, 3.6], [-.75, 4.1], [-3.9, 1.7]], [[-2.55, 3.35], [.95, 4.0], [3.9, .9], [-3.9, 1.5]], []];
const HALO = [[0, 1, 2, 3], [], [0, 1, 2], [0], []];   // only real lamps get a halo
const lampsOf = i => { const l = [...LAMPS[i], ...GARDEN[i].map(([x, z]) => [x, .34, z, 2.0, '#ffc76e'])]; return { at: l.map(a => new T.Vector3(a[0], a[1], a[2])), n: l.length, u: { uP: { value: Array.from({ length: NL }, (_, k) => new T.Vector4(0, 0, 0, l[k]?.[3] || 0)) }, uK: { value: Array.from({ length: NL }, (_, k) => new T.Color(l[k]?.[4] || '#000')) }, uN: { value: 0 } } }; };
const LAMPLIGHT = `uniform vec4 uP[${NL}]; uniform vec3 uK[${NL}]; uniform float uN;
  vec3 lamplight(vec3 at, vec3 n) { vec3 s = vec3(0.); if (uN < .01) return s; for (int i = 0; i < ${NL}; i++) { if (uP[i].w < .01) continue; vec3 d = uP[i].xyz - at; float q = dot(d, d) / (uP[i].w * uP[i].w); if (q > 1.) continue; float f = (1. - q) * (1. - q) / (1. + 3. * q); s += uK[i] * f * clamp(dot(n, d) * inversesqrt(dot(d, d) + .02) * .72 + .28, 0., 1.); } return s * uN; }
`;
const marked = sh => { haze(sh); sh.fragmentShader = LAMPLIGHT + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  vec3 px = texture2D(emissiveMap, vEmissiveMapUv).rgb; float late = max(clamp((emissive.b - emissive.r) * 2.2, 0., 1.), uN), lamp = step(1.0001, vEmissiveMapUv.x);
  totalEmissiveRadiance += px / (.22 + dot(px, vec3(.33))) * .62 * lamplight(-vViewPosition, normal) * (1. - lamp); totalEmissiveRadiance = mix(totalEmissiveRadiance, px * vec3(2.3, 1.95, 1.35), lamp * late);`); };
const clayMat = (m, hand, w) => { const c = new T.MeshStandardMaterial({ color: '#050505', emissive: '#ffffff', emissiveMap: m, emissiveIntensity: 1.5, roughness: .96, metalness: 0, envMapIntensity: .08 }); const mk = hand && m.userData.marked; c.onBeforeCompile = mk ? sh => { Object.assign(sh.uniforms, w.lit.u); marked(sh); } : hand ? lit : haze; c.customProgramCacheKey = () => mk ? 'marked' : hand ? 'lit' : 'haze'; return c; };

// ---------- ring ----------
const ring = new T.Group(); ring.position.z = -RING; scene.add(ring);
const place = (w, i) => { const a = i * TAU / N, g = new T.Group(), f = new T.Group(); g.position.set(RING * Math.sin(a), 0, RING * Math.cos(a)); g.rotation.y = a; g.add(f); ring.add(g); w.f = f; w.parts = {}; w.mats = []; return f; }, spots = W.map(place);
const live = [];   // things that squash and stretch: {o, s, v, base, hov}
function springy(o, extra = {}) { const r = Object.assign({ o, s: 0, v: 0, hov: 0, hold: 0, y: o.position.y, base: o.scale.clone() }, extra); o.userData.r = r; o.traverse(c => { c.userData.r = r; }); live.push(r); return r; }

// ---------- clouds, birds, balloon ----------
let cloudGeo = [], cloudMat, skyParts = {}, clouds = [], curtain = [], birds = [], balloon, plane; const hitClouds = [];
function cloud(parent, x, y, z, s, k, o = {}) { const m = new T.Mesh(cloudGeo[k % 3], cloudMat); m.position.set(x, y, z); m.scale.setScalar(s); if (k % 2) m.scale.x *= -1; parent.add(m); const c = Object.assign({ m, x, y, z, ph: k * 1.7, par: .25 }, o); if (!o.front) { c.r = springy(m, { cloud: 1 }); hitClouds.push(m); } clouds.push(c); return c; }
const puffs = (f, i) => [[-3.3, -2.4, -3.3, .9], [5.3, -2.0, -3.3, .85], [.9, -2.6, -5.1, .9], [-2.6, -1.6, -5.1, .95], [-6, 2.5, 1.9, .7], [6.1, 3, 3, .65]].forEach((c, k) => cloud(f.parent, c[0], c[2], -c[1], c[3], i + k));
async function sky() {
  const [g, m] = await bake(5); cloudMat = clayMat(m); cloudMat.roughness = .95; cloudMat.envMapIntensity = .05; cloudMat.transparent = true; cloudMat.depthWrite = false; cloudMat.side = T.DoubleSide; cloudMat.customProgramCacheKey = () => 'cloud'; cloudMat.onBeforeCompile = sh => { haze(sh); sh.fragmentShader = sh.fragmentShader.replace(new RegExp('}\s*$'), 'gl_FragColor.a *= smoothstep(.02, .62, abs(dot(normalize(vNormal), normalize(vViewPosition)))); }'); }; const mat = clayMat(m); g.scene.traverse(o => { if (o.isMesh) { skyParts[o.name] = o; o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.material = o.name.startsWith('cloud') ? cloudMat : mat; } }); W.skyMat = mat;
  cloudGeo = [1, 2, 3].map(k => skyParts['cloud' + k].geometry);
  spots.forEach(puffs); makeBank();
  // the curtain: big soft clouds close to the lens; they part on arrival and lean in while you travel
  for (let k = 0; k < 22; k++) { const side = k % 2 ? 1 : -1, row = Math.floor(k / 2); curtain.push(cloud(cam, 0, 0, 0, 1, k, { front: 1, side, a: [side * (.12 + (row % 4) * .30), -1.02 + row * .205, -9.5 - (k % 5) * .55, 1.55 + (k % 3) * .28] })); }
  scene.add(cam);
  for (let k = 0; k < 2; k++) { const b = new T.Group(), body = new T.Mesh(skyParts.bird.geometry, mat), L = new T.Mesh(skyParts.wingL.geometry, mat), R = new T.Mesh(skyParts.wingR.geometry, mat); L.position.set(0, .1, -.12); R.position.set(0, .1, .12); b.add(body, L, R); b.scale.setScalar(.85 - k * .08); scene.add(b); birds.push({ b, L, R, k }); }
  balloon = new T.Mesh(skyParts.balloon.geometry, mat); balloon.scale.setScalar(.72); scene.add(balloon); springy(balloon, { free: 1, name: '' }); plane = new T.Mesh(skyParts.plane.geometry, mat); plane.scale.setScalar(.62); scene.add(plane);
}

// ---------- worlds ----------
const softTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.45, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
function shadow(r) { const m = new T.Mesh(new T.PlaneGeometry(r * 2, r * 1.7), new T.MeshBasicMaterial({ map: softTex, color: '#1b2440', transparent: true, opacity: .42, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 2; return m; }
let glowMat = new T.SpriteMaterial({ map: softTex, color: '#ffd27a', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
const TIP = { console: 1, zobot: 1, dsys: 1, reports: 1, brand: 1, outbound: 1, feedback: 1 };
async function world(i) {
  const [g, m] = await bake(i === 4 ? 6 : i), w = W[i], mat = (w.lit = lampsOf(i), clayMat(m, 1, w)); w.mats.push(mat); g.scene.updateMatrixWorld(true); const ms = []; g.scene.traverse(o => { if (o.isMesh) ms.push(o); });
  for (const o of ms) { const n = o.name; o.material = mat; { const mw = o.matrixWorld.clone(); w.f.add(o); mw.decompose(o.position, o.quaternion, o.scale); } w.parts[n] = o; o.userData.h = new T.Box3().setFromBufferAttribute(o.geometry.attributes.position).max.y; if (n === 'base') continue; if (n === 'bub2') o.position.y -= .8; /* clear of the menu on phones */ const r = springy(o, { part: n, w: i }); r.p0 = o.position.clone(); r.q0 = o.quaternion.clone(); if (CASES[n]) { r.name = CASES[n][0]; r.href = ROOT + CASES[n][1]; } if (!/^tree|flag/.test(n)) { o.material = r.mat = clayMat(m, 1, w); w.mats.push(r.mat); } if (/^(tog|sw)/.test(n)) r.on = /1$|R$/.test(n) ? 0 : 1; }
  for (const l of w.lamps) { const s = new T.Sprite(glowMat); s.position.copy(V(l[0], l[1], l[2] + .95)); s.scale.setScalar(1.7); w.f.add(s); (w.glows ||= []).push(s); }
  garden(w, i); if (i === 0) { water(w.f); beam(w); } dress(i);
  if (i === 1) for (const n in w.parts) if (w.parts[n].userData.r) w.parts[n].userData.r.toy = 1;
}
// night only: garden lights in the grass, a soft halo on each lamp, and the lighthouse beam
const globeMat = new T.MeshBasicMaterial({ color: '#ffedb8', toneMapped: false }), poleMat = new T.MeshStandardMaterial({ color: '#4a3a5e', roughness: 1 }), globes = []; let beamG = null;
function garden(w, i) {
  for (const [x, z] of GARDEN[i]) { const g = new T.Group(), b = new T.Mesh(new T.SphereGeometry(.095, 18, 12), globeMat), p = new T.Mesh(new T.CylinderGeometry(.022, .03, .22, 8), poleMat); b.position.y = .27; p.position.y = .10; g.add(b, p); g.position.set(x, FLOOR, z); g.scale.setScalar(.001); g.visible = false; w.f.add(g); globes.push(g); }
  w.halos = w.lit.at.map((a, k) => { const s = new T.Sprite(new T.SpriteMaterial({ map: softTex, color: w.lit.u.uK.value[k], transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); s.on = k >= LAMPS[i].length || HALO[i].includes(k); s.position.copy(a); s.scale.setScalar(k < LAMPS[i].length ? w.lit.u.uP.value[k].w * .8 : 1.15); w.f.add(s); return s; });
}
function beam(w) {
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { o: { value: 0 } }, vertexShader: 'varying vec2 v;varying vec3 n,e;void main(){v=uv;vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-q.xyz;gl_Position=projectionMatrix*q;}', fragmentShader: 'varying vec2 v;varying vec3 n,e;uniform float o;void main(){float r=abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(1.,.80,.42,o*pow(v.y,1.6)*smoothstep(0.,.75,r));}' });
  beamG = new T.Group(); for (const s of [1, -1]) { const c = new T.Mesh(new T.CylinderGeometry(.10, .95, 6.5, 28, 1, true), m); c.position.x = s * 3.3; c.rotation.z = s * Math.PI / 2; beamG.add(c); } const p = w.parts.feedback; beamG.position.copy(p.position).add(new T.Vector3(0, p.userData.h * p.scale.y * .70, 0)); beamG.m = m; w.f.add(beamG);
}
let waterTex, foam = [];
function water(f) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#79cbff'; x.fillRect(0, 0, 64, 256); let s = 7; const rn = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let k = 0; k < 46; k++) { x.fillStyle = `rgba(${rn() > .4 ? '255,255,255' : '64,160,236'},${.35 + rn() * .5})`; const y = rn() * 256, h = 20 + rn() * 70, X = rn() * 64, wd = 2 + rn() * 5; for (const d of [0, -256]) { x.beginPath(); x.roundRect(X, y + d, wd, h, 3); x.fill(); } }
  waterTex = new T.CanvasTexture(c); waterTex.wrapS = waterTex.wrapT = T.RepeatWrapping; waterTex.repeat.set(5, 2); waterTex.rotation = Math.PI / 2; waterTex.colorSpace = T.SRGBColorSpace;
  const p = [[2.55, .35, 1.40], [2.95, .12, 1.36], [3.18, -.08, .95], [3.32, -.2, .14], [3.85, -.42, .08], [4.42, -.6, .04], [4.72, -.66, -.45], [4.78, -.68, -2.4], [4.78, -.68, -4.5]].map(a => V(...a)), geo = new T.TubeGeometry(new T.CatmullRomCurve3(p, false, 'catmullrom', .35), 90, .24, 14); const mt = new T.MeshStandardMaterial({ map: waterTex, roughness: .85, emissive: '#79cbff', emissiveMap: waterTex, emissiveIntensity: .6, envMapIntensity: .1 }); W[0].water = mt; f.add(new T.Mesh(geo, mt));
  for (let k = 0; k < 4; k++) { const m = new T.Mesh(cloudGeo[k % 3], cloudMat); m.scale.setScalar(.30); m.position.copy(V(4.78 + (k - 1.5) * .26, -.7, -4.55 + (k % 2) * .1)); f.add(m); foam.push(m); }
}

// ---------- the cast ----------
const proxy = (parent, r, y, rec) => { const m = new T.Mesh(new T.SphereGeometry(r, 10, 8), new T.MeshBasicMaterial({ visible: false })); m.position.y = y; m.userData.r = rec; parent.add(m); return m; };
const qa = new T.Quaternion(), qb = new T.Quaternion(), eu = new T.Euler();
// the mascots' files stay as they are: only their finish changes here, dry like the worlds. Eyes keep one soft glint, so they still look alive
// the same sun, sky and grass light the worlds were baked with, worked out from the plain colour alone, so nothing shines and nothing looks pasted on
const AIR = { uT: { value: new T.Color('#ffffff') }, uC: { value: 0 }, uP: { value: Array.from({ length: NL }, () => new T.Vector4()) }, uK: { value: Array.from({ length: NL }, () => new T.Color()) }, uN: { value: 0 } };
const shade = sh => { Object.assign(sh.uniforms, AIR); sh.fragmentShader = 'uniform vec3 uT; uniform float uC;\n' + LAMPLIGHT + sh.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 wn = inverseTransformDirection(normal, viewMatrix); float sun = pow(clamp((dot(wn, normalize(vec3(-.95, .86, .62))) + .22) / 1.22, 0., 1.), 1.25), side = clamp(dot(wn, normalize(vec3(.9, .1, .8))), 0., 1.);
  vec3 air = mix(vec3(1.40, 1.10, .78), vec3(.72, .40, .27), uC) * sun + mix(vec3(.33, .35, .60), vec3(.24, .20, .46), uC) * (.72 + .28 * wn.y) + mix(vec3(.16, .09, .11), vec3(.30, .15, .07), uC) * side + vec3(.05, .09, .05) * clamp(-wn.y, 0., 1.);
  float ink = 1. - smoothstep(.02, .14, dot(diffuseColor.rgb, vec3(.33))); air = mix(air, vec3(dot(air, vec3(.30, .45, .25))) * vec3(.92, .96, 1.12), ink * .85);   // black stays black, not brown
  float rim = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.) * .10; outgoingLight = ((diffuseColor.rgb + rim) * air + totalEmissiveRadiance) * uT + (diffuseColor.rgb * .85 + rim * .4) * (1. - ink * .7) * lamplight(-vViewPosition, normal); }
#include <opaque_fragment>`); };
const MATTE = new Set(), matte = m => { if (MATTE.has(m)) return; MATTE.add(m); if (/HIGHLIGHT|_fx|_glow/.test(m.name)) return; const eye = /eye(_gloss)?$/i.test(m.name); m.roughness = eye ? .3 : 1; m.roughnessMap = null; m.metalness = 0; if (m.isMeshPhysicalMaterial) { m.clearcoat = eye ? .35 : 0; m.clearcoatRoughness = .22; m.sheen = 0; m.specularIntensity = eye ? .8 : .22; } if (!eye) { m.onBeforeCompile = shade; m.customProgramCacheKey = () => 'shade'; } m.needsUpdate = true; };
class Actor {
  constructor(g, s) { this.root = new T.Group(); this.body = g.scene; this.root.add(this.body); this.s = s; this.root.scale.setScalar(s); this.mixer = new T.AnimationMixer(this.body); this.clips = Object.fromEntries(g.animations.map(a => [a.name, a])); this.body.traverse(o => { if (o.isMesh) { [o.material].flat().forEach(matte); o.frustumCulled = false; if (/^Icosphere/.test(o.name)) o.visible = false; } }); this.sq = 0; this.sv = 0; this.mixer.addEventListener('finished', () => { this.busy = false; this.play(this.idle, .3); }); }
  play(n, f = .25, once = false) { const c = this.clips[n]; if (!c || (this.cur === n && !once)) return; const a = this.mixer.clipAction(c).reset(); a.setLoop(once ? T.LoopOnce : T.LoopRepeat); a.clampWhenFinished = once; if (this.act && this.act !== a) this.act.crossFadeTo(a, f, false); a.play(); this.act = a; this.cur = n; this.busy = once; }
  bend(o, x, y) { this.kept = [o, o.quaternion.clone()]; o.parent.getWorldQuaternion(qa); qb.setFromEuler(eu.set(x, y, 0, 'YXZ')); o.quaternion.premultiply(qa.clone().invert().multiply(qb).multiply(qa)); }   // a turn on top of the clip, in world axes
  tick(dt) { if (this.kept) { this.kept[0].quaternion.copy(this.kept[1]); this.kept = null; } this.mixer.update(dt); this.sv += (-190 * this.sq - 13 * this.sv) * dt; this.sq = clamp(this.sq + this.sv * dt, -.3, .3); this.root.scale.set(this.s * (1 - this.sq * .5), this.s * (1 + this.sq), this.s * (1 - this.sq * .5)); }
}
let sunny, pup; const hosts = [], pick = [];
async function cast1() {
  const g = await again('sunny'); sunny = new Actor(g, .72); sunny.idle = 'SUNNY_IDLE'; const b = sunny.body; b.updateMatrixWorld(true); const bb = new T.Box3(); let par;
  b.traverse(o => { if (o.name === 'SUNNY_PARTS') par = o; if (o.name === 'RIG_FOLLOW') sunny.follow = o; if (o.name === 'SUNNY_BODY') bb.setFromObject(o); if (o.isMesh && /STEM|TIP/.test(o.name + (o.parent?.name || ''))) o.visible = false; });
  const sp = new T.Group(), leaf = new T.MeshStandardMaterial({ color: '#6fbf3a', roughness: 1 }), stem = new T.MeshStandardMaterial({ color: '#4f9d49', roughness: 1 }); leaf.onBeforeCompile = stem.onBeforeCompile = shade; const st = new T.Mesh(new T.CylinderGeometry(.045, .06, .34, 10), stem); st.position.y = .12; sp.add(st); for (const s of [-1, 1]) { const l = new T.Mesh(new T.SphereGeometry(.26, 22, 14), leaf); l.scale.set(1.15, .40, .5); l.position.set(s * .25, .34, 0); l.rotation.z = s * .42; sp.add(l); } sp.position.set(0, bb.max.y - .04, 0); b.add(sp); par.attach(sp); sunny.sprout = sp; sunny.sp0 = sp.rotation.z;
  b.position.y = 1.27; scene.add(sunny.root); sunny.sh = shadow(.9)   /* its middle is the origin: lift the feet to the ground */; scene.add(sunny.sh); sunny.play('SUNNY_IDLE'); sunny.p = pos; const r = { actor: sunny, name: 'Sunny', who: 'sunny' }; pick.push(proxy(sunny.root, 1.05, 1.27, r));
}
async function cast2() { const g = await again('puppy'); pup = new Actor(g, .74); pup.idle = 'Sit_Idle'; scene.add(pup.root); pup.sh = shadow(.72); scene.add(pup.sh); pup.play('Sit_Idle'); pup.p = pos - .35; pick.push(proxy(pup.root, .72, .8, { actor: pup, name: 'Puppy', who: 'pup' })); }
async function host(i) { const w = W[i], [id, x, y, s, nm] = w.host, g = await again(id + '_v2'), a = new Actor(g, s); a.idle = 'idle'; a.root.position.copy(V(x, y, FLOOR)); a.y0 = -x * .1; w.f.add(a.root); const sh = shadow(.85 * s); sh.position.copy(V(x, y, FLOOR + .01)); w.f.add(sh); a.play('idle'); a.w = i; a.head = a.body.getObjectByName('head'); a.src = g; hosts[i] = a; pick.push(proxy(a.root, .72, .72, { actor: a, name: nm, who: 'host', w: i })); }

// ---------- travel ----------
let shut = null, pos = +(q.get('w') || 1) - 1, vel = 0, to = pos, drag = null, cur = -1, open = 0, ready = false; const ptr = new T.Vector2(0, 0), look = new T.Vector2(), mouse = new T.Vector2(9, 9);
function go(i) { let d = mod(i - Math.round(to), N); if (d > N / 2) d -= N; if (d) { to = Math.round(to) + d; whoosh(); } }
const nav = $('nav'), TINT = ['#cfe9b4', '#dccfff', '#ffd9b0', '#bdeadb', '#ffc4b5']; const navButton = (w, i) => { const b = document.createElement('button'); b.type = 'button'; const [one, ...rest] = w.name.split(' '); b.innerHTML = `<img src="img/nav${i}.webp?v=7" alt="" width="96" height="96" draggable="false"><span>${one}${rest.length ? `<span class="more"> ${rest.join(' ')}</span>` : ''}</span>`; b.style.setProperty('--tint', TINT[i]); b.onclick = () => go(i); nav.append(b); return b; }; W.forEach(navButton);
let swap = 0;
function panel(i) {
  if (i === cur) return; const first = cur < 0; cur = i; visit(i); const w = W[i]; [...nav.children].forEach((b, j) => b.setAttribute('aria-current', j === i));
  const put = () => { $('h').textContent = w.name; $('p').textContent = w.text; if (i === 0) { $('p').innerHTML = `<span class="seven"><b>${Object.keys(CASES).length}</b> <span>case<br>studies</span></span>`; } const L = $('links'); L.textContent = '';
    { const a = document.createElement('a'); a.className = 'go'; a.href = w.go[1]; a.textContent = w.go[0]; L.append(a); } $('panel').classList.remove('out'); };
  clearTimeout(swap); if (first || still.matches) put(); else { $('panel').classList.add('out'); swap = setTimeout(put, 230); $('live').textContent = w.name; }
}


// ---------- touch, hover, press ----------
const ray = new T.Raycaster(); let over = null, down = null;
function hit() { if (!ready || drag?.moved) return null; ray.setFromCamera(mouse, cam); const w = W[mod(Math.round(pos), N)], list = [...pick, ...Object.values(w.parts).filter(o => o.name !== 'base'), ...hitClouds]; if (balloon) list.push(balloon); const h = ray.intersectObjects(list, false).find(h => { const r = h.object.userData.r; return r && (r.w === undefined || r.w === mod(Math.round(pos), N)); }); return h ? h.object.userData.r : null; }
function hop(r, k = 1) { if (r.actor) r.actor.sv += 2.2 * k; else r.v += 2.6 * k; }
function hover(r) { if (r === over) return; if (over && !over.actor) over.hov = 0; over = r; cv.classList.toggle('hit', !!r); $('ball').classList.toggle('big', !!r); if (!r) return; if (!r.actor) r.hov = 1; hop(r, r.cloud ? .7 : 1);
  if (r.who === 'sunny' && !sunny.busy) sunny.play('STATE_WINKING', .15, true); if (r.who === 'pup' && !pup.busy) pup.play('Idle_Head_Tilt', .2, true); if (r.who === 'host' && !r.actor.busy) r.actor.play('happy', .2, true); }
const SUN = ['SUNNY_JUMP', 'SUNNY_LAUGH', 'SUNNY_HELLO', 'SUNNY_EXCITED'], PUP = ['Happy_Bounce', 'Paw_Wave', 'Bark', 'Play_Bow'], HOST = ['power', 'jump', 'celebrate']; let nS = 0, nP = 0, nH = 0;
function press(r) {
  hop(r, 1.6); pop(r.cloud ? 240 : 380 + Math.random() * 160); if (r.who === 'sunny') return sunny.play(SUN[nS++ % 4], .12, true); if (r.who === 'pup') return pup.play(PUP[nP++ % 4], .12, true); if (r.who === 'host') return r.actor.play(HOST[nH++ % 3], .12, true);
  if (r.href) return openBook(r); if (r.on !== undefined) r.on = r.on ? 0 : 1; if (r.part === 'dial') r.turn = (r.turn || 0) + .7; if (/fader|slide/.test(r.part)) r.step = ((r.step || 0) + 1) % 3;
}
const aim = e => { ptr.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); mouse.copy(ptr); };
cv.addEventListener('pointerdown', e => { aim(e); down = hit(); if (down && !down.actor) down.hold = 1; drag = { x: e.clientX, y: e.clientY, p: pos, lx: e.clientX, lt: performance.now(), v: 0, moved: false }; cv.setPointerCapture(e.pointerId); });
addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || drag) aim(e); if (e.target !== cv && !drag) mouse.set(9, 9); if (!drag) return; const dx = e.clientX - drag.x; if (!drag.moved && Math.abs(dx) > 7) { drag.moved = true; cv.classList.add('drag'); hover(null); if (down) down.hold = 0; } if (drag.moved) { const n = performance.now(), s = 1 / Math.min(innerWidth * .62, 720); drag.v = mix(drag.v, -(e.clientX - drag.lx) * s / Math.max(.004, (n - drag.lt) / 1000), .4); drag.lx = e.clientX; drag.lt = n; to = drag.p - dx * s; } });
const up = () => { if (!drag) return; if (down) down.hold = 0; if (drag.moved) { const st = Math.round(drag.p), t = clamp(Math.round(to + clamp(drag.v * .22, -.6, .6)), st - 2, st + 2), e = to - drag.p, n = t === st && Math.abs(e) > .16 ? st + Math.sign(e) : t; if (n !== st) whoosh(); to = n; } else if (down) press(down); down = null; drag = null; cv.classList.remove('drag'); if (matchMedia('(hover: none)').matches) { mouse.set(9, 9); hover(null); } }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
let wt = 0; addEventListener('wheel', e => { const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY, n = performance.now(); if (Math.abs(d) < 10 || n - wt < 900) return; wt = n; to = Math.round(to) + Math.sign(d); whoosh(); }, { passive: true });
addEventListener('keydown', e => { if (/SELECT|INPUT/.test(e.target.tagName) || book.open) return; const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); to = Math.round(to) + d; whoosh(); } });

// ---------- a building opens like a pop-up book ----------
const book = $('book'); let focusOn = null, bookNow = 0;
function openBook(r) { const c = CASES[r.part]; $('bT').textContent = c[0]; $('bD').textContent = c[3]; $('bA').href = r.href; const im = $('bI'); im.src = `img/${c[2]}.webp`; im.alt = `${c[0]} screen, shown with sample data`; book.style.setProperty('--cover', c[4]); focusOn = r; hover(null); book.classList.remove('open'); book.showModal(); void book.offsetWidth; book.classList.add('open'); page(); }
function shutBook() { if (!book.open) return; book.classList.remove('open'); focusOn = null; page(); setTimeout(() => book.close(), still.matches ? 0 : 420); }
$('bX').onclick = shutBook; book.addEventListener('cancel', e => { e.preventDefault(); shutBook(); }); book.addEventListener('click', e => { if (e.target === book) shutBook(); }); addEventListener('pageshow', e => { if (e.persisted) { book.close(); focusOn = null; } });

// ---------- the sixth world opens when all five have been seen ----------
const seen = new Set(), party = []; let store = {}; try { store = JSON.parse(localStorage.getItem('worlds:seen')) || {}; } catch { /* storage off */ }
function visit(i) { if (N === 5 || i > 3 || seen.has(i)) return; seen.add(i); store.s = [...new Set([...(store.s || []), i].filter(k => k < 4))]; try { localStorage.setItem('worlds:seen', JSON.stringify(store)); } catch { /* storage off */ } if (store.s.length === 4) setTimeout(reveal, 1800); }
async function camp() {
  W.push(SECRET); const f = place(SECRET, 4); spots.push(f); f.parent.visible = false; puffs(f, 4); await world(4); await Promise.all(SECRET.camp.map(async ([k, x, y]) => { for (let n = 0; n < 80 && !hosts[k]; n++) await new Promise(r => setTimeout(r, 250)); const h = hosts[k]; if (!h) return; const a = new Actor({ scene: cloneRig(h.body), animations: h.src.animations }, h.s * .95); a.idle = 'idle'; a.head = a.body.getObjectByName('head'); a.root.position.copy(V(x, y, FLOOR)); a.root.rotation.y = -x * .12; f.add(a.root); const sh = shadow(.8 * h.s); sh.position.copy(V(x, y, FLOOR + .01)); f.add(sh); a.play('idle'); party.push(a); pick.push(proxy(a.root, .72, .72, { actor: a, name: W[k].host[4], who: 'host', w: 4 })); }));
}
let made = null; const relay = () => { const at = Math.round(mod(pos, 4)) % 4; N = 5; spots.forEach((f, i) => { const a = i * TAU / 5, g = f.parent; g.visible = true; g.position.set(RING * Math.sin(a), 0, RING * Math.cos(a)); g.rotation.y = a; }); pos = to = at; vel = 0; if (pup) pup.p = at; const b = navButton(SECRET, 4); b.classList.add('new'); };
async function reveal() { if (made || N === 5) return; made = camp(); try { await made; } catch (e) { console.error(e); return; } const go6 = () => { if (drag || book.open || Math.abs(to - pos) > .01) return setTimeout(go6, 400); const f = () => { relay(); $('note').hidden = false; $('live').textContent = 'You have seen all four worlds. A hidden one is open.'; pop(660); setTimeout(() => { $('note').hidden = true; }, 12000); }; still.matches ? f() : shut = f; whoosh(); }; go6(); }
$('noteGo').onclick = () => { $('note').hidden = true; go(4); nav.children[4].focus({ preventScroll: true }); };

// ---------- sound: off until asked for ----------
let ac = null, on = false; $('snd').onclick = () => { on = !on; $('snd').textContent = on ? 'Sound on' : 'Sound off'; $('snd').setAttribute('aria-pressed', on); if (on) { ac ||= new AudioContext(); ac.resume(); pop(520); } else ac?.suspend(); };
function whoosh() { if (!on) return; const t = ac.currentTime, n = ac.sampleRate * .9, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(1300, t + .35); f.frequency.exponentialRampToValueAtTime(300, t + .85); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .3); g.gain.exponentialRampToValueAtTime(.0001, t + .88); s.connect(f).connect(g).connect(ac.destination); s.start(); }
const page = () => noise(1900, .13, .22, 1.2);
function noise(f, vol, len, q = 1, at = 0) { if (!on) return; const t = ac.currentTime + at, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = hiss(); s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(b).connect(g).connect(ac.destination); s.start(t, Math.random()); s.stop(t + len + .02); }
function tone(f, vol, len, f2 = f, at = 0) { if (!on) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + len * .3); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .02); }
let hb; const hiss = () => { if (!hb) { hb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = hb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return hb; };
let wind = null, next = 0; const BREEZE = [.05, .012, .024, .014, .018];
function air(dt, i) {   // wind and birds, soft clicks, birds, a typewriter, a camp fire
  if (!wind) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = hiss(); s.loop = true; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = 0; s.connect(f).connect(g).connect(ac.destination); s.start(); wind = { f, g }; }
  const n = ac.currentTime; wind.g.gain.setTargetAtTime(BREEZE[i] * (.7 + .5 * Math.sin(n * .5)) + wx.wind * .015 + wx.rain * .06, n, .5); wind.f.frequency.setTargetAtTime(wx.rain > .3 ? 2600 : 380 + 160 * Math.sin(n * .37), n, .6);
  if ((next -= dt) > 0) return; const u = Math.random; if (i === 0 || i === 2) { const f = 2300 + u() * 1300; for (let k = 0; k < 2 + u() * 3; k++) tone(f, .028, .09, f * 1.25, k * .13); next = i ? 1.6 + u() * 2.5 : 3 + u() * 4; } else if (i === 1) { tone(520 + u() * 500, .03, .06, 300); next = 1 + u() * 1.8; } else if (i === 3) { const c = 3 + u() * 6 | 0; for (let k = 0; k < c; k++) noise(1500 + u() * 900, .06, .03, 2, k * .12 + u() * .04); next = 2 + u() * 2; } else { noise(900 + u() * 2200, .05 + u() * .07, .03 + u() * .05, 1.5); next = .06 + u() * .3; }
}
function pop(h) { if (!on) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(h, t); o.frequency.exponentialRampToValueAtTime(h * 1.7, t + .07); g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.0001, t + .16); o.connect(g).connect(ac.destination); o.start(); o.stop(t + .18); }

// ---------- weather: the visitor's own, by rough place; sunny if anything fails ----------
const wx = { grey: 0, night: 0, rain: 0, snow: 0, fog: 0, wind: .3, storm: 0, rose: 0, dusk: 0 }, aimWx = { ...wx };
const KIND = { clear: {}, partly: { grey: .15 }, cloudy: { grey: .55 }, rain: { grey: .75, rain: .9, wind: .6 }, storm: { grey: .95, rain: 1, wind: 1, storm: 1 }, snow: { grey: .45, snow: 1 }, fog: { grey: .5, fog: 1 }, night: { night: 1 } };
const setWx = (k, night) => Object.assign(aimWx, { grey: 0, night: night ? 1 : 0, rain: 0, snow: 0, fog: 0, wind: .3, storm: 0, rose: 0, dusk: 0 }, KIND[k]);
const HR = q.has('hr') ? +q.get('hr') : new Date().getHours() + new Date().getMinutes() / 60, LATE = HR < 5.5 || HR >= 18.75, clockSky = () => { if (!aimWx.night) { aimWx.rose = HR >= 5 && HR < 8.5 ? 1 : 0; aimWx.dusk = HR >= 16.5 && HR < 19.5 ? 1 : 0; } };   // pink mornings, golden evenings, on top of the weather
const get = async (u, ms = 3500) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await fetch(u, { signal: c.signal, referrerPolicy: 'no-referrer', credentials: 'omit' }); if (!r.ok) throw 0; return await r.json(); } finally { clearTimeout(t); } };
let liveWx = null;
async function readWx() {
  try { const c = JSON.parse(sessionStorage.getItem('worlds:wx')); if (c && Date.now() - c.t < 18e5) return c; } catch { /* storage off */ }
  // only the browser's time zone is used to guess the city: no location prompt, no IP lookup
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '', OLD = { Calcutta: 'Kolkata', Saigon: 'Ho Chi Minh City', Katmandu: 'Kathmandu', Rangoon: 'Yangon', Kiev: 'Kyiv' }, z = zone.split('/').pop(), name = (OLD[z] || z).replace(/_/g, ' ');
  if (!name || /^(UTC|GMT|Etc)/i.test(zone)) throw new Error('no city');
  const clock = tz => { try { return new Date().toLocaleTimeString('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit' }); } catch { return ''; } }, g = await get('https://geocoding-api.open-meteo.com/v1/search?count=10&name=' + encodeURIComponent(name)), at = (g.results || []).find(p => p.timezone === zone || clock(p.timezone) === clock(zone)); if (!at) throw new Error('no place');
  const la = at.latitude, lo = at.longitude, city = at.name;
  const j = await get(`https://api.open-meteo.com/v1/forecast?latitude=${la.toFixed(1)}&longitude=${lo.toFixed(1)}&current=weather_code,temperature_2m,is_day`), k = j.current.weather_code, kind = k >= 95 ? 'storm' : (k >= 71 && k <= 77) || k === 85 || k === 86 ? 'snow' : k >= 51 ? 'rain' : k >= 45 ? 'fog' : k === 3 ? 'cloudy' : k === 2 ? 'partly' : 'clear';
  const r = { t: Date.now(), kind, night: !j.current.is_day, temp: Math.round(j.current.temperature_2m), city }; try { sessionStorage.setItem('worlds:wx', JSON.stringify(r)); } catch { /* storage off */ } return r;
}
const SAY = { clear: 'clear', partly: 'some cloud', cloudy: 'cloudy', rain: 'rain', storm: 'storm', snow: 'snow', fog: 'fog' };
const sel = $('wx'); async function liveWeather() { try { liveWx ||= await readWx(); if (sel.value !== 'live') return; setWx(liveWx.kind, liveWx.night); clockSky(); sel.options[0].textContent = `${liveWx.city || 'Your weather'}, ${liveWx.temp}°, ${SAY[liveWx.kind]}`; } catch { if (sel.value === 'live') { setWx('clear', LATE); clockSky(); sel.options[0].textContent = 'Your weather (not available)'; } } }
sel.onchange = () => sel.value === 'live' ? liveWeather() : setWx(sel.value); if (q.get('wx')) { sel.value = q.get('wx'); setWx(sel.value); Object.assign(wx, aimWx); } else liveWeather();
const RN = 1100, rnd = Array.from({ length: RN * 4 }, () => Math.random());
// rain: thin soft streaks with real width, moved by the graphics card. Near drops are longer and clearer than far ones
const quads = (n, w = 4) => { const g = new T.BufferGeometry(), c = new Float32Array(n * 12), a = new Float32Array(n * 16), ix = []; for (let k = 0; k < n; k++) { [[-1, 0], [1, 0], [1, 1], [-1, 1]].forEach(([x, y], q) => { c.set([x, y, 0], (k * 4 + q) * 3); a.set(rnd.slice(k * 4, k * 4 + 4), (k * 4 + q) * 4); }); const b = k * 4; ix.push(b, b + 1, b + 2, b, b + 2, b + 3); } g.setAttribute('position', new T.BufferAttribute(c, 3)); g.setAttribute('a', new T.BufferAttribute(a, w)); g.setIndex(ix); return g; };
const rainM = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, o: { value: 0 }, s: { value: 0 }, c: { value: new T.Color('#eaf3ff') } },
  vertexShader: 'attribute vec4 a;uniform float t,s,o;varying vec2 v;varying float k;void main(){float z=mix(-12.,17.,a.y),L=mix(.7,1.25,a.w),y=9.5-mod(a.z*19.+t*(17.+a.w*8.),19.);k=step(a.w,.35+o*.65)*mix(.45,1.,a.y);v=position.xy;vec3 p=vec3((a.x-.5)*mix(36.,15.,a.y)+s*y+position.x*.017,y,z);p+=vec3(s,1.,0.)*position.y*L;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader: 'varying vec2 v;varying float k;uniform float o;uniform vec3 c;void main(){gl_FragColor=vec4(c,o*k*.85*(1.-v.x*v.x)*smoothstep(0.,.12,v.y)*(1.-v.y*.8));\n#include <colorspace_fragment>\n}' }), rain = new T.Mesh(quads(RN), rainM); rain.frustumCulled = false; rain.renderOrder = 6; scene.add(rain);
// where drops land on the grass: small rings that open and fade
const PN = 90, splashM = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: rainM.uniforms.t, o: rainM.uniforms.o }, vertexShader: 'attribute vec4 a;uniform float t;varying vec2 v;varying float k;float h(float n){return fract(sin(n)*43758.5);}void main(){float q=t*(1.5+a.w)+a.z*9.,i=floor(q);k=fract(q);float g=h(i*1.7+a.x*91.)*6.283,R=sqrt(h(i*3.1+a.y*77.))*4.3;v=vec2(position.x,position.y*2.-1.);vec2 d=v*mix(.05,.24,k);gl_Position=projectionMatrix*viewMatrix*vec4(cos(g)*R+d.x,.10,abs(sin(g))*R*.92+d.y,1.);}', fragmentShader: 'varying vec2 v;varying float k;uniform float o;void main(){float m=length(v);gl_FragColor=vec4(.94,.97,1.,o*.75*(1.-k)*smoothstep(.55,.8,m)*smoothstep(1.,.85,m));}' }), splash = new T.Mesh(quads(PN), splashM); splash.frustumCulled = false; splash.renderOrder = 3; scene.add(splash);
// storm: a bank of heavy clouds behind the worlds, and lightning that comes down out of it
let bankMat = null; const bank = []; function makeBank() { bankMat = cloudMat.clone(); bankMat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace(new RegExp('}\\s*$'), 'gl_FragColor.a *= smoothstep(.02, .62, abs(dot(normalize(vNormal), normalize(vViewPosition)))); }'); }; bankMat.customProgramCacheKey = () => 'bank'; bankMat.fog = false; bankMat.opacity = 0; for (let k = 0; k < 11; k++) { const m = new T.Mesh(cloudGeo[k % 3], bankMat); m.scale.set(3.1 + (k % 3) * .5, 2.3 + (k % 2) * .5, 2); m.position.set((k - 5) * 4.2, 6.2 + (k % 3) * .8 - (k % 2) * .6, -21 - (k % 4)); m.x0 = m.position.x; m.renderOrder = -4; scene.add(m); bank.push(m); } }
const boltM = new T.MeshBasicMaterial({ color: '#fdfcff', transparent: true, opacity: 0, depthWrite: false, fog: false, side: T.DoubleSide }), boltO = new T.Mesh(new T.BufferGeometry(), boltM), boltGlow = new T.Sprite(new T.SpriteMaterial({ map: softTex, color: '#b9c4ff', transparent: true, opacity: 0, depthWrite: false, fog: false, blending: T.AdditiveBlending })); boltO.frustumCulled = false; boltO.renderOrder = boltGlow.renderOrder = -3; scene.add(boltO, boltGlow); let boltIn = 1.2, side_ = 1;
function strike() {
  side_ = -side_; const u = Math.random, wide = cam.aspect > 1, x0 = side_ * (wide ? 8 + u() * 4 : 2.5 + u() * 2), P = [], line = (x, y, w, end, dx) => { let px = x, py = y; while (py > end) { const nx = px + (u() - .5) * 1.5 + dx, ny = py - .55 - u() * .7, W = w * (.35 + .65 * (ny - end) / (y - end + .01)), n = Math.max(W, .02); P.push(px - n, py, 0, px + n, py, 0, nx - n * .8, ny, 0, px + n, py, 0, nx + n * .8, ny, 0, nx - n * .8, ny, 0); if (w > .1 && u() < .3) line(nx, ny, w * .5, ny - 2 - u() * 2.4, (u() < .5 ? -1 : 1) * .55); px = nx; py = ny; } };
  line(0, 9, .15, -5, -side_ * .08); boltO.geometry.dispose(); boltO.geometry = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3)); boltO.position.set(x0, 0, -17); boltGlow.position.set(x0, 5, -17.5); boltGlow.scale.set(17, 21, 1); bolt = 1;
  noise(75, .9, 3.2, .5, .5); noise(150, .4, 1.6, .6, .45); noise(1100, .10, .3, .7, .4);   // thunder, a moment after the light, only with sound on
}
const SN = 170, snowG = new T.BufferGeometry(), snowA = new Float32Array(SN * 3), snowM = new T.PointsMaterial({ map: softTex, color: '#ffffff', size: .30, transparent: true, opacity: 0, depthWrite: false, fog: false }), snow = new T.Points(snowG, snowM); snowG.setAttribute('position', new T.BufferAttribute(snowA, 3)); snow.frustumCulled = false; scene.add(snow);

const FN = 26, flyA = new Float32Array(FN * 3), flyC = new Float32Array(FN * 3), flyG = new T.BufferGeometry(), flyM = new T.PointsMaterial({ map: softTex, size: .34, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, fog: false, blending: T.AdditiveBlending }), flies = new T.Points(flyG, flyM); flyG.setAttribute('position', new T.BufferAttribute(flyA, 3)); flyG.setAttribute('color', new T.BufferAttribute(flyC, 3)); flies.frustumCulled = false; scene.add(flies);
function fireflies(t, dark, calm) {   // only after dark: they wander round the world and blink slowly
  flyM.opacity = clamp((dark - .35) * 2.5) * (1 - wx.rain); flies.visible = flyM.opacity > .01; if (!flies.visible) return; const tt = calm ? 3 : t;
  for (let k = 0; k < FN; k++) { const a = rnd[k * 4] * TAU + tt * .07 * (k % 2 ? 1 : -1), R = 2.6 + rnd[k * 4 + 1] * 3, b = Math.max(0, Math.sin(tt * (.7 + rnd[k * 4 + 3] * .6) + k * 2.1)); flyA.set([Math.cos(a) * R + Math.sin(tt * .6 + k) * .4, .5 + rnd[k * 4 + 2] * 2.8 + Math.sin(tt * .8 + k * 1.7) * .3, Math.sin(a) * R * .8 + .6], k * 3); flyC.set([b, b * .84, b * .42], k * 3); }
  flyG.attributes.position.needsUpdate = flyG.attributes.color.needsUpdate = true;
}

// ---------- the season: small things on every world, and what Sunny says ----------
const DAY = new Date(), md = (DAY.getMonth() + 1) * 100 + DAY.getDate(), DIWALI = { 2026: 1108, 2027: 1029, 2028: 1017, 2029: 1105, 2030: 1026 }[DAY.getFullYear()];
const FEST = q.get('fest') || (md >= 1220 && md <= 1226 ? 'christmas' : md >= 1231 || md === 101 ? 'newyear' : md >= 114 && md <= 117 ? 'pongal' : DIWALI && Math.abs(md - DIWALI) <= 1 ? 'diwali' : ''), WISH = { christmas: 'Merry Christmas', newyear: 'Happy New Year', pongal: 'Happy Pongal', diwali: 'Happy Diwali' }[FEST];
const FAT = [[.25, -3.95, 1], [2.75, -2.55, .85], [2.85, -2.35, .8], [-2.95, -2.15, .85], [2.3, -3.1, .9]], twinkle = [];
const mt = (c, e = 0, o = {}) => { const m = new T.MeshStandardMaterial({ color: c, roughness: .95, emissive: c, emissiveIntensity: e, ...o }); m.onBeforeCompile = shade; m.customProgramCacheKey = () => 'shade'; return m; }, /* the same light as the mascots */ bit = (g, geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
const MADE = {
  christmas(g) {
    const flat = { flatShading: true }, green = mt('#3f8f4e', .12, flat), lite = mt('#62ad58', .12, flat), wood = mt('#8a5530', .1, flat), cream = mt('#fff3dd', .1, flat); bit(g, new T.CylinderGeometry(.08, .11, .28, 6), wood, 0, .1, 0);
    [[.56, .30, .56], [.44, .62, .50], [.31, .92, .44], [.18, 1.17, .34]].forEach(([r, y, h], k) => { const c = new T.ConeGeometry(r, h, 14), p = c.attributes.position; for (let n = 0; n < p.count; n++) if (p.getY(n) < 0) { const w = Math.round(Math.atan2(p.getZ(n), p.getX(n)) / TAU * 14) % 2 ? .74 : 1; p.setXYZ(n, p.getX(n) * w, p.getY(n) + (w < 1 ? .07 : 0), p.getZ(n) * w); } bit(g, c, k % 2 ? lite : green, 0, y + .14, 0).rotation.y = k * .4; });
    bit(g, new T.OctahedronGeometry(.14), mt('#ffcf5c', .7, flat), 0, 1.56, 0); for (let k = 0; k < 8; k++) { const a = k * 2.4, y = .30 + k * .12, r = .47 - k * .046; twinkle.push(bit(g, new T.IcosahedronGeometry(.05, 1), mt(['#e2523f', '#ffc83a', '#fff3dd'][k % 3], .7), Math.cos(a) * r, y, Math.sin(a) * r)); }
    const red = mt('#d2463a', .12, flat); bit(g, new T.BoxGeometry(.32, .26, .32), red, .55, .13, .2); bit(g, new T.BoxGeometry(.35, .07, .35), red, .55, .27, .2); bit(g, new T.BoxGeometry(.07, .315, .36), cream, .55, .15, .2); [-1, 1].forEach(q => { bit(g, new T.OctahedronGeometry(.075), cream, .55 + q * .07, .35, .2).scale.set(1.2, .7, .6); });
  },
  newyear(g) { ['#f7bda8', '#b9aef0', '#ffe0a0'].forEach((c, k) => { const x = (k - 1) * .32, y = 1.0 + (k % 2) * .28; bit(g, new T.CylinderGeometry(.012, .012, y, 6), mt('#ffffff'), x * .6, y / 2, 0).rotation.z = -x * .3; bit(g, new T.SphereGeometry(.2, 20, 14), mt(c), x, y + .1, 0).scale.y = 1.2; }); },
  diwali(g) { [[-.45, 0], [0, .18], [.45, 0]].forEach(([x, z]) => { bit(g, new T.SphereGeometry(.19, 20, 12, 0, TAU, Math.PI / 2, Math.PI / 2), mt('#d99a7c', 0, { side: T.DoubleSide }), x, .19, z); bit(g, new T.CylinderGeometry(.17, .17, .02, 20), mt('#ffd98a'), x, .17, z); const f = bit(g, new T.SphereGeometry(.065, 12, 10), mt('#ffb03c', 1.6), x, .30, z); f.scale.y = 1.8; twinkle.push(f); const s = new T.Sprite(new T.SpriteMaterial({ map: softTex, color: '#ffb03c', transparent: true, opacity: .55, depthWrite: false, blending: T.AdditiveBlending })); s.position.set(x, .32, z); s.scale.setScalar(.95); g.add(s); }); },
  pongal(g) { const pot = [[0, 0], [.22, .02], [.36, .16], [.38, .32], [.28, .48], [.24, .54], [.31, .60]].map(p => new T.Vector2(...p)); bit(g, new T.LatheGeometry(pot, 28), mt('#d99a7c', 0, { side: T.DoubleSide }), 0, .06, 0); [[0, .66, 0, .22], [.16, .62, .1, .15], [-.17, .62, .08, .14], [.27, .5, .16, .09]].forEach(([x, y, z, r]) => bit(g, new T.SphereGeometry(r, 16, 12), mt('#fffaf0'), x, y, z)); const band = bit(g, new T.TorusGeometry(.375, .03, 8, 28), mt('#ffc83a'), 0, .36, 0); band.rotation.x = Math.PI / 2; [-1, 1].forEach(s => { const c = bit(g, new T.CylinderGeometry(.045, .055, 1.5, 10), mt('#7a4a7a'), s * .58, .75, -.1); c.rotation.z = -s * .10; for (let k = 0; k < 3; k++) { const l = bit(g, new T.SphereGeometry(.22, 12, 8), mt('#5fb556'), s * .5 + (k - 1) * .16, 1.55 - Math.abs(k - 1) * .06, -.1); l.scale.set(1.2, .16, .3); l.rotation.z = (1 - k) * .8; } }); }
};
function dress(i) { if (!MADE[FEST]) return; const [x, y, s] = FAT[i], g = new T.Group(); MADE[FEST](g); g.position.copy(V(x, y, FLOOR)); g.scale.setScalar(s); W[i].f.add(g); springy(g, { w: i, name: WISH }); pick.push(proxy(g, .55, .6, g.userData.r)); const sh = shadow(.62 * s); sh.position.copy(V(x, y, FLOOR + .01)); W[i].f.add(sh); }
if (FEST === 'christmas' && !q.get('wx')) { const o = new Option('Christmas snow', 'xmas'); sel.add(o, 0); sel.value = 'xmas'; const eve = () => { setWx('snow', LATE); aimWx.grey = .12; clockSky(); if (LATE) aimWx.snow = .7; }; eve(); sel.addEventListener('change', () => { if (sel.value === 'xmas') eve(); }); }
const hr = DAY.getHours(), HELLO = WISH || (hr >= 5 && hr < 12 ? 'Good morning' : hr >= 12 && hr < 17 ? 'Good afternoon' : hr >= 17 && hr < 21 ? 'Good evening' : 'Good night'); let say = '', sayT = 0; const talk = (s, sec = 5) => { say = s; sayT = sec; $('live').textContent = 'Sunny says: ' + s; };
// Puppy brings the résumé, Sunny throws a paper plane before the contact page opens
let fetchT = 0, flyT = 0, flown = null, letter = null; const from = new T.Vector3(), PDF = $('cv');
const plainClick = e => !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0 && ready && !still.matches;
PDF.addEventListener('click', e => { if (PDF.dataset.go) { delete PDF.dataset.go; return; } if (!plainClick(e) || !pup) return; e.preventDefault(); if (!fetchT) { fetchT = .001; pop(520); setTimeout(() => { PDF.dataset.go = 1; PDF.click(); talk('Puppy has the resume for you', 4); }, 1500); } });
document.addEventListener('click', e => { const a = e.target.closest?.('a[href$="#contact"]'); if (!a || !plainClick(e) || !sunny || flyT) return; e.preventDefault(); flyT = .001; sunny.play('SUNNY_EXCITED', .1, true); sunny.sv += 2; whoosh(); setTimeout(() => { location.href = a.href; }, 1150); });
addEventListener('pageshow', e => { if (e.persisted) flyT = 0; });
function errands(dt, t) {
  if (fetchT) { fetchT += dt; const fx = FAT[mod(Math.round(pos), N)][0], gx = fx > 1 ? fx - 1.1 : fx + 1.05;   // beside the seasonal piece, never in front of it
    const u = fetchT, k = u < 1.1 ? ease(clamp(u / 1.1)) : u < 2.6 ? 1 : 1 - ease(clamp((u - 2.6) / 1.1)); if (!letter) { letter = new T.Group(); bit(letter, new T.BoxGeometry(.72, .46, .05), mt('#fffaf0'), 0, 0, 0); bit(letter, new T.CylinderGeometry(.08, .08, .03, 18), mt('#e8553f'), 0, .02, .04).rotation.x = Math.PI / 2; const flap = bit(letter, new T.BufferGeometry().setFromPoints([new T.Vector3(-.36, .23, .03), new T.Vector3(0, 0, .03), new T.Vector3(.36, .23, .03)]), mt('#eadfca', 0, { side: T.DoubleSide }), 0, 0, 0); flap.geometry.computeVertexNormals(); pup.root.add(letter); } letter.visible = u < 2.6; letter.position.set(0, .66, .92); W[mod(Math.round(pos), N)].f.localToWorld(v3.copy(V(gx, -Math.sqrt(13.6 - gx * gx), FLOOR))); const P = pup.root.position; v3.sub(P).multiplyScalar(k); P.add(v3); pup.sh.position.x += v3.x; pup.sh.position.z += v3.z; const run = u < 1.1 || u > 2.6; pup.busy = false; pup.play(run ? 'Run' : 'Idle_Tail_Wag', .12); pup.root.rotation.y = u < 1.1 ? .7 * (1 - k) : u > 2.6 ? Math.PI + .7 : 0; P.y += run ? Math.abs(Math.sin(u * 13)) * .1 : 0; if (u > 3.7) { fetchT = 0; pup.play('Sit_Idle', .2); } }
  if (flyT) { if (!flown) { flown = new T.Mesh(skyParts.plane.geometry, W.skyMat); scene.add(flown); } if (flyT < .01) from.copy(sunny.root.position).add(v2.set(.7, 1.5, .8)); flyT += dt; const u = flyT / 1.3, at = k => v3.set(from.x + 7 * k * k + 1.5 * k, from.y + Math.sin(k * 2.6) * 2.4, from.z + 15 * k); at(u + .02); flown.position.copy(at(u)); flown.lookAt(at(u + .05)); flown.rotateZ(Math.sin(u * 7) * .4); flown.scale.setScalar(.7); flown.visible = u < 1; if (u > 2) flyT = 0; }
  if (!still.matches) twinkle.forEach((m, k) => { m.material.emissiveIntensity = .5 + .6 * (.5 + .5 * Math.sin(t * 2.6 + k * 1.9)); });
}

// ---------- small rewards: a puff and footprints where Sunny lands, a rainbow when rain stops ----------
const puffM = new T.MeshStandardMaterial({ color: '#fff3df', roughness: .9, emissive: '#fff3df', emissiveIntensity: .35 }), dust = Array.from({ length: 9 }, () => { const m = new T.Mesh(new T.SphereGeometry(.16, 14, 10), puffM); m.visible = false; scene.add(m); return m; }), dustAt = new T.Vector3(); let dustT = 9;
const feet = []; const footG = new T.CircleGeometry(.15, 20);
function land(i) { if (still.matches) return; dustT = 0; spotAt(i, W[i].sunny, dustAt); const g = new T.Group(); for (const s of [-1, 1]) { const m = new T.Mesh(footG, new T.MeshBasicMaterial({ color: '#4b5a2c', transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.rotation.z = -s * .18; m.scale.set(.85, 1.25, 1); m.position.set(s * .27, 0, 0); g.add(m); } g.position.copy(V(W[i].sunny[0], W[i].sunny[1] - .5, FLOOR + .02)); W[i].f.add(g); feet.push({ g, t: 0 }); }
const bowM = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { o: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 v;uniform float o;void main(){float r=(length(v)-15.)/3.2;if(r<0.||r>1.)discard;vec3 c=mix(vec3(.80,.70,.98),vec3(.66,.84,1.),smoothstep(.05,.28,r));c=mix(c,vec3(.72,.93,.76),smoothstep(.28,.48,r));c=mix(c,vec3(1.,.93,.66),smoothstep(.48,.68,r));c=mix(c,vec3(1.,.70,.66),smoothstep(.70,.92,r));gl_FragColor=vec4(c,o*smoothstep(0.,.14,r)*smoothstep(1.,.86,r)*smoothstep(-4.,5.,v.y));
  #include <colorspace_fragment>
  }` }), bow = new T.Mesh(new T.PlaneGeometry(40, 40), bowM); bow.position.set(2, -7, -36); bow.renderOrder = -7; scene.add(bow); let wetFor = 0, bowT = q.has('bow') ? 45 : 0;
function extras(dt, t, dark, calm) {
  if (wx.rain > .3) wetFor = 1; else if (wetFor && aimWx.rain === 0 && wx.rain < .25) { wetFor = 0; bowT = 45; } bowT = Math.max(0, bowT - dt); bowM.uniforms.o.value = damp(bowM.uniforms.o.value, bowT > 2 && aimWx.rain === 0 ? .62 * (1 - clamp(dark * 1.6)) : 0, 1.1, dt); bow.visible = bowM.uniforms.o.value > .01;
  dustT += dt; dust.forEach((m, k) => { const u = dustT / .75; m.visible = u < 1; if (!m.visible) return; const a = k / 9 * TAU + .3, R = .55 + (1 - (1 - u) ** 3) * (.75 + (k % 3) * .16); m.position.set(dustAt.x + Math.cos(a) * R, dustAt.y + .10 + Math.sin(u * Math.PI) * (.16 + (k % 2) * .12), dustAt.z + Math.sin(a) * R * .7); m.scale.setScalar((1 - u) * (.8 + (k % 3) * .3)); });
  for (let k = feet.length; k--;) { const f = feet[k]; f.t += dt; const o = .26 * clamp(f.t * 4) * clamp((9 - f.t) / 3); f.g.children.forEach(m => { m.material.opacity = o; }); if (f.t > 9) { f.g.removeFromParent(); f.g.children.forEach(m => m.material.dispose()); feet.splice(k, 1); } }
}
// the pointer over the 3D scene is a small ball; everywhere else it stays the normal one
const ball = $('ball'); if (matchMedia('(hover: hover) and (pointer: fine)').matches && !still.matches) {
  document.body.classList.add('clayball'); addEventListener('pointermove', e => { ball.classList.toggle('on', e.pointerType === 'mouse' && (e.target === cv || !!drag)); ball.style.translate = `${e.clientX}px ${e.clientY}px`; }); document.documentElement.addEventListener('pointerleave', () => ball.classList.remove('on')); addEventListener('pointerdown', () => ball.classList.add('press')); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => ball.classList.remove('press'));
}

// ---------- frame ----------
const cA = new T.Color(), cB = new T.Color(), c1 = new T.Color(), c2 = new T.Color(), tint = new T.Color(), GREY1 = new T.Color('#7f93ad'), GREY2 = new T.Color('#d5dbe2'), NT1 = new T.Color('#141f74'), NT2 = new T.Color('#5058b4'), v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), tag = $('tag');
function size() { const w = innerWidth, h = innerHeight; gl.setPixelRatio(dpr); gl.setSize(w, h, false); cam.aspect = w / h; const tall = w < 900 && h > w; dist = Math.max(21.5, 25 * 5.15 / (6.93 * cam.aspect) * (w < 720 ? .94 : tall ? 1.16 : .98));   /* closer = the middle world is bigger */ const up = tall ? h * (w < 720 ? .185 : .15) : w < 900 ? 0 : h * (w <= 1180 ? -.015 : h < 800 ? .035 : .02); cam.setViewOffset(w, h, !tall && w <= 1180 && h > 560 ? -w * .1 : 0, up, w, h); cam.updateProjectionMatrix(); skyM.uniforms.r.value = w / h; scene.fog.near = 29.5 + dist - 25; scene.fog.far = 52 + (dist - 25) * 1.2; } addEventListener('resize', size); size();
const nearTo = i => { const d = mod(pos - i, N); return clamp(1 - Math.min(d, N - d)); };
const spotAt = (k, a, out) => { const w = W[mod(k, N)]; return out.copy(V(a[0], a[1], FLOOR)).applyMatrix4(w.f.matrixWorld); };
function ride(A, key2, p, dt, lift, t) {   // stands on a world, or is in the air between two
  const k = Math.floor(p + 1e-4), u = clamp(p - k), e = ease(clamp((u - .12) / .76)), air = Math.sin(Math.PI * clamp((u - .12) / .76)); spotAt(k, W[mod(k, N)][key2], v1); spotAt(k + 1, W[mod(k + 1, N)][key2], v2); A.root.position.lerpVectors(v1, v2, e); A.root.position.y += air * lift; A.sh.position.lerpVectors(v1, v2, e).add(v3.set(.17, .015, -.07)); A.sh.material.opacity = .42 * clamp(1 - air * 3); A.sh.scale.setScalar(1 - air * .5);
  const flying = air > .02; if (A.fly && !flying) { if (A === sunny) land(mod(Math.round(p), N)); A.sv = -3.4; A.landed = t; pop(210); } if (!A.fly && flying) A.sv = 2.6; A.fly = flying; A.dir = damp(A.dir || 0, flying ? Math.sign(vel || 1) * .75 : 0, 7, dt); A.root.rotation.y = A.dir; A.root.rotation.z = flying ? -Math.sign(vel || 1) * .16 * air : 0; return flying;
}
const fp = new T.Vector3(); let sway = 0, arcNow = 0, last = 0, T0 = 0, slow = 0, frames = 0, bolt = 0, blink = 2;
function frame(now) {
  requestAnimationFrame(frame); if (document.hidden) { last = now; return; } draw(now);
}
function draw(now) {
  const raw = (now - last) / 1000; last = now; const dt = clamp(raw, .001, .05), t = T0 += dt, calm = still.matches;
  if (ready && raw < .2) { slow = mix(slow, raw, .04); if (++frames > 90 && slow > .024 && dpr > 1) { dpr = Math.max(1, dpr - .25); frames = 0; size(); } }
  // travel: a critically damped spring, so it starts and stops softly
  if (calm) { pos = to; vel = 0; } else { const o = drag?.moved ? 13 : 4.3; vel += (o * o * (to - pos) - 2 * o * vel) * dt; pos += vel * dt; if (!drag && Math.abs(to - pos) < 5e-4 && Math.abs(vel) < 5e-4) { pos = to; vel = 0; } }
  ring.rotation.y = -pos * TAU / N; const i0 = mod(Math.floor(pos), N), i1 = (i0 + 1) % N, f = ease(pos - Math.floor(pos)), front = mod(Math.round(pos), N); if (ready) panel(mod(Math.round(to), N)); if (on) air(dt, front);
  spots.forEach((s, i) => { s.position.y = calm ? 0 : Math.sin(t * .75 + i * 1.9) * .13; s.rotation.z = calm ? 0 : Math.sin(t * .5 + i) * .010; s.rotation.x = calm ? 0 : Math.cos(t * .43 + i * 2) * .008 - look.y * .035 * nearTo(i); s.rotation.y = calm ? 0 : look.x * .085 * nearTo(i); }); ring.updateMatrixWorld(true);
  // sky, weather, light
  for (const k in wx) wx[k] = calm ? aimWx[k] : damp(wx[k], aimWx[k], 1.6, dt); const camp = N === 5 ? nearTo(4) : 0, dark = Math.max(wx.night, camp * .6);
  c1.set(W[i0].sky[0]); c2.set(W[i1].sky[0]); cA.lerpColors(c1, c2, f); c1.set(W[i0].sky[1]); c2.set(W[i1].sky[1]); cB.lerpColors(c1, c2, f); cA.lerp(c1.set('#f6b9cf'), wx.rose * .62 * (1 - camp)).lerp(c1.set('#f8b98f'), wx.dusk * .55 * (1 - camp)); cB.lerp(c1.set('#ffe9d2'), wx.rose * .7 * (1 - camp)).lerp(c1.set('#ffe0ae'), wx.dusk * .7 * (1 - camp)); cA.lerp(GREY1, wx.grey * (1 - camp * .7)).lerp(NT1, wx.night * .9 * (1 - camp * .7)); cB.lerp(GREY2, wx.grey * .8 * (1 - camp * .92)).lerp(NT2, wx.night * .95 * (1 - camp * .7));
  const wet = wx.rain * (1 - wx.storm), gale = wx.storm; cA.lerp(c1.set('#5b6f94'), wet * .75).lerp(c1.set('#27304f'), gale * .92); cB.lerp(c1.set('#8c9fbd'), wet * .85).lerp(c1.set('#56628a'), gale * .92);
  // one soft flash at a time, seconds apart, never a flicker; none at all when motion is reduced
  if (gale > .6 && !calm && ready) { if ((boltIn -= dt) <= 0) { boltIn = 4.5 + Math.random() * 5; strike(); } } else boltIn = 1.2; bolt = damp(bolt, 0, 2.6, dt); if (bolt > .01) { cA.lerp(c1.set('#aebbf0'), bolt * .55); cB.lerp(c1.set('#aab6e6'), bolt * .40); }
  boltM.opacity = clamp(bolt * 1.5 - .12); boltGlow.material.opacity = bolt * .55; boltO.visible = boltGlow.visible = bolt > .02;
  const U = skyM.uniforms; U.a.value.copy(cA); U.b.value.copy(cB); U.st.value = Math.max(camp, wx.night) * (1 - wx.grey * .8); U.t.value = calm ? 0 : t; U.sun.value = (1 - wx.grey) * clamp(1 - dark * 1.4); U.moon.value = Math.max(camp, wx.night) * (1 - wx.grey); U.off.value.set(pos * .35 + look.x * .02, look.y * .02); scene.fog.color.copy(cB).lerp(cA, .36); scene.fog.near = 29.5 + dist - 25 - wx.fog * 7; scene.fog.far = 52 + (dist - 25) * 1.2 - wx.fog * 14;
  tint.set('#fff9ee').lerp(c1.set('#ffe6d6'), wx.rose * .7).lerp(c1.set('#ffdcae'), wx.dusk * .7).lerp(c1.set('#c3ccd8'), wx.grey * .75).lerp(c1.set('#7c8be6'), wx.night * .92 * (1 - camp * .8)).lerp(c1.set('#7686ad'), gale * .8 * (1 - camp * .6)).lerp(c1.set('#e6ebff'), bolt * .55); W.forEach(w => w.mats.forEach(m => m.emissive.copy(tint))); AIR.uT.value.copy(tint); AIR.uC.value = camp; { const fire = W[4]?.parts.fire?.userData.r.mat; if (fire) fire.emissive.set('#ffe2b0'); } if (W.skyMat) { W.skyMat.emissive.copy(tint); cloudMat.emissive.copy(tint).lerp(c1.set('#ffffff'), .75 * (1 - wx.night) * (1 - wx.grey)).multiply(c1.set('#ffffff').lerp(c2.set('#4c4a9c'), Math.max(camp * .9, wx.night * .86))).multiply(c1.set('#ffffff').lerp(c2.set('#98a5be'), wet).lerp(c2.set('#5c678c'), gale * .85)); if (bankMat) { const o = Math.max(gale, wet * .55); bankMat.opacity = o * .96; bankMat.emissive.set('#a6b2c8').lerp(c1.set('#3d4870'), gale).lerp(c1.set('#c3cdfa'), bolt * .6); bank.forEach((m, k) => { m.visible = o > .01; m.position.x = m.x0 + (calm ? 0 : Math.sin(t * .09 + k) * 1.6); }); } } if (W[0].water) W[0].water.emissive.set('#79cbff').multiply(tint);
  key.intensity = 2.3 * (1 - wx.grey * .5) * (1 - dark * .55); key.color.set('#ffe9c8').lerp(c1.set('#c4d0ff'), dark); hemi.intensity = 1.0 * (1 - wx.night * .35); hemi.groundColor.copy(cB); glowMat.opacity = (.16 + dark * .42) * (calm ? 1 : .94 + .06 * Math.sin(t * 1.7)); W.forEach((w, i) => w.glows?.forEach(s => s.scale.setScalar(.01 + 1.7 * nearTo(i)))); fireflies(t, dark, calm);
  { const late = Math.max(wx.night, gale * .75, wet * .35), V4 = cam.matrixWorldInverse; W.forEach((w, i) => { if (!w.lit) return; const u = w.lit.u; u.uN.value = late * 1.6 * (calm ? 1 : .97 + .03 * Math.sin(t * 2.1 + i)); w.lit.at.forEach((a, k) => { v1.copy(a).applyMatrix4(w.f.matrixWorld).applyMatrix4(V4); u.uP.value[k].x = v1.x; u.uP.value[k].y = v1.y; u.uP.value[k].z = v1.z; }); w.halos.forEach(s => { s.material.opacity = late * (s.scale.x < 1.2 ? .62 : .30) * nearTo(i); s.visible = s.on && s.material.opacity > .01; }); });
    const fw = W[front]?.lit; if (fw) { AIR.uP.value.forEach((p, k) => p.copy(fw.u.uP.value[k])); AIR.uK.value.forEach((p, k) => p.copy(fw.u.uK.value[k])); AIR.uN.value = fw.u.uN.value * nearTo(front); }
    globes.forEach(g => { g.visible = late > .3; g.scale.setScalar(clamp((late - .3) * 3) + .001); }); if (beamG) { beamG.m.uniforms.o.value = late * .30; beamG.visible = late > .05; beamG.rotation.y = calm ? .5 : t * .42; } }
  { const u = seaM.uniforms, dk = Math.max(wx.night, camp); u.lo.value.copy(scene.fog.color); u.sky.value.copy(cA).lerp(c1.set('#8fd0e8'), .25 * (1 - dk)); u.hi.value.copy(tint).lerp(c1.set('#ffffff'), .5).lerp(c1.set('#4d5099'), dk).lerp(cB, .18 + wx.grey * .3); u.sh.value.copy(cA).lerp(c1.set('#26305e'), .34); u.t.value = calm ? 0 : t; u.x.value = pos * 9; for (let i = 0; i < N; i++) { const a = (i - pos) * TAU / N; u.w.value[i].set(RING * Math.sin(a) + .8, -RING + RING * Math.cos(a) - 6.5); } }
  const ink = wx.night > .5 || wx.storm > .5 ? '#ffffff' : W[mod(Math.round(to), N)].ink; if (document.body.dataset.ink !== ink) { document.body.dataset.ink = ink; document.body.style.setProperty('--ink', ink); document.body.classList.toggle('dim', ink === '#ffffff'); document.body.style.setProperty('--on', ink === '#ffffff' ? '#10264f' : '#fff'); }
  // camera
  look.x = damp(look.x, calm ? 0 : ptr.x, 3, dt); look.y = damp(look.y, calm ? 0 : ptr.y, 3, dt);
  bookNow = calm ? +!!focusOn : damp(bookNow, focusOn ? 1 : 0, 4, dt); if (focusOn) focusOn.o.getWorldPosition(fp).add(v2.set(0, .5, 0)); const lean = 31 - 12 * bookNow; if (Math.abs(cam.fov - lean) > .002) { cam.fov = lean; cam.updateProjectionMatrix(); }
  const arc = calm || drag?.moved ? 0 : Math.sin(Math.PI * (pos - Math.floor(pos))) ** 2; sway = calm ? 0 : damp(sway, drag?.moved ? 0 : clamp(vel, -1.4, 1.4), 5, dt); arcNow = calm ? 0 : damp(arcNow, arc, 8, dt); cam.position.set(look.x * 1.35 - sway * 1.5, 5.2 + look.y * .45 + arcNow * 1.5, dist + arcNow * 1.8); v1.set(look.x * .15, (innerWidth >= 720 && cam.aspect < 1 ? .8 : .35) + look.y * .1, 0); v1.lerp(fp, bookNow * .8); cam.lookAt(v1); if (sway) cam.rotateZ(sway * .022); cam.updateMatrixWorld();
  // clouds: drift, parallax, and the curtain
  open = ready ? (calm ? 1 : clamp(open + (shut ? -dt / .8 : dt / 1.9))) : 0; if (shut && open <= 0) { const f = shut; shut = null; f(); } const o2 = 1 - Math.pow(1 - open, 3), rush = clamp(Math.abs(vel) * .62) * (drag?.moved ? .5 : 1), hh = Math.tan(cam.fov * Math.PI / 360);
  for (const c of clouds) { if (c.front) { const [ax, ay, az, s] = c.a, H = hh * -az, WW = H * cam.aspect, out = o2 * (1.25 + s * 1.9 / WW) - rush * .34 * (c.ph % 3 > 1 ? 1 : .5); c.m.visible = (open < 1 || rush > .02); c.m.position.set((ax + c.side * Math.max(0, out)) * WW - Math.sign(vel) * rush * .3 + look.x * -.25, (ay + Math.sin(t * .5 + c.ph) * .015) * H + (cam.view?.offsetY ? 0 : 0), az); c.m.scale.set((c.m.scale.x < 0 ? -1 : 1) * s * Math.max(.75, WW / 4), s, s); }
    else { c.m.position.x = c.x + (calm ? 0 : Math.sin(t * .16 * (1 + wx.wind) + c.ph) * (.45 + wx.wind * .5)) - look.x * .35 * (c.z > 0 ? 1 : -.5); c.m.position.y = c.y + (calm ? 0 : Math.sin(t * .5 + c.ph) * .1) + look.y * -.1; } }
  // squash and stretch
  if (ready && !drag) hover(hit());
  for (const r of live) { const tg = r.hold ? -.17 : r.hov ? .055 : 0; r.v += ((tg - r.s) * 210 - r.v * 11) * dt; r.s = clamp(r.s + r.v * dt, -.32, .32); if (calm) r.s = tg; if (r.mat && r.w === front) { r.lit = calm ? r.hov : damp(r.lit || 0, r.hov || r.o === focusOn?.o ? 1 : 0, 9, dt); r.mat.emissiveIntensity = 1.5 + .42 * r.lit; } const b = r.base; r.o.scale.set(b.x * (1 - r.s * .5), b.y * (1 + r.s), b.z * (1 - r.s * .5)); if (r.part && r.w === front) part(r, t, dt, calm); }
  foam.forEach((m, k) => { m.scale.setScalar(.30 + Math.sin(t * 5 + k * 2) * .03); }); if (waterTex && !calm) waterTex.offset.x = -t * .55;
  // the cast
  if (sunny) { sunny.p = pos; const fl = ride(sunny, 'sunny', sunny.p, dt, 3.1, t); if (sunny.landed && t - sunny.landed > .12) { sunny.landed = 0; if (!drag) { sunny.play('SUNNY_HELLO', .2, true); hosts[front]?.play('happy', .2, true); } } sunny.tick(dt); if (sunny.follow && !fl) { sunny.fx = damp(sunny.fx || 0, calm ? 0 : look.x * .5 + .1, 5, dt); sunny.fy = damp(sunny.fy || 0, calm ? 0 : -look.y * .16, 5, dt); sunny.bend(sunny.follow, sunny.fy, sunny.fx); } sunny.sprout.rotation.z = sunny.sp0 + (calm ? 0 : Math.sin(t * 2.1) * .05 - vel * .25 + sunny.sq * 1.2); if ((blink -= dt) < 0) { blink = 3 + Math.random() * 3; if (!sunny.busy && !fl && !calm) sunny.play('SUNNY_BLINK', .08, true); } }
  if (pup) { pup.p = calm ? pos : damp(pup.p, pos, 3.4, dt); if (Math.abs(pos - pup.p) < .004) pup.p = pos; const fl = ride(pup, 'pup', pup.p, dt, 2.1, t); if (fl) pup.play('Run', .15); else if (pup.cur === 'Run' && !fetchT) { pup.busy = false; pup.play('Greeting', .2, true); } pup.tick(dt); if (!fl) pup.root.rotation.y += -.12 + look.x * .3; }
  errands(dt, t);
  hosts.forEach((h, i) => { if (!h) return; const d = Math.min(mod(i - pos, N), mod(pos - i, N)); h.root.visible = d < (cam.aspect > 1 ? 1.3 : .75); if (h.root.visible) { h.tick(dt); h.root.rotation.y = h.y0; if (h.head && !calm) h.bend(h.head, -look.y * .2, look.x * .5); } });
  if (N === 5) { const d = nearTo(4); party.forEach((h, k) => { h.root.visible = Math.abs(mod(pos - 4 + 2.5, 5) - 2.5) < (cam.aspect > 1 ? 1.3 : .75); if (d > .3) { h.tick(dt); if (h.head && !calm) h.bend(h.head, -look.y * .2, look.x * .4); if (!calm && !h.busy && Math.random() < dt * .13) h.play(['happy', 'celebrate', 'jump', 'react_double'][Math.random() * 4 | 0], .2, true); } }); }
  // birds, balloon, paper plane
  for (const b of birds) { const a = (calm ? 1 : t * (.17 + wx.wind * .05)) + b.k * .16 + (b.k > 1 ? 2.6 : 0), rx = 9.5 + b.k * .4; b.b.visible = dark < .6 && wx.rain < .5; b.b.position.set(Math.cos(a) * rx, 4.3 + Math.sin(a * 2.3) * .7 + b.k * .28, -3 + Math.sin(a) * 7); b.b.rotation.y = Math.atan2(-Math.cos(a) * 7, -Math.sin(a) * rx); const fl = calm ? .2 : Math.sin(t * 9 + b.k * 1.4) * .75 * (Math.sin(t * .8 + b.k) > -.3 ? 1 : .15) + .1; b.L.rotation.x = -fl * -1; b.R.rotation.x = -fl; }
  if (balloon) { const a = pos * -.55 + (calm ? .4 : t * .035) + .4; balloon.position.set(-6.4 + Math.sin(a) * 1.8, (cam.aspect < 1 ? 2.3 : 3.6) + (calm ? 0 : Math.sin(t * .55) * .28), -4 + Math.cos(a) * 2); balloon.rotation.z = calm ? 0 : Math.sin(t * .7) * .05 * (1 + wx.wind); }
  if (plane) { const k = calm ? .3 : mod(t * .05, 1.6); plane.visible = k < 1 && !calm; plane.position.set(mix(13, -13, k), 3 + Math.sin(k * 9) * 1.1, -2 + Math.sin(k * 5) * 2); plane.rotation.set(Math.cos(k * 9) * .3, -Math.PI / 2, Math.sin(k * 9) * .3); }
  // rain and snow
  { const u = rainM.uniforms; u.o.value = wx.rain * (calm ? .6 : 1); u.t.value = calm ? 1 : t; u.s.value = -.05 - wx.wind * .10 - gale * .12; rain.visible = u.o.value > .01; splash.visible = rain.visible && !calm && nearTo(front) > .7; }
  snowM.opacity = wx.snow * .95; snow.visible = snowM.opacity > .01; if (snow.visible) { const tt = calm ? 0 : t; for (let k = 0; k < SN; k++) { const y = 9 - mod(rnd[k * 4 + 2] * 18 + tt * (.9 + rnd[k * 4 + 3] * .8), 18); snowA.set([(rnd[k * 4] - .5) * 30 + Math.sin(tt * .7 + k) * .5, y, rnd[k * 4 + 1] * 22 - 10], k * 3); } snowG.attributes.position.needsUpdate = true; }
  // name tag
  if (sayT > 0 && open > .7) sayT -= dt; const r = over?.name ? over : sayT > 0 && open > .7 && sunny && !sunny.fly ? { actor: sunny, who: 'sunny', name: say } : null; tag.hidden = !r; if (r) { const o = r.actor ? r.actor.root : r.o; v1.set(0, r.who === 'sunny' ? 2.85 : r.actor ? 2.35 : o.userData.h + .25, 0).applyMatrix4(o.matrixWorld).project(cam); if (tag.textContent !== r.name) tag.textContent = r.name; const w = tag.offsetWidth; tag.style.transform = `translate(${clamp((v1.x + 1) / 2 * innerWidth - w / 2, 8, innerWidth - w - 8)}px,${Math.max(64, (1 - v1.y) / 2 * innerHeight - 40)}px)`; }
  extras(dt, t, dark, calm); mirror(); gl.render(scene, cam);
}
const qy = new T.Quaternion(), ax = new T.Vector3(0, 1, 0), dv = new T.Vector3();
function part(r, t, dt, calm) {   // small habits: trees sway, bubbles float, switches slide
  const o = r.o, n = r.part, p = r.p0; if (n.startsWith('tree')) { if (o.rotation.order !== 'YXZ') o.rotation.reorder('YXZ');   /* else trees turned past 90 degrees flip upside down */ o.rotation.z = calm ? 0 : Math.sin(t * 1.1 + p.x * 2) * .022 * (1 + wx.wind * 2); return; } if (n.startsWith('bub')) { o.position.y = p.y + (calm ? 0 : Math.sin(t * 1.1 + p.x) * .16); return; } if (n === 'flag') { qy.setFromAxisAngle(ax, calm ? 0 : Math.sin(t * 2.6) * .18 * (1 + wx.wind)); o.quaternion.copy(r.q0).multiply(qy); return; }
  if (r.on !== undefined) { r.k = damp(r.k ?? r.on, r.on, 13, dt); const s0 = /1$|R$/.test(n) ? 0 : 1, w = n.startsWith('sw') ? .6 : .60; o.position.copy(p).add(dv.set((r.k - s0) * w, 0, 0).applyQuaternion(r.q0)); return; } if (n === 'dial') { r.a = damp(r.a || 0, r.turn || 0, 9, dt); qy.setFromAxisAngle(ax, -r.a); o.quaternion.copy(r.q0).multiply(qy); return; } if (/fader|slide/.test(n)) { r.k = damp(r.k || 0, [0, .62, -.85][r.step || 0], 10, dt); o.position.x = p.x + r.k; return; }
  if (n === 'fire') { if (!calm) { const k = Math.sin(t * 11) * .05 + Math.sin(t * 17.3) * .04; o.scale.y *= 1 + k; o.scale.x *= 1 - k * .4; } return; } if (n === 'toy') { o.rotation.z = r.s * 3; o.position.y = p.y + Math.max(0, r.s) * 2.2; return; }
  if (r.href || n === 'home') o.position.y = p.y + Math.max(0, r.s) * 1.2;
}

// ---------- start: the first world, then the rest ----------
document.body.classList.add('booting'); requestAnimationFrame(t => { last = t; requestAnimationFrame(frame); });
const first = mod(Math.round(pos), N);
(async () => {
  try { await sky(); await Promise.all([world(first), cast1(), host(first)]); if (gl.compileAsync) await gl.compileAsync(scene, cam).catch(() => {}); ready = true; window.__t = performance.now(); try { sessionStorage.removeItem('worlds:again'); } catch { /* storage off */ } $('load').classList.add('gone'); document.body.classList.remove('booting'); talk(HELLO, 6); }
  catch (e) { console.error(e); window.flat(); return; }
  await cast2().catch(console.error); if ((store.s || []).filter(k => k < 4).length === 4) { made = camp(); const quiet = () => drag || Math.abs(to - pos) > .01 || book.open ? setTimeout(quiet, 300) : relay(); made.then(quiet).catch(console.error); }
  for (let k = 1; k < 4; k++) { const i = (first + (k % 2 ? (k + 1) / 2 : 4 - k / 2)) % 4; await world(i).catch(console.error); host(i).catch(console.error); } document.body.dataset.all = 1;
})();
window.__w = { gl, scene, talk, HELLO, step(sec) { for (let k = 0; k < sec * 60; k++) draw(last + 1000 / 60); }, openBook, wx, get cam() { return cam; }, T, get sunny() { return sunny; }, reveal, get N() { return N; }, party, get pos() { return pos; }, get to() { return to; }, W, go, get dpr() { return dpr; }, info: gl.info, hosts, get over() { return over; } };
