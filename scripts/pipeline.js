// Four views of the same lattice: the hub, a message, a routing loop and a store.
// Keeping the sample order stable makes the entire sequence reversible.
(() => {
  'use strict';

  const overview = document.querySelector('#overview');
  const frame = overview.querySelector('.story-frame');
  const canvas = document.querySelector('#points');
  const ctx = canvas.getContext('2d');
  const stations = [...overview.querySelectorAll('.station')];
  const captions = [...overview.querySelectorAll('.explanation')];
  const routes = overview.querySelectorAll('.route i');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const { gsap, ScrollTrigger } = window;
  const clamp = n => Math.min(1, Math.max(0, n));
  const ease = n => clamp(n) ** 2 * (3 - 2 * clamp(n));
  const turn = Math.PI * 2;

  function buildLattice(n) {
    const count = n * n * 3;
    const shapes = Array.from({ length: 4 }, () => new Float32Array(count * 4));
    // Parametric trefoil with a tubular cross-section. The tangent frame
    // rotates with the strand, so the face highlights travel around its bends.
    function strand(t) {
      const radius = .66 + .32 * Math.cos(3 * t);
      return [radius * Math.cos(2*t), radius * Math.sin(2*t), .45 * Math.sin(3*t)];
    }
    for (let i = 0; i < count; i++) {
      const layer = Math.floor(i / (n*n));
      const u = i % n / (n-1);
      const v = Math.floor(i/n) % n / (n-1);
      const x = 2*u - 1;
      const y = 2*v - 1;
      const edge = Math.min(u,1-u,v,1-v);
      const pos = i * 4;
      shapes[0].set([.85*x, (layer-1)*.53, .85*y, edge < .025 ? 1.2 : .66], pos);

      // An open silver envelope with a ruby sheet extending above the fold.
      if (layer === 0) {
        const flap = .72*(1-Math.abs(x));
        shapes[1].set([x, -.18 - flap*v, -.12 - v*.16, .54], pos);
      } else if (layer === 1) {
        const line = (Math.abs(v-.2) < .023 && u < .62) || Math.abs(v-.35) < .02;
        shapes[1].set([x*.81, -.79 + 1.18*v, 0, line && u > .1 && u < .9 ? .06 : 1], pos);
      } else {
        const top = -.21 + .64*(1-Math.abs(x));
        const fy = top + (.86-top)*v;
        const seam = Math.abs(fy - (.23 + .63*Math.abs(x)));
        shapes[1].set([x, fy, .16 + .08*v, seam < .025 ? .1 : (edge < .02 ? 1.5 : .87)], pos);
      }

      const t = Math.floor(i/(n/2)) / (6*n) * turn;
      const angle = (i % (n/2)) / (n/2) * turn;
      const [cx,cy,cz] = strand(t);
      let [dx,dy,dz] = strand(t+.001);
      dx -= cx; dy -= cy; dz -= cz;
      const length = Math.hypot(dx,dy,dz);
      const flat = Math.hypot(dx,dy);
      const a = .185*Math.cos(angle), b = .185*Math.sin(angle);
      shapes[2].set([
        cx - dy/flat*a - dx*dz/(length*flat)*b,
        cy + dx/flat*a - dy*dz/(length*flat)*b,
        cz + flat/length*b, .76 + b
      ], pos);

      // A continuous spiral on each disk ends at a precise cylindrical rim.
      const ring = i % (n*n);
      const level = Math.floor(ring/(2*n));
      const theta = ring/(2*n)*turn;
      const cap = n*.25;
      const radius = level < cap ? Math.sqrt((level+.5)/cap)*.91 : .92;
      const depth = Math.max(0, (level-cap)/(n*.5-cap-1));
      shapes[3].set([Math.cos(theta)*radius, (layer-1)*.55 + depth*.31 - .12,
        Math.sin(theta)*radius, level === cap || depth === 1 ? 1.45 : (level < cap ? .56 : 1)], pos);
    }
    return { shapes, count, n };
  }

  let model, width, height, palette;
  let position = 0;
  let active = 0;
  let scrollRange;
  const stops = [0, .15, .51, .88];

  function sizeCanvas() {
    if (!ctx) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width*ratio);
    canvas.height = Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const night = document.documentElement.dataset.theme === 'dark';
    palette = night ? ['#ecedf4', '#ff3947'] : ['#252129','#c00c22'];
    if (model) paint(position);
  }

  function paint(p) {
    if (!ctx || !model || !width || !height) return;
    const {count, shapes, n} = model;
    const segment = p < .255 ? 0 : p < .638 ? 1 : 2;
    const start = [-.026,.255,.638][segment];
    const morph = ease((p-start)/[.146,.19,.19][segment]);
    const amount = segment + morph;
    const open = ease((p-1)/.22);
    if (open === 1) { ctx.clearRect(0,0,width,height); return; }
    const spread = Math.sin(Math.PI*morph);
    const yaw = -.73 + Math.min(amount,1)*.55 + (p-.14)*.86 + spread*.35;
    const pitch = .56 - Math.min(1,amount)*.47 + .34*clamp(amount-2) + open*.66;
    const bank = -.04 + ease((p-.25)/.56)*turn + open*.36;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cx = Math.cos(pitch), sx = Math.sin(pitch);
    const cb = Math.cos(bank), sb = Math.sin(bank);
    const scale = Math.min(width,height) * .316 * (1 + open * 1.35);
    const fadeStart = Math.min(width,height) * .38;
    const fadeWidth = Math.min(width,height) * .115;
    const dot = Math.max(.85, scale/n * .53);
    const a = shapes[segment], b = shapes[segment+1];
    ctx.clearRect(0,0,width,height);
    const layerSize = count/3;
    for (let i = 0; i < count; i++) {
      const offset = 4*i;
      const row = i % n;
      const blend = clamp(morph + spread*(row/n-.5)*.22);
      const rest = 1 - blend;
      const x = a[offset]*rest + b[offset]*blend;
      const y = a[offset+1]*rest + b[offset+1]*blend;
      const z = a[offset+2]*rest + b[offset+2]*blend;
      const lum = a[offset+3]*rest + b[offset+3]*blend;
      const vx = x*cy + z*sy;
      const vz = z*cy - x*sy;
      const vy = y*cx + vz*sx;
      const depth = vz*cx - y*sx;
      const lens = 4.6 / (4.6 - depth);
      const size = dot * lens * (1 + .28*lum);
      const px = (vx*cb - vy*sb)*scale*lens + width*.5;
      const py = (vy*cb + vx*sb)*scale*lens + height*.5;
      if (i % layerSize === 0) ctx.fillStyle = palette[i === layerSize ? 1 : 0];
      const edge = Math.max(Math.abs(px-width*.5),Math.abs(py-height*.5));
      const fade = open ? 1-clamp((edge-fadeStart)/fadeWidth) : 1;
      ctx.globalAlpha = clamp(lum*(.78 + .38*depth)) * (1-.38*spread) * (1-open) * fade;
      ctx.fillRect(px-size*.5,py-size*.5,size,size);
    }
    ctx.globalAlpha = 1;
  }
  function select(index, animate) {
    if (active === index) return;
    const direction = Math.sign(index-active);
    active = index;
    captions.forEach((caption, i) => { caption.hidden = i !== index; });
    stations.forEach((button,i) => button.setAttribute('aria-expanded', index === i+1));
    if (!animate || reduced.matches) return;
    const [heading, paragraph] = captions[index].children;
    heading.animate([
      { opacity: .22, transform: 'translateY(' + 42*direction + 'px)', clipPath: 'inset(0 0 70%)' },
      { opacity: 1, transform: 'translateY(0)', clipPath: 'inset(0 0 0)' }
    ], { duration: 430, easing: 'cubic-bezier(.16,1,.3,1)' });
    paragraph.animate([{ opacity: .1, transform: 'translateY(' + 18*direction + 'px)' },
      { opacity: 1, transform: 'translateY(0)' }], { duration: 420, easing: 'cubic-bezier(.23,1,.32,1)' });
  }

  function render(p) {
    position = p;
    select(p < .045 ? 0 : p < .35 ? 1 : p < .73 ? 2 : 3, true);
    routes.forEach((line, i) => {
      line.style.transform = 'scaleX(' + clamp((p-.15-i*.36)/.36) + ')';
    });
    paint(p);
  }

  sizeCanvas();
  new ResizeObserver(sizeCanvas).observe(canvas);
  new MutationObserver(sizeCanvas).observe(document.documentElement, { attributeFilter:['data-theme'] });
  const prepare = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    prepare.disconnect();
    model = buildLattice(width < 480 ? 36 : 52);
    paint(position);
  }, { rootMargin: '360px' });
  prepare.observe(canvas);

  // A stage button moves to that exact point on the same native scroll track.
  // Small-height and reduced-motion views use direct selection without pinning.
  stations.forEach((button,i) => button.addEventListener('click', event => {
    const target = stops[i+1];
    if (scrollRange) {
      const {start, end} = scrollRange;
      window.scrollTo({ top: start + (end-start)*target, behavior: 'instant' });
    }
    select(i+1, event.detail > 0);
    render(target);
  }));

  if (!gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference) and (min-height: 600px)', () => {
    overview.classList.add('scrolling');
    // Measure the stationary section, not its sticky child. Use the same
    // time coordinate in both directions, including the two free ends.
    function update(self) {
      if (!scrollRange) return;
      const {start, end} = scrollRange;
      const y = self.scroll();
      if (y < start) render(.33 * (y-start) / (start-self.start));
      else if (y > end) render(1 + .3 * (y-end) / (self.end-end));
      else render((y-start)/(end-start));
    }
    ScrollTrigger.create({
      trigger: overview, start: 'top bottom', end: 'bottom top',
      onUpdate: update,
      onRefresh(self) {
        const start = self.end - overview.offsetHeight - parseFloat(getComputedStyle(frame).top);
        scrollRange = { start, end: start + overview.offsetHeight - frame.offsetHeight };
        update(self);
      }
    });
    return () => {
      scrollRange = null;
      overview.classList.remove('scrolling');
      render(stops[active]);
    };
  });
})();
