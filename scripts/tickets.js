(() => {
  'use strict';
  const orbit = document.querySelector('.ticket-orbit');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const count = systems.length;
  orbit.innerHTML = systems.map(sys => `
    <a class="ticket-link" href="${sys.formLink}" target="_blank" rel="noopener noreferrer"
       draggable="false">
      <span class="ticket-paper">
        <span class="ticket-face">
          <strong>${sys.name}</strong>
          <span class="ticket-graphic">${icon(sys.icon)}</span>
        </span>
        <span class="ticket-stub">
          <span class="ticket-dept">${sys.badge}</span>
          <span class="ticket-action">New Ticket Form ${icon('arrow-up-right')}</span>
        </span>
      </span>
    </a>`).join('');
  const cards = [...orbit.children];
  const section = document.querySelector('#tickets');
  const stage = section.querySelector('.ticket-frame');
  const arrows = [...section.querySelectorAll('[data-turn]')];
  const meter = section.querySelector('.ticket-track i');
  const position = section.querySelector('#ticketPosition');
  const status = section.querySelector('#ticketStatus');
  const short = matchMedia('(max-height: 359px)');
  const last = cards.length - 1;
  const clamp = n => Math.max(0, Math.min(last, n));
  const pad = n => String(n).padStart(2, '0');
  section.style.setProperty('--steps', last);
  section.querySelector('#ticketCount').textContent = pad(count);

  let pinned, width, half, step, header;
  let drag, moving, suppressClick;
  let angle = 0, active = -1, lastDirection = 0;
  let pulseTimer, settleTimer, focusTimer;
  let lastGesture = -Infinity;

  // All controls share one continuous coordinate. The normal page scrollbar
  // remains in charge, including on touchscreens and at both ends of the rail.
  function start() {
    return section.getBoundingClientRect().top + window.scrollY - header;
  }
  function pulse(direction) {
    if (reduced.matches || !direction) return;
    const arrow = arrows[direction > 0 ? 1 : 0];
    if (!arrow.classList.contains('travelling')) {
      arrows.forEach(a => a.classList.toggle('travelling', a === arrow));
      arrow.querySelector('svg').animate([
        { transform: 'translateX(0)' },
        { transform: 'translateX(' + direction * 4 + 'px)', offset: .38 },
        { transform: 'translateX(0)' }
      ], {duration: 320, easing: 'ease-out'});
    }
    clearTimeout(pulseTimer);
    pulseTimer = setTimeout(() => arrow.classList.remove('travelling'), 235);
  }

  function paint(value, silent = false) {
    const next = clamp(value);
    if (!silent && Math.abs(next - angle) > .0001) {
      lastDirection = Math.sign(next - angle);
      pulse(lastDirection);
    }
    angle = next;
    const selection = Math.round(angle);
    if (active !== selection) {
      active = selection;
      position.textContent = pad(active+1);
      arrows[0].setAttribute('aria-disabled', active === 0);
      arrows[1].setAttribute('aria-disabled', active === last);
      clearTimeout(focusTimer);
      focusTimer = setTimeout(() => {
        status.textContent = systems[active].name + ', ' + (active+1) + ' of ' + count;
      }, 140);
    }
    meter.style.transform = 'scaleX(' + (angle+1)/count + ')';
    for (let i = 0; i < count; i++) {
      const card = cards[i];
      const offset = i-angle;
      // Let the two neighbouring forms peek in at either end. Only the
      // side previews wrap; the central selection always stops at 1 and 12.
      const d = offset - count * Math.round(offset/count);
      const distance = Math.abs(d);
      const visible = distance * width < half + width*1.2;
      card.tabIndex = i === active ? 0 : -1;
      card.style.visibility = visible ? 'visible' : 'hidden';
      if (!visible) continue;
      const depth = reduced.matches ? 0 : Math.min(2.4, distance);
      const tilt = Math.sign(d) * Math.min(1.45, depth) * 29;
      const x = d * width * (1.07 + .025*depth);
      const y = width * (.037 * Math.sign(d)*Math.sin(depth * 1.5) + .017 * depth);
      const z = -width * depth * .36;
      card.style.transform = `translate(-50%, -50%) perspective(${width*3.2}px)
        translate3d(${x}px,${y}px,${z}px) rotateY(${tilt}deg) rotateZ(${-tilt*.135}deg)`;
      card.style.zIndex = String(Math.round(100 - distance * 20));
    }
  }

  function cancelTurn() {
    clearTimeout(settleTimer);
    if (moving) cancelAnimationFrame(moving.frame);
    moving = null;
  }
  function setAngle(value) {
    value = clamp(value);
    if (pinned) window.scrollTo({top: start() + value*step, behavior:'instant'});
    paint(value);
  }
  function go(target, instant = false) {
    cancelTurn();
    const to = clamp(target);
    const from = angle;
    if (instant || reduced.matches || Math.abs(to-from) < .008) {
      setAngle(to);
      return;
    }
    const duration = Math.min(490, 230 + 170*Math.abs(to-from));
    const began = performance.now();
    moving = { to };
    function advance(now) {
      const t = Math.min(1, Math.max(0, (now-began)/duration));
      setAngle(from + (to-from) * (1-(1-t)**3));
      if (t < 1) moving.frame = requestAnimationFrame(advance);
      else moving = null;
    }
    moving.frame = requestAnimationFrame(advance);
  }

  function readScroll(silent = false) {
    if (!pinned || moving || drag?.origin !== undefined) return;
    const raw = clamp((window.scrollY-start()) / step);
    // A browser can round scrollTop to a whole device pixel.
    const value = Math.abs(raw-Math.round(raw))*step < 1 ? Math.round(raw) : raw;
    if (!silent && value === angle) return;
    clearTimeout(settleTimer);
    paint(value, silent || Math.abs(value-angle) > 2);
    // Settle a partial wheel/touch gesture without interrupting a fling,
    // a jump to an anchor, or a drag of the native page scrollbar.
    if (silent || value % 1 === 0 || performance.now()-lastGesture > 1000) return;
    settleTimer = setTimeout(() => {
      if (drag || moving || document.querySelector('dialog[open]')) return;
      const bias = lastDirection * .22;
      go(Math.round(value + bias));
    }, 195);
  }

  function measure() {
    cancelTurn();
    pinned = !reduced.matches && !short.matches;
    section.classList.toggle('scrolling', pinned);
    width = cards[0].offsetWidth;
    half = orbit.clientWidth/2;
    header = document.querySelector('.site-header').offsetHeight;
    step = (section.offsetHeight-stage.offsetHeight) / last;
    if (pinned && step > 0) readScroll(true);
    else {
      pinned = false;
      section.classList.remove('scrolling');
      paint(Math.round(angle), true);
    }
  }
  measure();
  const sizes = new ResizeObserver(measure);
  sizes.observe(section);
  sizes.observe(orbit);
  sizes.observe(document.querySelector('#overview'));
  reduced.addEventListener('change', measure);
  short.addEventListener('change', measure);
  window.addEventListener('scroll', () => readScroll(), { passive:true });
  for (const event of ['wheel', 'touchstart', 'touchmove']) {
    window.addEventListener(event, () => {
      lastGesture = performance.now();
      cancelTurn();
    }, {passive:true});
  }
  window.addEventListener('pointerdown', event => {
    if (!event.target.closest('[data-turn]')) cancelTurn();
  });
  window.addEventListener('keydown', event => {
    if (['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key)) cancelTurn();
  }, true);

  arrows.forEach(button => button.addEventListener('click', () => {
    const target = clamp((moving?.to ?? active) + Number(button.dataset.turn));
    if (target !== active || angle !== target) go(target);
  }));
  orbit.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const target = event.key === 'Home' ? 0 : event.key === 'End' ? last
      : clamp(active + (event.key === 'ArrowRight' ? 1 : -1));
    go(target, true);
    cards[target].focus({ preventScroll:true });
  });
  orbit.addEventListener('focusin', event => {
    if (!drag && event.target.matches(':focus-visible') && cards.includes(event.target)) {
      go(cards.indexOf(event.target), true);
    }
  });

  orbit.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    drag = { x:event.clientX, y:event.clientY, id:event.pointerId };
  });
  orbit.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    if (drag.origin === undefined) {
      if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(event.clientY-drag.y)) return;
      cancelTurn();
      drag.origin = angle;
      orbit.setPointerCapture(event.pointerId);
      orbit.classList.add('dragging');
    }
    setAngle(drag.origin - dx/(width*1.08));
  });
  function release(event) {
    if (event.pointerId !== drag?.id) return;
    if (drag.origin !== undefined) {
      suppressClick = true;
      const distance = angle-drag.origin;
      const shift = Math.abs(distance) > .13 ? Math.sign(distance)*Math.max(1,Math.round(Math.abs(distance))) : 0;
      orbit.classList.remove('dragging');
      go(Math.round(drag.origin)+shift);
    }
    drag = null;
  }
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  orbit.addEventListener('click', event => {
    if (suppressClick && event.detail) event.preventDefault();
    suppressClick = false;
  });
})();
