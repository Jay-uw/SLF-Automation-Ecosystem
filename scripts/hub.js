function icon(name, extra = '') {
  return `<svg class="ti ${extra}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
}

(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stacked = matchMedia('(max-width: 1023px)');
  const small = matchMedia('(max-width: 767px)');
  const menu = $('#menuToggle');
  const nav = $('#navigation');
  const theme = $('#themeToggle');
  const tabs = $('#systemTabs');
  const panel = $('#tabContent');
  const finder = $('#finder');
  const search = $('#trackerSearch');
  const matches = $('#matches');
  const matrix = $('.matrix-shell');
  let currentIndex = -1;

  function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
    menu.querySelector('use').setAttribute('href', open ? '#i-x' : '#i-menu-2');
  }

  menu.addEventListener('click', event => {
    setMenu(!nav.classList.contains('open'));
    if (nav.classList.contains('open') && !event.detail) nav.querySelector('a').focus();
  });
  small.addEventListener('change', () => setMenu(false));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!nav.contains(event.target) && !menu.contains(event.target)) setMenu(false);
  });

  const navLinks = all('#navigation a');
  function markLocation(id) {
    for (const link of navLinks) {
      if (link.hash === '#' + id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  // Observe section boundaries instead of polling layout during scroll.
  const locations = new IntersectionObserver(() => {
    const boundary = innerHeight * .4;
    markLocation($('#matrix').getBoundingClientRect().top <= boundary ? 'matrix'
      : $('#systems').getBoundingClientRect().top <= boundary ? 'systems'
      : $('#tickets').getBoundingClientRect().top <= boundary ? 'tickets' : 'overview');
  }, { rootMargin: '-39% 0px -60% 0px' });
  for (const section of all('main section,footer')) locations.observe(section);

  function themeLabel() {
    const dark = root.dataset.theme === 'dark';
    $('#themeIcon').setAttribute('href', dark ? '#i-sun' : '#i-moon');
    theme.title = 'Switch to ' + (dark ? 'light' : 'dark') + ' mode';
    theme.setAttribute('aria-label', theme.title);
  }
  themeLabel();
  theme.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    themeLabel();
    renderVisualization(systems[currentIndex], panel.querySelector('.viz-panel'));
  });

  // Keep the same launcher within reach after the original action leaves view.
  const quickTicket = $('.quick-ticket');
  new IntersectionObserver(([entry]) => {
    const past = !entry.isIntersecting;
    quickTicket.hidden = !past;
    $('.utilities').classList.toggle('compact', past);
  // Include the space below a short viewport on direct jumps to/from home.
  }, { rootMargin: '-98px 0px 1000px' }).observe($('.intro .actions'));

  tabs.innerHTML = systems.map(sys => `
    <button type="button" role="tab" class="tab-btn" id="tab-${sys.id}" aria-controls="tabContent">
      ${icon(sys.icon)}${sys.name}<span class="dept">${sys.badge}</span>
    </button>`).join('');
  const tabList = all('.tab-btn');
  function syncDirectory() {
    tabs.setAttribute('aria-orientation', stacked.matches ? 'horizontal' : 'vertical');
    if (!stacked.matches || currentIndex < 0) return;
    const active = tabList[currentIndex];
    // Scroll the strip only. scrollIntoView also scrolls the entire page on selection.
    const offset = active.getBoundingClientRect().left - tabs.getBoundingClientRect().left;
    tabs.scrollLeft += offset - (tabs.clientWidth - active.offsetWidth) / 2;
  }
  stacked.addEventListener('change', syncDirectory);

  // Scroll animations own the panel wrapper. A selection only moves the new
  // contents, leaving the SharePoint actions in place and usable immediately.
  const trackerAnimations = new Set();
  function stopTrackerMotion() {
    for (const animation of trackerAnimations) animation.cancel();
    trackerAnimations.clear();
  }
  reduced.addEventListener('change', stopTrackerMotion);

  function revealTracker(direction, pointer) {
    if (reduced.matches || !panel.animate) return;
    const card = panel.firstElementChild;
    const play = (element, frames, duration, delay = 0) => {
      const animation = element.animate(frames, {
        duration, delay, fill: 'backwards', easing: 'cubic-bezier(.23, 1, .32, 1)'
      });
      trackerAnimations.add(animation);
      animation.onfinish = () => trackerAnimations.delete(animation);
    };
    const slide = (element, x, duration, delay) => {
      play(element, { transform: [`translateX(${x}px)`, 'translateX(0)'] }, duration, delay);
    };
    if (!pointer) {
      slide(card, direction * 8, 130);
      return;
    }

    // Stay within the gutters even on narrow phones. Keep all text at full contrast.
    const travel = direction * Math.min(52, innerWidth * .032);
    slide(card.querySelector('.detail-title'), travel, 340);
    slide(card.querySelector('.detail-intro p'), travel * .8, 320, 24);
    card.querySelectorAll('.info dl > div, .auto-note').forEach((row, i) => {
      slide(row, travel * .55, 300, 42 + i * 22);
    });

    const visual = card.querySelector('.viz-panel');
    play(visual, { transform: [`translateX(${travel * .7}px) scale(.96)`, 'translateX(0) scale(1)'] }, 360, 52);
    visual.querySelectorAll('.viz-steps li > div, .viz-event, .viz-plot:not(.viz-ready) li').forEach((item, i) => {
      slide(item, travel * .18, 270, 90 + i * 32);
    });
    const plot = visual.querySelector('.viz-ready .viz-canvas');
    if (plot) {
      // Reveal the finished chart without re-running Chart.js or masking its controls.
      const clipPath = plot.closest('.viz-doughnut')
        ? ['circle(10% at center)', 'circle(75% at center)']
        : ['inset(78% 0 0)', 'inset(0% 0 0)'];
      play(plot, { clipPath }, 340, 98);
    }
  }

  const external = 'target="_blank" rel="noopener noreferrer"';
  function showSystem(index, event, direction = Math.sign(index - currentIndex)) {
    if (index === currentIndex) return;
    stopTrackerMotion();
    currentIndex = index;
    const sys = systems[index];
    const details = sys.details;
    tabList.forEach((tab, position) => {
      const selected = index === position;
      tab.setAttribute('aria-selected', selected);
      tab.tabIndex = selected ? 0 : -1;
      tab.classList.toggle('active', selected);
    });
    syncDirectory();
    panel.setAttribute('aria-labelledby', 'tab-' + sys.id);
    panel.innerHTML = `<div class="tab-card">
        <div class="detail-intro">
          <div class="detail-title"><h3>${sys.name} Tracker</h3><span>${sys.badge}</span></div>
          <p>${sys.summary}</p>
          <div class="actions">
            ${sys.listLink ? `<a class="button primary" href="${sys.listLink}" ${external}>Open Tracker List ${icon('arrow-up-right')}</a>` : ''}
            <a class="button ${sys.listLink ? 'secondary' : 'primary'}" href="${sys.formLink}" ${external}>${icon('plus')} New Ticket Form</a>
          </div>
        </div>
        <div class="info">
          <dl>
            <div><dt>Input source</dt><dd>${details.input}</dd></div>
            <div><dt>Core logic</dt><dd>${details.logic}</dd></div>
            <div><dt>Reporting</dt><dd>${details.reporting}</dd></div>
            <div><dt>SLA / Workflow</dt><dd class="sla">${details.sla}</dd></div>
          </dl>
          ${sys.hasTeamsChannel === false ? '' : `<p class="auto-note"><img src="assets/apps/teams.svg" width="20" height="20" alt="">
            <span>Teams posts create tickets automatically. The channel also has a pinned form for manual submissions.</span></p>`}
        </div>
        <aside class="viz-panel" aria-label="${details.vizTitle}"></aside>
      </div>`;
    renderVisualization(sys, panel.querySelector('.viz-panel'));
    $('#activeTracker').textContent = sys.name + ' Tracker';
    if (event) revealTracker(direction, event.detail > 0);
  }
  function step(delta, event) {
    showSystem((currentIndex + delta + systems.length) % systems.length, event, delta);
  }
  tabList.forEach((button, index) => button.addEventListener('click', event => {
    showSystem(index, event);
  }));
  tabs.addEventListener('keydown', event => {
    switch (event.key) {
      case 'ArrowLeft': case 'ArrowUp': step(-1, event); break;
      case 'ArrowRight': case 'ArrowDown': step(1, event); break;
      case 'Home': showSystem(0, event); break;
      case 'End': showSystem(systems.length - 1, event); break;
      default: return;
    }
    event.preventDefault();
    tabList[currentIndex].focus({ preventScroll: true });
  });
  all('[data-step]').forEach(button => button.addEventListener('click', event => {
    step(Number(button.dataset.step), event);
  }));
  showSystem(0);

  // Values are available as text until the local chart library arrives.
  const chartLoader = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    chartLoader.disconnect();
    const script = document.createElement('script');
    script.src = 'scripts/vendor/chart.umd.min.js';
    script.onload = () => {
      const selected = systems[currentIndex];
      if (selected.details.vizType.startsWith('chart_')) {
        renderVisualization(selected, panel.querySelector('.viz-panel'));
      }
    };
    document.head.append(script);
  }, { rootMargin: '300px 0px' });
  chartLoader.observe(panel);

  // Both the matrix and the finder use the same active tab and section address.
  function goToTracker(index, event) {
    showSystem(index, event);
    if (finder.open) finder.close();
    if (location.hash !== '#systems') history.pushState(null, '', '#systems');
    tabList[index].focus({ preventScroll: true });
    $('#systems').scrollIntoView({ behavior: 'instant' });
  }

  function renderMatches() {
    const query = search.value.toLowerCase().trim();
    const ticket = finder.dataset.mode === 'ticket';
    const results = systems.flatMap((sys, index) => {
      const haystack = (sys.name + ' ' + sys.badge + ' ' + sys.details.input).toLowerCase();
      if (!query.split(/\s+/).every(word => haystack.includes(word))) return [];
      const name = icon(sys.icon) + sys.name + '<span class="dept">' + sys.badge + '</span>';
      if (ticket) return [`<div class="match" role="listitem">
        <a href="${sys.formLink}" ${external} class="match-name">${name}${icon('arrow-up-right')}</a></div>`];
      return [`<div class="match" role="listitem">
        <button class="match-name" type="button" data-index="${index}">${name}</button>
        ${sys.listLink ? `<a class="match-link" href="${sys.listLink}" ${external} title="Open Tracker List" aria-label="Open ${sys.name} tracker list">${icon('external-link')}</a>` : ''}
        <a class="match-link" href="${sys.formLink}" ${external} title="New Ticket Form" aria-label="New ticket for ${sys.name}">${icon('plus')}</a>
      </div>`];
    });
    matches.innerHTML = results.join('') || '<div role="listitem"><p>No trackers found. Try a shorter name or a department like Legal or IT.</p></div>';
    matches.scrollTop = 0;
    $('#resultStatus').textContent = results.length + (results.length === 1 ? ' result' : ' results');
  }
  function launch(mode) {
    setMenu(false);
    finder.dataset.mode = mode;
    $('#finderTitle').textContent = mode === 'ticket' ? 'New ticket' : 'Find a tracker';
    search.value = '';
    renderMatches();
    if (!finder.open) finder.showModal();
    search.focus({ preventScroll: true });
  }
  if (/Mac|iPhone|iPad/.test(navigator.platform)) $('kbd').textContent = '⌘ K';
  all('[data-launch]').forEach(button => button.addEventListener('click', () => launch(button.dataset.launch)));
  search.addEventListener('input', renderMatches);
  $('#closeFinder').addEventListener('click', () => finder.close());
  finder.addEventListener('click', event => {
    if (event.target === finder) {
      const { left, right, top, bottom } = finder.getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) finder.close();
    }
    const match = event.target.closest('[data-index]');
    if (match) goToTracker(Number(match.dataset.index), event);
  });
  finder.addEventListener('keydown', event => {
    const results = all('.match-name');
    if (!results.length || event.isComposing) return;
    if (event.key === 'Enter' && event.target === search) {
      event.preventDefault();
      results[0].click();
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const index = results.indexOf(event.target);
    const direction = event.key === 'ArrowDown' ? 1 : -1;
    const next = index === -1 && direction === -1 ? results.length - 1 : index + direction;
    (results[next] || search).focus();
  });
  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      launch('find');
    }
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });

  const filters = {
    all: 'All', sync: 'Teams Sync', attachments: 'Attachments', calendar: 'Calendar',
    financial: 'Financial', priority: 'Priority Seg.', parsing: 'Smart Parsing',
    antiloop: 'Anti-Loop', sla: 'SLA Metrics', reports: 'Reports'
  };
  const columns = [
    ['d','Deadlines'], ['f','Filings'], ['s','Scheduling'], ['c','Complaints'],
    ['r','Refunds'], ['h','IT Issues'], ['i','Inquiries'], ['rb','Reimbursements'],
    ['bl','Billing'], ['fr','Forms Request'], ['tr','Translations'], ['ar','Attorney Review']
  ];
  $('.filters').innerHTML = Object.entries(filters).map(([key, name]) => `
    <button type="button" data-f="${key}" class="filter-btn" aria-pressed="false">${name}</button>`).join('');
  $('#matrixHead').innerHTML = `<tr><th scope="col">Feature capability</th>
    ${columns.map(([, name], index) => `<th scope="col"><a href="#systems" data-index="${index}" title="View ${systems[index].name}">${name}</a></th>`).join('')}</tr>`;
  $('#matrixHead').addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link) return;
    event.preventDefault();
    goToTracker(Number(link.dataset.index), event);
  });
  $('#matrixBody').innerHTML = matrixData.map(row => `
    <tr data-category="${row.cat}"><th scope="row">${row.feature}</th>
    ${columns.map(([key]) => `<td>${row[key] ? icon('check', 'check-yes') : icon('minus', 'check-no')}
      <span class="sr-only">${row[key] ? 'Yes' : 'No'}</span></td>`).join('')}</tr>`).join('');
  const filterButtons = all('.filter-btn');
  function highlight(type) {
    for (const button of filterButtons) {
      button.classList.toggle('active', button.dataset.f === type);
      button.setAttribute('aria-pressed', button.dataset.f === type);
    }
    const names = [];
    for (const row of $('#matrixBody').rows) {
      const selected = row.dataset.category === type;
      row.classList.toggle('highlight', selected);
      if (selected) names.push(row.cells[0].textContent);
    }
    $('#filterStatus').textContent = names.length ? 'Highlighted rows: ' + names.join(', ') : 'All features shown';
  }
  highlight('all');
  filterButtons.forEach(button => button.addEventListener('click', () => highlight(button.dataset.f)));

  const pageButtons = all('[data-page]');
  function updateColumns() {
    const max = matrix.scrollWidth - matrix.clientWidth;
    $('.matrix-controls').classList.toggle('scrollable', max > 1);
    pageButtons[0].disabled = matrix.scrollLeft < 1;
    pageButtons[1].disabled = matrix.scrollLeft >= max - 1;
  }
  for (const button of pageButtons) button.addEventListener('click', event => {
    const space = matrix.clientWidth - matrix.querySelector('th').offsetWidth;
    matrix.scrollBy({ left: Number(button.dataset.page) * space * .84,
      behavior: reduced.matches || !event.detail ? 'instant' : 'smooth' });
  });
  matrix.addEventListener('scroll', updateColumns, { passive: true });
  const columnObserver = new ResizeObserver(updateColumns);
  columnObserver.observe(matrix);
  columnObserver.observe($('.matrix-table'));
})();
