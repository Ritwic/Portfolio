import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function animatePage(main: HTMLElement) {
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.fromTo(
      main,
      { y: 7, opacity: 0.88 },
      { y: 0, opacity: 1, duration: 0.36, ease: 'power3.out', clearProps: 'transform,opacity' },
    );
    main.querySelectorAll('[data-reveal]').forEach((element) => {
      gsap.fromTo(
        element,
        { y: 10 },
        {
          y: 0,
          duration: 0.48,
          clearProps: 'transform',
          scrollTrigger: { trigger: element, start: 'top 94%', once: true },
        },
      );
    });
  });
  return () => media.revert();
}
