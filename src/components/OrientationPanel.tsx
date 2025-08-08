import { Suspense, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, PresentationControls } from "@react-three/drei";
import * as THREE from "three";

type Attitude = { roll: number; pitch: number; yaw: number };

// Helper: convert Euler angles (deg) to radians and order
function eulerFromRPY(r: number, p: number, y: number) {
  const roll = THREE.MathUtils.degToRad(r);
  const pitch = THREE.MathUtils.degToRad(p);
  const yaw = THREE.MathUtils.degToRad(y);
  const euler = new THREE.Euler(roll, pitch, yaw, "ZYX");
  // Note: "ZYX" means yaw (Z), pitch (Y), roll (X) in aviation terms (R,P,Y).
  return euler;
}

export function OrientationPanel({ attitude }: { attitude: Attitude }) {
  const rotation = useMemo(
    () => eulerFromRPY(attitude.roll, attitude.pitch, attitude.yaw),
    [attitude]
  );

  return (
    <Card className="relative h-[45vh] xl:h-full overflow-hidden">
      <div className="absolute z-10 m-3 text-sm font-medium">
        Orientation (Roll/Pitch/Yaw): {attitude.roll.toFixed(1)}° /{" "}
        {attitude.pitch.toFixed(1)}° / {attitude.yaw.toFixed(1)}°
      </div>
      <Canvas camera={{ position: [3, 2, 5], fov: 50 }}>
        <color attach="background" args={["#0b0b10"]} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} intensity={0.9} />
        <gridHelper args={[10, 10, "#444", "#222"]} />
        <axesHelper args={[2]} />
        <Suspense fallback={null}>
          <PresentationControls
            global
            snap
            speed={1.2}
            zoom={1}
            rotation={[0, 0, 0]}
            polar={[-Math.PI / 3, Math.PI / 3]}
            azimuth={[-Math.PI / 2, Math.PI / 2]}
          >
            <CanSatModel rotation={rotation} />
          </PresentationControls>
        </Suspense>
        <OrbitControls makeDefault />
      </Canvas>
    </Card>
  );
}

function CanSatModel({ rotation }: { rotation: THREE.Euler }) {
  // Simple cylinder + antenna to represent the CanSat
  return (
    <group rotation={rotation}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.4, 0.4, 1.2, 32]} />
        <meshStandardMaterial color="#4f46e5" metalness={0.2} roughness={0.6} />
      </mesh>
      <mesh position={[0.35, 0.6, 0]}>
        <boxGeometry args={[0.05, 0.4, 0.05]} />
        <meshStandardMaterial color="#93c5fd" />
      </mesh>
      <mesh position={[0, 0.7, 0]}>
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshStandardMaterial
          color="#fbbf24"
          emissive="#f59e0b"
          emissiveIntensity={0.4}
        />
      </mesh>
    </group>
  );
}
