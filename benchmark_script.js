// ========== INSERT TOGGLE ==========
function showInsert(size) {
  document.querySelectorAll('.insert-data').forEach(el => el.classList.add('hidden'));
  document.getElementById('insert-' + size).classList.remove('hidden');
  document.querySelectorAll('.toggle-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelector('[data-insert="' + size + '"]').classList.add('active');
}

// ========== CHART DEFAULTS ==========
Chart.defaults.color = '#8892a8';
Chart.defaults.font.family = 'Inter, sans-serif';
Chart.defaults.plugins.legend.labels.usePointStyle = true;
Chart.defaults.plugins.legend.labels.pointStyle = 'circle';
Chart.defaults.plugins.legend.labels.padding = 20;

const PG_COLOR = '#4799eb';
const MY_COLOR = '#f6a723';
const PG_BG = 'rgba(71,153,235,0.15)';
const MY_BG = 'rgba(246,167,35,0.15)';
const labels = ['10K', '100K', '1M'];

function chartOpts(title, yLabel, suggestedMin) {
  return {
    responsive: true,
    interaction: { intersect: false, mode: 'index' },
    plugins: {
      title: { display: false },
      tooltip: {
        backgroundColor: '#1c2240',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        titleFont: { weight: 700 },
        padding: 12,
        cornerRadius: 10,
      }
    },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.04)' } },
      y: {
        grid: { color: 'rgba(255,255,255,0.04)' },
        title: { display: true, text: yLabel, font: { size: 12 } },
        beginAtZero: suggestedMin === 0,
      }
    }
  };
}

function makeDatasets(pgData, myData) {
  return [
    { label: 'PostgreSQL', data: pgData, borderColor: PG_COLOR, backgroundColor: PG_BG, borderWidth: 3, pointRadius: 6, pointHoverRadius: 9, fill: true, tension: 0.3 },
    { label: 'MySQL', data: myData, borderColor: MY_COLOR, backgroundColor: MY_BG, borderWidth: 3, pointRadius: 6, pointHoverRadius: 9, fill: true, tension: 0.3 }
  ];
}

// ========== QPS CHART ==========
new Chart(document.getElementById('qpsChart'), {
  type: 'bar',
  data: {
    labels,
    datasets: [
      { label: 'PostgreSQL', data: [2349.72, 2033.26, 1296.41], backgroundColor: PG_COLOR, borderRadius: 8, barPercentage: 0.6 },
      { label: 'MySQL', data: [1858.56, 1634.03, 1103.68], backgroundColor: MY_COLOR, borderRadius: 8, barPercentage: 0.6 }
    ]
  },
  options: chartOpts('', 'Queries / Second', 0)
});

// ========== LATENCY CHART ==========
new Chart(document.getElementById('latencyChart'), {
  type: 'line',
  data: { labels, datasets: makeDatasets([1.29, 1.50, 2.53], [1.50, 1.89, 6.60]) },
  options: chartOpts('', 'Milliseconds (ms)', 0)
});

// ========== CPU CHART ==========
new Chart(document.getElementById('cpuChart'), {
  type: 'bar',
  data: {
    labels,
    datasets: [
      { label: 'PostgreSQL', data: [56.96, 63.30, 74.16], backgroundColor: PG_COLOR, borderRadius: 8, barPercentage: 0.6 },
      { label: 'MySQL', data: [32.89, 40.80, 52.09], backgroundColor: MY_COLOR, borderRadius: 8, barPercentage: 0.6 }
    ]
  },
  options: chartOpts('', 'CPU Usage %', 0)
});

// ========== MEMORY CHART ==========
new Chart(document.getElementById('memoryChart'), {
  type: 'line',
  data: { labels, datasets: makeDatasets([18.87, 20.81, 21.35], [27.27, 28.58, 31.78]) },
  options: chartOpts('', 'Memory Usage %', 0)
});

// ========== DISK IO CHART ==========
new Chart(document.getElementById('diskChart'), {
  type: 'bar',
  data: {
    labels,
    datasets: [
      { label: 'PostgreSQL', data: [140, 286.25, 208.75], backgroundColor: PG_COLOR, borderRadius: 8, barPercentage: 0.6 },
      { label: 'MySQL', data: [123.15, 175, 605], backgroundColor: MY_COLOR, borderRadius: 8, barPercentage: 0.6 }
    ]
  },
  options: chartOpts('', 'Disk IO Time (µs)', 0)
});

// ========== SCROLL ANIMATIONS ==========
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('[data-aos]').forEach(el => observer.observe(el));

// ========== NAV ACTIVE LINK ==========
const sections = document.querySelectorAll('section[id]');
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY + 120;
  sections.forEach(sec => {
    const top = sec.offsetTop;
    const height = sec.offsetHeight;
    const id = sec.getAttribute('id');
    const link = document.querySelector('.nav-links a[href="#' + id + '"]');
    if (link) {
      if (scrollY >= top && scrollY < top + height) {
        link.style.color = '#4799eb';
      } else {
        link.style.color = '';
      }
    }
  });
});

// ========== COUNTER ANIMATION ==========
function animateCounters() {
  document.querySelectorAll('.db-stat').forEach(el => {
    const text = el.textContent;
    const match = text.match(/[\d,]+/);
    if (!match) return;
    const target = parseInt(match[0].replace(/,/g, ''));
    const suffix = text.replace(match[0], '');
    let current = 0;
    const step = Math.ceil(target / 40);
    const timer = setInterval(() => {
      current += step;
      if (current >= target) { current = target; clearInterval(timer); }
      el.innerHTML = current.toLocaleString() + ' <span>' + el.querySelector('span')?.textContent || '' + '</span>';
    }, 25);
  });
}

const insertObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounters();
      insertObserver.disconnect();
    }
  });
}, { threshold: 0.3 });

const insertSection = document.getElementById('insert');
if (insertSection) insertObserver.observe(insertSection);
