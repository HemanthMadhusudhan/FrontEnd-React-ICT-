import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * Bakes a lightweight offscreen RoomEnvironment PMREM probe once per mount and
 * immediately frees the temporary room scene + generator to minimize GPU memory.
 */
export default function StudioEnvironment({ intensity = 0.85 }) {
  const { gl, scene } = useThree();

  useEffect(() => {
    let active = true;
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = pmrem.fromScene(room, 0.04);
    room.dispose();
    pmrem.dispose();

    if (!active) {
      target.dispose();
      return undefined;
    }

    const prevEnv = scene.environment;
    const prevIntensity = scene.environmentIntensity;

    scene.environment = target.texture;
    scene.environmentIntensity = intensity;

    return () => {
      active = false;
      scene.environment = prevEnv;
      scene.environmentIntensity = prevIntensity;
      target.dispose();
    };
  }, [gl, scene, intensity]);

  return null;
}
