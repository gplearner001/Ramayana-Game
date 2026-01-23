export function Crosshair() {
  return (
    <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-50">
      <div className="relative">
        <div className="absolute w-6 h-0.5 bg-white opacity-80 -translate-x-1/2 -translate-y-1/2" style={{ left: '-12px', top: '0' }} />
        <div className="absolute w-6 h-0.5 bg-white opacity-80 -translate-y-1/2" style={{ left: '12px', top: '0' }} />
        <div className="absolute w-0.5 h-6 bg-white opacity-80 -translate-x-1/2" style={{ left: '0', top: '-12px' }} />
        <div className="absolute w-0.5 h-6 bg-white opacity-80 -translate-x-1/2" style={{ left: '0', top: '12px' }} />

        <div className="w-1.5 h-1.5 bg-red-500 rounded-full -translate-x-1/2 -translate-y-1/2" style={{ position: 'absolute', left: '0', top: '0' }} />

        <div className="absolute w-12 h-12 border-2 border-white opacity-40 rounded-full -translate-x-1/2 -translate-y-1/2" style={{ left: '0', top: '0' }} />
      </div>
    </div>
  );
}
