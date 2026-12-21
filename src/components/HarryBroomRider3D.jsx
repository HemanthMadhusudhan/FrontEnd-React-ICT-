import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  getBrassTextures,
  getFabricBumpTexture,
  getGryffindorScarfTextures,
  getHarryFaceTextures,
  getWoodTextures,
} from "../utils/proceduralMaterials.js";
import CanvasErrorBoundary from "./CanvasErrorBoundary.jsx";
import StudioEnvironment from "./StudioEnvironment.jsx";

function createTube(points, radius = 0.03, tubularSegments = 18, radialSegments = 8) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
}

const FLYING_HAIR_STRANDS = [
  { pts: [[0.01, 0.24, 0.09], [-0.07, 0.22, 0.24], [-0.18, 0.14, 0.24], [-0.26, 0.05, 0.13]], r: 0.032 },
  { pts: [[0.03, 0.26, 0.1], [-0.03, 0.21, 0.26], [-0.13, 0.13, 0.26], [-0.22, 0.06, 0.15]], r: 0.03 },
  { pts: [[0.0, 0.27, 0.06], [0.07, 0.22, 0.26], [0.16, 0.16, 0.26], [0.25, 0.08, 0.15]], r: 0.03 },
  { pts: [[-0.05, 0.29, 0.0], [-0.17, 0.23, 0.14], [-0.26, 0.12, 0.06], [-0.29, 0.02, -0.1]], r: 0.035 },
  { pts: [[0.08, 0.28, 0.0], [0.19, 0.22, 0.14], [0.27, 0.12, 0.06], [0.29, 0.02, -0.1]], r: 0.035 },
  { pts: [[-0.1, 0.26, -0.16], [-0.17, 0.16, -0.34], [-0.2, 0.08, -0.46]], r: 0.036 },
  { pts: [[0.1, 0.26, -0.16], [0.17, 0.16, -0.34], [0.2, 0.08, -0.46]], r: 0.036 },
  { pts: [[0, 0.28, -0.18], [0, 0.15, -0.36], [0, 0.06, -0.5]], r: 0.042 },
  { pts: [[-0.03, 0.3, 0.04], [-0.07, 0.33, -0.05], [-0.12, 0.29, -0.18]], r: 0.026 },
  { pts: [[0.04, 0.3, 0.04], [0.09, 0.33, -0.05], [0.14, 0.29, -0.18]], r: 0.026 },
];

function RealisticBroomRiderMesh({ reducedMotion, motionStateRef }) {
  const rootRef = useRef(null);
  const scarfTrailRef = useRef(null);
  const cloakWingLeftRef = useRef(null);
  const cloakWingRightRef = useRef(null);
  const sparkleMeshRef = useRef(null);
  const animRef = useRef({ yaw: 0.92, pitch: 0.05, roll: 0, clock: 0 });

  const sparkleDummy = useMemo(() => new THREE.Object3D(), []);
  const sparkleCount = 12;
  const sparklePool = useMemo(
    () =>
      Array.from({ length: sparkleCount }, () => ({
        pos: new THREE.Vector3(0, 0, -5),
        vel: new THREE.Vector3(0, 0, 0),
        life: 0,
      })),
    [],
  );
  const sparkleIndexRef = useRef(0);
  const sparkleTimerRef = useRef(0);

  const faceTex = useMemo(() => getHarryFaceTextures(), []);
  const scarfTex = useMemo(() => getGryffindorScarfTextures(6, 1), []);
  const fabricBump = useMemo(() => getFabricBumpTexture(6, 6), []);
  const woodTex = useMemo(() => getWoodTextures(), []);
  const brassTex = useMemo(() => getBrassTextures(4, 1), []);

  const headGeo = useMemo(() => {
    const profile = [
      [0.0, -0.34],
      [0.095, -0.30],
      [0.105, -0.25],
      [0.14, -0.21],
      [0.205, -0.17],
      [0.25, -0.13],
      [0.272, -0.09],
      [0.285, -0.05],
      [0.29, -0.01],
      [0.292, 0.03],
      [0.286, 0.07],
      [0.274, 0.11],
      [0.254, 0.15],
      [0.224, 0.19],
      [0.184, 0.23],
      [0.13, 0.265],
      [0.072, 0.298],
      [0.0, 0.31],
    ];
    return new THREE.LatheGeometry(
      profile.map(([r, y]) => new THREE.Vector2(r, y)),
      40,
      -Math.PI,
      Math.PI * 2,
    );
  }, []);

  const torsoGeo = useMemo(() => {
    const profile = [
      [0.0, -0.36],
      [0.185, -0.36],
      [0.17, -0.22],
      [0.165, -0.08],
      [0.22, 0.08],
      [0.235, 0.2],
      [0.135, 0.28],
      [0.0, 0.28],
    ];
    return new THREE.LatheGeometry(
      profile.map(([r, y]) => new THREE.Vector2(r, y)),
      28,
    );
  }, []);

  const broomShaftGeo = useMemo(
    () =>
      createTube(
        [
          [0, 0.04, 1.38],
          [0, 0.0, 0.85],
          [0, -0.08, 0.28],
          [0, -0.12, -0.28],
          [0, -0.1, -0.84],
        ],
        0.035,
        34,
        12,
      ),
    [],
  );

  const broomTwigs = useMemo(() => {
    const specs = [];
    for (let i = 0; i < 20; i += 1) {
      const a = (i / 20) * Math.PI * 2;
      const ring = i % 2 === 0 ? 0.14 : 0.075;
      const spreadX = Math.cos(a) * ring;
      const spreadY = Math.sin(a) * ring * 0.82;
      const len = -1.56 - (i % 3) * 0.09;
      const pts = [
        [spreadX * 0.12, -0.1 + spreadY * 0.12, -0.82],
        [spreadX * 0.56, -0.1 + spreadY * 0.56, -1.1],
        [spreadX * 1.12, -0.1 + spreadY * 1.12, -1.36],
        [spreadX * 0.9, -0.08 + spreadY * 0.9, len],
      ];
      specs.push({
        geo: createTube(pts, 0.015, 12, 6),
        color: i % 3 === 0 ? "#422c17" : i % 3 === 1 ? "#684826" : "#865e34",
      });
    }
    return specs;
  }, []);

  const scarfCollarGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      [
        [0, 0.24, 0.16],
        [0.14, 0.23, 0.09],
        [0.16, 0.24, -0.07],
        [0, 0.26, -0.15],
        [-0.16, 0.24, -0.07],
        [-0.14, 0.22, 0.09],
      ].map((p) => new THREE.Vector3(...p)),
      true,
    );
    return new THREE.TubeGeometry(curve, 28, 0.046, 10, true);
  }, []);

  const scarfTrailGeo = useMemo(
    () =>
      createTube(
        [
          [-0.08, 0.21, 0.12],
          [-0.16, 0.22, -0.12],
          [-0.13, 0.17, -0.45],
          [-0.05, 0.19, -0.82],
        ],
        0.042,
        20,
        8,
      ),
    [],
  );

  const capeWingGeo = useMemo(
    () =>
      createTube(
        [
          [0.08, 0.16, -0.1],
          [0.18, 0.07, -0.38],
          [0.23, -0.02, -0.72],
          [0.18, -0.06, -1.02],
        ],
        0.085,
        18,
        8,
      ),
    [],
  );

  const hairGeos = useMemo(
    () => FLYING_HAIR_STRANDS.map((s) => createTube(s.pts, s.r, 14, 7)),
    [],
  );

  const sparkleGeo = useMemo(() => new THREE.OctahedronGeometry(0.032, 0), []);
  const sparkleMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#eab308",
        transparent: true,
        opacity: 0.88,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      headGeo.dispose();
      torsoGeo.dispose();
      broomShaftGeo.dispose();
      scarfCollarGeo.dispose();
      scarfTrailGeo.dispose();
      capeWingGeo.dispose();
      sparkleGeo.dispose();
      sparkleMat.dispose();
      broomTwigs.forEach((t) => t.geo.dispose());
      hairGeos.forEach((g) => g.dispose());
    };
  }, [
    headGeo,
    torsoGeo,
    broomShaftGeo,
    scarfCollarGeo,
    scarfTrailGeo,
    capeWingGeo,
    sparkleGeo,
    sparkleMat,
    broomTwigs,
    hairGeos,
  ]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const a = animRef.current;
    a.clock += dt;
    const t = a.clock;

    if (reducedMotion) {
      if (rootRef.current) {
        rootRef.current.position.set(0, 0, 0);
        rootRef.current.rotation.set(0.06, 0.82, 0);
        rootRef.current.scale.setScalar(0.75);
      }
      return;
    }

    const ms = motionStateRef.current;
    const desiredYaw = Math.atan2(ms.vx, 220 + Math.abs(ms.vx) * 0.2);
    const desiredPitch = THREE.MathUtils.clamp(ms.vy * 0.0011, -0.38, 0.38);
    const desiredRoll = THREE.MathUtils.clamp(-(desiredYaw - a.yaw) * 0.7 - ms.vx * 0.0005, -0.45, 0.45);

    a.yaw += (desiredYaw - a.yaw) * Math.min(1, dt * 7.5);
    a.pitch += (desiredPitch - a.pitch) * Math.min(1, dt * 7.5);
    a.roll += (desiredRoll - a.roll) * Math.min(1, dt * 7.5);

    const bob = Math.sin(t * 3.4) * 0.05;
    if (rootRef.current) {
      rootRef.current.position.set(0, bob, 0);
      rootRef.current.rotation.set(a.pitch, a.yaw, a.roll);
      rootRef.current.scale.setScalar(0.76);
    }

    const speed = Math.hypot(ms.vx, ms.vy);
    const flutterSpeed = 4.5 + Math.min(8, speed * 0.015);
    if (scarfTrailRef.current) {
      scarfTrailRef.current.rotation.y = Math.sin(t * flutterSpeed) * 0.14;
      scarfTrailRef.current.rotation.x = Math.cos(t * flutterSpeed * 0.85) * 0.08;
    }
    if (cloakWingLeftRef.current && cloakWingRightRef.current) {
      cloakWingLeftRef.current.rotation.y = Math.sin(t * flutterSpeed * 0.9) * 0.11;
      cloakWingRightRef.current.rotation.y = -Math.sin(t * flutterSpeed * 0.9 + 0.5) * 0.11;
    }

    sparkleTimerRef.current += dt;
    if (sparkleTimerRef.current > 0.06 && rootRef.current) {
      sparkleTimerRef.current = 0;
      const tailOffset = new THREE.Vector3(0, -0.08 * 0.76, -1.42 * 0.76);
      tailOffset.applyEuler(rootRef.current.rotation);
      const p = sparklePool[sparkleIndexRef.current];
      p.pos.set(
        rootRef.current.position.x + tailOffset.x + (Math.random() - 0.5) * 0.09,
        rootRef.current.position.y + tailOffset.y + (Math.random() - 0.5) * 0.09,
        rootRef.current.position.z + tailOffset.z,
      );
      p.vel.set((Math.random() - 0.5) * 0.3, -0.15 + (Math.random() - 0.5) * 0.2, -0.18);
      p.life = 1.0;
      sparkleIndexRef.current = (sparkleIndexRef.current + 1) % sparkleCount;
    }

    if (sparkleMeshRef.current) {
      for (let i = 0; i < sparkleCount; i += 1) {
        const p = sparklePool[i];
        p.life = Math.max(0, p.life - dt * 1.45);
        p.pos.addScaledVector(p.vel, dt);
        sparkleDummy.position.copy(p.pos);
        sparkleDummy.rotation.set(t * 2 + i, t * 1.5, 0);
        sparkleDummy.scale.setScalar(p.life * 0.78);
        sparkleDummy.updateMatrix();
        sparkleMeshRef.current.setMatrixAt(i, sparkleDummy.matrix);
      }
      sparkleMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <>
      <instancedMesh ref={sparkleMeshRef} args={[sparkleGeo, sparkleMat, sparkleCount]} />

      <group ref={rootRef}>
        <group>
          <mesh geometry={broomShaftGeo}>
            <meshStandardMaterial
              map={woodTex.map}
              bumpMap={woodTex.bumpMap}
              bumpScale={0.02}
              color="#6e4524"
              roughness={0.34}
              metalness={0.14}
            />
          </mesh>

          <mesh position={[0, 0.04, 1.39]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.024, 0.035, 0.09, 16]} />
            <meshStandardMaterial map={brassTex.map} color="#d3a625" metalness={0.9} roughness={0.18} />
          </mesh>

          {[-0.75, -0.84].map((bz, idx) => (
            <mesh key={idx} position={[0, -0.1, bz]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.056 + idx * 0.012, 0.056 + idx * 0.012, 0.045, 22]} />
              <meshStandardMaterial map={brassTex.map} bumpMap={brassTex.bumpMap} color="#d8af38" metalness={0.9} roughness={0.18} />
            </mesh>
          ))}

          {[-0.14, 0.14].map((sx, idx) => (
            <group key={idx} position={[sx * 0.65, -0.25, -0.2]}>
              <mesh rotation={[0.1, 0, sx < 0 ? 0.35 : -0.35]}>
                <cylinderGeometry args={[0.008, 0.008, 0.3, 8]} />
                <meshStandardMaterial color="#c99e2c" metalness={0.88} roughness={0.22} />
              </mesh>
              <mesh position={[sx * 0.38, -0.15, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.011, 0.011, 0.09, 8]} />
                <meshStandardMaterial color="#d3a625" metalness={0.9} roughness={0.2} />
              </mesh>
            </group>
          ))}

          {broomTwigs.map((twig, idx) => (
            <mesh key={idx} geometry={twig.geo}>
              <meshStandardMaterial color={twig.color} bumpMap={woodTex.bumpMap} bumpScale={0.015} roughness={0.78} />
            </mesh>
          ))}
        </group>

        <group position={[0, -0.01, -0.16]}>
          <mesh position={[0, -0.02, -0.04]}>
            <sphereGeometry args={[0.16, 18, 18]} />
            <meshStandardMaterial color="#1f1f24" bumpMap={fabricBump} roughness={0.84} />
          </mesh>

          {[-0.125, 0.125].map((lx, idx) => (
            <group key={idx} position={[lx, -0.04, 0.0]}>
              <mesh position={[lx * 0.15, -0.08, 0.12]} rotation={[-0.95, lx < 0 ? 0.18 : -0.18, 0]}>
                <cylinderGeometry args={[0.068, 0.058, 0.33, 14]} />
                <meshStandardMaterial color="#232329" bumpMap={fabricBump} roughness={0.82} />
              </mesh>
              <mesh position={[lx * 0.2, -0.25, 0.13]} rotation={[0.52, 0, 0]}>
                <cylinderGeometry args={[0.054, 0.045, 0.29, 14]} />
                <meshStandardMaterial color="#232329" bumpMap={fabricBump} roughness={0.82} />
              </mesh>
              <mesh position={[lx * 0.18, -0.37, 0.06]}>
                <cylinderGeometry args={[0.05, 0.052, 0.11, 14]} />
                <meshStandardMaterial color="#171411" roughness={0.36} metalness={0.18} />
              </mesh>
              <mesh position={[lx * 0.18, -0.42, 0.11]} scale={[0.88, 0.65, 1.35]}>
                <sphereGeometry args={[0.056, 14, 14]} />
                <meshStandardMaterial color="#171411" roughness={0.32} metalness={0.2} />
              </mesh>
            </group>
          ))}

          <group position={[0, 0.02, -0.02]} rotation={[0.48, 0, 0]}>
            <mesh position={[0, 0.32, 0]} geometry={torsoGeo}>
              <meshStandardMaterial color="#2c2a2e" bumpMap={fabricBump} bumpScale={0.015} roughness={0.86} />
            </mesh>

            <mesh position={[0, 0.45, 0.01]}>
              <cylinderGeometry args={[0.205, 0.225, 0.16, 24]} />
              <meshStandardMaterial color="#580e10" bumpMap={fabricBump} roughness={0.86} />
            </mesh>

            <mesh position={[0, 0.56, 0.01]}>
              <cylinderGeometry args={[0.095, 0.12, 0.075, 22]} />
              <meshStandardMaterial color="#f0eadc" roughness={0.62} />
            </mesh>
            <mesh position={[0, 0.38, 0.205]} rotation={[-0.08, 0, 0]}>
              <boxGeometry args={[0.048, 0.29, 0.018]} />
              <meshStandardMaterial map={scarfTex.map} bumpMap={scarfTex.bumpMap} roughness={0.64} />
            </mesh>

            <mesh position={[0, 0.32, 0]} geometry={scarfCollarGeo}>
              <meshStandardMaterial map={scarfTex.map} bumpMap={scarfTex.bumpMap} bumpScale={0.018} roughness={0.85} />
            </mesh>
            <group ref={scarfTrailRef} position={[0, 0.31, 0]}>
              <mesh geometry={scarfTrailGeo}>
                <meshStandardMaterial map={scarfTex.map} bumpMap={scarfTex.bumpMap} bumpScale={0.018} roughness={0.85} />
              </mesh>
            </group>

            <group ref={cloakWingLeftRef} position={[-0.14, 0.4, -0.04]} scale={[-1, 1, 1]}>
              <mesh geometry={capeWingGeo}>
                <meshStandardMaterial color="#151418" bumpMap={fabricBump} bumpScale={0.02} roughness={0.84} />
              </mesh>
            </group>
            <group ref={cloakWingRightRef} position={[0.14, 0.4, -0.04]}>
              <mesh geometry={capeWingGeo}>
                <meshStandardMaterial color="#151418" bumpMap={fabricBump} bumpScale={0.02} roughness={0.84} />
              </mesh>
            </group>

            {[-1, 1].map((side) => {
              const reachZ = side < 0 ? 0.59 : 0.46;
              return (
                <group key={side} position={[side * 0.21, 0.49, 0.02]}>
                  <mesh position={[side * 0.02, -0.1, 0.14]} rotation={[1.05, 0, side * 0.22]}>
                    <cylinderGeometry args={[0.054, 0.048, 0.28, 14]} />
                    <meshStandardMaterial color="#151418" bumpMap={fabricBump} roughness={0.84} />
                  </mesh>
                  <mesh position={[-side * 0.06, -0.23, reachZ * 0.62]} rotation={[0.92, side * 0.36, 0]}>
                    <cylinderGeometry args={[0.046, 0.04, 0.28, 14]} />
                    <meshStandardMaterial color="#151418" bumpMap={fabricBump} roughness={0.84} />
                  </mesh>
                  <mesh position={[-side * 0.18, -0.29, reachZ]}>
                    <sphereGeometry args={[0.048, 14, 14]} />
                    <meshStandardMaterial color="#dc9f7e" roughness={0.55} />
                  </mesh>
                </group>
              );
            })}

            <group position={[0, 0.78, 0.05]} rotation={[-0.36, 0, 0]} scale={[0.68, 0.74, 0.72]}>
              <mesh geometry={headGeo}>
                <meshStandardMaterial
                  map={faceTex.map}
                  bumpMap={faceTex.bumpMap}
                  bumpScale={0.014}
                  roughness={0.58}
                  metalness={0.02}
                />
              </mesh>

              <mesh position={[0, -0.022, 0.29]} rotation={[0.22, 0, 0]}>
                <capsuleGeometry args={[0.02, 0.054, 6, 12]} />
                <meshStandardMaterial color="#d89b7a" roughness={0.56} />
              </mesh>
              <mesh position={[0, -0.058, 0.304]}>
                <sphereGeometry args={[0.024, 12, 12]} />
                <meshStandardMaterial color="#d59674" roughness={0.56} />
              </mesh>

              <group position={[-0.272, -0.03, -0.02]} rotation={[0, -0.25, -0.08]} scale={[0.48, 0.96, 0.7]}>
                <mesh>
                  <sphereGeometry args={[0.065, 12, 12]} />
                  <meshStandardMaterial color="#cf9170" roughness={0.6} />
                </mesh>
              </group>
              <group position={[0.272, -0.03, -0.02]} rotation={[0, 0.25, 0.08]} scale={[0.48, 0.96, 0.7]}>
                <mesh>
                  <sphereGeometry args={[0.065, 12, 12]} />
                  <meshStandardMaterial color="#cf9170" roughness={0.6} />
                </mesh>
              </group>

              <mesh position={[0, 0.045, -0.045]} rotation={[-0.22, 0, 0]}>
                <sphereGeometry args={[0.302, 26, 20, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
                <meshStandardMaterial color="#181310" roughness={0.54} metalness={0.06} />
              </mesh>
              {hairGeos.map((geo, idx) => (
                <mesh key={idx} geometry={geo}>
                  <meshStandardMaterial color="#181310" roughness={0.5} metalness={0.06} />
                </mesh>
              ))}

              {[-0.086, 0.086].map((gx, idx) => (
                <group key={idx} position={[gx, -0.008, 0.306]}>
                  <mesh>
                    <torusGeometry args={[0.055, 0.006, 10, 26]} />
                    <meshStandardMaterial color="#24201c" metalness={0.85} roughness={0.24} />
                  </mesh>
                  <mesh position={[0, 0, -0.002]}>
                    <circleGeometry args={[0.051, 24]} />
                    <meshStandardMaterial
                      color="#d8ecff"
                      roughness={0.12}
                      metalness={0.3}
                      transparent
                      opacity={0.22}
                      side={THREE.DoubleSide}
                    />
                  </mesh>
                </group>
              ))}
              <mesh position={[0, -0.002, 0.308]}>
                <boxGeometry args={[0.054, 0.008, 0.008]} />
                <meshStandardMaterial color="#24201c" metalness={0.85} roughness={0.24} />
              </mesh>
              {[-0.15, 0.15].map((tx, idx) => (
                <mesh key={idx} position={[tx * 1.12, -0.002, 0.17]} rotation={[0, tx < 0 ? 0.28 : -0.28, 0]}>
                  <boxGeometry args={[0.007, 0.007, 0.26]} />
                  <meshStandardMaterial color="#24201c" metalness={0.85} roughness={0.24} />
                </mesh>
              ))}
            </group>
          </group>
        </group>
      </group>
    </>
  );
}

const STAGE_SIZE = 228;

/**
 * High-performance composited 3D Harry Potter broomstick flyer:
 * renders a sharp 228x228 WebGL stage translated smoothly via GPU transform
 * (avoiding full-screen alpha overdraw) that roams autonomously and follows your cursor.
 */
export default function HarryBroomRider3D() {
  const stageRef = useRef(null);
  const motionStateRef = useRef({ vx: 110, vy: 15 });
  const [tabActive, setTabActive] = useState(() =>
    typeof document !== "undefined" ? document.visibilityState !== "hidden" : true,
  );
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = (event) => setReducedMotion(event.matches);
    const syncTab = () => setTabActive(document.visibilityState !== "hidden");
    mq.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncTab);

    let x = Math.max(24, (window.innerWidth || 1280) * 0.22);
    let y = Math.max(90, (window.innerHeight || 800) * 0.24);
    let vx = 110;
    let vy = 18;
    let roamX = (window.innerWidth || 1280) * 0.65;
    let roamY = (window.innerHeight || 800) * 0.36;
    let roamTimer = 2.4;

    let pointerX = x;
    let pointerY = y;
    let pointerActive = false;
    let lastPointerAt = 0;

    const applyTransform = (px, py) => {
      if (stageRef.current) {
        stageRef.current.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
      }
    };

    if (mq.matches) {
      applyTransform(
        Math.max(12, (window.innerWidth || 1280) - STAGE_SIZE - 28),
        96,
      );
      return () => {
        mq.removeEventListener("change", syncMotion);
        document.removeEventListener("visibilitychange", syncTab);
      };
    }

    const onPointerMove = (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      pointerActive = true;
      lastPointerAt = performance.now();
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let rafId = 0;
    let lastNow = performance.now();

    const step = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      if (!document.hidden && !mq.matches) {
        const vw = window.innerWidth || 1280;
        const vh = window.innerHeight || 800;
        const stageW = stageRef.current?.offsetWidth || STAGE_SIZE;
        const stageH = stageRef.current?.offsetHeight || STAGE_SIZE;
        const maxX = Math.max(8, vw - stageW - 8);
        const maxY = Math.max(8, vh - stageH - 8);

        const isFollowing = pointerActive && now - lastPointerAt < 2600;
        let targetX;
        let targetY;

        if (isFollowing) {
          const hoverOffsetX = Math.cos(now * 0.0018) * 34 + 34;
          const hoverOffsetY = Math.sin(now * 0.0024) * 20 - stageH * 0.52;
          targetX = THREE.MathUtils.clamp(pointerX + hoverOffsetX - stageW * 0.5, 8, maxX);
          targetY = THREE.MathUtils.clamp(pointerY + hoverOffsetY, 16, maxY);
        } else {
          roamTimer -= dt;
          if (roamTimer <= 0 || Math.hypot(roamX - x, roamY - y) < 60) {
            roamX = 16 + Math.random() * Math.max(40, maxX - 32);
            roamY = 84 + Math.random() * Math.max(40, maxY - 104);
            roamTimer = 2.6 + Math.random() * 2.4;
          }
          targetX = roamX;
          targetY = roamY;
        }

        const stiffness = isFollowing ? 4.4 : 1.7;
        const damping = isFollowing ? 3.2 : 1.9;
        const maxSpeed = isFollowing ? 520 : 195;

        const ax = (targetX - x) * stiffness - vx * damping;
        const ay = (targetY - y) * stiffness - vy * damping;
        vx += ax * dt;
        vy += ay * dt;

        const speed = Math.hypot(vx, vy);
        if (speed > maxSpeed) {
          vx = (vx / speed) * maxSpeed;
          vy = (vy / speed) * maxSpeed;
        }

        x = THREE.MathUtils.clamp(x + vx * dt, 8, maxX);
        y = THREE.MathUtils.clamp(y + vy * dt, 8, maxY);
        applyTransform(x, y);

        motionStateRef.current.vx = vx;
        motionStateRef.current.vy = vy;
      }

      rafId = window.requestAnimationFrame(step);
    };

    applyTransform(x, y);
    rafId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      mq.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncTab);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className="harry-broom-stage"
      aria-hidden="true"
      data-symbiote-ignore="true"
    >
      <CanvasErrorBoundary fallback={null}>
        <Canvas
          frameloop={tabActive && !reducedMotion ? "always" : "demand"}
          style={{ width: "100%", height: "100%", display: "block", pointerEvents: "none" }}
          camera={{ position: [0, 0.16, 4.35], fov: 38 }}
          dpr={[1, 1.5]}
          gl={{
            antialias: true,
            alpha: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.0,
            powerPreference: "high-performance",
          }}
        >
          <StudioEnvironment intensity={0.78} />
          <hemisphereLight args={["#fff5e4", "#28221d", 0.55]} />
          <directionalLight position={[4, 6, 5]} intensity={1.45} color="#fff0d4" />
          <pointLight position={[-3, -2, 3]} intensity={0.75} color="#fcd34d" />
          <RealisticBroomRiderMesh
            reducedMotion={reducedMotion}
            motionStateRef={motionStateRef}
          />
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
