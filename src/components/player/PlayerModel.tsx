import { useRef, useState, useEffect } from 'react';
import { useGLTF } from '@react-three/drei';
import { Group, Mesh } from 'three';

interface PlayerModelProps {
  modelRef?: React.RefObject<Mesh | Group>;
}

function ModelLoader({ modelRef }: { modelRef?: React.RefObject<Mesh | Group> }) {
  try {
    const gltf = useGLTF('/rama-3d-model-1.glb');

    if (gltf && gltf.scene) {
      const model = gltf.scene.clone();

      model.traverse((child) => {
        if ((child as Mesh).isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      model.scale.set(3, 3, 3);
      model.position.y = -1.0;
      model.rotation.y = Math.PI/2;

      return <primitive object={model} ref={modelRef} />;
    }
  } catch (error) {
    return null;
  }

  return null;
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
