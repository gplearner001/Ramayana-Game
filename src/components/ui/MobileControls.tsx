import { useEffect, useRef } from 'react';

interface MobileControlsProps {
  onMovement: (x: number, z: number) => void;
  onShoot: () => void;
}

export function MobileControls({ onMovement, onShoot }: MobileControlsProps) {
  const joystickRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const isTouchingRef = useRef(false);
  const touchIdRef = useRef<number | null>(null);

  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      if (!joystickRef.current) return;

      const touch = e.touches[0];
      const rect = joystickRef.current.getBoundingClientRect();
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      isTouchingRef.current = true;
      touchIdRef.current = touch.identifier;
      updateKnob(touch.clientX - rect.left, touch.clientY - rect.top, centerX, centerY);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isTouchingRef.current || !joystickRef.current) return;

      const touch = Array.from(e.touches).find((t) => t.identifier === touchIdRef.current);
      if (!touch) return;

      const rect = joystickRef.current.getBoundingClientRect();
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      updateKnob(touch.clientX - rect.left, touch.clientY - rect.top, centerX, centerY);
    };

    const handleTouchEnd = (e: TouchEvent) => {
      const touchExists = Array.from(e.touches).some((t) => t.identifier === touchIdRef.current);
      if (!touchExists) {
        isTouchingRef.current = false;
        touchIdRef.current = null;
        resetKnob();
      }
    };

    const updateKnob = (x: number, y: number, centerX: number, centerY: number) => {
      if (!knobRef.current) return;

      const dx = x - centerX;
      const dy = y - centerY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const maxDistance = 60;

      let moveX = 0;
      let moveZ = 0;

      if (distance > 0) {
        const angle = Math.atan2(dy, dx);
        const normalizedDistance = Math.min(distance, maxDistance);
        moveX = Math.cos(angle) * (normalizedDistance / maxDistance);
        moveZ = Math.sin(angle) * (normalizedDistance / maxDistance);

        const knobDistance = Math.min(distance, maxDistance);
        knobRef.current.style.transform = `translate(${Math.cos(angle) * knobDistance}px, ${Math.sin(angle) * knobDistance}px)`;
      } else {
        knobRef.current.style.transform = 'translate(0, 0)';
      }

      onMovement(moveX, moveZ);
    };

    const resetKnob = () => {
      if (knobRef.current) {
        knobRef.current.style.transform = 'translate(0, 0)';
      }
      onMovement(0, 0);
    };

    const joystick = joystickRef.current;
    if (joystick) {
      joystick.addEventListener('touchstart', handleTouchStart, { passive: true });
      document.addEventListener('touchmove', handleTouchMove, { passive: true });
      document.addEventListener('touchend', handleTouchEnd, { passive: true });
    }

    return () => {
      if (joystick) {
        joystick.removeEventListener('touchstart', handleTouchStart);
      }
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [onMovement]);

  return (
    <div className="fixed bottom-0 left-0 right-0 flex items-end justify-between p-4 pointer-events-none">
      <div className="pointer-events-auto">
        <div
          ref={joystickRef}
          className="w-32 h-32 bg-gray-800 rounded-full border-2 border-gray-600 flex items-center justify-center relative touch-none"
        >
          <div ref={knobRef} className="w-12 h-12 bg-gray-500 rounded-full transition-transform duration-75" />
        </div>
      </div>

      <button
        onClick={onShoot}
        className="pointer-events-auto w-20 h-20 bg-red-600 rounded-full text-white font-bold text-2xl active:bg-red-700 touch-none"
      >
        SHOOT
      </button>
    </div>
  );
}
