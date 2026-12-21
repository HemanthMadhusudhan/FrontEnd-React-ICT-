import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  getBrassTextures,
  getSlateRoofTextures,
  getStoneTextures,
} from "../utils/proceduralMaterials.js";
import { useViewportActive } from "../utils/useInView.js";
import CanvasErrorBoundary from "./CanvasErrorBoundary.jsx";
import StudioEnvironment from "./StudioEnvironment.jsx";

const HOUSE_COLORS = {
  gryffindor: { primary: "#8B0000", secondary: "#E0B63A" },
  slytherin: { primary: "#1A5230", secondary: "#C4D1DC" },
  ravenclaw: { primary: "#162A64", secondary: "#D4A154" },
  hufflepuff: { primary: "#C89512", secondary: "#F5C53A" },
};

const BARTIZANS = [
  [0.44, 0.72, 0.14],
  [-0.32, 0.64, 0.34],
  [-0.14, 0.68, -0.43],
];

const FLANK_TOWERS = [
  { pos: [-0.95, 0.12, 0.16], r: 0.28, h: 1.38, roofH: 0.74 },
  { pos: [0.92, 0.22, -0.22], r: 0.32, h: 1.56, roofH: 0.82 },
  { pos: [-0.52, -0.05, -0.74], r: 0.24, h: 1.12, roofH: 0.6 },
  { pos: [0.54, 0.04, 0.68], r: 0.25, h: 1.24, roofH: 0.64 },
];

function SceneInvalidator({ activeHouse, paused, invalidateRef }) {
  const { invalidate } = useThree();
  invalidateRef.current = invalidate;
  useEffect(() => {
    invalidate();
  }, [activeHouse, paused, invalidate]);
  return null;
}

function FloatingCandles({ paused, reducedMotion }) {
  const count = 20;
  const candlesRef = useRef(null);
  const flamesRef = useRef(null);
  const timeRef = useRef(0.6);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const candleGeo = useMemo(() => new THREE.CylinderGeometry(0.024, 0.029, 0.24, 12), []);
  const candleMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#dfc996", roughness: 0.56, metalness: 0.02 }),
    [],
  );
  const flameGeo = useMemo(() => new THREE.ConeGeometry(0.03, 0.088, 10), []);
  const flameMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#facc15",
        emissive: "#f59e0b",
        emissiveIntensity: 2.0,
        roughness: 0.2,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      candleGeo.dispose();
      candleMat.dispose();
      flameGeo.dispose();
      flameMat.dispose();
    };
  }, [candleGeo, candleMat, flameGeo, flameMat]);

  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, idx) => {
        const angle = (idx / count) * Math.PI * 2 + (idx % 3) * 0.35;
        const radius = 1.46 + (idx % 4) * 0.24;
        return {
          x: Math.cos(angle) * radius,
          y: -0.35 + (idx % 5) * 0.36,
          z: Math.sin(angle) * radius * 0.78,
          speed: 0.85 + (idx % 4) * 0.24,
          phase: idx * 0.72,
        };
      }),
    [],
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!paused && !reducedMotion) timeRef.current += dt;
    const t = paused || reducedMotion ? 0.6 : timeRef.current;
    if (!candlesRef.current || !flamesRef.current) return;
    for (let i = 0; i < count; i += 1) {
      const s = seeds[i];
      const bob = Math.sin(t * s.speed + s.phase) * 0.1;
      dummy.position.set(s.x, s.y + bob, s.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      candlesRef.current.setMatrixAt(i, dummy.matrix);

      const flicker = 0.88 + Math.sin(t * 6.5 + s.phase) * 0.16;
      dummy.position.set(s.x, s.y + bob + 0.16, s.z);
      dummy.scale.set(flicker, flicker * 1.2, flicker);
      dummy.updateMatrix();
      flamesRef.current.setMatrixAt(i, dummy.matrix);
    }
    candlesRef.current.instanceMatrix.needsUpdate = true;
    flamesRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={candlesRef} args={[candleGeo, candleMat, count]} />
      <instancedMesh ref={flamesRef} args={[flameGeo, flameMat, count]} />
    </group>
  );
}

function CastleDiorama({ activeHouse = "gryffindor", dragRotation, paused, reducedMotion }) {
  const castleRef = useRef(null);
  const snitchRef = useRef(null);
  const leftWingRef = useRef(null);
  const rightWingRef = useRef(null);
  const haloRef = useRef(null);
  const timeRef = useRef(0.7);

  const palette = HOUSE_COLORS[activeHouse] || HOUSE_COLORS.gryffindor;
  const stoneTex = useMemo(() => getStoneTextures(3, 2), []);
  const slateTex = useMemo(() => getSlateRoofTextures(4, 2), []);
  const brassTex = useMemo(() => getBrassTextures(6, 1), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const animate = !paused && !reducedMotion;
    if (animate) timeRef.current += dt;
    const t = timeRef.current;

    if (castleRef.current) {
      if (animate) {
        castleRef.current.rotation.y += dt * 0.16;
      }
      castleRef.current.rotation.x += (dragRotation.current.x - castleRef.current.rotation.x) * 0.12;
      castleRef.current.rotation.z += (dragRotation.current.z - castleRef.current.rotation.z) * 0.12;
    }

    if (snitchRef.current) {
      const orbitAngle = animate ? t * 0.72 : 0.7;
      snitchRef.current.position.set(
        Math.cos(orbitAngle) * 1.88,
        0.58 + Math.sin(orbitAngle * 2.0) * 0.22,
        Math.sin(orbitAngle) * 1.38,
      );
      snitchRef.current.rotation.y = -orbitAngle + Math.PI / 2;
    }

    if (animate && leftWingRef.current && rightWingRef.current) {
      const flap = Math.sin(t * 16.0) * 0.48;
      leftWingRef.current.rotation.z = flap + 0.24;
      rightWingRef.current.rotation.z = -flap - 0.24;
    }

    if (animate && haloRef.current) {
      haloRef.current.rotation.z -= dt * 0.22;
    }
  });

  return (
    <group ref={castleRef} position={[0, -0.45, 0]}>
      <mesh position={[0, -1.1, 0]}>
        <cylinderGeometry args={[2.02, 2.08, 0.08, 42]} />
        <meshPhysicalMaterial color="#13222e" roughness={0.14} metalness={0.35} clearcoat={1} clearcoatRoughness={0.08} />
      </mesh>

      <mesh position={[0, -0.88, 0]}>
        <cylinderGeometry args={[1.45, 1.76, 0.46, 24]} />
        <meshStandardMaterial map={stoneTex.map} bumpMap={stoneTex.bumpMap} bumpScale={0.04} color="#6b6154" roughness={0.86} />
      </mesh>
      <mesh position={[-0.75, -0.78, 0.5]} rotation={[0.1, 0.4, -0.1]}>
        <dodecahedronGeometry args={[0.42, 1]} />
        <meshStandardMaterial color="#49423a" roughness={0.9} bumpMap={stoneTex.bumpMap} bumpScale={0.04} />
      </mesh>
      <mesh position={[0.72, -0.8, -0.42]} rotation={[-0.1, -0.5, 0.1]}>
        <dodecahedronGeometry args={[0.48, 1]} />
        <meshStandardMaterial color="#49423a" roughness={0.9} bumpMap={stoneTex.bumpMap} bumpScale={0.04} />
      </mesh>

      <group position={[0.12, -0.34, 0.52]}>
        <mesh>
          <boxGeometry args={[1.22, 0.56, 0.62]} />
          <meshStandardMaterial map={stoneTex.map} bumpMap={stoneTex.bumpMap} bumpScale={0.03} color="#a39480" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.46, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[0.88, 0.42, 4]} />
          <meshStandardMaterial map={slateTex.map} bumpMap={slateTex.bumpMap} bumpScale={0.025} color="#4a5568" roughness={0.55} metalness={0.25} />
        </mesh>
        <mesh position={[0, 0.72, 0]}>
          <cylinderGeometry args={[0.07, 0.08, 0.2, 12]} />
          <meshStandardMaterial color="#c9ba9b" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.87, 0]}>
          <coneGeometry args={[0.11, 0.16, 12]} />
          <meshStandardMaterial color="#374151" roughness={0.45} metalness={0.4} />
        </mesh>
        {[-0.42, -0.21, 0, 0.21, 0.42].map((wx) => (
          <mesh key={wx} position={[wx, 0.03, 0.315]}>
            <boxGeometry args={[0.09, 0.28, 0.02]} />
            <meshStandardMaterial color={palette.secondary} emissive={palette.secondary} emissiveIntensity={1.25} roughness={0.2} />
          </mesh>
        ))}
      </group>

      <group position={[0, 0.4, -0.04]}>
        <mesh>
          <cylinderGeometry args={[0.48, 0.54, 2.08, 24]} />
          <meshStandardMaterial map={stoneTex.map} bumpMap={stoneTex.bumpMap} bumpScale={0.035} color="#a99984" roughness={0.76} />
        </mesh>
        <mesh position={[0, 0.96, 0]}>
          <cylinderGeometry args={[0.56, 0.49, 0.18, 24]} />
          <meshStandardMaterial map={stoneTex.map} bumpMap={stoneTex.bumpMap} bumpScale={0.03} color="#8e7f6d" roughness={0.72} />
        </mesh>
        <mesh position={[0, 1.54, 0]}>
          <coneGeometry args={[0.6, 1.02, 24]} />
          <meshStandardMaterial map={slateTex.map} bumpMap={slateTex.bumpMap} bumpScale={0.03} color="#434c5e" roughness={0.5} metalness={0.28} />
        </mesh>
        <mesh position={[0, 2.12, 0]}>
          <cylinderGeometry args={[0.012, 0.022, 0.22, 10]} />
          <meshStandardMaterial color="#e0b63a" metalness={0.9} roughness={0.18} />
        </mesh>

        {BARTIZANS.map(([bx, by, bz], idx) => (
          <group key={idx} position={[bx, by, bz]}>
            <mesh>
              <cylinderGeometry args={[0.11, 0.09, 0.44, 14]} />
              <meshStandardMaterial map={stoneTex.map} color="#b5a590" roughness={0.74} />
            </mesh>
            <mesh position={[0, 0.34, 0]}>
              <coneGeometry args={[0.14, 0.3, 14]} />
              <meshStandardMaterial map={slateTex.map} color="#3b4252" roughness={0.48} metalness={0.3} />
            </mesh>
          </group>
        ))}

        {[0.32, 0.62].map((wy, i) => (
          <mesh key={i} position={[0, wy, 0.495]}>
            <boxGeometry args={[0.11, 0.2, 0.03]} />
            <meshStandardMaterial color={palette.secondary} emissive={palette.secondary} emissiveIntensity={1.25} />
          </mesh>
        ))}
      </group>

      {FLANK_TOWERS.map((tower, idx) => (
        <group key={idx} position={tower.pos}>
          <mesh>
            <cylinderGeometry args={[tower.r * 0.92, tower.r, tower.h, 20]} />
            <meshStandardMaterial map={stoneTex.map} bumpMap={stoneTex.bumpMap} bumpScale={0.03} color="#9c8d7a" roughness={0.78} />
          </mesh>
          <mesh position={[0, tower.h * 0.47, 0]}>
            <cylinderGeometry args={[tower.r * 1.02, tower.r * 0.92, 0.1, 20]} />
            <meshStandardMaterial color="#837564" roughness={0.75} />
          </mesh>
          <mesh position={[0, tower.h * 0.5 + tower.roofH * 0.5, 0]}>
            <coneGeometry args={[tower.r * 1.08, tower.roofH, 20]} />
            <meshStandardMaterial map={slateTex.map} bumpMap={slateTex.bumpMap} bumpScale={0.025} color="#434c5e" roughness={0.5} metalness={0.28} />
          </mesh>
          <mesh position={[0, tower.h * 0.18, tower.r * 0.95]}>
            <boxGeometry args={[0.08, 0.2, 0.03]} />
            <meshStandardMaterial color={palette.secondary} emissive={palette.secondary} emissiveIntensity={1.15} />
          </mesh>
        </group>
      ))}

      <mesh ref={haloRef} rotation={[Math.PI / 2.25, 0.12, 0]} position={[0, -0.34, 0]}>
        <torusGeometry args={[1.74, 0.038, 18, 84]} />
        <meshStandardMaterial
          map={brassTex.map}
          bumpMap={brassTex.bumpMap}
          bumpScale={0.015}
          color={palette.secondary}
          metalness={0.86}
          roughness={0.22}
          emissive={palette.primary}
          emissiveIntensity={0.25}
        />
      </mesh>

      {/* Golden Snitch without double-pass transmission overhead */}
      <group ref={snitchRef}>
        <mesh>
          <sphereGeometry args={[0.145, 28, 28]} />
          <meshPhysicalMaterial color="#e5b83b" metalness={0.94} roughness={0.14} clearcoat={0.6} emissive="#8a6411" emissiveIntensity={0.28} />
        </mesh>
        <mesh rotation={[Math.PI / 4, 0, 0]}>
          <torusGeometry args={[0.146, 0.008, 8, 28]} />
          <meshStandardMaterial color="#854d0e" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh rotation={[-Math.PI / 4, Math.PI / 2, 0]}>
          <torusGeometry args={[0.146, 0.008, 8, 28]} />
          <meshStandardMaterial color="#854d0e" metalness={0.8} roughness={0.25} />
        </mesh>
        <group ref={leftWingRef} position={[-0.14, 0.04, 0]}>
          <mesh position={[-0.18, 0.02, 0]} rotation={[0.15, 0, 0.14]}>
            <boxGeometry args={[0.38, 0.016, 0.11]} />
            <meshStandardMaterial color="#fff8e8" metalness={0.35} roughness={0.16} transparent opacity={0.88} />
          </mesh>
        </group>
        <group ref={rightWingRef} position={[0.14, 0.04, 0]}>
          <mesh position={[0.18, 0.02, 0]} rotation={[0.15, 0, -0.14]}>
            <boxGeometry args={[0.38, 0.016, 0.11]} />
            <meshStandardMaterial color="#fff8e8" metalness={0.35} roughness={0.16} transparent opacity={0.88} />
          </mesh>
        </group>
      </group>

      <FloatingCandles paused={paused} reducedMotion={reducedMotion} />
    </group>
  );
}

/**
 * Viewport-aware @react-three/fiber Hogwarts Castle diorama: automatically pauses
 * render frames when scrolled out of view for zero offscreen GPU overhead.
 */
export default function Hero3DCastle({ activeHouse = "gryffindor" }) {
  const { ref: stageRef, inView } = useViewportActive({ rootMargin: "120px" });
  const dragRotation = useRef({ x: 0.1, z: 0 });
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
    dragRotation.current.z = Math.max(-0.4, Math.min(0.4, dragRotation.current.z + dx * 0.005));
    dragRotation.current.x = Math.max(-0.45, Math.min(0.55, dragRotation.current.x + dy * 0.005));
    invalidateRef.current?.();
  };

  const onUp = () => {
    dragging.current = false;
  };

  const loopActive = inView && !paused && !reducedMotion;

  return (
    <div
      ref={stageRef}
      className="hero-3d-stage"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerLeave={onUp}
      data-symbiote-ignore="true"
    >
      <div className="hero-3d-stage__toolbar">
        <span>Interactive 3D Castle Model · Drag to tilt</span>
        <button
          type="button"
          className="hero-3d-stage__btn"
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? "Play 3D" : "Pause 3D"}
        </button>
      </div>
      <div className="hero-3d-stage__canvas">
        <CanvasErrorBoundary
          fallback={
            <div className="campus-3d-fallback">
              <img src="/assets/hogwarts-crest.svg" alt="Hogwarts School crest" width="96" height="96" />
              <p>Interactive 3D Hogwarts Castle preview unavailable without WebGL.</p>
            </div>
          }
        >
          <Canvas
            frameloop={loopActive ? "always" : "demand"}
            style={{ width: "100%", height: "100%", display: "block" }}
            camera={{ position: [0, 0.35, 5.5], fov: 40 }}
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
              gl.domElement.setAttribute(
                "aria-label",
                "Detailed 3D Hogwarts Castle stone spires, floating candles, and Golden Snitch. Drag to tilt.",
              );
            }}
          >
            <SceneInvalidator activeHouse={activeHouse} paused={paused} invalidateRef={invalidateRef} />
            <StudioEnvironment intensity={0.9} />
            <hemisphereLight args={["#fff8e6", "#2b2520", 0.65]} />
            <directionalLight position={[4.5, 6.5, 4.5]} intensity={1.85} color="#fff1cc" />
            <pointLight position={[-3.5, 1.5, 3]} intensity={1.1} color="#ffc966" />
            <CastleDiorama
              activeHouse={activeHouse}
              dragRotation={dragRotation}
              paused={paused}
              reducedMotion={reducedMotion}
            />
          </Canvas>
        </CanvasErrorBoundary>
      </div>
    </div>
  );
}
