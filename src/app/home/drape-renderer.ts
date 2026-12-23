/** Draws the cloth. Plain WebGL 2, no Angular and no library. */
export interface Drape {
  /** Starts or stops the motion. */
  run(moving: boolean): void;
  /** Viewport position of the mouse. */
  point(x: number, y: number): void;
  resize(): void;
  /** Reads the colours from CSS again. */
  recolor(): void;
  destroy(): void;
}

const GLYPHS = [...'{}<>/;=()[]*+:&|$#.!?_~01'];
const GLYPH_SIZE = 64;
const ATLAS_COLUMNS = 5;
const COLUMNS = 420;
const ROWS = 210;
/** Phones draw one row in two. */
const NARROW = 768;
const MAX_PIXEL_RATIO = 2;

/**
 * Every fold comes from noise bent by more noise. Time is one of its dimensions, not an angle, so
 * the motion has no cycle; it also starts at a random point, so no two visits look the same.
 */
const VERTEX = `#version 300 es
precision highp float;

layout(location = 0) in vec4 seed; // column, row, two random numbers

uniform float time;
uniform vec2 screen; // CSS pixels
uniform float ratio;
uniform vec3 pointer; // clip space and strength

out float light;
out float fade;
flat out float glyph;

// Simplex noise in 3D, by Ian McEwan and Stefan Gustavson (MIT).
vec4 permute(vec4 x) { return mod(((x * 34.0) + 10.0) * x, 289.0); }
float noise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - 0.5;
  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0)) +
    i.y + vec4(0.0, i1.y, i2.y, 1.0)) +
    i.x + vec4(0.0, i1.x, i2.x, 1.0));
  vec4 j = p - 49.0 * floor(p / 49.0);
  vec4 gx = (floor(j / 7.0) * 2.0 + 0.5) / 7.0 - 1.0;
  vec4 gy = (floor(j - 7.0 * floor(j / 7.0)) * 2.0 + 0.5) / 7.0 - 1.0;
  vec4 h = 1.0 - abs(gx) - abs(gy);
  vec4 b0 = vec4(gx.xy, gy.xy);
  vec4 b1 = vec4(gx.zw, gy.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 g0 = vec3(a0.xy, h.x);
  vec3 g1 = vec3(a0.zw, h.y);
  vec3 g2 = vec3(a1.xy, h.z);
  vec3 g3 = vec3(a1.zw, h.w);
  vec4 n = 1.79284291400159 - 0.85373472095314 *
    vec4(dot(g0, g0), dot(g1, g1), dot(g2, g2), dot(g3, g3));
  vec4 m = max(0.5 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 105.0 * dot(m * m, n * vec4(dot(g0, x0), dot(g1, x1), dot(g2, x2), dot(g3, x3)));
}

float cloth(vec2 at) {
  vec2 q = at * 0.3;
  vec2 bend = vec2(
    noise(vec3(q * 0.8, time * 0.05)),
    noise(vec3(q * 0.8 + 31.7, time * 0.043))
  );
  float swell = noise(vec3(q * 0.55 + bend * 0.45 + 7.3, time * 0.061));
  float fold = 1.0 - abs(noise(vec3(q * vec2(0.9, 1.25) + bend * 1.1, time * 0.037)));
  return swell * 1.5 + fold * fold * 1.7;
}

void main() {
  vec2 at = vec2((seed.x - 0.5) * 17.0, pow(seed.y, 1.7) * 11.0) + (seed.zw - 0.5) * 0.05;

  float height = cloth(at);
  float right = cloth(at + vec2(0.06, 0.0));
  float back = cloth(at + vec2(0.0, 0.06));
  vec3 normal = normalize(vec3(height - right, 0.06, height - back));

  // The lamp wanders too.
  vec3 lamp = normalize(vec3(
    0.75 + 0.5 * noise(vec3(time * 0.05, 3.1, 9.2)),
    0.55,
    0.35 + 0.6 * noise(vec3(5.4, time * 0.04, 1.7))
  ));
  float shine = max(dot(normal, lamp), 0.0);

  vec3 place = vec3(at.x, height - 3.3 + at.x * 0.2, at.y + 1.6);
  float lens = 1.55;
  float aspect = screen.x / screen.y;
  // Tall screens see a narrower slice, not a squeezed one.
  vec2 view = vec2(place.x * lens / max(aspect, 0.8), place.y * lens + place.z * 0.5) / place.z;

  float near = pointer.z * exp(-dot((view - pointer.xy) * vec2(aspect, 1.0), (view - pointer.xy) * vec2(aspect, 1.0)) * 9.0);
  view.y += near * 0.05;

  gl_Position = vec4(view, 0.0, 1.0);
  light = pow(shine, 3.0) * (0.45 + 1.1 * seed.z) + near * 0.5;
  fade = smoothstep(12.6, 8.0, place.z) * smoothstep(1.6, 2.3, place.z);
  glyph = floor(seed.w * ${GLYPHS.length}.0);
  gl_PointSize = ratio * clamp(30.0 / place.z * (0.7 + 0.5 * seed.z + 0.35 * min(light, 1.0)), 3.0, 20.0);
}
`;

const FRAGMENT = `#version 300 es
precision mediump float;

in float light;
in float fade;
flat in float glyph;

uniform sampler2D atlas;
uniform vec3 shade;
uniform vec3 glint;

out vec4 color;

void main() {
  vec2 cell = vec2(mod(glyph, ${ATLAS_COLUMNS}.0), floor(glyph / ${ATLAS_COLUMNS}.0));
  float ink = texture(atlas, (cell + gl_PointCoord) / ${ATLAS_COLUMNS}.0).a;
  float lit = clamp(light, 0.0, 1.0);
  float alpha = ink * fade * mix(0.2, 1.0, lit);
  color = vec4(mix(shade, glint, smoothstep(0.1, 0.7, lit)) * alpha, alpha);
}
`;

export function createDrape(canvas: HTMLCanvasElement): Drape | null {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    powerPreference: 'low-power',
  });
  const program = gl && link(gl);
  if (!gl || !program) return null;

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    time: uniform('time'),
    screen: uniform('screen'),
    ratio: uniform('ratio'),
    pointer: uniform('pointer'),
    shade: uniform('shade'),
    glint: uniform('glint'),
  };

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, seeds(), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  uploadGlyphs(gl);

  const points = COLUMNS * ROWS;
  let time = Math.random() * 1000;
  let last = 0;
  let frame = 0;
  const pointer = { x: 0, y: 0, strength: 0, toX: 0, toY: 0, to: 0 };

  const draw = () => {
    gl.uniform1f(uniforms.time, time);
    gl.uniform3f(uniforms.pointer, pointer.x, pointer.y, pointer.strength);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, canvas.clientWidth < NARROW ? points / 2 : points);
  };

  const tick = (now: number) => {
    // A tab that was asleep continues where it was instead of jumping.
    const elapsed = Math.min((now - last) / 1000, 0.05);
    last = now;
    time += elapsed;
    const ease = 1 - Math.exp(-elapsed * 3);
    pointer.x += (pointer.toX - pointer.x) * ease;
    pointer.y += (pointer.toY - pointer.y) * ease;
    pointer.strength += (pointer.to - pointer.strength) * ease;
    draw();
    frame = requestAnimationFrame(tick);
  };

  const drape: Drape = {
    run(moving) {
      cancelAnimationFrame(frame);
      if (!moving) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    },
    point(x, y) {
      const box = canvas.getBoundingClientRect();
      pointer.toX = ((x - box.left) / box.width) * 2 - 1;
      pointer.toY = 1 - ((y - box.top) / box.height) * 2;
      pointer.to = Math.abs(pointer.toX) <= 1 && Math.abs(pointer.toY) <= 1 ? 1 : 0;
    },
    resize() {
      const ratio = Math.min(devicePixelRatio, MAX_PIXEL_RATIO);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uniforms.screen, canvas.clientWidth, canvas.clientHeight || 1);
      gl.uniform1f(uniforms.ratio, ratio);
      draw();
    },
    recolor() {
      const style = getComputedStyle(canvas);
      gl.uniform3fv(uniforms.shade, toRgb(style.getPropertyValue('--drape-shade')));
      gl.uniform3fv(uniforms.glint, toRgb(style.getPropertyValue('--drape-glint')));
      draw();
    },
    destroy() {
      cancelAnimationFrame(frame);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };

  drape.resize();
  drape.recolor();
  return drape;
}

function link(gl: WebGL2RenderingContext): WebGLProgram | null {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

function seeds(): Float32Array {
  const data = new Float32Array(COLUMNS * ROWS * 4);
  for (let index = 0; index < COLUMNS * ROWS; index++) {
    data[index * 4] = (index % COLUMNS) / (COLUMNS - 1);
    // Even rows first, so half the points still cover the whole cloth.
    const row = Math.floor(index / COLUMNS) * 2;
    data[index * 4 + 1] = (row < ROWS ? row : row - ROWS + 1) / (ROWS - 1);
    data[index * 4 + 2] = Math.random();
    data[index * 4 + 3] = Math.random();
  }
  return data;
}

function uploadGlyphs(gl: WebGL2RenderingContext): void {
  const atlas = document.createElement('canvas');
  atlas.width = atlas.height = GLYPH_SIZE * ATLAS_COLUMNS;
  const pen = atlas.getContext('2d');
  if (!pen) return;
  pen.font = `700 ${GLYPH_SIZE * 0.8}px ui-monospace, Menlo, Consolas, monospace`;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  GLYPHS.forEach((glyph, index) =>
    pen.fillText(
      glyph,
      ((index % ATLAS_COLUMNS) + 0.5) * GLYPH_SIZE,
      (Math.floor(index / ATLAS_COLUMNS) + 0.5) * GLYPH_SIZE,
    ),
  );
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
}

/** Any CSS colour as three numbers from 0 to 1. */
function toRgb(color: string): [number, number, number] {
  const pen = document.createElement('canvas').getContext('2d');
  if (!pen) return [1, 1, 1];
  pen.fillStyle = color;
  pen.fillRect(0, 0, 1, 1);
  const [red, green, blue] = pen.getImageData(0, 0, 1, 1).data;
  return [red / 255, green / 255, blue / 255];
}
