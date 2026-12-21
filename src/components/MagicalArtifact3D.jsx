import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  getBrassTextures,
  getStoneTextures,
  getWoodTextures,
} from "../utils/proceduralMaterials.js";
import { useViewportActive } from "../utils/useInView.js";
import CanvasErrorBoundary from "./CanvasErrorBoundary.jsx";
import StudioEnvironment from "./StudioEnvironment.jsx";

function ArtifactInvalidator({ variant, paused, invalidateRef }) {
  const { invalidate } = useThree();
  invalidateRef.current = invalidate;
  useEffect(() => {
    invalidate();
  }, [variant, paused, invalidate]);
  return null;
}

function ArtifactGeometry({ variant = "emblem", paused, reducedMotion, dragRotation }) {
  const groupRef = useRef(null);
  const ringRef = useRef(null);
  const ringInnerRef = useRef(null);

  const brassTex = useMemo(() => getBrassTextures(4, 1), []);
  const woodTex = useMemo(() => getWoodTextures(), []);
  const stoneTex = useMemo(() => getStoneTextures(2, 1), []);

  const cupProfileGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -0.78),
      new THREE.Vector2(0.48, -0.78),
      new THREE.Vector2(0.48, -0.7),
      new THREE.Vector2(0.4, -0.66),
      new THREE.Vector2(0.32, -0.58),
      new THREE.Vector2(0.14, -0.44),
      new THREE.Vector2(0.1, -0.18),
      new THREE.Vector2(0.16, -0.06),
      new THREE.Vector2(0.12, 0.05),
      new THREE.Vector2(0.28, 0.14),
      new THREE.Vector2(0.52, 0.42),
      new THREE.Vector2(0.66, 0.78),
      new THREE.Vector2(0.62, 0.8),
      new THREE.Vector2(0.46, 0.44),
      new THREE.Vector2(0.2, 0.18),
      new THREE.Vector2(0.0, 0.15),
    ];
    return new THREE.LatheGeometry(pts, 36);
  }, []);

  const elderWandGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -1.2),
      new THREE.Vector2(0.078, -1.16),
      new THREE.Vector2(0.095, -1.04),
      new THREE.Vector2(0.065, -0.92),
      new THREE.Vector2(0.092, -0.78),
      new THREE.Vector2(0.06, -0.65),
      new THREE.Vector2(0.086, -0.5),
      new THREE.Vector2(0.054, -0.36),
      new THREE.Vector2(0.078, -0.2),
      new THREE.Vector2(0.048, -0.06),
      new THREE.Vector2(0.068, 0.12),
      new THREE.Vector2(0.042, 0.28),
      new THREE.Vector2(0.056, 0.48),
      new THREE.Vector2(0.036, 0.7),
      new THREE.Vector2(0.025, 0.96),
      new THREE.Vector2(0.015, 1.18),
      new THREE.Vector2(0.0, 1.22),
    ];
    return new THREE.LatheGeometry(pts, 24);
  }, []);

  useEffect(() => {
    return () => {
      cupProfileGeo.dispose();
      elderWandGeo.dispose();
    };
  }, [cupProfileGeo, elderWandGeo]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const animate = !paused && !reducedMotion;
    if (groupRef.current) {
      if (animate) {
        groupRef.current.rotation.y += dt * 0.36;
      }
      groupRef.current.rotation.x += (dragRotation.current.x - groupRef.current.rotation.x) * 0.12;
      groupRef.current.rotation.z += (dragRotation.current.z - groupRef.current.rotation.z) * 0.12;
    }
    if (animate && ringRef.current) {
      ringRef.current.rotation.z -= dt * 0.3;
    }
    if (animate && ringInnerRef.current) {
      ringInnerRef.current.rotation.x += dt * 0.25;
    }
  });

  if (variant === "cup") {
    return (
      <group ref={groupRef}>
        <mesh geometry={cupProfileGeo}>
          <meshPhysicalMaterial color="#38bdf8" metalness={0.18} roughness={0.12} clearcoat={1} emissive="#0369a1" emissiveIntensity={0.35} />
        </mesh>
        <mesh position={[0, 0.79, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.64, 0.032, 14, 44]} />
          <meshStandardMaterial map={brassTex.map} bumpMap={brassTex.bumpMap} color="#e0b63a" metalness={0.9} roughness={0.18} />
        </mesh>
        <mesh position={[0, -0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.17, 0.025, 12, 28]} />
          <meshStandardMaterial color="#e0b63a" metalness={0.9} roughness={0.18} />
        </mesh>
        <mesh position={[-0.6, 0.44, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.24, 0.028, 12, 28, Math.PI]} />
          <meshStandardMaterial color="#e0b63a" metalness={0.9} roughness={0.18} />
        </mesh>
        <mesh position={[0.6, 0.44, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <torusGeometry args={[0.24, 0.028, 12, 28, Math.PI]} />
          <meshStandardMaterial color="#e0b63a" metalness={0.9} roughness={0.18} />
        </mesh>
        <mesh position={[0, -0.84, 0]}>
          <cylinderGeometry args={[0.52, 0.58, 0.14, 28]} />
          <meshStandardMaterial map={stoneTex.map} color="#26211d" roughness={0.58} metalness={0.25} />
        </mesh>
        <mesh ref={ringRef} rotation={[Math.PI / 2.25, 0, 0]}>
          <torusGeometry args={[1.22, 0.028, 16, 72]} />
          <meshStandardMaterial map={brassTex.map} bumpMap={brassTex.bumpMap} color="#e0bc5b" metalness={0.88} roughness={0.2} />
        </mesh>
      </group>
    );
  }

  if (variant === "wand") {
    return (
      <group ref={groupRef}>
        <group rotation={[0.14, 0, -Math.PI / 5]}>
          <mesh geometry={elderWandGeo}>
            <meshStandardMaterial map={woodTex.map} bumpMap={woodTex.bumpMap} bumpScale={0.025} color="#63462c" roughness={0.48} metalness={0.12} />
          </mesh>
          {[-0.65, -0.06, 0.7].map((yPos, idx) => (
            <mesh key={idx} position={[0, yPos, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.052 - idx * 0.008, 0.008, 8, 22]} />
              <meshStandardMaterial color="#d3a625" metalness={0.9} roughness={0.18} />
            </mesh>
          ))}
          <mesh position={[0, 1.24, 0]}>
            <octahedronGeometry args={[0.075, 1]} />
            <meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={1.6} />
          </mesh>
        </group>
        <mesh ref={ringRef} rotation={[Math.PI / 6, 0.2, 0]}>
          <torusGeometry args={[1.24, 0.032, 16, 64]} />
          <meshStandardMaterial map={brassTex.map} bumpMap={brassTex.bumpMap} color="#d3a625" metalness={0.88} roughness={0.18} />
        </mesh>
        <mesh ref={ringInnerRef} rotation={[-Math.PI / 3, 0, 0]}>
          <torusGeometry args={[0.96, 0.024, 14, 56]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.18} />
        </mesh>
      </group>
    );
  }

  if (variant === "compass") {
    return (
      <group ref={groupRef}>
        <mesh>
          <octahedronGeometry args={[0.52, 0]} />
          <meshPhysicalMaterial color="#ae0001" metalness={0.2} roughness={0.08} clearcoat={1} emissive="#740001" emissiveIntensity={0.35} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.72, 0.04, 16, 56]} />
          <meshStandardMaterial map={brassTex.map} bumpMap={brassTex.bumpMap} color="#d3a625" metalness={0.9} roughness={0.18} />
        </mesh>
        <mesh ref={ringRef} rotation={[Math.PI / 3, 0.25, 0]}>
          <torusGeometry args={[1.26, 0.042, 18, 64]} />
          <meshStandardMaterial map={brassTex.map} bumpMap={brassTex.bumpMap} color="#d3a625" metalness={0.88} roughness={0.2} />
        </mesh>
        <mesh ref={ringInnerRef} rotation={[-Math.PI / 3, -0.35, 0]}>
          <torusGeometry args={[0.98, 0.032, 16, 56]} />
          <meshStandardMaterial color="#1f6f43" metalness={0.78} roughness={0.2} />
        </mesh>
      </group>
    );
  }

  return (
    <group ref={groupRef}>
      <mesh>
        <icosahedronGeometry args={[0.64, 0]} />
        <meshPhysicalMaterial color="#e5b83b" metalness={0.55} roughness={0.12} clearcoat={1} emissive="#7c5b10" emissiveIntensity={0.28} />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2.6, 0.2, 0]}>
        <torusGeometry args={[1.28, 0.042, 18, 72]} />
        <meshStandardMaterial color="#991b1b" metalness={0.7} roughness={0.22} />
      </mesh>
      <mesh ref={ringInnerRef} rotation={[-Math.PI / 3.2, 0.4, 0]}>
        <torusGeometry args={[1.0, 0.034, 16, 64]} />
        <meshStandardMaterial map={brassTex.map} bumpMap={brassTex.bumpMap} color="#3b82f6" metalness={0.76} roughness={0.2} />
      </mesh>
    </group>
  );
}

/**
 * Viewport-aware interactive R3F sculpted relic stage with immediate pointer-drag invalidation.
 */
export default function MagicalArtifact3D({
  variant = "emblem",
  label = "Interactive 3D Hogwarts artifact. Drag to inspect.",
  caption = "Drag to inspect in 3D",
}) {
  const { ref: boxRef, inView } = useViewportActive({ rootMargin: "120px" });
  const dragRotation = useRef({ x: 0.14, z: 0 });
  const invalidateRef = useRef(null);
  const dragging = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = (event) => setReducedMotion(event.matches);
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const onDown = (event) => {
    dragging.current = true;
    lastPos.current = { x: event.clientX, y: event.clientY };
  };

  const onMove = (event) => {
    if (!dragging.current) return;
    const dx = event.clientX - lastPos.current.x;
    const dy = event.clientY - lastPos.current.y;
    lastPos.current = { x: event.clientX, y: event.clientY };
    dragRotation.current.z += dx * 0.008;
    dragRotation.current.x = Math.max(-0.8, Math.min(0.8, dragRotation.current.x + dy * 0.008));
    invalidateRef.current?.();
  };

  const onUp = () => {
    dragging.current = false;
  };

  const loopActive = inView && !paused && !reducedMotion;

  return (
    <div
      ref={boxRef}
      className="artifact-3d-box"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerLeave={onUp}
      data-symbiote-ignore="true"
    >
      <div className="artifact-3d-box__canvas">
        <CanvasErrorBoundary
          fallback={
            <div className="campus-3d-fallback">
              <img src="/assets/hogwarts-crest.svg" alt="Hogwarts crest" width="76" height="76" />
            </div>
          }
        >
          <Canvas
            frameloop={loopActive ? "always" : "demand"}
            style={{ width: "100%", height: "100%", display: "block" }}
            camera={{ position: [0, 0.15, 4.1], fov: 40 }}
            dpr={[1, 1.5]}
            gl={{
              antialias: true,
              alpha: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.05,
              powerPreference: "high-performance",
            }}
            onCreated={({ gl }) => {
              gl.domElement.setAttribute("role", "img");
              gl.domElement.setAttribute("aria-label", label);
            }}
          >
            <ArtifactInvalidator variant={variant} paused={paused} invalidateRef={invalidateRef} />
            <StudioEnvironment intensity={1.05} />
            <hemisphereLight args={["#fff8e6", "#29231d", 0.55]} />
            <directionalLight position={[3.5, 4.5, 4]} intensity={1.7} color="#fff2d2" />
            <pointLight position={[-3, -2, 3]} intensity={1.0} color="#9ec5ff" />
            <ArtifactGeometry
              variant={variant}
              paused={paused}
              reducedMotion={reducedMotion}
              dragRotation={dragRotation}
            />
          </Canvas>
        </CanvasErrorBoundary>
      </div>
      <div className="artifact-3d-box__bar">
        <span>{caption}</span>
        <button
          type="button"
          className="artifact-3d-box__btn"
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? "Orbit" : "Freeze"}
        </button>
      </div>
    </div>
  );
}
