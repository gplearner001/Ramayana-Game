import { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3 } from 'three';

interface CameraControllerProps {
  targetPosition: [number, number, number];
}

export function CameraController({ targetPosition }: CameraControllerProps) {
  const { camera } = useThree();
  const currentCameraPos = useRef(new Vector3(0, 8, 12));
  const currentLookAt = useRef(new Vector3(0, 1, 0));

  useEffect(() => {
    currentCameraPos.current.set(0, 8, 12);
    currentLookAt.current.set(0, 1, 0);
  }, []);

  useFrame(() => {
    const targetPos = new Vector3(...targetPosition);

    const offsetX = 0;
    const offsetY = 8;
    const offsetZ = 12;

    const idealCameraPos = new Vector3(
      targetPos.x + offsetX,
      targetPos.y + offsetY,
      targetPos.z + offsetZ
    );

    const boundarySize = 35;
    idealCameraPos.x = Math.max(-boundarySize, Math.min(boundarySize, idealCameraPos.x));
    idealCameraPos.z = Math.max(-boundarySize, Math.min(boundarySize, idealCameraPos.z));

    currentCameraPos.current.lerp(idealCameraPos, 0.05);

    camera.position.copy(currentCameraPos.current);

    const lookAtTarget = new Vector3(
      targetPos.x,
      targetPos.y + 1,
      targetPos.z
    );
    currentLookAt.current.lerp(lookAtTarget, 0.05);

    camera.lookAt(currentLookAt.current);
  });

  return null;
}
