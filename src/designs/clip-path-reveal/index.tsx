import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Play, RotateCcw } from 'lucide-react';

const CLIENTS = ['Suno', 'Midjourney', 'The Athletic', 'Uber', 'Meta', 'Stripe'];

export default function ClipPathReveal() {
  const [progress, setProgress] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const targetRef = useRef({ val: 0 });
  const currentRef = useRef(0);

  useEffect(() => {
    let rafId = 0;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      gsap.killTweensOf(targetRef.current);
      targetRef.current.val = Math.min(Math.max(targetRef.current.val + e.deltaY * 0.0012, 0), 1);
    };

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setTilt({ x: nx * 14, y: ny * 10 });
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointermove', onPointerMove);

    const tick = () => {
      currentRef.current += (targetRef.current.val - currentRef.current) * 0.12;
      setProgress(currentRef.current);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      gsap.killTweensOf(targetRef.current);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  const animateMask = () => {
    if (targetRef.current.val >= 0.95) {
      targetRef.current.val = 0;
    }
    gsap.to(targetRef.current, {
      val: 1,
      duration: 1.45,
      ease: 'expo.inOut',
    });
  };

  const resetMask = () => {
    gsap.to(targetRef.current, {
      val: 0,
      duration: 0.9,
      ease: 'power3.inOut',
    });
  };

  const eased = progress * progress * (3 - 2 * progress);
  const insetTop = (1 - eased) * 18;
  const insetSide = (1 - eased) * 41.5;
  const radius = (1 - eased) * 16;
  const clipPath = `inset(${insetTop}% ${insetSide}% ${insetTop}% ${insetSide}% round ${radius}px)`;

  const splitOffset = eased * 180;
  const lightOpacity = Math.max(0, 1 - eased * 1.35);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#f5f4f0] text-[#111111] select-none">
      {/* Swiss Editorial Light Stage */}
      <div
        className="pointer-events-none absolute inset-0 flex flex-col justify-between px-8 py-24 sm:px-14"
        style={{ opacity: lightOpacity }}
      >
        <div className="flex items-center justify-between font-mono-code text-[10px] uppercase tracking-[0.24em] text-neutral-400">
          <span>EST. 2006</span>
          <span>BC, CA</span>
          <span>11:36 EST</span>
        </div>

        <div className="relative flex w-full max-w-6xl mx-auto items-center justify-between text-4xl font-semibold tracking-tight sm:text-7xl">
          <div
            className="flex flex-col gap-2"
            style={{ transform: `translateX(${-splitOffset}px)` }}
          >
            <span>We</span>
          </div>

          <div
            className="flex flex-col items-end gap-1 text-right"
            style={{ transform: `translateX(${splitOffset}px)` }}
          >
            <span>Make</span>
            <span className="font-serif-editorial italic font-normal">Interfaces</span>
          </div>
        </div>

        <div className="flex items-center justify-between font-mono-code text-[10px] uppercase tracking-[0.22em] text-neutral-400">
          <span>METALAB // ARCHIVE</span>
          <span>SCROLL OR ANIMATE TO OPEN APERTURE</span>
        </div>
      </div>

      {/* Expanding Dark Viewport with Real Iridescent 3D Chrome Star */}
      <div
        className="absolute inset-0 bg-[#080910] text-white"
        style={{ clipPath }}
      >
        <div
          className="absolute inset-0 flex items-center justify-center transition-transform duration-150 ease-out"
          style={{
            transform: `translate3d(${tilt.x}px, ${tilt.y}px, 0) scale(${1.32 - eased * 0.28})`,
          }}
        >
          <img
            src="/assets/metalab-chrome.jpg"
            alt="Iridescent 3D liquid chrome star sculpture"
            className="h-full w-full object-cover opacity-95"
          />
        </div>

        {/* Subtle Dark Vignette */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, transparent 25%, rgba(8,9,16,0.75) 95%)',
          }}
        />

        {/* Revealed Full Agency Navigation & Headline */}
        <div
          className="relative z-10 flex h-full w-full flex-col justify-between px-6 py-24 sm:px-14"
          style={{ opacity: Math.max(0, (eased - 0.35) / 0.65) }}
        >
          <div className="flex flex-col gap-2 max-w-xs">
            <span className="font-mono-code text-[10px] uppercase tracking-[0.24em] text-indigo-300/80 mb-1">
              Selected Partners
            </span>
            {CLIENTS.map((client) => (
              <div
                key={client}
                className="w-fit rounded-lg border border-white/15 bg-black/45 px-3 py-1.5 text-xs font-medium text-neutral-200 backdrop-blur-md transition hover:bg-white hover:text-black"
              >
                {client}
              </div>
            ))}
          </div>

          <div className="flex flex-col items-center text-center">
            <h2 className="text-4xl font-semibold tracking-tight sm:text-6xl">
              We make{' '}
              <span className="font-serif-editorial italic font-normal text-indigo-200">
                interfaces
              </span>
            </h2>
            <p className="mt-2.5 max-w-md text-xs text-neutral-300 sm:text-sm">
              Since 2006, shaping landmark digital brands, products, and tactile experiences.
            </p>
          </div>

          <div className="h-4" />
        </div>
      </div>

      {/* Reveal Controls */}
      <div className="fixed bottom-16 right-6 z-30 flex items-center gap-2 rounded-full border border-black/15 bg-white/90 p-1.5 shadow-md backdrop-blur-md">
        <button
          type="button"
          onClick={animateMask}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
        >
          <Play className="h-3 w-3" />
          <span>Animate Mask</span>
        </button>
        <button
          type="button"
          onClick={resetMask}
          aria-label="Reset mask"
          className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-700 transition hover:bg-black/10"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
