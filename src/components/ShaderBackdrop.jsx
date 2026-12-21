import { useEffect, useRef, useState } from "react";
import { useViewportActive } from "../utils/useInView.js";
import CanvasErrorBoundary from "./CanvasErrorBoundary.jsx";

export const SHADER_PRESETS = {
  "Astronomy Tower": {
    color1: [0.06, 0.09, 0.16],
    color2: [0.13, 0.25, 0.42],
    color3: [0.83, 0.65, 0.16],
    light1: [0.95, 0.94, 0.91],
    light2: [0.87, 0.88, 0.93],
    light3: [0.89, 0.81, 0.67],
    speed: 0.24,
    density: 1.4,
  },
  "Black Lake Dusk": {
    color1: [0.04, 0.09, 0.07],
    color2: [0.1, 0.32, 0.22],
    color3: [0.58, 0.72, 0.68],
    light1: [0.95, 0.95, 0.91],
    light2: [0.86, 0.91, 0.87],
    light3: [0.82, 0.85, 0.79],
    speed: 0.26,
    density: 1.6,
  },
  "Gryffindor Hearth": {
    color1: [0.11, 0.04, 0.04],
    color2: [0.46, 0.06, 0.06],
    color3: [0.83, 0.65, 0.16],
    light1: [0.97, 0.95, 0.90],
    light2: [0.94, 0.88, 0.80],
    light3: [0.91, 0.77, 0.60],
    speed: 0.28,
    density: 1.5,
  },
  "Highland Parchment": {
    color1: [0.11, 0.09, 0.07],
    color2: [0.27, 0.23, 0.18],
    color3: [0.88, 0.7, 0.22],
    light1: [0.97, 0.95, 0.90],
    light2: [0.93, 0.89, 0.79],
    light3: [0.91, 0.80, 0.56],
    speed: 0.22,
    density: 1.3,
  },
};

const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision mediump float;
varying vec2 v_uv;
uniform float u_time;
uniform float u_density;
uniform vec3 u_c1;
uniform vec3 u_c2;
uniform vec3 u_c3;

float wave(vec2 p, float t) {
  float v = sin(p.x * 2.4 + t * 0.9) * cos(p.y * 2.1 - t * 0.7);
  v += 0.55 * sin((p.x + p.y) * 3.8 - t * 1.15);
  v += 0.35 * cos((p.x * 1.7 - p.y * 2.9) + t * 0.6);
  return v * 0.5 + 0.5;
}

void main() {
  vec2 uv = v_uv;
  float n1 = wave(uv * u_density, u_time);
  float n2 = wave((uv + vec2(0.35, -0.22)) * (u_density * 1.35), -u_time * 0.85);
  vec3 col = mix(u_c1, u_c2, smoothstep(0.18, 0.82, n1));
  float rim = smoothstep(0.58, 0.95, n2 * 0.85 + uv.x * 0.22);
  col = mix(col, u_c3, rim * 0.42);
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  col += (grain - 0.5) * 0.018;
  gl_FragColor = vec4(col, 1.0);
}
`;

function ShaderCanvas({ activePreset, useDarkColors, reducedMotion, inView }) {
  const canvasRef = useRef(null);
  const configRef = useRef({ activePreset, useDarkColors, inView });
  const paintRef = useRef(null);
  configRef.current = { activePreset, useDarkColors, inView };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
    if (!gl) return undefined;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const posLoc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, "u_time");
    const uDensity = gl.getUniformLocation(prog, "u_density");
    const uC1 = gl.getUniformLocation(prog, "u_c1");
    const uC2 = gl.getUniformLocation(prog, "u_c2");
    const uC3 = gl.getUniformLocation(prog, "u_c3");

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      // Smooth gradient backdrops need at most 1.15x pixel scale, saving >60% fragment cost
      const scale = Math.min(window.devicePixelRatio || 1, 1.15);
      const w = Math.max(1, Math.floor(rect.width * scale));
      const h = Math.max(1, Math.floor(rect.height * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };

    resize();
    let resizeObs = null;
    if (typeof ResizeObserver === "function") {
      resizeObs = new ResizeObserver(resize);
      resizeObs.observe(canvas);
    } else {
      window.addEventListener("resize", resize);
    }

    let phase = 1.5;
    let lastNow = performance.now();
    let rafId = 0;

    const paintOnce = (dt = 0) => {
      const { activePreset: p, useDarkColors: dark } = configRef.current;
      if (!reducedMotion) phase += dt * p.speed;
      gl.uniform1f(uTime, reducedMotion ? 1.5 : phase);
      gl.uniform1f(uDensity, p.density);
      gl.uniform3fv(uC1, dark ? p.color1 : p.light1);
      gl.uniform3fv(uC2, dark ? p.color2 : p.light2);
      gl.uniform3fv(uC3, dark ? p.color3 : p.light3);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    paintRef.current = paintOnce;

    const draw = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;
      if (configRef.current.inView) {
        paintOnce(dt);
        if (!reducedMotion) {
          rafId = window.requestAnimationFrame(draw);
        }
      } else {
        rafId = 0;
      }
    };

    paintOnce(0);
    if (!reducedMotion && configRef.current.inView) {
      rafId = window.requestAnimationFrame(draw);
    }

    paintRef.current.resume = () => {
      if (!reducedMotion && !rafId) {
        lastNow = performance.now();
        rafId = window.requestAnimationFrame(draw);
      }
    };

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeObs) resizeObs.disconnect();
      else window.removeEventListener("resize", resize);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      paintRef.current = null;
    };
  }, [reducedMotion]);

  useEffect(() => {
    paintRef.current?.(0);
    if (inView && !reducedMotion) {
      paintRef.current?.resume?.();
    }
  }, [activePreset, useDarkColors, inView, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
      aria-hidden="true"
    />
  );
}

/**
 * Viewport-aware pure WebGL atmosphere shader pausing rAF automatically when offscreen.
 */
export default function ShaderBackdrop({
  preset = "Gryffindor Hearth",
  tone = "auto",
  className = "",
  label = "Animated Hogwarts Highland shader sky backdrop",
}) {
  const { ref: hostRef, inView } = useViewportActive({ rootMargin: "120px" });
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );
  const [isDark, setIsDark] = useState(() =>
    typeof document !== "undefined" && document.documentElement.dataset.theme === "dark",
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotion = (e) => setReducedMotion(e.matches);
    mq.addEventListener("change", onMotion);

    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.dataset.theme === "dark");
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => {
      mq.removeEventListener("change", onMotion);
      observer.disconnect();
    };
  }, []);

  const activePreset = SHADER_PRESETS[preset] || SHADER_PRESETS["Gryffindor Hearth"];
  const useDarkColors = tone === "dark" ? true : tone === "light" ? false : isDark;

  return (
    <div
      ref={hostRef}
      className={`shader-backdrop ${className}`.trim()}
      role="img"
      aria-label={label}
      data-symbiote-ignore="true"
    >
      <CanvasErrorBoundary fallback={<div className="shader-backdrop__fallback" aria-hidden="true" />}>
        <ShaderCanvas
          activePreset={activePreset}
          useDarkColors={useDarkColors}
          reducedMotion={reducedMotion}
          inView={inView}
        />
      </CanvasErrorBoundary>
    </div>
  );
}
