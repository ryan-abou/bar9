// A spring set the way Apple sets them: a damping ratio (1 = settles without overshoot, below 1 = a little
// bounce) and a response in seconds (lower = quicker). It always moves on from where the thing is right now
// and keeps its speed when the target changes, so whatever it drives can be redirected mid-motion without
// a jump or a sudden stop.
export interface Spring {
  x: number;
  v: number;
  to: number;
  params(damping: number, response: number): Spring;
  go(to: number, velocity?: number): Spring;
  set(x: number): Spring;
  stop(): Spring;
}

export function spring(x: number, onFrame: () => void): Spring {
  let k = 0;
  let c = 0;
  let raf = 0;
  let last = 0;
  const s: Spring = {
    x,
    v: 0,
    to: x,
    params(damping, response) {
      k = (2 * Math.PI / response) ** 2;
      c = (4 * Math.PI * damping) / response;
      return s;
    },
    go(to, velocity) {
      s.to = to;
      if (velocity != null) s.v = velocity;
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
      return s;
    },
    set(x) {
      s.stop();
      s.x = s.to = x;
      onFrame();
      return s;
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
      s.v = 0;
      return s;
    },
  };
  function tick(now: number) {
    const dt = Math.min(0.064, (now - last) / 1000);
    const n = Math.max(1, Math.ceil(dt * 240));
    const h = dt / n;
    last = now;
    for (let i = 0; i < n; i++) {
      s.v += (-k * (s.x - s.to) - c * s.v) * h;
      s.x += s.v * h;
    }
    if (Math.abs(s.v) < 0.005 && Math.abs(s.x - s.to) < 0.005) {
      s.x = s.to;
      s.v = 0;
      raf = 0;
      onFrame();
      return;
    }
    onFrame();
    raf = requestAnimationFrame(tick);
  }
  return s.params(1, 0.35);
}

// Past a boundary, follow less and less the further it goes, instead of stopping dead.
export function rubberband(over: number, size: number, c = 0.55) {
  return (over * size * c) / (size + c * Math.abs(over));
}
