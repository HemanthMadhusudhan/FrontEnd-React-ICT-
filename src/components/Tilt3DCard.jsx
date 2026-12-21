import { useEffect, useRef, useState } from "react";

/**
 * Interactive CSS 3D perspective card with rAF-throttled pointer-tracked tilt.
 * Automatically disables motion tilt when prefers-reduced-motion is active or on coarse pointers.
 */
export default function Tilt3DCard({
  as: Tag = "article",
  className = "",
  accentColor = "",
  maxTilt = 7,
  children,
  ...rest
}) {
  const cardRef = useRef(null);
  const rafRef = useRef(0);
  const pendingCoords = useRef(null);
  const [motionOk, setMotionOk] = useState(() => {
    if (typeof window === "undefined") return false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    return !reduced && finePointer;
  });

  useEffect(() => {
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqPointer = window.matchMedia("(pointer: fine)");
    const sync = () => setMotionOk(!mqMotion.matches && mqPointer.matches);
    mqMotion.addEventListener("change", sync);
    mqPointer.addEventListener("change", sync);
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      mqMotion.removeEventListener("change", sync);
      mqPointer.removeEventListener("change", sync);
    };
  }, []);

  const handlePointerMove = (event) => {
    if (!motionOk || !cardRef.current) return;
    pendingCoords.current = { x: event.clientX, y: event.clientY };
    if (rafRef.current) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = 0;
      const el = cardRef.current;
      const coords = pendingCoords.current;
      if (!el || !coords) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (coords.x - rect.left) / rect.width;
      const ny = (coords.y - rect.top) / rect.height;
      el.style.setProperty("--rx", `${((0.5 - ny) * maxTilt).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${((nx - 0.5) * maxTilt).toFixed(2)}deg`);
      el.style.setProperty("--mx", `${(nx * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(ny * 100).toFixed(1)}%`);
    });
  };

  const handlePointerLeave = () => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    pendingCoords.current = null;
    if (!cardRef.current) return;
    cardRef.current.style.setProperty("--rx", "0deg");
    cardRef.current.style.setProperty("--ry", "0deg");
    cardRef.current.style.setProperty("--mx", "50%");
    cardRef.current.style.setProperty("--my", "50%");
  };

  const mergedStyle = accentColor
    ? { "--card-accent": accentColor, ...(rest.style || {}) }
    : rest.style;

  return (
    <Tag
      ref={cardRef}
      {...rest}
      style={mergedStyle}
      className={`tilt-3d-card ${className}`.trim()}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="tilt-3d-card__glint" aria-hidden="true" />
      {children}
    </Tag>
  );
}
