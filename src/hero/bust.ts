/*
 * Particle bust, after motionsites' Kin: ~98k voxels sampled from a 3D model of
 * Daksh's head (generated from his photo with Tencent Hunyuan3D 2.1), drawn as small lit
 * squares. A GPU fluid simulation follows the cursor and pushes voxels around;
 * each one springs back to its place on the bust. `setScatter` blows the bust
 * apart (0) and back together (1) for scroll beats. three.js loads from a CDN.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window {
    THREE?: any;
  }
}

// three.js r150 (MIT), served from this site so it shares the page's connection
const THREE_URL = `${import.meta.env.BASE_URL}vendor/three.min.js`;
let threePromise: Promise<any> | null = null;
let dataPromise: Promise<ArrayBuffer> | null = null;
function loadThree(): Promise<any> {
  if (window.THREE) return Promise.resolve(window.THREE);
  if (!threePromise) {
    threePromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = THREE_URL;
      s.async = true;
      s.onload = () => (window.THREE ? resolve(window.THREE) : reject(new Error('three missing')));
      s.onerror = () => reject(new Error('three failed to load'));
      document.head.appendChild(s);
    });
  }
  return threePromise;
}
function loadData(): Promise<ArrayBuffer> {
  if (!dataPromise)
    dataPromise = fetch(`${import.meta.env.BASE_URL}bust-v2.bin`).then((r) => {
      if (!r.ok) throw new Error('bust-v2.bin missing');
      return r.arrayBuffer();
    });
  return dataPromise;
}
/** Starts both downloads as soon as the app code runs, before React renders. three.js
 *  is only fetched into the cache here: running it now would delay the first paint, so
 *  startBust adds the script (served from the cache) once the page is on screen. */
export function prefetchBust() {
  fetch(THREE_URL, { priority: 'low' } as RequestInit)
    .then((r) => r.blob())
    .catch(() => {});
  loadData().catch(() => {});
}

export interface BustView {
  /** camera offset from the default framing, in world units */
  x: number;
  y: number;
  z: number;
  /** head turn in radians, added to the cursor gaze */
  turn: number;
  /** 0 = whole bust, 1 = fully scattered */
  scatter: number;
}

export interface BustHandle {
  setView: (v: Partial<BustView>) => void;
  stop: () => void;
}

/* ------------------------------------------------------------- shaders */

const QUAD_VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const FLUID_VERT = `
uniform vec2 texelSize; varying vec2 vUv, vL, vR, vT, vB;
void main(){ vUv = uv; vL = vUv - vec2(texelSize.x,0.); vR = vUv + vec2(texelSize.x,0.);
  vT = vUv + vec2(0.,texelSize.y); vB = vUv - vec2(0.,texelSize.y); gl_Position = vec4(position.xy,0.,1.); }`;
const COPY_FRAG = `uniform sampler2D uTexture; varying vec2 vUv; void main(){ gl_FragColor = texture2D(uTexture, vUv); }`;
const SPLAT_FRAG = `
uniform sampler2D uTarget; uniform float aspectRatio, radius; uniform vec3 color; uniform vec2 pointA, pointB; varying vec2 vUv;
float seg(vec2 p, vec2 a, vec2 b){ vec2 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-6),0.,1.); return length(pa-ba*h); }
void main(){ vec2 p=vUv, a=pointA, b=pointB; p.x*=aspectRatio; a.x*=aspectRatio; b.x*=aspectRatio;
  float d=seg(p,a,b); gl_FragColor=vec4(texture2D(uTarget,vUv).xyz + exp(-d*d/(radius*radius))*color, 1.); }`;
const CURL_FRAG = `uniform sampler2D uVelocity; varying vec2 vUv, vL, vR, vT, vB;
void main(){ float L=texture2D(uVelocity,vL).y, R=texture2D(uVelocity,vR).y, T=texture2D(uVelocity,vT).x, B=texture2D(uVelocity,vB).x;
  gl_FragColor=vec4(0.5*(R-L-T+B),0.,0.,1.); }`;
const VORT_FRAG = `uniform sampler2D uVelocity, uCurl; uniform float curl, dt; varying vec2 vUv, vL, vR, vT, vB;
void main(){ float L=texture2D(uCurl,vL).x, R=texture2D(uCurl,vR).x, T=texture2D(uCurl,vT).x, B=texture2D(uCurl,vB).x, C=texture2D(uCurl,vUv).x;
  vec2 f=0.5*vec2(abs(T)-abs(B),abs(R)-abs(L)); f/=length(f)+0.0001; f*=curl*C; f.y*=-1.;
  gl_FragColor=vec4(texture2D(uVelocity,vUv).xy+f*dt,0.,1.); }`;
const DIV_FRAG = `uniform sampler2D uVelocity; varying vec2 vUv, vL, vR, vT, vB;
void main(){ float L=texture2D(uVelocity,vL).x, R=texture2D(uVelocity,vR).x, T=texture2D(uVelocity,vT).y, B=texture2D(uVelocity,vB).y;
  vec2 C=texture2D(uVelocity,vUv).xy; if(vL.x<0.)L=-C.x; if(vR.x>1.)R=-C.x; if(vT.y>1.)T=-C.y; if(vB.y<0.)B=-C.y;
  gl_FragColor=vec4(0.5*(R-L+T-B),0.,0.,1.); }`;
const CLEAR_FRAG = `uniform sampler2D uTexture; uniform float value; varying vec2 vUv; void main(){ gl_FragColor = value*texture2D(uTexture,vUv); }`;
const PRES_FRAG = `uniform sampler2D uPressure, uDivergence; varying vec2 vUv, vL, vR, vT, vB;
void main(){ float L=texture2D(uPressure,vL).x, R=texture2D(uPressure,vR).x, T=texture2D(uPressure,vT).x, B=texture2D(uPressure,vB).x;
  gl_FragColor=vec4((L+R+B+T-texture2D(uDivergence,vUv).x)*0.25,0.,0.,1.); }`;
const GRAD_FRAG = `uniform sampler2D uPressure, uVelocity; varying vec2 vUv, vL, vR, vT, vB;
void main(){ float L=texture2D(uPressure,vL).x, R=texture2D(uPressure,vR).x, T=texture2D(uPressure,vT).x, B=texture2D(uPressure,vB).x;
  gl_FragColor=vec4(texture2D(uVelocity,vUv).xy-vec2(R-L,T-B),0.,1.); }`;
const ADV_FRAG = `uniform sampler2D uVelocity, uSource; uniform vec2 texelSize; uniform float dt, dissipation; varying vec2 vUv;
void main(){ vec2 c=vUv-dt*texture2D(uVelocity,vUv).xy*texelSize; gl_FragColor=vec4(dissipation*texture2D(uSource,c).xyz,1.); }`;

// Each voxel is pulled towards its place on the bust (pushed outwards by
// `uScatter`), stirred by the cursor fluid, with a little drift for life.
const SIM_FRAG = `
uniform sampler2D uPos, uTarget, uVel, uDens;
uniform float uTime, uHZ, uScatter, uPush;
uniform mat4 uProj, uView, uModel; uniform mat3 uCamRot;
varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  vec3 pos = texture2D(uPos, vUv).xyz;
  vec3 tgt = texture2D(uTarget, vUv).xyz;
  vec3 dir = normalize(vec3(hash(vUv) - 0.5, hash(vUv + 3.1) - 0.5, hash(vUv + 7.7) - 0.5) + tgt * 0.8);
  vec3 goal = tgt + dir * uScatter * (0.9 + 1.6 * hash(vUv + 1.3));
  goal += 0.004 * vec3(sin(uTime * 0.9 + tgt.y * 9.0), cos(uTime * 0.7 + tgt.x * 8.0), sin(uTime * 0.8 + tgt.z * 7.0));
  pos += (goal - pos) * min(1.0, 0.1 * uHZ);
  vec4 clip = uProj * uView * uModel * vec4(pos, 1.0);
  if (clip.w > 0.0) {
    vec2 suv = clip.xy / clip.w * 0.5 + 0.5;
    if (suv.x > 0.0 && suv.x < 1.0 && suv.y > 0.0 && suv.y < 1.0) {
      vec3 flow = uCamRot * vec3(texture2D(uVel, suv).xy, 0.0);
      float dens = clamp(texture2D(uDens, suv).r, 0.0, 1.0);
      pos += flow * uPush * uHZ * dens;
    }
  }
  gl_FragColor = vec4(pos, 1.0);
}`;

const POINT_VERT = `
attribute vec3 aNormal; attribute float aRand;
uniform sampler2D uPos; uniform float uPx;
varying vec3 vN; varying float vY, vRand, vFade;
void main(){
  vec3 pos = texture2D(uPos, position.xy).xyz;
  vec3 tgt = position;
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  float dist = max(-mv.z, 0.05);
  gl_PointSize = uPx / dist;
  gl_Position = projectionMatrix * mv;
  vN = normalize(mat3(modelMatrix) * aNormal);
  vY = position.z;      // original height, packed in position.z
  vRand = aRand;
  vFade = smoothstep(0.12, 0.6, dist);
}`;

const POINT_FRAG = `
uniform vec3 uLight;
varying vec3 vN; varying float vY, vRand, vFade;
void main(){
  vec3 lav = vec3(0.86, 0.80, 1.0);
  vec3 lime = vec3(0.90, 0.90, 0.56);
  vec3 base = mix(lime, lav, smoothstep(-0.62, -0.18, vY));
  float lam = max(dot(vN, uLight), 0.0);
  float shade = 0.16 + 0.95 * lam + 0.15 * pow(max(vN.z, 0.0), 3.0);
  shade *= 0.82 + 0.3 * vRand;
  gl_FragColor = vec4(base * shade * vFade, 1.0);
}`;

/* ---------------------------------------------------------------- setup */

const clampMap = (v: number, a: number, b: number, c: number, d: number) =>
  c + ((Math.min(Math.max(v, a), b) - a) / (b - a)) * (d - c);

export async function startBust(container: HTMLElement, opts: { mobile: boolean; reduced: boolean }): Promise<BustHandle> {
  const [T, buf] = await Promise.all([loadThree(), loadData()]);

  /* bust-v2.bin: 'BST2', uint32 count, int16 origin xyz, int16 step, then one byte
     per axis per voxel (grid index, planar) and two bytes of octahedral normal */
  const head = new DataView(buf);
  if (head.getUint32(0, true) !== 0x32545342) throw new Error('bust-v2.bin: bad header');
  const count = head.getUint32(4, true);
  const ox = head.getInt16(8, true), oy = head.getInt16(10, true), oz = head.getInt16(12, true);
  const step = head.getInt16(14, true);
  const grid = new Uint8Array(buf, 16, count * 3);
  const oct = new Int8Array(buf, 16 + count * 3, count * 2);
  const SIZE = Math.round(Math.sqrt(count));

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity 1.4s ease';
  container.appendChild(canvas);

  const renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  const fail = (m: string) => {
    renderer.dispose();
    canvas.remove();
    throw new Error(m);
  };
  if (!renderer.capabilities.isWebGL2) fail('WebGL2 needed');
  const fullFloat = renderer.extensions.has('EXT_color_buffer_float');
  if (!fullFloat && !renderer.extensions.has('EXT_color_buffer_half_float')) fail('No float targets');

  /* quality tier: 0 full; 1 one pixel per CSS pixel; 2 also no cursor fluid, 30 fps.
     Machines with 4 or fewer threads start at 1; slow frames step down from there. */
  let tier = (navigator.hardwareConcurrency || 8) <= 4 ? 1 : 0;
  const dprFor = (t: number) => (t >= 1 ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  let DPR = dprFor(tier);
  renderer.setPixelRatio(DPR);
  renderer.setClearColor(0x000000, 0);

  /* fullscreen passes */
  const quadScene = new T.Scene();
  const quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  quadScene.add(quad);
  const pass = (m: any, target: any) => {
    quad.material = m;
    renderer.setRenderTarget(target);
    renderer.render(quadScene, quadCam);
  };
  const mat = (frag: string, uniforms: Record<string, any>, vert = QUAD_VERT) =>
    new T.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });
  const rt = (type: any, filter: any) => ({
    type, format: T.RGBAFormat, minFilter: filter, magFilter: filter,
    wrapS: T.ClampToEdgeWrapping, wrapT: T.ClampToEdgeWrapping, depthBuffer: false, stencilBuffer: false,
  });
  const dbl = (w: number, h: number, o: any) => {
    let a = new T.WebGLRenderTarget(w, h, o);
    let b = new T.WebGLRenderTarget(w, h, o);
    return { get read() { return a; }, get write() { return b; }, swap() { const t = a; a = b; b = t; }, dispose() { a.dispose(); b.dispose(); } };
  };

  /* voxel data */
  const tgtData = new Float32Array(SIZE * SIZE * 4);
  const startData = new Float32Array(SIZE * SIZE * 4);
  const uvs = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const rands = new Float32Array(count);
  const sgn = (v: number) => (v >= 0 ? 1 : -1);
  for (let i = 0; i < count; i++) {
    const x = (ox + step * grid[i]) / 16000;
    const y = (oy + step * grid[count + i]) / 16000;
    const z = (oz + step * grid[2 * count + i]) / 16000;
    tgtData.set([x, y, z, 1], i * 4);
    const r = 1.5 + Math.random() * 2.5;
    const a = Math.random() * Math.PI * 2, b = Math.acos(2 * Math.random() - 1);
    startData.set([x + r * Math.sin(b) * Math.cos(a), y + r * Math.cos(b), z + r * Math.sin(b) * Math.sin(a), 1], i * 4);
    uvs[i * 3] = ((i % SIZE) + 0.5) / SIZE;
    uvs[i * 3 + 1] = (Math.floor(i / SIZE) + 0.5) / SIZE;
    uvs[i * 3 + 2] = y; // height for colouring
    let nx = oct[i] / 127, ny = oct[count + i] / 127;
    const nz = 1 - Math.abs(nx) - Math.abs(ny);
    if (nz < 0) [nx, ny] = [(1 - Math.abs(ny)) * sgn(nx), (1 - Math.abs(nx)) * sgn(ny)];
    const nl = Math.hypot(nx, ny, nz) || 1;
    normals.set([nx / nl, ny / nl, nz / nl], i * 3);
    rands[i] = Math.random();
  }
  const mkTex = (d: Float32Array) => {
    const t = new T.DataTexture(d, SIZE, SIZE, T.RGBAFormat, T.FloatType);
    t.minFilter = T.NearestFilter;
    t.magFilter = T.NearestFilter;
    t.needsUpdate = true;
    return t;
  };
  const targetTex = mkTex(tgtData);
  const startTex = mkTex(opts.reduced ? tgtData : startData);

  const pos = dbl(SIZE, SIZE, rt(fullFloat ? T.FloatType : T.HalfFloatType, T.NearestFilter));
  const copyMat = mat(COPY_FRAG, { uTexture: { value: startTex } });
  pass(copyMat, pos.read);
  pass(copyMat, pos.write);

  /* fluid */
  const SIM = 192, DYE = 384;
  const fl = rt(T.HalfFloatType, T.LinearFilter);
  const velocity = dbl(SIM, SIM, fl);
  const density = dbl(DYE, DYE, fl);
  const pressure = dbl(SIM, SIM, fl);
  const curlRT = new T.WebGLRenderTarget(SIM, SIM, fl);
  const divRT = new T.WebGLRenderTarget(SIM, SIM, fl);
  const texel = new T.Vector2(1 / SIM, 1 / SIM);
  const splatMat = mat(SPLAT_FRAG, {
    uTarget: { value: null }, aspectRatio: { value: 1 }, radius: { value: 0.01 },
    color: { value: new T.Vector3() }, pointA: { value: new T.Vector2() }, pointB: { value: new T.Vector2() },
  });
  const fv = (frag: string, u: Record<string, any>) => mat(frag, { texelSize: { value: texel }, ...u }, FLUID_VERT);
  const curlMat = fv(CURL_FRAG, { uVelocity: { value: null } });
  const vortMat = fv(VORT_FRAG, { uVelocity: { value: null }, uCurl: { value: null }, curl: { value: 10 }, dt: { value: 1 / 60 } });
  const divMat = fv(DIV_FRAG, { uVelocity: { value: null } });
  const clearMat = mat(CLEAR_FRAG, { uTexture: { value: null }, value: { value: 0.95 } });
  const presMat = fv(PRES_FRAG, { uPressure: { value: null }, uDivergence: { value: null } });
  const gradMat = fv(GRAD_FRAG, { uPressure: { value: null }, uVelocity: { value: null } });
  const advMat = mat(ADV_FRAG, { uVelocity: { value: null }, uSource: { value: null }, texelSize: { value: texel }, dt: { value: 1 / 60 }, dissipation: { value: 0.98 } });

  const splat = (ax: number, ay: number, bx: number, by: number, dx: number, dy: number, r: number, aspect: number) => {
    const u = splatMat.uniforms;
    u.aspectRatio.value = aspect;
    u.radius.value = Math.max(r, 0.0005);
    u.pointA.value.set(ax, ay);
    u.pointB.value.set(bx, by);
    u.uTarget.value = velocity.read.texture;
    u.color.value.set(dx, dy, 0);
    pass(splatMat, velocity.write);
    velocity.swap();
    u.uTarget.value = density.read.texture;
    u.color.value.set(1, 1, 1);
    pass(splatMat, density.write);
    density.swap();
  };
  // r = how many 120 Hz frames this step covers, so the fluid feels the same at any frame rate
  const stepFluid = (r: number) => {
    vortMat.uniforms.dt.value = r / 60;
    advMat.uniforms.dt.value = r / 60;
    curlMat.uniforms.uVelocity.value = velocity.read.texture;
    pass(curlMat, curlRT);
    vortMat.uniforms.uVelocity.value = velocity.read.texture;
    vortMat.uniforms.uCurl.value = curlRT.texture;
    pass(vortMat, velocity.write); velocity.swap();
    divMat.uniforms.uVelocity.value = velocity.read.texture;
    pass(divMat, divRT);
    clearMat.uniforms.uTexture.value = pressure.read.texture;
    pass(clearMat, pressure.write); pressure.swap();
    presMat.uniforms.uDivergence.value = divRT.texture;
    for (let i = 0; i < 5; i++) {
      presMat.uniforms.uPressure.value = pressure.read.texture;
      pass(presMat, pressure.write); pressure.swap();
    }
    gradMat.uniforms.uPressure.value = pressure.read.texture;
    gradMat.uniforms.uVelocity.value = velocity.read.texture;
    pass(gradMat, velocity.write); velocity.swap();
    advMat.uniforms.uVelocity.value = velocity.read.texture;
    advMat.uniforms.uSource.value = velocity.read.texture;
    advMat.uniforms.dissipation.value = Math.pow(0.94, r);
    pass(advMat, velocity.write); velocity.swap();
    advMat.uniforms.uVelocity.value = velocity.read.texture;
    advMat.uniforms.uSource.value = density.read.texture;
    advMat.uniforms.dissipation.value = Math.pow(0.92, r);
    pass(advMat, density.write); density.swap();
  };

  /* scene */
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 0.05, 100);
  const group = new T.Group();
  scene.add(group);

  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(uvs, 3));
  geo.setAttribute('aNormal', new T.BufferAttribute(normals, 3));
  geo.setAttribute('aRand', new T.BufferAttribute(rands, 1));
  const pointMat = new T.ShaderMaterial({
    vertexShader: POINT_VERT,
    fragmentShader: POINT_FRAG,
    uniforms: {
      uPos: { value: pos.read.texture },
      uPx: { value: 10 },
      uLight: { value: new T.Vector3(-0.45, 0.55, 0.7).normalize() },
    },
    depthTest: true,
    depthWrite: true,
  });
  const points = new T.Points(geo, pointMat);
  points.frustumCulled = false;
  group.add(points);

  const simMat = mat(SIM_FRAG, {
    uPos: { value: null }, uTarget: { value: targetTex }, uVel: { value: null }, uDens: { value: null },
    uTime: { value: 0 }, uHZ: { value: 1 }, uScatter: { value: 0 }, uPush: { value: 0.00016 },
    uProj: { value: new T.Matrix4() }, uView: { value: new T.Matrix4() }, uModel: { value: new T.Matrix4() },
    uCamRot: { value: new T.Matrix3() },
  });

  /* framing: head top about 29% from the top, shoulders cut by the bottom edge */
  const base = { x: 0, y: 0.47, z: 3.9 };
  const view: BustView = { x: 0, y: 0, z: 0, turn: 0, scatter: 0 };
  const cur: BustView = { ...view };
  let W = 1, H = 1;
  const resize = () => {
    W = Math.max(container.clientWidth, 1);
    H = Math.max(container.clientHeight, 1);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    base.z = camera.aspect < 0.8 ? 5.8 : 3.9;
    base.y = camera.aspect < 0.8 ? 0.14 : 0.47;
    camera.updateProjectionMatrix();
    // square size: about 85% of the voxel spacing on screen
    const projScale = (H * DPR) / (2 * Math.tan((camera.fov * Math.PI) / 360));
    pointMat.uniforms.uPx.value = (step / 16000) * 0.88 * projScale;
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  /* input (the container is fixed at the top left, so client coordinates are its own) */
  let mx = W / 2, my = H / 2, lastX = mx, lastY = my, lastSplat = 0;
  let gx = 0, gy = 0;
  let lastInput = performance.now();
  const onMove = (x: number, y: number) => {
    mx = x;
    my = y;
    lastInput = performance.now();
  };
  const onPointer = (e: PointerEvent) => onMove(e.clientX, e.clientY);
  const onTouch = (e: TouchEvent) => { const t = e.touches[0]; if (t) onMove(t.clientX, t.clientY); };
  window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('touchmove', onTouch, { passive: true });

  /* loop: at most 60 fps, 30 once nothing moves; the fluid only runs after the cursor moves */
  let time = 0, lastDraw = performance.now(), raf = 0, running = false, visible = true;
  let sinceSplat = 1e9, slowSum = 0, slowN = 0, measureFrom = performance.now() + 2500;
  const FLUID_FRAMES = 150;
  const applyTier = () => {
    DPR = dprFor(tier);
    renderer.setPixelRatio(DPR);
    resize();
  };
  const settled = () =>
    Math.abs(view.x - cur.x) + Math.abs(view.y - cur.y) + Math.abs(view.z - cur.z) +
      Math.abs(view.turn - cur.turn) + Math.abs(view.scatter - cur.scatter) < 0.003 &&
    Math.abs((mx / W) * 2 - 1 - gx) < 0.004;
  const simStep = (hz: number) => {
    camera.updateMatrixWorld();
    group.updateMatrixWorld();
    const u = simMat.uniforms;
    u.uPos.value = pos.read.texture;
    u.uVel.value = velocity.read.texture;
    u.uDens.value = density.read.texture;
    u.uTime.value = time;
    u.uHZ.value = hz;
    u.uScatter.value = cur.scatter;
    u.uPush.value = tier < 2 && sinceSplat < FLUID_FRAMES ? 0.00016 : 0;
    u.uProj.value.copy(camera.projectionMatrix);
    u.uView.value.copy(camera.matrixWorldInverse);
    u.uModel.value.copy(group.matrixWorld);
    u.uCamRot.value.setFromMatrix4(camera.matrixWorld);
    pass(simMat, pos.write);
    pos.swap();
  };
  // k: camera ease this frame; g: gaze ease (0.04 per 120 Hz frame, whatever the frame rate)
  const place = (k: number, g = 0.04) => {
    for (const key of ['x', 'y', 'z', 'turn', 'scatter'] as const) cur[key] += (view[key] - cur[key]) * k;
    const tx = (mx / W) * 2 - 1, ty = (my / H) * 2 - 1;
    gx += (tx - gx) * g;
    gy += (ty - gy) * g;
    group.rotation.set(gy * 0.07, gx * 0.24 + cur.turn, 0);
    camera.position.set(base.x + cur.x, base.y + cur.y, base.z + cur.z);
    camera.lookAt(base.x + cur.x, base.y + cur.y, 0);
  };
  const draw = () => {
    pointMat.uniforms.uPos.value = pos.read.texture;
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
  };
  const frame = () => {
    raf = requestAnimationFrame(frame);
    const now = performance.now();
    const idle = now - lastInput > 2000 && sinceSplat >= FLUID_FRAMES && settled();
    const gap = now - lastDraw;
    if (gap < (idle || tier >= 2 ? 1000 / 30 : 1000 / 60) - 4) return;
    lastDraw = now;
    // too slow for what we ask: step down a tier (judged over 60 frames, never while idle)
    if (!idle && now > measureFrom && gap < 250 && tier < 2) {
      slowSum += gap;
      slowN += 1;
      if (slowN >= 60) {
        if (slowSum / slowN > 26) {
          tier += 1;
          applyTier();
          measureFrom = now + 1500;
        }
        slowSum = 0;
        slowN = 0;
      }
    }
    const dt = Math.min(gap / 1000, 1 / 20);
    time += dt;
    const hz = dt * 60;
    if (tier < 2) {
      const r = Math.min(Math.max(gap / (1000 / 120), 1), 6);
      const dxp = mx - lastX, dyp = my - lastY, len = Math.hypot(dxp, dyp);
      if (len > 0.01) {
        let ax = lastX, ay = lastY;
        if (now - lastSplat > 50) { ax = mx; ay = my; }
        const radius = clampMap(len / r, 0, 5, 0, 60) * 0.42 * (opts.mobile ? 0.8 : 1);
        const mult = clampMap(len / r, 0, 15, 0, 6);
        splat(ax / W, 1 - ay / H, mx / W, 1 - my / H, dxp * mult, -dyp * mult, radius / 200, W / H);
        lastSplat = now;
        sinceSplat = 0;
      } else sinceSplat += 1;
      if (sinceSplat < FLUID_FRAMES) stepFluid(r);
    }
    lastX = mx; lastY = my;
    place(Math.min(1, 0.08 * hz), 1 - Math.pow(0.96, 2 * hz));
    simStep(hz);
    draw();
  };
  const start = () => {
    if (running || opts.reduced) return;
    running = true;
    lastDraw = performance.now() - 1000 / 60;
    raf = requestAnimationFrame(frame);
  };
  const halt = () => { running = false; cancelAnimationFrame(raf); };

  if (opts.reduced) {
    place(1);
    simStep(1);
    draw();
  } else {
    start();
  }
  requestAnimationFrame(() => (canvas.style.opacity = '1'));

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !document.hidden) start();
    else halt();
  });
  io.observe(container);
  const onVis = () => (document.hidden ? halt() : visible && start());
  document.addEventListener('visibilitychange', onVis);

  return {
    setView: (v) => {
      Object.assign(view, v);
      if (opts.reduced) { Object.assign(cur, view); place(1); simStep(1); draw(); }
    },
    stop: () => {
      halt();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('touchmove', onTouch);
      [pos, velocity, density, pressure].forEach((d) => d.dispose());
      [curlRT, divRT, targetTex, startTex, geo].forEach((d) => d.dispose());
      [pointMat, simMat, copyMat, splatMat, curlMat, vortMat, divMat, clearMat, presMat, gradMat, advMat].forEach((m) => m.dispose());
      renderer.dispose();
      canvas.remove();
    },
  };
}
