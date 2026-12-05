const interaction = { radius: 76, displacement: 12, stiffness: 0.16, damping: 0.69 };
type Dot = { x: number; y: number; radius: number; dx: number; dy: number; vx: number; vy: number };

function sampleDots(source: HTMLImageElement, width: number, height: number): Dot[] {
  const buffer = document.createElement('canvas');
  buffer.width = Math.round(width);
  buffer.height = Math.round(height);
  const context = buffer.getContext('2d', { willReadFrequently: true });
  if (!context) return [];
  context.drawImage(source, 0, 0, buffer.width, buffer.height);
  const pixels = context.getImageData(0, 0, buffer.width, buffer.height).data;
  const step = Math.max(3, width / 200);
  const dots: Dot[] = [];
  // Rotate the sampling lattice to reproduce an angled print screen.
  const angle = (23 * Math.PI) / 180;
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  const firstRow = Math.floor((-buffer.width * sine) / step);
  const lastRow = Math.ceil((buffer.height * cosine) / step);
  const lastColumn = Math.ceil((buffer.width * cosine + buffer.height * sine) / step);
  for (let row = firstRow; row <= lastRow; row++) {
    const v = row * step;
    for (let column = 0; column <= lastColumn; column++) {
      const u = column * step;
      const x = u * cosine - v * sine;
      const y = u * sine + v * cosine;
      if (x < 0 || x >= buffer.width || y < 0 || y >= buffer.height) continue;
      const index = (Math.floor(y) * buffer.width + Math.floor(x)) * 4;
      const edge = Math.abs(x / width - 0.5) * 2;
      const grain =
        0.006 * Math.sin(x * 0.061 + y * 0.038) + 0.004 * Math.sin(x * 0.14 - y * 0.088);
      const fade = Math.max(
        0,
        Math.min(1, (1 - y / height - 0.27 * edge ** 2 + grain) / (0.22 + 0.23 * edge)),
      );
      const ink = (((1 - pixels[index] / 255) ** 1.22 * pixels[index + 3]) / 255) * fade;
      const radius = step * 0.65 * Math.sqrt(ink);
      if (radius > 0.21) dots.push({ x, y, radius, dx: 0, dy: 0, vx: 0, vy: 0 });
    }
  }
  return dots;
}

export function mountHalftone(wrapper: HTMLDivElement, canvas: HTMLCanvasElement) {
  const preference = matchMedia(
    '(prefers-reduced-motion: no-preference) and (pointer: fine) and (hover: hover)',
  );
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (
    (memory && memory <= 2) ||
    typeof IntersectionObserver === 'undefined' ||
    typeof ResizeObserver === 'undefined'
  )
    return;
  const context = canvas.getContext('2d');
  if (!context) return;

  let dots: Dot[] = [];
  let frame = 0;
  let visible = false;
  let pointer: { x: number; y: number } | undefined;
  let width = 0;
  let height = 0;
  const source = new Image();

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    canvas.hidden = true;
    pointer = undefined;
    for (const dot of dots) dot.dx = dot.dy = dot.vx = dot.vy = 0;
  }

  function draw() {
    frame = 0;
    if (!context) return;
    context.clearRect(0, 0, width, height);
    context.beginPath();
    let unsettled = false;
    for (const dot of dots) {
      let tx = 0;
      let ty = 0;
      if (pointer) {
        const dx = dot.x - pointer.x;
        const dy = dot.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance > 0 && distance < interaction.radius) {
          const force =
            ((1 - distance / interaction.radius) ** 2 * interaction.displacement) / distance;
          tx = dx * force;
          ty = dy * force;
        }
      }
      dot.vx = (dot.vx + (tx - dot.dx) * interaction.stiffness) * interaction.damping;
      dot.vy = (dot.vy + (ty - dot.dy) * interaction.stiffness) * interaction.damping;
      dot.dx += dot.vx;
      dot.dy += dot.vy;
      unsettled ||=
        Math.abs(dot.vx) + Math.abs(dot.vy) + Math.abs(dot.dx - tx) + Math.abs(dot.dy - ty) > 0.035;
      context.moveTo(dot.x + dot.dx + dot.radius, dot.y + dot.dy);
      context.arc(dot.x + dot.dx, dot.y + dot.dy, dot.radius, 0, Math.PI * 2);
    }
    context.fillStyle = '#101010';
    context.fill();
    // Keep displaced dots and dot edges inside the portrait's alpha silhouette.
    context.globalCompositeOperation = 'destination-in';
    context.drawImage(source, 0, 0, width, height);
    context.globalCompositeOperation = 'source-over';
    if (unsettled) frame = requestAnimationFrame(draw);
  }

  function resize() {
    stop();
    dots = [];
    if (!context || !preference.matches || !source.naturalWidth) return;
    ({ width, height } = wrapper.getBoundingClientRect());
    if (width < 1 || height < 1) return;
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    try {
      dots = sampleDots(source, width, height);
    } catch {
      stop();
    }
  }

  function syncPreference() {
    if (preference.matches && !source.src) source.src = '/art/portrait-source.webp';
    resize();
  }

  function move(event: PointerEvent) {
    if (
      !preference.matches ||
      !visible ||
      document.hidden ||
      event.pointerType === 'touch' ||
      !dots.length
    )
      return;
    const area = wrapper.getBoundingClientRect();
    pointer = { x: event.clientX - area.left, y: event.clientY - area.top };
    canvas.hidden = false;
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function leave() {
    pointer = undefined;
    if (!canvas.hidden && !frame) frame = requestAnimationFrame(draw);
  }

  function visibility() {
    if (document.hidden) stop();
  }

  source.onload = resize;
  source.onerror = stop;
  const sizes = new ResizeObserver(resize);
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) stop();
  });
  sizes.observe(wrapper);
  view.observe(wrapper);
  syncPreference();
  preference.addEventListener('change', syncPreference);
  wrapper.addEventListener('pointermove', move, { passive: true });
  wrapper.addEventListener('pointerleave', leave);
  document.addEventListener('visibilitychange', visibility);
  return () => {
    stop();
    source.onload = source.onerror = null;
    sizes.disconnect();
    view.disconnect();
    preference.removeEventListener('change', syncPreference);
    wrapper.removeEventListener('pointermove', move);
    wrapper.removeEventListener('pointerleave', leave);
    document.removeEventListener('visibilitychange', visibility);
  };
}
