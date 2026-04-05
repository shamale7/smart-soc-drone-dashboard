import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useDroneStore } from '../store';

export default function DroneModel() {
  const droneRef = useRef();
  const propRefs = useRef([]);

  useFrame(() => {
    const { pitch, roll, yaw } = useDroneStore.getState();
    if (droneRef.current) {
      droneRef.current.rotation.x = pitch;
      droneRef.current.rotation.z = roll;
      droneRef.current.rotation.y = yaw;
    }

    propRefs.current.forEach((prop) => {
      if (prop) {
        prop.rotation.y += 0.4;
      }
    });
  });

  return (
    <group ref={droneRef}>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.2, 0.4, 1.2]} />
        <meshStandardMaterial color="#2a2a2a" />
      </mesh>

      <mesh position={[0, 0.1, 0.6]}>
        <boxGeometry args={[0.5, 0.2, 0.2]} />
        <meshStandardMaterial color="#ff0000" />
      </mesh>

      <mesh rotation={[0, Math.PI / 4, 0]}>
        <boxGeometry args={[3.5, 0.15, 0.2]} />
        <meshStandardMaterial color="#555555" />
      </mesh>

      <mesh rotation={[0, -Math.PI / 4, 0]}>
        <boxGeometry args={[3.5, 0.15, 0.2]} />
        <meshStandardMaterial color="#555555" />
      </mesh>

      {[
        [1.24, 0.2, 1.24],
        [-1.24, 0.2, 1.24],
        [1.24, 0.2, -1.24],
        [-1.24, 0.2, -1.24]
      ].map((pos, index) => (
        <group key={index} position={pos}>
          <mesh position={[0, -0.1, 0]}>
            <cylinderGeometry args={[0.15, 0.15, 0.2, 16]} />
            <meshStandardMaterial color="#111111" />
          </mesh>
          <mesh ref={(el) => (propRefs.current[index] = el)}>
            <cylinderGeometry args={[0.5, 0.5, 0.02, 16]} />
            <meshStandardMaterial color={index < 2 ? "#ff5722" : "#e0e0e0"} transparent={true} opacity={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
}