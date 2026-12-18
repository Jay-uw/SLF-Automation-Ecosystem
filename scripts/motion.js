(() => {
  'use strict';

  const canvas = document.querySelector('#network');
  const hero = document.querySelector('.hero');
  const art = document.querySelector('.sculpture');
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 767px)');

  // Each route is a cubic curve in the plane of the glass. Its last control
  // point also sets the direction from which moving tickets reach the stack.
  let width, height, paths, dark;
  let frame = 0, last = 0, visible = false;

  function measure() {
    const dpr = Math.min(devicePixelRatio || 1, 1.75);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dark = document.documentElement.dataset.theme === 'dark';
    const mobile = narrow.matches;
    const reach = mobile ? .54 : .36;
    const red = dark ? '249,56,64' : '188,23,35';
    const grey = dark ? '207,204,210' : '113,106,114';
    paths = [];
    for (const side of [-1, 1]) {
      const start = width * (.5 + side * reach);
      const ink = ctx.createLinearGradient(start, 0, width * .5, 0);
      const silver = ctx.createLinearGradient(start, 0, width * .5, 0);
      const opacity = dark ? .55 : .46;
      for (const [paint, colour, strength] of [[ink, red, opacity], [silver, grey, .32]]) {
        paint.addColorStop(0, `rgba(${colour},0)`);
        paint.addColorStop(.4, `rgba(${colour},${strength * .54})`);
        paint.addColorStop(.76, `rgba(${colour},${strength})`);
      }
      // Two bundles per side. The outer tracks separate, then converge again.
      for (const branch of [-1, 1]) {
        const primary = side * branch === -1;
        const count = primary ? 27 : 11;
        for (let i = 0; i < count; i++) {
          const t = i / (count - 1);
          const x0 = start, x1 = start - width * side * reach * .5;
          const x2 = width * (.5 + side * reach * .63), x3 = width * .5;
          const y0 = height * (.52 + branch * (.14 + t * .46));
          const y1 = height * (.52 + branch * (.52 - t * .28));
          const y2 = height * (.52 + branch * (-.07 + t * .23));
          const y3 = height * (.52 + branch * (t - .5) * .04);
          const trace = new Path2D();
          trace.moveTo(x0, y0);
          trace.bezierCurveTo(x1, y1, x2, y2, x3, y3);
          paths.push({
            trace, paint: primary ? ink : silver, side, primary, i,
            x: [x0,x1,x2,x3], y: [y0,y1,y2,y3]
          });
        }
      }
    }
    draw(performance.now());
  }

  function cubic([a,b,c,d], t) {
    const r = 1 - t;
    return r*r*r*a + 3*r*r*t*b + 3*r*t*t*c + t*t*t*d;
  }

  function draw(now) {
    ctx.clearRect(0,0,width,height);
    const time = reduce.matches ? 0 : now / 1000;
    for (const { trace, paint, side, primary, i, x, y } of paths) {
      ctx.lineWidth = primary && i % 5 === 0 ? 1.15 : .68;
      // Offset a family of nearby paths together, never the text or controls.
      const drift = reduce.matches ? 0 : Math.sin(time*.65 + i*.13 + side) * height*.019;
      ctx.save();
      ctx.translate(0, drift);
      ctx.strokeStyle = paint;
      ctx.stroke(trace);
      if (i % 3 !== 1) {
        ctx.restore();
        continue;
      }
      const progress = (time * (.064 + i * .002) + i * .376 + (primary ? .29 : 0)) % 1;
      const t = side === 1 ? 1 - progress : progress;
      ctx.fillStyle = primary ? (dark ? '#ff686e' : '#c91d29') : (dark ? '#ccbbc0' : '#92858a');
      ctx.globalAlpha = Math.min(t * 4, 1) * (primary ? .9 : .64);
      ctx.beginPath();
      ctx.arc(cubic(x,t), cubic(y,t), i % 2 ? 2.2 : 1.55, 0, 2 * Math.PI);
      ctx.fill();
      ctx.restore();
    }
  }

  function tick(now) {
    if (now - last > 32) {
      draw(now);
      last = now;
    }
    frame = requestAnimationFrame(tick);
  }
  function playIfVisible() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden && !reduce.matches) frame = requestAnimationFrame(tick);
    else draw(0);
  }
  if (ctx) {
    measure();
    new ResizeObserver(measure).observe(canvas);
    new MutationObserver(measure).observe(document.documentElement, { attributeFilter: ['data-theme'] });
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      playIfVisible();
    }).observe(hero);
    document.addEventListener('visibilitychange', playIfVisible);
    reduce.addEventListener('change', playIfVisible);
  }

  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const media = gsap.matchMedia();
  media.add({
    motion: '(prefers-reduced-motion: no-preference)',
    desktop: '(min-width: 1024px)',
    pointer: '(hover: hover) and (pointer: fine)',
    phone: '(max-width: 767px)'
  }, context => {
    const { motion, desktop, pointer, phone } = context.conditions;
    if (!motion) return;
    const scrub = (trigger, start, end) => ({ trigger, start, end, scrub: true, invalidateOnRefresh: true });
    const image = art.querySelector('img');
    const intro = document.querySelector('.intro');

    if (hero.getBoundingClientRect().top >= 0) {
      gsap.from(image, { opacity: .25, scale: .9, y: 22, duration: .76, ease: 'power3.out', clearProps: 'scale,opacity,y' });
      gsap.from(intro.querySelectorAll('h1 > span, p, .actions'), {
        y: 16, opacity: .4, stagger: .055, duration: .52, ease: 'power3.out', clearProps: 'transform,opacity'
      });
    }
    // The image and its data paths separate as the dot sculpture arrives.
    const exit = gsap.timeline({
      defaults: { ease: 'none', duration: 1 },
      scrollTrigger: scrub(phone ? '.art' : '.hero', phone ? 'clamp(top 42%)' : 'clamp(top 10%)', 'bottom top')
    });
    exit.to(art, { transformPerspective: 1450, rotation: -18, rotationY: 26,
      yPercent: 28, xPercent: phone ? -18 : -43, scale: .55, opacity: .05 }, 0)
      .to(canvas, { yPercent: 19, rotation: -12, scale: 1.36, opacity: .26 }, 0)
      .to(intro.querySelector('h1'), { xPercent: -20, yPercent: -18, stagger: .08 }, 0)
      .to(intro.querySelector('p'), { yPercent: -23 }, 0);

    gsap.to('.page-progress', { scaleX: 1, ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: true, invalidateOnRefresh: true } });
    const story = gsap.timeline({scrollTrigger: scrub('#overview', 'top bottom', 'top 13%')});
    story.from('.signal', { xPercent: phone ? 0 : 52, yPercent: 14, opacity: .25, scale: .52, ease: 'power1.out' }, 0)
      .from('.pipeline', { xPercent: phone ? 0 : 12, y: 36, ease: 'power1.out' }, 0);

    // Build the lower scroll effects only as the reader approaches them.
    // Register these late callbacks with the same responsive GSAP context.
    const effects = new Map();
    const nearby = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        nearby.unobserve(entry.target);
        context.add(effects.get(entry.target));
      }
    }, {rootMargin: '650px 0px'});
    function near(section, setup) {
      effects.set(section, setup);
      nearby.observe(section);
    }
    // Time the entrances from the moment the content comes into view.
    // A fast anchor jump still gets the reveal. A slow scroll never parks
    // on clipped labels or partly transparent tracker controls.
    const activeEffects = new Set();
    const actions = new Map();
    const arrivals = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) actions.get(entry.target)(entry.boundingClientRect.top < 0 ? -1 : 1);
      }
    }, {rootMargin: '-68px 0px -9% 0px'});
    function enter(selector, reveal) {
      for (const node of document.querySelectorAll(selector)) {
        actions.set(node, sign => reveal(node, sign));
        arrivals.observe(node);
      }
    }
    function animate(node, frames, duration, delay = 0) {
      if (!node || !node.animate) return;
      const fx = node.animate(frames, {
        duration, delay, easing: 'cubic-bezier(.2,.72,.2,1)', fill: 'backwards'
      });
      activeEffects.add(fx);
      fx.onfinish = () => activeEffects.delete(fx);
    }
    enter('.section-heading, .ticket-heading', (heading, sign) => {
      animate(heading.querySelector('h2'), [
        { transform: 'translateY(' + sign*44 + 'px) rotate(-2deg)', clipPath: 'inset(0 0 92%)' },
        { transform: 'none', clipPath: 'inset(-12% -8% -15%)' }
      ], 660);
      animate(heading.querySelector('p, .controls'), [
        { transform:'translateY(' + sign*24 + 'px)', opacity:.25 }, { transform:'none', opacity:1 }
      ], 520, 65);
    });
    enter('.ticket-orbit', orbit => {
      animate(orbit, [
        { transform:'perspective(1400px) translateY(55px) rotateX(12deg) scale(.83)' },
        { transform:'none' }
      ], 680);
    });
    enter('.explorer', (explorer, sign) => {
      const tabs = [...explorer.querySelectorAll('.tab-btn')];
      if (sign < 0) tabs.reverse();
      tabs.forEach((tab,i) => animate(tab, [
        { transform: desktop ? 'translateX(-55px)' : 'translateY(26px)', opacity:.22 },
        { transform:'none', opacity:1 }
      ], 460, Math.min(i, 10)*39));
      animate(explorer.querySelector('#tabContent'), [
        { transform: 'perspective(1500px) translateY(' + sign*(phone ? 46 : 86) + 'px) rotateX(' + sign*10 + 'deg) scale(.945)', opacity:.36 },
        { transform: 'none', opacity:1 }
      ], 690, 40);
    });
    enter('.matrix-filter-bar', (bar, sign) => {
      bar.querySelectorAll('.filter-btn').forEach((button,i) => animate(button, [
        { transform:'translateY(' + sign*25 + 'px)', opacity:.2 }, { transform:'none', opacity:1 }
      ], 420, i*36));
    });
    enter('.matrix-shell', (shell, sign) => {
      animate(shell, [
        { transform:'perspective(1600px) translateY(' + sign*70 + 'px) rotateX(' + sign*12 + 'deg) scale(.955)', opacity:.45 },
        { transform:'none', opacity:1 }
      ], 680);
    });
    near(document.querySelector('#matrix'), () => {
      // A single scroll range drives the wave. Only touch a row while
      // its symbols are entering, keeping the fixed text column in place.
      const table = document.querySelector('#matrixBody');
      const rows = [...table.rows].map(row => ({
        row, icons: [...row.querySelectorAll('.ti')]
      }));
      function drawRows(self) {
        const span = self.end-self.start;
        const distance = span*self.progress;
        for (const row of rows) {
          const part = Math.max(0, Math.min(1,(distance-row.top)/row.range));
          if (row.part === part) continue;
          row.part = part;
          row.icons.forEach((icon,i) => {
            const t = Math.max(0,Math.min(1,1.9*part-i*.08));
            const reverse = (1-t)**3;
            icon.style.transform = reverse ? 'translateY(' + reverse*17 + 'px) scale(' + (1-reverse*.68) + ')' : '';
            icon.style.opacity = reverse ? 1-reverse*.7 : '';
          });
        }
      }
      ScrollTrigger.create({
        trigger: table, start:'top bottom', end:'clamp(bottom 71%)',
        onRefresh(self) {
          const top = table.getBoundingClientRect().top;
          for (const row of rows) {
            row.top = row.row.getBoundingClientRect().top - top;
            // Even a tall monitor must have enough remaining scroll for
            // the final comparison row to reach full size and contrast.
            row.range = Math.max(1, Math.min(.29*innerHeight, self.end-self.start-row.top));
          }
          drawRows(self);
        },
        onUpdate(self) { if (rows[0].top !== undefined) drawRows(self); }
      });
      return () => {
        for (const row of rows) for (const icon of row.icons) {
          icon.style.removeProperty('transform');
          icon.style.removeProperty('opacity');
        }
      };
    });
    near(document.querySelector('footer'), () => {
      gsap.from('.footer-layout > *', {
        y: 22, stagger: .07, ease: 'power2.out',
        scrollTrigger: scrub('footer', 'clamp(top 100%)', 'max')
      });
    });
    let mounted = false;
    const sizeObserver = new ResizeObserver(() => {
      if (mounted) ScrollTrigger.refresh();
      mounted = true;
    });
    sizeObserver.observe(document.querySelector('#tabContent'));
    sizeObserver.observe(document.querySelector('.story-frame'));
    function disconnect() {
      arrivals.disconnect();
      for (const fx of activeEffects) fx.cancel();
      nearby.disconnect();
      sizeObserver.disconnect();
    }

    if (!pointer || phone) return disconnect;
    const tiltX = gsap.quickTo(image, 'rotationX', { duration: .55, ease: 'power3.out' });
    const tiltY = gsap.quickTo(image, 'rotationY', { duration: .55, ease: 'power3.out' });
    function tilt(event) {
      const box = hero.getBoundingClientRect();
      tiltX((.5 - (event.clientY - box.top) / box.height) * 10);
      tiltY((event.clientX / box.width - .5) * 14);
    }
    function resetTilt() { tiltX(0); tiltY(0); }
    hero.addEventListener('pointermove', tilt);
    hero.addEventListener('pointerleave', resetTilt);
    return () => {
      disconnect();
      hero.removeEventListener('pointermove', tilt);
      hero.removeEventListener('pointerleave', resetTilt);
    };
  });
})();
