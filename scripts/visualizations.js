(() => {
    // The explorer replaces its entire detail panel on a system change.
    let activeChart;

    const samples = {
        chart_bar: {
            label: 'Tickets',
            labels: ['Pending Review', 'In Progress', 'Completed/Filed'],
            data: [14, 6, 52]
        },
        chart_financial: {
            label: 'Total Refunded ($)',
            labels: ['Agent A', 'Agent B', 'Agent C'],
            data: [1850, 940, 2200]
        },
        chart_doughnut: {
            label: 'Complaints',
            labels: ['Communication', 'Billing', 'Case Delay', 'Staff Conduct', 'Other'],
            data: [35, 25, 20, 12, 8]
        }
    };

    function workflow(id) {
        const statuses = id === 'reimbursements';
        const tag = statuses ? 'ul' : 'ol';
        return `<${tag} class="viz-steps${statuses ? ' viz-statuses' : ''}" role="list">
            ${workflowSteps[id].map(([glyph, label, sub]) => `
                <li>
                    <span class="viz-symbol">${icon(glyph)}</span>
                    <div><strong>${label}</strong><p>${sub}</p></div>
                </li>`).join('')}
        </${tag}>`;
    }

    function schedule() {
        return `<div class="viz-schedule">
            <div class="viz-day">
                <div class="viz-hours" aria-hidden="true">
                    <span>9:00</span><span>10:00</span><span>11:00</span><span>12:00</span>
                </div>
                <div class="viz-event">
                    <strong>Court Hearing</strong>
                    <span>9:15 AM - 10:30 AM</span>
                </div>
                <div class="viz-event">
                    <strong>Client Meeting</strong>
                    <span>11:00 AM - 12:00 PM</span>
                </div>
            </div>
            <p>${icon('circle-check')}<span>Form-to-Teams sync active &middot; Anti-loop validated</span></p>
        </div>`;
    }

    function chartView(details, target) {
        const { label, labels, data } = details.vizData || samples[details.vizType];
        const pie = details.vizType === 'chart_doughnut';
        const money = details.vizType === 'chart_financial';
        const format = value => (money ? '$' : '') + value.toLocaleString('en-US');
        const style = getComputedStyle(target);
        const color = token => style.getPropertyValue('--' + token).trim();
        const accent = color('accent');
        const ink = color('ink');
        const muted = color('muted');
        const colors = pie ? [accent, ink, color('viz-rose'), muted, color('viz-silver')]
            : money ? [accent] : [muted, ink, accent];

        // This list also serves as the complete text version when canvas is unavailable.
        target.innerHTML = `<div class="viz-plot${pie ? ' viz-doughnut' : ''}">
            <div class="viz-canvas" aria-hidden="true"><canvas></canvas></div>
            <ul class="viz-values" aria-label="${label}">
                ${labels.map((name, i) => `<li><span>${name}</span><strong>${format(data[i])}</strong></li>`).join('')}
            </ul>
        </div>`;
        const canvas = target.querySelector('canvas');
        const plot = target.querySelector('.viz-plot');
        if (typeof Chart === 'undefined' || !canvas.getContext('2d')) return;
        plot.classList.add('viz-ready');

        const font = { family: 'Outfit, sans-serif', size: 12 };
        const options = {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    titleFont: font,
                    bodyFont: font,
                    displayColors: false,
                    padding: 10,
                    callbacks: { label: item => money ? format(item.raw) : `${label}: ${item.raw}` }
                }
            }
        };
        if (pie) {
            options.cutout = '68%';
        } else {
            options.layout = { padding: { top: 25 } };
            options.scales = {
                x: {
                    grid: { display: false }, border: { display: false },
                    ticks: {
                        color: muted, autoSkip: false, maxRotation: 0,
                        font: ({ chart }) => chart.width < 245 ? { ...font, size: 10 } : font,
                        callback: value => money ? labels[value] : labels[value].replace('/', '/ ').split(' ')
                    }
                },
                y: {
                    beginAtZero: true, border: { display: false },
                    grid: { color: color('line'), drawTicks: false },
                    ticks: { color: muted, font, precision: 0, maxTicksLimit: 5, padding: 7, callback: format }
                }
            };
        }

        try {
            activeChart = new Chart(canvas, {
                type: pie ? 'doughnut' : 'bar',
                data: { labels, datasets: [{
                    label, data, backgroundColor: colors, borderWidth: 0,
                    ...(pie ? { spacing: 3, borderRadius: 2 } : { maxBarThickness: 60, barPercentage: 0.75, borderRadius: 5 })
                }] },
                options,
                plugins: pie ? [] : [{
                    id: 'valueLabels',
                    afterDatasetsDraw(chart) {
                        if (!chart.isDatasetVisible(0)) return;
                        const ctx = chart.ctx;
                        ctx.save();
                        ctx.font = '500 14px Outfit, sans-serif';
                        ctx.textAlign = 'center';
                        ctx.fillStyle = ink;
                        chart.getDatasetMeta(0).data.forEach(({x, y}, i) => {
                            ctx.fillText(format(data[i]), x, y - 8);
                        });
                        ctx.restore();
                    }
                }]
            });
        } catch (error) {
            Chart.getChart(canvas)?.destroy();
            plot.classList.remove('viz-ready');
            console.error('Unable to draw chart. Displaying its values instead.', error);
            return;
        }

        // HTML legends expose both the values and the original Chart.js visibility controls to keyboards.
        if (!pie && !money) return;
        const legend = document.createElement('div');
        legend.className = 'viz-legend';
        const chart = activeChart;
        const names = pie ? labels : [label];
        names.forEach((name, i) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.setAttribute('aria-pressed', 'true');
            button.style.setProperty('--key-color', colors[i]);
            button.innerHTML = `<span>${name}</span>${pie ? `<strong>${data[i]}</strong>` : ''}`;
            button.addEventListener('click', () => {
                const visible = button.getAttribute('aria-pressed') !== 'true';
                button.setAttribute('aria-pressed', String(visible));
                if (pie) chart.toggleDataVisibility(i);
                else chart.setDatasetVisibility(0, visible);
                chart.update();
            });
            legend.append(button);
        });
        if (pie) plot.querySelector('.viz-values').remove();
        plot.append(legend);
    }

    window.renderVisualization = function renderVisualization(sys, panel) {
        activeChart?.destroy();
        activeChart = null;
        const { vizTitle, vizType, vizDesc } = sys.details;
        const isChart = Object.hasOwn(samples, vizType);
        const isCalendar = vizType === 'custom_schedule';
        panel.innerHTML = `<div class="viz-content">
            <header class="viz-heading">
                <h4>${vizTitle}</h4>
                ${isChart || isCalendar ? '<span>Sample data</span>' : ''}
            </header>
            <div class="viz-body"></div>
            <p class="viz-note">${vizDesc}</p>
        </div>`;
        const target = panel.querySelector('.viz-body');
        if (isChart) chartView(sys.details, target);
        else target.innerHTML = isCalendar ? schedule() : workflow(sys.id);
    };
})();
