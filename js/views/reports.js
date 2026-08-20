// REPORTS & ANALYTICS VIEW MODULE

import { state } from '../store.js';

export function renderReports() {
  const container = document.getElementById('page-reports');
  if (!container) return;

  // Compute overall collection rate
  const billed = state.students.reduce((sum, s) => sum + s.due, 0);
  const paid = state.students.reduce((sum, s) => sum + s.paid, 0);
  const collectionRate = billed > 0 ? Math.round((paid / billed) * 100) : 0;
  
  const overdueCount = state.students.filter(s => s.due > s.paid).length;

  // Compile Class Collections Scroll List
  const uniqueClassNames = [...new Set(state.students.map(s => s.cls))].sort();
  const classProgressHtml = uniqueClassNames.map(clsName => {
    const classStudents = state.students.filter(s => s.cls === clsName);
    const classBilled = classStudents.reduce((sum, s) => sum + s.due, 0);
    const classPaid = classStudents.reduce((sum, s) => sum + s.paid, 0);
    const classRate = classBilled > 0 ? Math.round((classPaid / classBilled) * 100) : 0;

    // Pick colors
    let barColor = 'var(--success)';
    if (classRate < 50) barColor = 'var(--danger)';
    else if (classRate < 85) barColor = 'var(--warning)';

    return `
      <div style="margin-bottom: 14px;">
        <div style="display: flex; justify-content: space-between; font-size: 12.5px; margin-bottom: 5px;">
          <span style="font-weight: 600;">${clsName}</span>
          <span style="color: var(--text-muted); font-weight: 500;">₦${classPaid.toLocaleString()} / ₦${classBilled.toLocaleString()} (${classRate}%)</span>
        </div>
        <div class="pbar">
          <div class="pfill" style="width: ${classRate}%; background: ${barColor};"></div>
        </div>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    <!-- REPORT CHARTS GRID -->
    <div class="g2">
      <div class="card">
        <div class="ctitle">Weekly Attendance Analytics</div>
        <div id="weekly-attendance-spline-chart" style="min-height: 220px;"></div>
      </div>
      
      <div class="card">
        <div class="ctitle">Tuition Collection Progress by Class</div>
        <div style="max-height: 220px; overflow-y: auto; padding-right: 4px;">
          ${classProgressHtml}
        </div>
      </div>
    </div>

    <!-- TERM SUMMARY GRID -->
    <div class="card">
      <div class="ctitle">Term Summary Statistics</div>
      <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-top: 10px;" id="term-summary-stats-grid">
        
        <div style="text-align: center; padding: 18px; border: 1px solid var(--border); border-radius: var(--radius-md); background: var(--bg-primary);">
          <div style="font-family: 'Syne', sans-serif; font-size: 26px; font-weight: 800; color: var(--accent);">${state.students.length}</div>
          <div style="font-size: 12px; color: var(--text-muted); font-weight: 600; margin-top: 4px; text-transform: uppercase;">Enrolled Students</div>
        </div>
        
        <div style="text-align: center; padding: 18px; border: 1px solid var(--border); border-radius: var(--radius-md); background: var(--bg-primary);">
          <div style="font-family: 'Syne', sans-serif; font-size: 26px; font-weight: 800; color: var(--info);">91%</div>
          <div style="font-size: 12px; color: var(--text-muted); font-weight: 600; margin-top: 4px; text-transform: uppercase;">Avg Attendance</div>
        </div>

        <div style="text-align: center; padding: 18px; border: 1px solid var(--border); border-radius: var(--radius-md); background: var(--bg-primary);">
          <div style="font-family: 'Syne', sans-serif; font-size: 26px; font-weight: 800; color: var(--success);">${collectionRate}%</div>
          <div style="font-size: 12px; color: var(--text-muted); font-weight: 600; margin-top: 4px; text-transform: uppercase;">Collection Rate</div>
        </div>

        <div style="text-align: center; padding: 18px; border: 1px solid var(--border); border-radius: var(--radius-md); background: var(--bg-primary);">
          <div style="font-family: 'Syne', sans-serif; font-size: 26px; font-weight: 800; color: var(--danger);">${overdueCount}</div>
          <div style="font-size: 12px; color: var(--text-muted); font-weight: 600; margin-top: 4px; text-transform: uppercase;">Overdue Accounts</div>
        </div>

      </div>
    </div>
  `;

  // Initialize spline area chart
  setTimeout(() => {
    initAttendanceReportsChart();
  }, 50);
}

function initAttendanceReportsChart() {
  const chartEl = document.getElementById('weekly-attendance-spline-chart');
  if (!chartEl) return;

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

  const options = {
    series: [{
      name: 'Present',
      data: [95, 91, 88, 94, 90]
    }, {
      name: 'Absent',
      data: [5, 9, 12, 6, 10]
    }],
    chart: {
      type: 'area',
      height: 220,
      toolbar: { show: false },
      background: 'transparent'
    },
    colors: ['#2ec479', '#e74c3c'],
    dataLabels: { enabled: false },
    stroke: { curve: 'smooth', width: 2.5 },
    xaxis: {
      categories: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      labels: {
        style: { colors: isDark ? '#6f7a73' : '#828c86' }
      },
      axisBorder: { show: false },
      axisTicks: { show: false }
    },
    yaxis: {
      max: 100,
      labels: {
        formatter: (val) => val + '%',
        style: { colors: isDark ? '#6f7a73' : '#828c86' }
      }
    },
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.45,
        opacityTo: 0.05,
        stops: [0, 90, 100]
      }
    },
    tooltip: {
      theme: isDark ? 'dark' : 'light',
      y: {
        formatter: (val) => val + '%'
      }
    },
    grid: {
      borderColor: isDark ? '#1d2521' : '#e2e7e3',
      strokeDashArray: 4
    },
    legend: {
      position: 'top',
      horizontalAlign: 'right',
      labels: { colors: isDark ? '#b0bbb5' : '#4a544f' }
    }
  };

  chartEl.innerHTML = '';
  const chart = new ApexCharts(chartEl, options);
  chart.render();
}

// Redraw chart triggers on resize and theme toggle
window.addEventListener('click', (e) => {
  const themeToggle = e.target.closest('#theme-toggle');
  if (themeToggle) {
    setTimeout(() => {
      initAttendanceReportsChart();
    }, 50);
  }
});
window.addEventListener('window:resize', () => {
  initAttendanceReportsChart();
});

// Custom Print Action triggered from Topbar
window.addEventListener('action:printSummary', () => {
  window.print();
});
