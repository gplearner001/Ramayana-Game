import { useMemo } from 'react';

export function Forest() {
  const trees = useMemo(() => {
    const treePositions = [];
    const gridSize = 40;
    const minDistance = 3;

    for (let i = 0; i < 60; i++) {
      const x = (Math.random() - 0.5) * gridSize;
      const z = (Math.random() - 0.5) * gridSize;

      const tooClose = treePositions.some(pos => {
        const dx = pos[0] - x;
        const dz = pos[2] - z;
        return Math.sqrt(dx * dx + dz * dz) < minDistance;
      });

      if (!tooClose && Math.abs(x) > 5 && Math.abs(z) > 5) {
        const height = 3 + Math.random() * 2;
        const width = 0.3 + Math.random() * 0.2;
        treePositions.push([x, z, height, width]);
      }
    }

    return treePositions;
  }, []);

  return (
    <group>
      <fog attach="fog" args={['#1a0f0a', 15, 50]} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 0]}>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#2d1810" roughness={0.9} />
      </mesh>

      {trees.map((tree, index) => {
        const [x, z, height, width] = tree;
        const foliageSize = width * 3;

        return (
          <group key={index} position={[x, 0, z]}>
            <mesh position={[0, height / 2, 0]} castShadow>
              <cylinderGeometry args={[width, width * 1.2, height, 8]} />
              <meshStandardMaterial color="#3d2817" roughness={0.8} />
            </mesh>

            <mesh position={[0, height + foliageSize / 2, 0]} castShadow>
              <coneGeometry args={[foliageSize, foliageSize * 1.5, 8]} />
              <meshStandardMaterial color="#1a4d1a" roughness={0.7} />
            </mesh>

            <mesh position={[0, height + foliageSize * 1.2, 0]} castShadow>
              <coneGeometry args={[foliageSize * 0.7, foliageSize * 1.2, 8]} />
              <meshStandardMaterial color="#1f5c1f" roughness={0.7} />
            </mesh>
          </group>
        );
      })}

      <ambientLight intensity={0.3} />
      <directionalLight
        position={[10, 20, 10]}
        intensity={0.8}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
      />
      <directionalLight
        position={[-5, 10, -5]}
        intensity={0.3}
        color="#ff8833"
      />
      <pointLight position={[0, 5, 0]} intensity={0.5} color="#ffaa44" distance={20} />
    </group>
  );
}
