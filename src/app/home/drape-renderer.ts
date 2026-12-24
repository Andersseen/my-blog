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

/** From faint to dense: a brighter fold gets a heavier character. Every step has the same count. */
const RAMP = ['.`,', ':-~', ';=+', '<>/', '{}(', '*&%', '#$@'];
const VARIANTS = 3;

/** One character's box, in CSS pixels. */
const CELL_WIDTH = 9;
const CELL_HEIGHT = 14;
const MAX_PIXEL_RATIO = 2;

/**
 * One point per character on a fixed grid; only the light moves. The folds are noise bent by more
 * noise, and time is one of its dimensions, not an angle, so the motion has no cycle. It also starts
 * at a random point, so no two visits look the same.
 */
const VERTEX = `#version 300 es
precision highp float;

uniform float time;
uniform vec2 screen; // CSS pixels
uniform vec2 grid; // columns and rows
uniform float ratio;
uniform vec3 pointer; // CSS pixels and strength

out float light;
flat out vec2 glyph;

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

/** Long folds across the cloth, so some are always in sight; noise bends, crowds and dims them. */
float fold(vec2 p) {
  vec2 bend = vec2(
    noise(vec3(p * 0.42, time * 0.05)),
    noise(vec3(p * 0.42 + 31.7, time * 0.042))
  );
  vec2 q = p + bend * 0.55;
  float across = dot(q, vec2(0.42, 0.72)) + 0.42 * noise(vec3(q * 0.6 + 7.3, time * 0.055)) - time * 0.012;
  float crest = 0.5 + 0.5 * cos(6.2832 * across);
  float ripple = 0.5 + 0.5 * cos(6.2832 * (across * 2.0 + bend.y * 0.8));
  float sheen = 0.88 + 0.26 * noise(vec3(q * 0.7 + 53.0, time * 0.06));
  return (crest * crest * 0.82 + ripple * ripple * 0.2 * crest) * sheen;
}

float random(vec2 cell) {
  return fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  float id = float(gl_VertexID);
  vec2 cell = vec2(mod(id, grid.x), floor(id / grid.x));
  vec2 pixel = (cell + 0.5) * vec2(${CELL_WIDTH}.0, ${CELL_HEIGHT}.0);

  // Folds keep their size and shape on any screen.
  vec2 p = pixel / 460.0;
  vec2 away = (pixel - pointer.xy) / 170.0;
  float near = pointer.z * exp(-dot(away, away));
  p += away * near * 0.22;

  light = clamp(0.05 + fold(p) + near * 0.15, 0.0, 1.0);

  float step = min(floor(light * ${RAMP.length}.0 + (random(cell) - 0.5) * 0.9), ${RAMP.length - 1}.0);
  glyph = vec2(floor(random(cell + 7.0) * ${VARIANTS}.0), max(step, 0.0));

  gl_Position = vec4(pixel / screen * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
  gl_PointSize = ${CELL_HEIGHT}.0 * ratio;
}
`;

const FRAGMENT = `#version 300 es
precision mediump float;

in float light;
flat in vec2 glyph;

uniform sampler2D atlas;
uniform vec3 shade;
uniform vec3 glint;

out vec4 color;

void main() {
  float ink = texture(atlas, (glyph + gl_PointCoord) / vec2(${VARIANTS}.0, ${RAMP.length}.0)).a;
  float alpha = ink * mix(0.12, 1.0, smoothstep(0.05, 0.75, light));
  color = vec4(mix(shade, glint, smoothstep(0.25, 0.85, light)) * alpha, alpha);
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
    grid: uniform('grid'),
    ratio: uniform('ratio'),
    pointer: uniform('pointer'),
    shade: uniform('shade'),
    glint: uniform('glint'),
  };

  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());

  let characters = 0;
  let glyphRatio = 0;
  let time = Math.random() * 1000;
  let last = 0;
  let frame = 0;
  const pointer = { x: 0, y: 0, strength: 0, toX: 0, toY: 0, to: 0 };

  const draw = () => {
    gl.uniform1f(uniforms.time, time);
    gl.uniform3f(uniforms.pointer, pointer.x, pointer.y, pointer.strength);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, characters);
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
      pointer.toX = x - box.left;
      pointer.toY = y - box.top;
      pointer.to = pointer.toY >= 0 && pointer.toY <= box.height ? 1 : 0;
    },
    resize() {
      const { clientWidth: width, clientHeight: height } = canvas;
      if (!width || !height) return;
      const ratio = Math.min(devicePixelRatio, MAX_PIXEL_RATIO);
      const columns = Math.ceil(width / CELL_WIDTH);
      const rows = Math.ceil(height / CELL_HEIGHT);
      characters = columns * rows;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uniforms.screen, width, height);
      gl.uniform2f(uniforms.grid, columns, rows);
      gl.uniform1f(uniforms.ratio, ratio);
      if (ratio !== glyphRatio) uploadGlyphs(gl, (glyphRatio = ratio));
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

/** Drawn at the exact size they are shown at, so they stay sharp. */
function uploadGlyphs(gl: WebGL2RenderingContext, ratio: number): void {
  const size = Math.round(CELL_HEIGHT * ratio);
  const atlas = document.createElement('canvas');
  atlas.width = size * VARIANTS;
  atlas.height = size * RAMP.length;
  const pen = atlas.getContext('2d');
  if (!pen) return;
  pen.font = `600 ${size * 0.84}px ui-monospace, Menlo, Consolas, monospace`;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  RAMP.forEach((glyphs, row) =>
    [...glyphs].forEach((glyph, column) =>
      pen.fillText(glyph, (column + 0.5) * size, (row + 0.5) * size),
    ),
  );
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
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
