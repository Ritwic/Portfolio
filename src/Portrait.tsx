import { useEffect, useRef } from 'react';
import { mountHalftone } from './halftone';

export function Portrait({ className }: { className?: string }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (wrapper.current && canvas.current) return mountHalftone(wrapper.current, canvas.current);
  }, []);
  return (
    <div className={className} ref={wrapper}>
      <img
        src="/art/portrait.webp"
        srcSet="/art/portrait-small.webp 384w, /art/portrait-medium.webp 656w, /art/portrait.webp 768w"
        sizes="(max-width: 699px) 92vw, 54vw"
        width="768"
        height="700"
        alt="Halftone portrait of Ritwik Raj"
        fetchPriority="high"
      />
      <canvas ref={canvas} aria-hidden="true" hidden />
    </div>
  );
}
