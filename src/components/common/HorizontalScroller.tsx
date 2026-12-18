import React, { useCallback, useEffect, useRef, useState } from 'react';

export function HorizontalScroller({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const content = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [state, setState] = useState({ width: 100, left: 0, needed: false });
  const [dragging, setDragging] = useState(false);

  const measure = useCallback(() => {
    const el = content.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const width = max > 0 ? Math.max(16, (el.clientWidth / el.scrollWidth) * 100) : 100;
    setState({ width, left: max > 0 ? (el.scrollLeft / max) * (100 - width) : 0, needed: max > 0 });
  }, []);

  useEffect(() => {
    const el = content.current;
    if (!el) return;
    measure();
    el.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    return () => { el.removeEventListener('scroll', measure); window.removeEventListener('resize', measure); };
  }, [measure]);

  const move = (x: number) => {
    const el = content.current;
    const bar = track.current;
    if (!el || !bar) return;
    const box = bar.getBoundingClientRect();
    el.scrollLeft = Math.max(0, Math.min(1, (x - box.left) / box.width)) * (el.scrollWidth - el.clientWidth);
  };

  return <div className="bc-custom-slider">
    <div ref={content} className={`bc-custom-slider-content overflow-x-auto ${className}`}>{children}</div>
    <div ref={track} className={`bc-custom-slider-track${state.needed ? '' : ' is-hidden'}`}
      onPointerDown={(e) => { setDragging(true); move(e.clientX); }}
      onPointerMove={(e) => { if (dragging) move(e.clientX); }}
      onPointerUp={() => setDragging(false)} onPointerLeave={() => setDragging(false)}>
      <span className="bc-custom-slider-thumb" style={{ width: `${state.width}%`, left: `${state.left}%` }}
        onPointerDown={(e) => { e.stopPropagation(); setDragging(true); }} />
    </div>
  </div>;
}
