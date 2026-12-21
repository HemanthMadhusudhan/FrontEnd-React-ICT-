import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { getBrassTextures, getStoneTextures } from "../utils/proceduralMaterials.js";
import { useViewportActive } from "../utils/useInView.js";
import CanvasErrorBoundary from "./CanvasErrorBoundary.jsx";
import StudioEnvironment from "./StudioEnvironment.jsx";

const HOUSE_SATELLITES = [
  { id: "gryffindor", position: [1.85, 0.25, 0], color: "#B91C1C" },
  { id: "ravenclaw", position: [-1.85, -0.25, 0], color: "#1D4ED8" },
  { id: "hufflepuff", position: [0, 1.48, 0.88], color: "#EAB308" },
  { id: "slytherin", position: [0, -1.48, -0.88], color: "#15803D" },
];

function CampusInvalidator({ wireframe, paused, activeHouse, invalidateRef }) {
  const { invalidate } = useThree();
  invalidateRef.current = invalidate;
  useEffect(() => {
    invalidate();
  }, [wireframe, paused, activeHouse, invalidate]);
  return null;
}

function CelestialArmillary({ wireframe, paused, reducedMotion, dragRotation, activeHouse }) {
  const groupRef = useRef(null);
  const meridianRingRef = useRef(null);
  const eclipticRingRef = useRef(null);
  const equatorialRingRef = useRef(null);
  const coreRef = useRef(null);
  const timeRef = useRef(0);

  const brassTex = useMemo(() => getBrassTextures(6, 1), []);
  const stoneTex = useMemo(() => getStoneTextures(2, 1), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const shouldAnimate = !paused && !reducedMotion;
    if (shouldAnimate) timeRef.current += dt;

    if (groupRef.current) {
      if (shouldAnimate) {
        groupRef.current.rotation.y += dt * 0.28;
      }
      groupRef.current.rotation.x += (dragRotation.current.x - groupRef.current.rotation.x) * 0.12;
      groupRef.current.rotation.z += (dragRotation.current.z - groupRef.current.rotation.z) * 0.12;
    }
    if (shouldAnimate && meridianRingRef.current) {
      meridianRingRef.current.rotation.x += dt * 0.36;
      meridianRingRef.current.rotation.z += dt * 0.14;
    }
    if (shouldAnimate && eclipticRingRef.current) {
      eclipticRingRef.current.rotation.y -= dt * 0.48;
      eclipticRingRef.current.rotation.x += dt * 0.2;
    }
    if (shouldAnimate && equatorialRingRef.current) {
      equatorialRingRef.current.rotation.z -= dt * 0.32;
    }
    if (shouldAnimate && coreRef.current) {
      coreRef.current.scale.setScalar(1 + Math.sin(timeRef.current * 1.6) * 0.04);
    }
  });

  return (
    <group>
      <mesh position={[0, -1.78, 0]}>
        <cylinderGeometry args={[0.72, 0.88, 0.22, 28]} />
        <meshStandardMaterial map={stoneTex.map} bumpMap={stoneTex.bumpMap} bumpScale={0.025} color="#3a332d" roughness={0.62} metalness={0.2} wireframe={wireframe} />
      </mesh>
      <mesh position={[0, -1.58, 0]}>
        <cylinderGeometry args={[0.24, 0.36, 0.22, 22]} />
        <meshStandardMaterial map={brassTex.map} bumpMap={brassTex.bumpMap} bumpScale={0.02} color="#d3a625" metalness={0.88} roughness={0.22} wireframe={wireframe} />
      </mesh>

      <group ref={groupRef} position={[0, 0.06, 0]}>
        <mesh rotation={[0.18, 0, -0.22]}>
          <cylinderGeometry args={[0.025, 0.025, 3.05, 14]} />
          <meshStandardMaterial color="#e0be58" metalness={0.92} roughness={0.18} wireframe={wireframe} />
        </mesh>

        <mesh ref={coreRef}>
          <icosahedronGeometry args={[0.56, 2]} />
          <meshPhysicalMaterial color="#f5c749" metalness={0.45} roughness={0.14} clearcoat={1} emissive="#a16207" emissiveIntensity={0.45} wireframe={wireframe} />
        </mesh>

        <mesh ref={eclipticRingRef} rotation={[-Math.PI / 4, 0.25, Math.PI / 6]}>
          <cylinderGeometry args={[1.38, 1.38, 0.22, 52, 1, true]} />
          <meshStandardMaterial map={brassTex.map} bumpMap={brassTex.bumpMap} bumpScale={0.02} color="#e2be5a" metalness={0.88} roughness={0.22} side={THREE.DoubleSide} wireframe={wireframe} />
        </mesh>

        <mesh ref={meridianRingRef} rotation={[Math.PI / 3, 0.4, 0]}>
          <torusGeometry args={[1.64, 0.048, 20, 84]} />
          <meshStandardMaterial map={brassTex.map} bumpMap={brassTex.bumpMap} bumpScale={0.015} color="#d8af38" metalness={0.9} roughness={0.2} wireframe={wireframe} />
        </mesh>

        <mesh ref={equatorialRingRef} rotation={[Math.PI / 2, 0.15, 0]}>
          <torusGeometry args={[1.04, 0.038, 18, 72]} />
          <meshStandardMaterial color="#b8c2d0" metalness={0.88} roughness={0.18} wireframe={wireframe} />
        </mesh>

        {HOUSE_SATELLITES.map((house) => {
          const isSelected = activeHouse === house.id;
          return (
            <group key={house.id} position={house.position} scale={isSelected ? 1.42 : 1}>
              <mesh>
                <torusGeometry args={[0.17, 0.022, 10, 22]} />
                <meshStandardMaterial color="#d3a625" metalness={0.9} roughness={0.2} wireframe={wireframe} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.145, 0]} />
                <meshPhysicalMaterial
                  color={house.color}
                  metalness={0.15}
                  roughness={0.08}
                  clearcoat={1}
                  emissive={house.color}
                  emissiveIntensity={isSelected ? 0.85 : 0.25}
                  wireframe={wireframe}
                />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

/**
 * Viewport-aware Celestial Armillary sphere pausing render ticks when scrolled offscreen.
 */
export default function Campus3DScene({ wireframe = false, paused = false, activeHouse = "gryffindor" }) {
  const { ref: viewportRef, inView } = useViewportActive({ rootMargin: "120px" });
  const dragRotation = useRef({ x: 0.14, z: 0 });
  const invalidateRef = useRef(null);
  const dragging = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (event) => setReducedMotion(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const handlePointerDown = (event) => {
    dragging.current = true;
    lastPointer.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerMove = (event) => {
    if (!dragging.current) return;
    const dx = event.clientX - lastPointer.current.x;
    const dy = event.clientY - lastPointer.current.y;
    lastPointer.current = { x: event.clientX, y: event.clientY };
    dragRotation.current.z += dx * 0.008;
    dragRotation.current.x = Math.max(-0.9, Math.min(0.9, dragRotation.current.x + dy * 0.008));
    invalidateRef.current?.();
  };

  const handlePointerUp = () => {
    dragging.current = false;
  };

  const loopActive = inView && !paused && !reducedMotion;

  return (
    <div
      ref={viewportRef}
      className="campus-3d-viewport"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      data-symbiote-ignore="true"
    >
      <CanvasErrorBoundary
        fallback={
          <div className="campus-3d-fallback">
            <img src="/assets/hogwarts-crest.svg" alt="Hogwarts School crest" width="96" height="96" />
            <p>Celestial Armillary 3D preview requires WebGL acceleration.</p>
          </div>
        }
      >
        <Canvas
          frameloop={loopActive ? "always" : "demand"}
          style={{ width: "100%", height: "100%", display: "block" }}
          camera={{ position: [0, 0.25, 5.1], fov: 42 }}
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
              "Interactive 3D engraved brass Hogwarts Celestial Armillary sphere with cut House gemstones. Drag to tilt.",
            );
          }}
        >
          <CampusInvalidator wireframe={wireframe} paused={paused} activeHouse={activeHouse} invalidateRef={invalidateRef} />
          <StudioEnvironment intensity={1.0} />
          <hemisphereLight args={["#fff8e6", "#29231d", 0.55]} />
          <directionalLight position={[4, 5, 5]} intensity={1.8} color="#fff2d2" />
          <pointLight position={[-4, -3, 3]} intensity={1.1} color="#9ec5ff" />
          <CelestialArmillary
            wireframe={wireframe}
            paused={paused}
            reducedMotion={reducedMotion}
            dragRotation={dragRotation}
            activeHouse={activeHouse}
          />
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
