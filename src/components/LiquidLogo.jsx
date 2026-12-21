import { useEffect, useRef, useState } from "react";
import { useViewportActive } from "../utils/useInView.js";

// Ported from collidingScopes/liquid-logo (MIT License) and tuned for Hogwarts heraldry.
export const LIQUID_LOGO_PRESETS = {
  "Hogwarts Gold": {
    speed: 0.36,
    iterations: 12,
    scale: 2.5,
    dotFactor: 0.32,
    dotMultiplier: 0.42,
    vOffset: 5.4,
    intensityFactor: 0.12,
    expFactor: 1.85,
    noiseIntensity: 0.55,
    redFactor: 1.45,
    greenFactor: 0.92,
    blueFactor: -0.25,
    colorShift: 0.3,
    logoInteractStrength: 0.55,
  },
  "Gryffindor Ember": {
    speed: 0.44,
    iterations: 11,
    scale: 2.2,
    dotFactor: 0.22,
    dotMultiplier: 0.52,
    vOffset: 5.8,
    intensityFactor: 0.14,
    expFactor: 1.4,
    noiseIntensity: 0.62,
    redFactor: 1.85,
    greenFactor: 0.28,
    blueFactor: -0.4,
    colorShift: 0.25,
    logoInteractStrength: 0.58,
  },
  "Slytherin Mercury": {
    speed: 0.35,
    iterations: 12,
    scale: 1.55,
    dotFactor: 0.05,
    dotMultiplier: 0.64,
    vOffset: 0.4,
    intensityFactor: 0.08,
    expFactor: 3.1,
    noiseIntensity: 0.5,
    redFactor: -1.1,
    greenFactor: 1.25,
    blueFactor: 0.55,
    colorShift: 0.22,
    logoInteractStrength: 0.44,
  },
  "Ravenclaw Ink": {
    speed: 0.42,
    iterations: 11,
    scale: 2.45,
    dotFactor: 0.08,
    dotMultiplier: 0.58,
    vOffset: 1.2,
    intensityFactor: 0.24,
    expFactor: 0.7,
    noiseIntensity: 0.52,
    redFactor: -0.1,
    greenFactor: 0.35,
    blueFactor: 1.75,
    colorShift: 0.15,
    logoInteractStrength: 0.42,
  },
  "Sorcerer's Chrome": {
    speed: 0.4,
    iterations: 12,
    scale: 3.12,
    dotFactor: 0.04,
    dotMultiplier: 0.21,
    vOffset: 5.1,
    intensityFactor: 0.07,
    expFactor: 0.2,
    noiseIntensity: 0.45,
    redFactor: 1.1,
    greenFactor: 0.7,
    blueFactor: 0.9,
    colorShift: 0.9,
    logoInteractStrength: 0.4,
  },
};

const VERTEX_SHADER_SOURCE = `
attribute vec2 aVertexPosition;
void main() {
  gl_Position = vec4(aVertexPosition, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SOURCE = `
precision mediump float;

uniform vec2 u_resolution;
uniform float u_time;
uniform float u_speed;
uniform float u_iterations;
uniform float u_scale;
uniform float u_dotFactor;
uniform float u_vOffset;
uniform float u_intensityFactor;
uniform float u_expFactor;
uniform vec3 u_colorFactors;
uniform float u_colorShift;
uniform float u_dotMultiplier;
uniform float u_noiseIntensity;

uniform sampler2D u_logoTexture;
uniform float u_logoOpacity;
uniform float u_logoScale;
uniform float u_logoAspectRatio;
uniform float u_logoInteractStrength;
uniform int u_logoBlendMode;

float random(vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

float detectEdges(vec2 uv, float threshold) {
  float dx = 1.0 / u_resolution.x;
  float dy = 1.0 / u_resolution.y;
  vec4 center = texture2D(u_logoTexture, uv);
  vec4 left = texture2D(u_logoTexture, uv - vec2(dx, 0.0));
  vec4 right = texture2D(u_logoTexture, uv + vec2(dx, 0.0));
  vec4 top = texture2D(u_logoTexture, uv - vec2(0.0, dy));
  vec4 bottom = texture2D(u_logoTexture, uv + vec2(0.0, dy));
  float diff = length(center - left) + length(center - right) + length(center - top) + length(center - bottom);
  return smoothstep(0.0, threshold, diff);
}

vec4 liquidMetalEffect(vec4 color, float edge) {
  float highlight = pow(0.5 + 0.5 * sin(edge * 6.0), 8.0) * edge;
  return clamp(vec4(color.r + highlight * 0.4, color.g + highlight * 0.3, color.b + highlight * 0.5, color.a), 0.0, 1.0);
}

void main() {
  vec2 r = u_resolution;
  vec2 FC = gl_FragCoord.xy;
  float time = u_time * u_speed;
  vec2 uv = FC.xy / r;
  vec2 logoUV = (uv - 0.5) / u_logoScale + 0.5;
  logoUV.y = 1.0 - logoUV.y;

  vec4 logoColor = texture2D(u_logoTexture, logoUV);
  float logoAlpha = logoColor.a;
  bool insideLogo = logoAlpha > 0.1;

  if (!insideLogo || logoUV.x < 0.0 || logoUV.x > 1.0 || logoUV.y < 0.0 || logoUV.y > 1.0) {
    discard;
  }

  float edge = detectEdges(logoUV, 0.2) * u_logoInteractStrength;
  vec2 p = (FC.xy * 2.0 - r) / r.y;
  vec2 l = vec2(0.0);
  float dotP = dot(p, p);
  l.x += abs(u_dotFactor - dotP) * u_dotMultiplier;

  float edgeInfluence = edge * 20.0;
  vec2 v = p * (1.0 - l.x) / u_scale;
  v += vec2(sin(edge * 10.0), cos(edge * 8.0)) * edgeInfluence;

  float flowNoise = snoise(vec3(p * 2.0, time * 0.15)) * u_noiseIntensity;
  v += vec2(flowNoise, flowNoise * 0.7);

  vec4 o = vec4(0.0);
  for (float i = 0.0; i < 14.0; i++) {
    if (i >= u_iterations) break;
    float idx = i + 1.0;
    vec2 offset = cos(v.yx * idx + vec2(0.0, idx) + time) / idx + u_vOffset;
    if (edge > 0.1) {
      offset *= 1.0 + edge * 4.0;
    }
    v += offset;
    o += (sin(vec4(v.x, v.y, v.y, v.x)) + 1.0) * abs(v.x - v.y) * u_intensityFactor;
  }

  if (u_colorShift > 0.0) {
    o = o.wxyz * u_colorShift + o * (1.0 - u_colorShift);
  }

  vec4 expPy = exp(p.y * vec4(u_colorFactors.x, u_colorFactors.y, u_colorFactors.z, 0.0));
  float expLx = exp(-u_expFactor * l.x);
  vec4 ratio = expPy * expLx / max(o, vec4(0.0001));
  vec4 exp2x = exp(clamp(2.0 * ratio, -20.0, 20.0));
  o = (exp2x - 1.0) / (exp2x + 1.0);

  vec2 noiseCoord = FC / 1.5;
  float grain = random(noiseCoord + time * 0.0004) * 0.10 - 0.05;
  o = clamp(liquidMetalEffect(o + vec4(grain), edge), 0.0, 1.0);

  vec4 finalColor = mix(o, vec4(mix(o.rgb, logoColor.rgb, 0.42), logoAlpha), 0.48);
  float edgeHighlight = pow(edge * 1.2, 4.0);
  finalColor.rgb += edgeHighlight * vec3(0.84, 0.72, 0.42);
  finalColor.a = min(logoAlpha + 0.15, 1.0);
  gl_FragColor = clamp(finalColor, 0.0, 1.0);
}
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * Viewport-aware WebGL liquid-metal heraldic crest pausing when offscreen or paused.
 */
export default function LiquidLogo({
  src = "/assets/hogwarts-crest.svg",
  alt = "Hogwarts School heraldic crest",
  preset = "Hogwarts Gold",
  size = 64,
  paused = false,
  className = "",
}) {
  const { ref: canvasRef, inView } = useViewportActive({ rootMargin: "120px" });
  const presetRef = useRef(LIQUID_LOGO_PRESETS[preset] || LIQUID_LOGO_PRESETS["Hogwarts Gold"]);
  const pausedRef = useRef(paused);
  const inViewRef = useRef(inView);
  const controlsRef = useRef(null);
  const [fallback, setFallback] = useState(false);

  presetRef.current = LIQUID_LOGO_PRESETS[preset] || LIQUID_LOGO_PRESETS["Hogwarts Gold"];
  pausedRef.current = paused;
  inViewRef.current = inView;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const gl = canvas.getContext("webgl", {
      antialias: true,
      alpha: true,
      premultipliedAlpha: false,
      powerPreference: "high-performance",
    });
    if (!gl) {
      setFallback(true);
      return undefined;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);
    if (!vs || !fs) {
      setFallback(true);
      return undefined;
    }

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFallback(true);
      return undefined;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const pixelSize = Math.max(64, Math.round(size * dpr));
    canvas.width = pixelSize;
    canvas.height = pixelSize;
    gl.viewport(0, 0, pixelSize, pixelSize);

    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, 1, 1, 1, -1, -1, 1, -1]),
      gl.STATIC_DRAW,
    );

    const vertexPosLoc = gl.getAttribLocation(program, "aVertexPosition");
    const u = {
      resolution: gl.getUniformLocation(program, "u_resolution"),
      time: gl.getUniformLocation(program, "u_time"),
      speed: gl.getUniformLocation(program, "u_speed"),
      iterations: gl.getUniformLocation(program, "u_iterations"),
      scale: gl.getUniformLocation(program, "u_scale"),
      dotFactor: gl.getUniformLocation(program, "u_dotFactor"),
      vOffset: gl.getUniformLocation(program, "u_vOffset"),
      intensityFactor: gl.getUniformLocation(program, "u_intensityFactor"),
      expFactor: gl.getUniformLocation(program, "u_expFactor"),
      colorFactors: gl.getUniformLocation(program, "u_colorFactors"),
      colorShift: gl.getUniformLocation(program, "u_colorShift"),
      dotMultiplier: gl.getUniformLocation(program, "u_dotMultiplier"),
      noiseIntensity: gl.getUniformLocation(program, "u_noiseIntensity"),
      logoTexture: gl.getUniformLocation(program, "u_logoTexture"),
      logoOpacity: gl.getUniformLocation(program, "u_logoOpacity"),
      logoScale: gl.getUniformLocation(program, "u_logoScale"),
      logoAspectRatio: gl.getUniformLocation(program, "u_logoAspectRatio"),
      logoInteractStrength: gl.getUniformLocation(program, "u_logoInteractStrength"),
      logoBlendMode: gl.getUniformLocation(program, "u_logoBlendMode"),
    };

    const texture = gl.createTexture();
    let textureReady = false;
    let aspectRatio = 1.0;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;
    const onMotionChange = (event) => {
      reducedMotion = event.matches;
      if (!reducedMotion && !pausedRef.current && inViewRef.current) startLoop();
    };
    motionQuery.addEventListener("change", onMotionChange);

    let rafId = 0;
    let lastNow = performance.now();
    let elapsedSeconds = 1.4;
    let cancelled = false;

    function drawFrame(t) {
      if (!textureReady || cancelled) return;
      const cfg = presetRef.current;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(program);

      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.vertexAttribPointer(vertexPosLoc, 2, gl.FLOAT, false, 0, 0);
      gl.enableVertexAttribArray(vertexPosLoc);

      gl.uniform2f(u.resolution, pixelSize, pixelSize);
      gl.uniform1f(u.time, t);
      gl.uniform1f(u.speed, cfg.speed);
      gl.uniform1f(u.iterations, cfg.iterations);
      gl.uniform1f(u.scale, cfg.scale);
      gl.uniform1f(u.dotFactor, cfg.dotFactor);
      gl.uniform1f(u.vOffset, cfg.vOffset);
      gl.uniform1f(u.intensityFactor, cfg.intensityFactor);
      gl.uniform1f(u.expFactor, cfg.expFactor);
      gl.uniform3f(u.colorFactors, cfg.redFactor, cfg.greenFactor, cfg.blueFactor);
      gl.uniform1f(u.colorShift, cfg.colorShift);
      gl.uniform1f(u.dotMultiplier, cfg.dotMultiplier);
      gl.uniform1f(u.noiseIntensity, cfg.noiseIntensity);
      gl.uniform1f(u.logoOpacity, 0.94);
      gl.uniform1f(u.logoScale, 1.0);
      gl.uniform1f(u.logoAspectRatio, aspectRatio);
      gl.uniform1f(u.logoInteractStrength, cfg.logoInteractStrength);
      gl.uniform1i(u.logoBlendMode, 0);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(u.logoTexture, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    const tick = (now) => {
      if (cancelled || reducedMotion || pausedRef.current || !inViewRef.current) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;
      elapsedSeconds += dt;
      drawFrame(elapsedSeconds);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId && !cancelled && textureReady && !reducedMotion && !pausedRef.current && inViewRef.current) {
        lastNow = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    controlsRef.current = {
      repaint: () => {
        drawFrame(elapsedSeconds);
        startLoop();
      },
    };

    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      if (cancelled) return;
      aspectRatio = (image.naturalWidth || image.width || 1) / (image.naturalHeight || image.height || 1);
      const tempCanvas = document.createElement("canvas");
      tempCanvas.width = pixelSize;
      tempCanvas.height = pixelSize;
      const ctx = tempCanvas.getContext("2d");
      if (!ctx) return;

      const drawScale = 0.88;
      let targetW = pixelSize * drawScale;
      let targetH = targetW / aspectRatio;
      if (targetH > pixelSize * drawScale) {
        targetH = pixelSize * drawScale;
        targetW = targetH * aspectRatio;
      }
      ctx.clearRect(0, 0, pixelSize, pixelSize);
      ctx.drawImage(image, (pixelSize - targetW) / 2, (pixelSize - targetH) / 2, targetW, targetH);

      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tempCanvas);
      textureReady = true;
      drawFrame(elapsedSeconds);
      startLoop();
    };
    image.onerror = () => setFallback(true);
    image.src = src;

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      motionQuery.removeEventListener("change", onMotionChange);
      controlsRef.current = null;
      gl.deleteTexture(texture);
      gl.deleteBuffer(positionBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [canvasRef, src, size]);

  useEffect(() => {
    controlsRef.current?.repaint();
  }, [preset, paused, inView]);

  if (fallback) {
    return (
      <img
        src={src}
        alt={alt}
        width={size}
        height={size}
        className={`liquid-logo-fallback ${className}`.trim()}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={alt}
      data-symbiote-ignore="true"
      className={`liquid-logo-canvas ${className}`.trim()}
      style={{ width: `${size}px`, height: `${size}px` }}
    />
  );
}
