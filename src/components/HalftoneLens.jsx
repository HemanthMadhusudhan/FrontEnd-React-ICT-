import { useEffect, useRef, useState } from "react";

/**
 * HTML5 2D Canvas halftone dot-matrix print with an organic wavy orange-rimmed
 * circular spotlight lens that tracks the pointer to reveal the full-color photo.
 */
export default function HalftoneLens({ src, alt }) {
  const hostRef = useRef(null);
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: 0.52, y: 0.44, tx: 0.52, ty: 0.44, inside: false });
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || inView) return undefined;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "350px 0px" },
    );
    io.observe(host);
    return () => io.disconnect();
  }, [inView]);

  useEffect(() => {
    if (!inView) return undefined;
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let cancelled = false;
    let rafId = 0;
    let width = 640;
    let height = 640;
    let dots = [];

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.src = src;

    const buildGrid = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(300, Math.round(rect.width));
      height = Math.max(320, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!img.complete || !img.naturalWidth) return;

      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const oCtx = off.getContext("2d");
      if (!oCtx) return;

      // Object-fit: cover sampling
      const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      oCtx.drawImage(img, (width - dw) / 2, (height - dh) / 2, dw, dh);

      const data = oCtx.getImageData(0, 0, width, height).data;
      const step = width < 520 ? 11 : 10;
      dots = [];
      for (let y = step / 2; y < height; y += step) {
        for (let x = step / 2; x < width; x += step) {
          const idx = (Math.floor(y) * width + Math.floor(x)) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          if (lum > 0.08) {
            dots.push({ x, y, r: (lum * step) * 0.54, bright: lum > 0.62 });
          }
        }
      }
    };

    const drawLensPath = (cx, cy, baseR, time) => {
      const steps = 48;
      ctx.beginPath();
      for (let i = 0; i <= steps; i += 1) {
        const a = (i / steps) * Math.PI * 2;
        const wobble =
          Math.sin(a * 6 + time * 1.4) * 8 +
          Math.cos(a * 3 - time * 1.1) * 5;
        const rad = baseR + wobble;
        const px = cx + Math.cos(a) * rad;
        const py = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    const render = (now) => {
      if (cancelled) return;
      const p = pointerRef.current;
      const t = now * 0.001;

      if (!p.inside) {
        p.tx = 0.52 + Math.sin(t * 0.55) * 0.18;
        p.ty = 0.42 + Math.cos(t * 0.48) * 0.16;
      }
      p.x += (p.tx - p.x) * 0.1;
      p.y += (p.ty - p.y) * 0.1;

      ctx.fillStyle = "#161615";
      ctx.fillRect(0, 0, width, height);

      // Halftone cream + electric cobalt dot field
      ctx.fillStyle = "#fffee2";
      for (let i = 0; i < dots.length; i += 1) {
        const d = dots[i];
        if (!d.bright) continue;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(46, 100, 248, 0.72)";
      for (let i = 0; i < dots.length; i += 1) {
        const d = dots[i];
        if (d.bright) continue;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }

      if (img.complete && img.naturalWidth) {
        const cx = p.x * width;
        const cy = p.y * height;
        const baseR = Math.min(width, height) * 0.24;

        ctx.save();
        drawLensPath(cx, cy, baseR, t);
        ctx.clip();

        const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        ctx.drawImage(img, (width - dw) / 2, (height - dh) / 2, dw, dh);
        ctx.restore();

        // Crisp orange scalloped rim ring matching Bushkoppies lens
        ctx.save();
        drawLensPath(cx, cy, baseR, t);
        ctx.strokeStyle = "#f96d3d";
        ctx.lineWidth = 4;
        ctx.shadowColor = "rgba(249, 109, 61, 0.55)";
        ctx.shadowBlur = 12;
        ctx.stroke();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    img.onload = () => {
      if (!cancelled) buildGrid();
    };

    const obs = new ResizeObserver(() => buildGrid());
    obs.observe(host);

    const onMove = (e) => {
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerRef.current.inside = true;
      pointerRef.current.tx = (e.clientX - rect.left) / rect.width;
      pointerRef.current.ty = (e.clientY - rect.top) / rect.height;
    };
    const onLeave = () => {
      pointerRef.current.inside = false;
    };

    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    rafId = window.requestAnimationFrame(render);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      obs.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [src, inView]);

  return (
    <div ref={hostRef} className="bk-lens-stage" role="img" aria-label={alt}>
      <canvas ref={canvasRef} className="bk-lens-canvas" />
      <span className="bk-lens-hint">MOVE TO LOOK THROUGH THE PRINT — TAP TO EXPLORE</span>
    </div>
  );
}
