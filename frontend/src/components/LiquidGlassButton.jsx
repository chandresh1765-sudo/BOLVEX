import { useEffect, useRef, useState } from 'react';

/* ------------------------------------------------------------------ */
/* Originkit Liquid Glass — adapted into a bevelled button surface    */
/* Preserves: studio softbox equirectangular env, Fresnel rim (pow 4) */
/* mixed at 0.8, per-channel IOR chromatic dispersion, exponential    */
/* pointer tilt (1 - exp(-5 * dt)), and adaptive alpha on #000000.    */
/* Includes a global WebGL context cap + matched CSS fallback so      */
/* pages with many buttons never exhaust browser WebGL contexts.      */
/* ------------------------------------------------------------------ */

const TILT_RATE = 5;
const IOR = 1.5;
const MAX_WEBGL_BUTTONS = 6;
let activeWebGLCount = 0;

const VS_SRC = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FS_SRC = `
precision highp float;

uniform vec2 uRes;
uniform sampler2D uEnv;
uniform vec2 uPointer;      // normalized -1..1 pointer offset
uniform float uHover;       // 0..1 smoothed hover intensity
uniform float uPress;       // 0..1 smoothed press intensity
uniform float uRadius;      // corner radius in px
uniform float uDisp;        // chromatic dispersion amount
uniform float uTintMode;    // 0 = clear crystal glass, 1 = blue-tinted glass, 2 = danger red glass
uniform vec3 uTint;

const float PI = 3.14159265359;

float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + vec2(r);
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

vec3 glassNormal(vec2 p, vec2 halfSize, float radius, float bevelPx) {
    float d = sdRoundedBox(p, halfSize, radius);
    float eps = 1.25;
    float dx = sdRoundedBox(p + vec2(eps, 0.0), halfSize, radius) - sdRoundedBox(p - vec2(eps, 0.0), halfSize, radius);
    float dy = sdRoundedBox(p + vec2(0.0, eps), halfSize, radius) - sdRoundedBox(p - vec2(0.0, eps), halfSize, radius);
    vec2 grad = normalize(vec2(dx, dy) + 1e-5);

    float inside = max(0.0, -d);
    float edgeT = clamp(1.0 - inside / max(bevelPx, 1.0), 0.0, 1.0);
    // Smooth round-extruded bevel slope
    float slope = pow(edgeT, 1.65) * (0.94 + 0.14 * uHover - 0.16 * uPress);

    // Subtle dome curvature tilted gently toward the cursor
    vec2 dome = (p / max(halfSize, vec2(1.0))) * 0.1 - uPointer * (0.28 * uHover);

    return normalize(vec3(grad * slope + dome, 1.0));
}

vec3 sampleEnv(vec3 reflectDir) {
    vec2 eqUv = vec2(
        atan(reflectDir.z, reflectDir.x) / (2.0 * PI) + 0.5,
        asin(clamp(reflectDir.y, -1.0, 1.0)) / PI + 0.5
    );
    return texture2D(uEnv, eqUv).rgb;
}

void main() {
    vec2 res = max(uRes, vec2(1.0));
    vec2 halfSize = res * 0.5;
    vec2 p = gl_FragCoord.xy - halfSize;

    float radius = min(uRadius, min(halfSize.x, halfSize.y) - 0.5);
    float d = sdRoundedBox(p, halfSize - 0.75, radius);

    // Anti-aliased outer silhouette clip
    float mask = 1.0 - smoothstep(-0.75, 0.75, d);
    if (mask <= 0.001) discard;

    float bevelPx = clamp(min(res.y * 0.36, 16.0), 7.0, 16.0);
    vec3 normal = glassNormal(p, halfSize - 0.75, radius, bevelPx);
    vec3 viewDir = vec3(0.0, 0.0, 1.0);

    // Originkit Fresnel term (pow 4.0)
    float ndv = max(dot(normal, viewDir), 0.0);
    float fresnel = pow(1.0 - ndv, 4.0);

    // Per-channel studio softbox reflection (IOR chromatic dispersion on the bevel)
    vec3 refR = reflect(-viewDir, normalize(normal + vec3(uDisp, 0.0, 0.0)));
    vec3 refG = reflect(-viewDir, normal);
    vec3 refB = reflect(-viewDir, normalize(normal - vec3(uDisp, 0.0, 0.0)));

    vec3 reflection = vec3(
        sampleEnv(refR).r,
        sampleEnv(refG).g,
        sampleEnv(refB).b
    ) * (1.25 + 0.42 * uHover - 0.2 * uPress);

    vec2 uv = gl_FragCoord.xy / res;
    float verticalSheen = smoothstep(0.0, 1.0, uv.y);

    // Soft moving studio glint following pointer across the glass surface
    vec2 lightPos = vec2(0.5, 0.84) + uPointer * vec2(0.28, 0.16) * max(uHover, 0.2);
    float specDist = length((uv - lightPos) * vec2(res.x / max(res.y, 1.0) * 0.48, 1.0));
    float specGlint = exp(-specDist * specDist * 10.5) * (0.14 + 0.22 * uHover);

    // Smoked optical glass body over pure pitch black (restrained, non-neon)
    vec3 baseGlass = mix(vec3(0.05, 0.05, 0.06), vec3(0.16, 0.16, 0.18), verticalSheen * 0.85) * uTint;
    if (uTintMode > 0.5 && uTintMode < 1.5) {
        baseGlass = mix(vec3(0.06, 0.13, 0.30), vec3(0.14, 0.33, 0.72), 0.38 + 0.5 * verticalSheen);
    } else if (uTintMode > 1.5) {
        baseGlass = mix(vec3(0.18, 0.03, 0.04), vec3(0.40, 0.09, 0.10), 0.35 + 0.45 * verticalSheen);
    }

    // Crisp liquid glass meniscus hairline around the bevel edge
    float rimLine = smoothstep(1.8, 0.0, abs(d + 0.85));
    float topWeight = smoothstep(-0.25, 0.95, uv.y * 2.0 - 1.0);
    float edgeHighlight = rimLine * (0.3 + 0.42 * topWeight + 0.18 * uHover);

    // Restrained chromatic split strictly on the bevel edge
    vec3 chromaRim = vec3(
        rimLine * smoothstep(0.0, 0.65, -p.x / max(halfSize.x, 1.0)),
        rimLine * 0.42,
        rimLine * smoothstep(0.0, 0.65, p.x / max(halfSize.x, 1.0))
    ) * (0.2 + 0.15 * uHover) * (1.0 + uDisp * 10.0);

    // Originkit mix(transmission, reflection, fresnel * 0.8)
    vec3 finalColor = mix(baseGlass, reflection, clamp(fresnel * 0.8, 0.0, 0.88));
    finalColor += vec3(specGlint);
    finalColor += vec3(edgeHighlight * 0.7);
    finalColor += chromaRim * 0.3;

    // Tactile press dim
    finalColor *= (1.0 - 0.14 * uPress);

    // Adaptive alpha routing keeping glass visible over pitch black
    float baseAlpha = max(0.55, fresnel * 0.85);
    float outAlpha = clamp(mix(baseAlpha, 0.98, 0.5 + edgeHighlight * 0.4), 0.0, 1.0) * mask;
    if (uTintMode > 0.5) {
        outAlpha = clamp(mix(0.78, 1.0, fresnel * 0.6 + edgeHighlight * 0.4), 0.0, 1.0) * mask;
    }

    gl_FragColor = vec4(finalColor, outAlpha);
}
`;

let sharedEnvCanvas = null;
function getSharedEnvCanvas() {
  if (sharedEnvCanvas) return sharedEnvCanvas;
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#141414';
  ctx.fillRect(0, 0, 512, 256);

  const softbox = (x, y, w, h, intensity) => {
    const grd = ctx.createLinearGradient(x, y, x, y + h);
    grd.addColorStop(0, `rgba(255, 255, 255, ${intensity})`);
    grd.addColorStop(1, `rgba(60, 60, 60, ${intensity * 0.18})`);
    ctx.fillStyle = grd;
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 32;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, w, h, 26);
    } else {
      ctx.rect(x, y, w, h);
    }
    ctx.fill();
  };

  softbox(24, 48, 150, 156, 0.95);
  softbox(338, 48, 150, 156, 0.95);
  softbox(176, -24, 160, 76, 0.9);
  ctx.shadowBlur = 0;

  sharedEnvCanvas = canvas;
  return canvas;
}

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl, vsSrc, fsSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

/**
 * Interactive Liquid Glass button adapted from Originkit's Glass Icon shader.
 * Renders a live WebGL bevelled glass shader when under the context cap,
 * and falls back cleanly to matched CSS liquid glass (`.liquid-glass-btn*`).
 */
export function LiquidGlassButton({
  children,
  className = '',
  contentClassName = 'gap-2',
  variant = 'clear', // 'clear' | 'primary' | 'danger'
  chromatic = 0.025,
  borderRadius = 10,
  useWebGL = true,
  type = 'button',
  disabled = false,
  onClick,
  ...rest
}) {
  const btnRef = useRef(null);
  const canvasRef = useRef(null);
  const [webglReady, setWebglReady] = useState(false);

  const targetRef = useRef({ px: 0, py: 0, hover: 0, press: 0 });
  const stateRef = useRef({ disabled, variant, chromatic, borderRadius });
  stateRef.current = { disabled, variant, chromatic, borderRadius };

  useEffect(() => {
    if (!useWebGL || activeWebGLCount >= MAX_WEBGL_BUTTONS) return undefined;

    const canvas = canvasRef.current;
    const btn = btnRef.current;
    if (!canvas || !btn) return undefined;

    const gl =
      canvas.getContext('webgl2', {
        alpha: true,
        antialias: true,
        premultipliedAlpha: false,
      }) ||
      canvas.getContext('webgl', {
        alpha: true,
        antialias: true,
        premultipliedAlpha: false,
      });

    if (!gl) return undefined;

    const program = createProgram(gl, VS_SRC, FS_SRC);
    if (!program) return undefined;

    activeWebGLCount += 1;

    const posLoc = gl.getAttribLocation(program, 'aPos');
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );

    const envTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, envTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const envCanvas = getSharedEnvCanvas();
    if (envCanvas) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, envCanvas);
    }

    const u = {
      res: gl.getUniformLocation(program, 'uRes'),
      env: gl.getUniformLocation(program, 'uEnv'),
      pointer: gl.getUniformLocation(program, 'uPointer'),
      hover: gl.getUniformLocation(program, 'uHover'),
      press: gl.getUniformLocation(program, 'uPress'),
      radius: gl.getUniformLocation(program, 'uRadius'),
      disp: gl.getUniformLocation(program, 'uDisp'),
      tintMode: gl.getUniformLocation(program, 'uTintMode'),
      tint: gl.getUniformLocation(program, 'uTint'),
    };

    let vw = 1;
    let vh = 1;
    let dpr = 1;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = btn.clientWidth || 1;
      const ch = btn.clientHeight || 1;
      const w = Math.max(1, Math.round(cw * dpr));
      const h = Math.max(1, Math.round(ch * dpr));
      if (w === vw && h === vh) return;
      vw = w;
      vh = h;
      canvas.width = w;
      canvas.height = h;
    }

    const ro = new ResizeObserver(resize);
    ro.observe(btn);
    resize();

    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(
      gl.SRC_ALPHA,
      gl.ONE_MINUS_SRC_ALPHA,
      gl.ONE,
      gl.ONE_MINUS_SRC_ALPHA
    );

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let px = 0;
    let py = 0;
    let hover = 0;
    let press = 0;
    let raf = 0;
    let prev = performance.now();

    function draw(now) {
      raf = requestAnimationFrame(draw);
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;

      const k = prefersReduced ? 1 : 1 - Math.exp(-TILT_RATE * 1.6 * dt);
      const pk = prefersReduced ? 1 : 1 - Math.exp(-18 * dt);
      const t = targetRef.current;
      const cfg = stateRef.current;

      px += (t.px - px) * k;
      py += (t.py - py) * k;
      hover += ((cfg.disabled ? 0 : t.hover) - hover) * k;
      press += ((cfg.disabled ? 0 : t.press) - press) * pk;

      gl.viewport(0, 0, vw, vh);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, envTex);
      gl.uniform1i(u.env, 0);

      gl.uniform2f(u.res, vw, vh);
      gl.uniform2f(u.pointer, px, py);
      gl.uniform1f(u.hover, hover);
      gl.uniform1f(u.press, press);
      gl.uniform1f(u.radius, cfg.borderRadius * dpr);
      gl.uniform1f(u.disp, cfg.chromatic * (IOR - 0.5));

      if (cfg.variant === 'primary') {
        gl.uniform1f(u.tintMode, 1.0);
        gl.uniform3f(u.tint, 0.23, 0.51, 0.96);
      } else if (cfg.variant === 'danger') {
        gl.uniform1f(u.tintMode, 2.0);
        gl.uniform3f(u.tint, 0.94, 0.27, 0.27);
      } else {
        gl.uniform1f(u.tintMode, 0.0);
        gl.uniform3f(u.tint, 1.0, 1.0, 1.0);
      }

      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    setWebglReady(true);
    raf = requestAnimationFrame(draw);

    return () => {
      activeWebGLCount = Math.max(0, activeWebGLCount - 1);
      cancelAnimationFrame(raf);
      ro.disconnect();
      gl.deleteTexture(envTex);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [useWebGL]);

  const handlePointerMove = (e) => {
    const rect = btnRef.current?.getBoundingClientRect();
    if (!rect) return;
    targetRef.current.px = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    targetRef.current.py = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
  };

  const handlePointerEnter = () => {
    targetRef.current.hover = 1;
  };

  const handlePointerLeave = () => {
    targetRef.current.hover = 0;
    targetRef.current.press = 0;
    targetRef.current.px = 0;
    targetRef.current.py = 0;
  };

  const handlePointerDown = () => {
    targetRef.current.press = 1;
  };

  const handlePointerUp = () => {
    targetRef.current.press = 0;
  };

  const fallbackClass =
    variant === 'primary'
      ? 'liquid-glass-btn-primary'
      : variant === 'danger'
        ? 'liquid-glass-btn-danger'
        : 'liquid-glass-btn';

  return (
    <button
      ref={btnRef}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      style={{ borderRadius: `${borderRadius}px` }}
      className={`group relative inline-flex items-center justify-center overflow-hidden select-none transition-transform duration-150 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-45 ${
        webglReady ? 'bg-transparent border border-transparent' : fallbackClass
      } ${className}`}
      {...rest}
    >
      {useWebGL && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full block"
        />
      )}
      <span className={`relative z-10 inline-flex items-center justify-center ${contentClassName}`}>
        {children}
      </span>
    </button>
  );
}
