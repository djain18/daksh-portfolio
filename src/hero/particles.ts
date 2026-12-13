/*
 * Hero particle cloud, after the AXON brief: GPU particles pulled onto a hollow,
 * twisted ring (a signed distance field), drifted by curl noise and stirred by a
 * small GPU fluid simulation that follows the cursor. three.js is loaded from a
 * CDN at runtime so the page text never waits for it.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window {
    THREE?: any;
  }
}

const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.150.1/build/three.min.js';

let threePromise: Promise<any> | null = null;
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

interface Options {
  mobile: boolean;
  reduced: boolean;
}

/* ---------------------------------------------------------------- shaders */

const QUAD_VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const FLUID_VERT = /* glsl */ `
uniform vec2 texelSize;
varying vec2 vUv, vL, vR, vT, vB;
void main() {
  vUv = uv;
  vL = vUv - vec2(texelSize.x, 0.0);
  vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y);
  vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const COPY_FRAG = /* glsl */ `
uniform sampler2D uTexture;
varying vec2 vUv;
void main() { gl_FragColor = texture2D(uTexture, vUv); }
`;

const SPLAT_FRAG = /* glsl */ `
uniform sampler2D uTarget;
uniform float aspectRatio, radius;
uniform vec3 color;
uniform vec2 pointA, pointB;
varying vec2 vUv;
float seg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h);
}
void main() {
  vec2 p = vUv, a = pointA, b = pointB;
  p.x *= aspectRatio; a.x *= aspectRatio; b.x *= aspectRatio;
  float d = seg(p, a, b);
  vec3 s = exp(-d * d / (radius * radius)) * color;
  gl_FragColor = vec4(texture2D(uTarget, vUv).xyz + s, 1.0);
}
`;

const CURL_FRAG = /* glsl */ `
uniform sampler2D uVelocity;
varying vec2 vUv, vL, vR, vT, vB;
void main() {
  float L = texture2D(uVelocity, vL).y;
  float R = texture2D(uVelocity, vR).y;
  float T = texture2D(uVelocity, vT).x;
  float B = texture2D(uVelocity, vB).x;
  gl_FragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
}
`;

const VORTICITY_FRAG = /* glsl */ `
uniform sampler2D uVelocity, uCurl;
uniform float curl, dt;
varying vec2 vUv, vL, vR, vT, vB;
void main() {
  float L = texture2D(uCurl, vL).x;
  float R = texture2D(uCurl, vR).x;
  float T = texture2D(uCurl, vT).x;
  float B = texture2D(uCurl, vB).x;
  float C = texture2D(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= curl * C;
  force.y *= -1.0;
  vec2 vel = texture2D(uVelocity, vUv).xy;
  gl_FragColor = vec4(vel + force * dt, 0.0, 1.0);
}
`;

const DIVERGENCE_FRAG = /* glsl */ `
uniform sampler2D uVelocity;
varying vec2 vUv, vL, vR, vT, vB;
void main() {
  float L = texture2D(uVelocity, vL).x;
  float R = texture2D(uVelocity, vR).x;
  float T = texture2D(uVelocity, vT).y;
  float B = texture2D(uVelocity, vB).y;
  vec2 C = texture2D(uVelocity, vUv).xy;
  if (vL.x < 0.0) L = -C.x;
  if (vR.x > 1.0) R = -C.x;
  if (vT.y > 1.0) T = -C.y;
  if (vB.y < 0.0) B = -C.y;
  gl_FragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}
`;

const CLEAR_FRAG = /* glsl */ `
uniform sampler2D uTexture;
uniform float value;
varying vec2 vUv;
void main() { gl_FragColor = value * texture2D(uTexture, vUv); }
`;

const PRESSURE_FRAG = /* glsl */ `
uniform sampler2D uPressure, uDivergence;
varying vec2 vUv, vL, vR, vT, vB;
void main() {
  float L = texture2D(uPressure, vL).x;
  float R = texture2D(uPressure, vR).x;
  float T = texture2D(uPressure, vT).x;
  float B = texture2D(uPressure, vB).x;
  float div = texture2D(uDivergence, vUv).x;
  gl_FragColor = vec4((L + R + B + T - div) * 0.25, 0.0, 0.0, 1.0);
}
`;

const GRADIENT_FRAG = /* glsl */ `
uniform sampler2D uPressure, uVelocity;
varying vec2 vUv, vL, vR, vT, vB;
void main() {
  float L = texture2D(uPressure, vL).x;
  float R = texture2D(uPressure, vR).x;
  float T = texture2D(uPressure, vT).x;
  float B = texture2D(uPressure, vB).x;
  vec2 vel = texture2D(uVelocity, vUv).xy - vec2(R - L, T - B);
  gl_FragColor = vec4(vel, 0.0, 1.0);
}
`;

const ADVECT_FRAG = /* glsl */ `
uniform sampler2D uVelocity, uSource;
uniform vec2 texelSize;
uniform float dt, dissipation;
varying vec2 vUv;
void main() {
  vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
  gl_FragColor = vec4(dissipation * texture2D(uSource, coord).xyz, 1.0);
}
`;

const SHAPE_GLSL = /* glsl */ `
vec3 qrot(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }

// A smooth hollow ring, bent and slightly lumpy, about 0.7 units across.
float sdfShape(vec3 p) {
  if (length(p) > 0.8) return length(p) - 0.7;
  p.z = sqrt(p.z * p.z + 0.0215) - sqrt(0.012);
  p = qrot(vec4(0.5, 0.5, 0.5, 0.5), p);
  float a = 0.9 * p.y;
  float c = cos(a), s = sin(a);
  p.xz = mat2(c, -s, s, c) * p.xz;
  float ang = atan(p.z, p.x);
  float minor = 0.15 + 0.06 * sin(ang * 2.0 + 0.7) + 0.03 * sin(ang * 3.0);
  vec2 q = vec2(length(p.xz) - 0.43, p.y * 1.15);
  float d = length(q) - minor;
  d += 0.025 * sin(p.x * 7.0) * sin(p.y * 6.0) * sin(p.z * 8.0);
  return d;
}

vec3 sdfNormal(vec3 p) {
  const float e = 0.001;
  return vec3(
    sdfShape(p + vec3(e, 0, 0)) - sdfShape(p - vec3(e, 0, 0)),
    sdfShape(p + vec3(0, e, 0)) - sdfShape(p - vec3(0, e, 0)),
    sdfShape(p + vec3(0, 0, e)) - sdfShape(p - vec3(0, 0, e))
  ) / (2.0 * e);
}

vec3 potential(vec3 p) {
  return vec3(
    sin(p.y * 1.7 + p.z * 0.9) + sin(p.z * 2.3 + 1.3),
    sin(p.z * 1.3 + p.x * 2.1) + sin(p.x * 1.9 + 2.1),
    sin(p.x * 1.1 + p.y * 2.7) + sin(p.y * 1.5 + 0.4)
  );
}

vec3 curlNoise(vec3 p) {
  const float e = 0.01;
  vec3 dx = vec3(e, 0, 0), dy = vec3(0, e, 0), dz = vec3(0, 0, e);
  vec3 px0 = potential(p - dx), px1 = potential(p + dx);
  vec3 py0 = potential(p - dy), py1 = potential(p + dy);
  vec3 pz0 = potential(p - dz), pz1 = potential(p + dz);
  vec3 c = vec3(
    (py1.z - py0.z) - (pz1.y - pz0.y),
    (pz1.x - pz0.x) - (px1.z - px0.z),
    (px1.y - px0.y) - (py1.x - py0.x)
  ) / (2.0 * e);
  return normalize(c + 1e-6);
}
`;

const SIM_FRAG = /* glsl */ `
uniform sampler2D uPos, uOrigin, uVel, uDens;
uniform float uTime, uHZ, uMouseStrength;
uniform mat4 uProj, uView, uModel;
uniform mat3 uCamRot;
varying vec2 vUv;
${SHAPE_GLSL}
void main() {
  vec3 pos = texture2D(uPos, vUv).xyz;
  vec3 origin = texture2D(uOrigin, vUv).xyz;
  if (length(pos) > 0.7) pos /= 2.0;
  pos += curlNoise(pos * 0.1 + uTime * 0.05) * 0.0002 * uHZ;
  vec3 g = sdfNormal(pos);
  float s = sdfShape(pos);
  if (length(pos) > 1e-4 && length(g) > 1e-4) pos += cross(normalize(pos), normalize(g)) * 0.0005;
  pos += -g * s * 0.5;
  pos += (origin - pos) * 0.0002 * uHZ;
  vec4 clip = uProj * uView * uModel * vec4(pos, 1.0);
  if (clip.w > 0.0) {
    vec2 suv = clip.xy / clip.w * 0.5 + 0.5;
    if (suv.x > 0.0 && suv.x < 1.0 && suv.y > 0.0 && suv.y < 1.0) {
      vec3 flow = uCamRot * vec3(texture2D(uVel, suv).xy, 0.0);
      float dens = clamp(texture2D(uDens, suv).r, 0.0, 1.0);
      pos += flow * 0.0001 * uHZ * uMouseStrength * dens;
    }
  }
  gl_FragColor = vec4(pos, 1.0);
}
`;

const POINT_VERT = /* glsl */ `
attribute vec4 aRandom;
uniform sampler2D uPos;
uniform float uDPR;
varying vec4 vRandom;
varying float vScale;
void main() {
  vec3 pos = texture2D(uPos, position.xy).xyz;
  pos *= mix(1.0, 1.5, pow(aRandom.y, 150.0));
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  float dist = max(-mv.z, 0.001);
  float scale = smoothstep(3.0, 15.0, dist) * mix(0.5, 1.0, aRandom.z);
  vScale = scale;
  vRandom = aRandom;
  gl_PointSize = 0.04 * uDPR * 2.0 * scale * (1000.0 / dist);
  gl_Position = projectionMatrix * mv;
}
`;

const POINT_FRAG = /* glsl */ `
uniform float uTime, uBright;
varying vec4 vRandom;
varying float vScale;
float softLight(float b, float s) {
  return s < 0.5 ? 2.0 * b * s + b * b * (1.0 - 2.0 * s) : sqrt(b) * (2.0 * s - 1.0) + 2.0 * b * (1.0 - s);
}
float overlayB(float b, float s) {
  return b < 0.5 ? 2.0 * b * s : 1.0 - 2.0 * (1.0 - b) * (1.0 - s);
}
void main() {
  vec2 uv = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(uv, uv);
  if (r2 > 1.0 || vScale < 0.1) discard;
  vec3 base = vec3(mix(0.0, 0.2, vRandom.x));
  base = mix(base, vec3(0.6, 0.45, 1.0), pow(vRandom.z, 100.0));
  float sparkle = 0.5 + (0.4 + sin(uTime * 4.0 + vRandom.y * 20.0)) * pow(vRandom.z, 10.0) * 2.5;
  float ang = sin(uTime + vRandom.z * 20.0) * 0.5 + 1.0;
  vec2 m = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * uv;
  vec3 n = vec3(m, sqrt(max(0.0, 1.0 - r2)));
  float mc = clamp(0.25 + 0.75 * dot(n, normalize(vec3(-0.35, 0.45, 0.82))), 0.0, 1.0);
  vec3 c;
  c.r = mix(base.r, softLight(base.r, mc), 0.8);
  c.g = mix(base.g, softLight(base.g, mc), 0.8);
  c.b = mix(base.b, softLight(base.b, mc), 0.8);
  c.r = mix(c.r, overlayB(c.r, mc), 0.2);
  c.g = mix(c.g, overlayB(c.g, mc), 0.2);
  c.b = mix(c.b, overlayB(c.b, mc), 0.2);
  gl_FragColor = vec4(c * sparkle * uBright, 1.0);
}
`;

/* ------------------------------------------------------------------ setup */

const clampMap = (v: number, a: number, b: number, c: number, d: number) =>
  c + (Math.min(Math.max(v, a), b) - a) / (b - a) * (d - c);

export async function startParticles(container: HTMLElement, opts: Options): Promise<() => void> {
  const T = await loadThree();

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity 1.2s ease';
  container.appendChild(canvas);

  const renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!renderer.capabilities.isWebGL2) {
    renderer.dispose();
    canvas.remove();
    throw new Error('WebGL2 needed');
  }
  const ext = renderer.extensions;
  const fullFloat = ext.has('EXT_color_buffer_float');
  if (!fullFloat && !ext.has('EXT_color_buffer_half_float')) {
    renderer.dispose();
    canvas.remove();
    throw new Error('No float render targets');
  }

  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(DPR);
  renderer.setClearColor(0x000000, 1);
  renderer.autoClear = true;

  const SIZE = opts.mobile ? 128 : 384;
  const COUNT = SIZE * SIZE;
  const posType = fullFloat ? T.FloatType : T.HalfFloatType;

  /* fullscreen pass helper */
  const quadScene = new T.Scene();
  const quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  quadScene.add(quad);
  const pass = (mat: any, target: any) => {
    quad.material = mat;
    renderer.setRenderTarget(target);
    renderer.render(quadScene, quadCam);
  };
  const mat = (frag: string, uniforms: Record<string, any>, vert = QUAD_VERT) =>
    new T.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });

  const rtOpts = (type: any, filter: any) => ({
    type,
    format: T.RGBAFormat,
    minFilter: filter,
    magFilter: filter,
    wrapS: T.ClampToEdgeWrapping,
    wrapT: T.ClampToEdgeWrapping,
    depthBuffer: false,
    stencilBuffer: false,
  });
  const dbl = (w: number, h: number, o: any) => {
    let a = new T.WebGLRenderTarget(w, h, o);
    let b = new T.WebGLRenderTarget(w, h, o);
    return {
      get read() { return a; },
      get write() { return b; },
      swap() { const t = a; a = b; b = t; },
      dispose() { a.dispose(); b.dispose(); },
    };
  };

  /* particle data */
  const originData = new Float32Array(COUNT * 4);
  for (let i = 0; i < COUNT; i++) {
    originData[i * 4] = Math.random() * 2 - 1;
    originData[i * 4 + 1] = Math.random() * 2 - 1;
    originData[i * 4 + 2] = Math.random() * 2 - 1;
    originData[i * 4 + 3] = 1;
  }
  const originTex = new T.DataTexture(originData, SIZE, SIZE, T.RGBAFormat, T.FloatType);
  originTex.minFilter = T.NearestFilter;
  originTex.magFilter = T.NearestFilter;
  originTex.needsUpdate = true;

  const pos = dbl(SIZE, SIZE, rtOpts(posType, T.NearestFilter));
  const copyMat = mat(COPY_FRAG, { uTexture: { value: originTex } });
  pass(copyMat, pos.read);
  pass(copyMat, pos.write);

  /* fluid */
  const SIM = 256;
  const DYE = 512;
  const fl = rtOpts(T.HalfFloatType, T.LinearFilter);
  const velocity = dbl(SIM, SIM, fl);
  const density = dbl(DYE, DYE, fl);
  const pressure = dbl(SIM, SIM, fl);
  const curlRT = new T.WebGLRenderTarget(SIM, SIM, fl);
  const divRT = new T.WebGLRenderTarget(SIM, SIM, fl);
  const simTexel = new T.Vector2(1 / SIM, 1 / SIM);
  const dyeTexel = new T.Vector2(1 / DYE, 1 / DYE);

  const splatMat = mat(SPLAT_FRAG, {
    uTarget: { value: null }, aspectRatio: { value: 1 }, radius: { value: 0.01 },
    color: { value: new T.Vector3() }, pointA: { value: new T.Vector2() }, pointB: { value: new T.Vector2() },
  });
  const fv = (frag: string, u: Record<string, any>) => mat(frag, { texelSize: { value: simTexel }, ...u }, FLUID_VERT);
  const curlMat = fv(CURL_FRAG, { uVelocity: { value: null } });
  const vortMat = fv(VORTICITY_FRAG, { uVelocity: { value: null }, uCurl: { value: null }, curl: { value: 30 }, dt: { value: 1 / 60 } });
  const divMat = fv(DIVERGENCE_FRAG, { uVelocity: { value: null } });
  const clearMat = mat(CLEAR_FRAG, { uTexture: { value: null }, value: { value: 0.95 } });
  const presMat = fv(PRESSURE_FRAG, { uPressure: { value: null }, uDivergence: { value: null } });
  const gradMat = fv(GRADIENT_FRAG, { uPressure: { value: null }, uVelocity: { value: null } });
  const advMat = mat(ADVECT_FRAG, {
    uVelocity: { value: null }, uSource: { value: null }, texelSize: { value: simTexel },
    dt: { value: 1 / 60 }, dissipation: { value: 0.98 },
  });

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

  const stepFluid = () => {
    curlMat.uniforms.uVelocity.value = velocity.read.texture;
    pass(curlMat, curlRT);
    vortMat.uniforms.uVelocity.value = velocity.read.texture;
    vortMat.uniforms.uCurl.value = curlRT.texture;
    pass(vortMat, velocity.write);
    velocity.swap();
    divMat.uniforms.uVelocity.value = velocity.read.texture;
    pass(divMat, divRT);
    clearMat.uniforms.uTexture.value = pressure.read.texture;
    pass(clearMat, pressure.write);
    pressure.swap();
    presMat.uniforms.uDivergence.value = divRT.texture;
    for (let i = 0; i < 5; i++) {
      presMat.uniforms.uPressure.value = pressure.read.texture;
      pass(presMat, pressure.write);
      pressure.swap();
    }
    gradMat.uniforms.uPressure.value = pressure.read.texture;
    gradMat.uniforms.uVelocity.value = velocity.read.texture;
    pass(gradMat, velocity.write);
    velocity.swap();
    advMat.uniforms.texelSize.value = simTexel;
    advMat.uniforms.uVelocity.value = velocity.read.texture;
    advMat.uniforms.uSource.value = velocity.read.texture;
    advMat.uniforms.dissipation.value = 0.98;
    pass(advMat, velocity.write);
    velocity.swap();
    advMat.uniforms.uVelocity.value = velocity.read.texture;
    advMat.uniforms.uSource.value = density.read.texture;
    advMat.uniforms.dissipation.value = 0.97;
    pass(advMat, density.write);
    density.swap();
  };
  void dyeTexel;

  /* scene */
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 0.1, 1000);
  const base = new T.Vector3(0, 0, 6);
  camera.position.copy(base);
  camera.lookAt(0, 0, 0);

  const group = new T.Group();
  group.position.set(0.343, 0.16, -1);
  const d2r = Math.PI / 180;
  group.rotation.set(-28.4 * d2r, 390 * d2r, 4.92 * d2r);
  group.scale.set(5, 5, 6);
  scene.add(group);

  const geo = new T.BufferGeometry();
  const uvs = new Float32Array(COUNT * 3);
  const rnd = new Float32Array(COUNT * 4);
  for (let i = 0; i < COUNT; i++) {
    uvs[i * 3] = ((i % SIZE) + 0.5) / SIZE;
    uvs[i * 3 + 1] = (Math.floor(i / SIZE) + 0.5) / SIZE;
    rnd[i * 4] = Math.random();
    rnd[i * 4 + 1] = Math.random();
    rnd[i * 4 + 2] = Math.random();
    rnd[i * 4 + 3] = Math.random();
  }
  geo.setAttribute('position', new T.BufferAttribute(uvs, 3));
  geo.setAttribute('aRandom', new T.BufferAttribute(rnd, 4));

  const pointMat = new T.ShaderMaterial({
    vertexShader: POINT_VERT,
    fragmentShader: POINT_FRAG,
    uniforms: {
      uPos: { value: pos.read.texture },
      uDPR: { value: DPR },
      uTime: { value: 0 },
      // fewer points on phones: brighten each so the form still reads
      uBright: { value: opts.mobile ? 1.6 : 0.5 },
    },
    transparent: true,
    blending: T.AdditiveBlending,
    depthTest: true,
    depthWrite: false,
  });
  const points = new T.Points(geo, pointMat);
  points.frustumCulled = false;
  group.add(points);

  const simMat = mat(SIM_FRAG, {
    uPos: { value: null }, uOrigin: { value: originTex },
    uVel: { value: null }, uDens: { value: null },
    uTime: { value: 0 }, uHZ: { value: 1 }, uMouseStrength: { value: 0.3 },
    uProj: { value: new T.Matrix4() }, uView: { value: new T.Matrix4() }, uModel: { value: new T.Matrix4() },
    uCamRot: { value: new T.Matrix3() },
  });

  /* sizing */
  let W = 1;
  let H = 1;
  const resize = () => {
    W = Math.max(container.clientWidth, 1);
    H = Math.max(container.clientHeight, 1);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    // One contained ring, placed away from the text: right of it on wide
    // screens, above it on tall ones.
    if (camera.aspect >= 1) {
      base.z = 6;
      group.position.set(Math.min(0.55 * camera.aspect, 1.35), 0.05, -1);
      group.scale.set(2.3, 2.3, 2.76);
    } else {
      base.z = 9;
      group.position.set(0, 1.05, -1);
      group.scale.set(1.75, 1.75, 2.1);
    }
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  /* input */
  let mx = W / 2;
  let my = H / 2;
  let lastX = mx;
  let lastY = my;
  let lastSplat = 0;
  const onMove = (x: number, y: number) => {
    const r = container.getBoundingClientRect();
    mx = x - r.left;
    my = y - r.top;
  };
  const onPointer = (e: PointerEvent) => onMove(e.clientX, e.clientY);
  const onTouch = (e: TouchEvent) => {
    const t = e.touches[0];
    if (t) onMove(t.clientX, t.clientY);
  };
  window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('touchstart', onTouch, { passive: true });
  window.addEventListener('touchmove', onTouch, { passive: true });

  /* loop */
  let time = 0;
  let prev = performance.now();
  let raf = 0;
  let visible = true;
  let running = false;

  const simStep = (hz: number) => {
    camera.updateMatrixWorld();
    group.updateMatrixWorld();
    const u = simMat.uniforms;
    u.uPos.value = pos.read.texture;
    u.uVel.value = velocity.read.texture;
    u.uDens.value = density.read.texture;
    u.uTime.value = time;
    u.uHZ.value = hz;
    u.uProj.value.copy(camera.projectionMatrix);
    u.uView.value.copy(camera.matrixWorldInverse);
    u.uModel.value.copy(group.matrixWorld);
    u.uCamRot.value.setFromMatrix4(camera.matrixWorld);
    pass(simMat, pos.write);
    pos.swap();
  };

  const draw = () => {
    pointMat.uniforms.uPos.value = pos.read.texture;
    pointMat.uniforms.uTime.value = time;
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
  };

  const frame = () => {
    raf = requestAnimationFrame(frame);
    const now = performance.now();
    const dt = Math.min((now - prev) / 1000, 1 / 20);
    prev = now;
    time += dt;
    const hz = dt * 60;

    // cursor to fluid
    const dxp = mx - lastX;
    const dyp = my - lastY;
    const len = Math.hypot(dxp, dyp);
    if (len > 0.01) {
      let ax = lastX;
      let ay = lastY;
      if (now - lastSplat > 50) {
        ax = mx;
        ay = my;
      }
      const radius = clampMap(len, 0, 5, 0, 60) * 0.6 * (opts.mobile ? 0.8 : 1);
      const mult = clampMap(len, 0, 15, 0, 10);
      splat(ax / W, 1 - ay / H, mx / W, 1 - my / H, dxp * mult, -dyp * mult, radius / 200, W / H);
      lastSplat = now;
    }
    lastX = mx;
    lastY = my;
    stepFluid();

    // gaze camera
    const tx = base.x + ((mx / W) * 2 - 1) * -0.35;
    const ty = base.y + ((my / H) * 2 - 1) * 0.3;
    camera.position.x += (tx - camera.position.x) * 0.05;
    camera.position.y += (ty - camera.position.y) * 0.05;
    camera.position.z += (base.z - camera.position.z) * 0.05;
    camera.lookAt(0, 0, 0);

    simStep(hz);
    draw();
  };

  const start = () => {
    if (running || opts.reduced) return;
    running = true;
    prev = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  if (opts.reduced) {
    // reduced motion: let the cloud settle off-screen, then show one still frame
    for (let i = 0; i < 240; i++) {
      time += 1 / 60;
      simStep(1);
    }
    draw();
  } else {
    // warm up briefly so the first frame already hints at the shape
    for (let i = 0; i < 40; i++) {
      time += 1 / 60;
      simStep(1);
    }
    start();
  }
  requestAnimationFrame(() => (canvas.style.opacity = '1'));

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !document.hidden) start();
    else stop();
  });
  io.observe(container);
  const onVis = () => {
    if (document.hidden) stop();
    else if (visible) start();
  };
  document.addEventListener('visibilitychange', onVis);

  return () => {
    stop();
    io.disconnect();
    ro.disconnect();
    document.removeEventListener('visibilitychange', onVis);
    window.removeEventListener('pointermove', onPointer);
    window.removeEventListener('touchstart', onTouch);
    window.removeEventListener('touchmove', onTouch);
    pos.dispose();
    velocity.dispose();
    density.dispose();
    pressure.dispose();
    curlRT.dispose();
    divRT.dispose();
    originTex.dispose();
    geo.dispose();
    [pointMat, simMat, copyMat, splatMat, curlMat, vortMat, divMat, clearMat, presMat, gradMat, advMat].forEach((m) => m.dispose());
    renderer.dispose();
    canvas.remove();
  };
}
