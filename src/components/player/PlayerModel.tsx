import { useRef, useState, useEffect } from 'react';
import { useGLTF, useAnimations } from '@react-three/drei';
import { Group, Mesh } from 'three';

interface PlayerModelProps {
  modelRef?: React.RefObject<Mesh | Group>;
}

function ModelLoader({ modelRef }: { modelRef?: React.RefObject<Mesh | Group> }) {
  const group = useRef<Group>(null);
  const gltf = useGLTF('/rama-3d-model-v2-idle-animation.glb');
  const { actions } = useAnimations(gltf.animations, group);

  useEffect(() => {
    if (actions) {
      const idle = actions['Idle'] || Object.values(actions)[0];
      idle?.reset().fadeIn(0.3).play();
    }

    return () => {
      Object.values(actions || {}).forEach(action => action.stop());
    };
  }, [actions]);

  gltf.scene.traverse((child) => {
    if ((child as Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  return (
    <group
      ref={group}
      scale={1}
      position={[0, 2, 3]}
      rotation={[0, Math.PI, 0]}
    >
      <primitive object={gltf.scene} />
    </group>
  );
}


export function PlayerModel({ modelRef }: PlayerModelProps) {
  const [modelExists, setModelExists] = useState(true);
  const [hasChecked, setHasChecked] = useState(false);
  const fallbackRef = useRef<Mesh>(null);

  useEffect(() => {
    if (!hasChecked) {
      fetch('/rama-3d-model-1.glb', { method: 'HEAD' })
        .then((response) => {
          if (!response.ok) {
            console.log('3D model file not found, using fallback geometry');
            setModelExists(false);
          }
          setHasChecked(true);
        })
        .catch(() => {
          console.log('3D model file not found, using fallback geometry');
          setModelExists(false);
          setHasChecked(true);
        });
    }
  }, [hasChecked]);

  if (!hasChecked) {
    return (
      <mesh ref={modelRef || fallbackRef} castShadow>
        <boxGeometry args={[0.8, 2, 0.8]} />
        <meshStandardMaterial color="#4a90e2" metalness={0.3} roughness={0.7} />
      </mesh>
    );
  }

  if (modelExists) {
    return <ModelLoader modelRef={modelRef} />;
  }

  return (
    <mesh ref={modelRef || fallbackRef} castShadow>
      <boxGeometry args={[0.8, 2, 0.8]} />
      <meshStandardMaterial color="#4a90e2" metalness={0.3} roughness={0.7} />
    </mesh>
  );
}
