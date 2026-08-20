// DASHBOARD VIEW MODULE

import { state } from '../store.js';

export function renderDashboard() {
  const container = document.getElementById('page-dashboard');
  if (!container) return;

  // 1. Calculations
  const totalStudents = state.students.length;
  
  // Calculate attendance rate
  const presentCount = Math.floor(totalStudents * 0.91);
  const attRate = 91;

  // Calculate fees
  const totalBilled = state.students.reduce((sum, s) => sum + s.due, 0);
  const totalCollected = state.students.reduce((sum, s) => sum + s.paid, 0);
  const totalOutstanding = totalBilled - totalCollected;

  // Format currency in millions or thousands
  const formatCompactNaira = (value) => {
    if (value >= 1000000) {
      return '₦' + (value / 1000000).toFixed(1) + 'M';
    } else if (value >= 1000) {
      return '₦' + (value / 1000).toFixed(0) + 'K';
    }
    return '₦' + value;
  };

  // Recent Enrollments (last 5 enrolled students)
  const recentStudents = [...state.students].reverse().slice(0, 5);
  const recentStudentsHtml = recentStudents.map((s, index) => {
    const p = Math.round((s.paid / s.due) * 100);
    let feePillClass = 'pc';
    let feeText = 'Unpaid';
    if (p === 100) { feePillClass = 'pg'; feeText = 'Paid'; }
    else if (p > 0) { feePillClass = 'pa'; feeText = 'Partial'; }
    
    // Colorful initial avatars
    const colors = ['#2ec479', '#3498db', '#f5b041', '#e74c3c', '#9b59b6'];
    const avColor = colors[index % colors.length];

    return `
      <tr>
        <td>
          <div class="tdn">
            <div class="avxs" style="background: ${avColor}">${s.f[0]}${s.l[0]}</div>
            ${s.f} ${s.l}
          </div>
        </td>
        <td>${s.cls}</td>
        <td><span class="pill ${feePillClass}">${feeText}</span></td>
        <td><span class="pill pg">Active</span></td>
      </tr>
    `;
  }).join('');

  // Recent Activity logs
  const activityHtml = state.activities.slice(0, 5).map(a => `
    <div class="fi">
      <div class="fdot" style="background: ${a.c || 'var(--accent)'}"></div>
      <div>
        <div class="ftxt">${a.t}</div>
        <div class="ftime">${a.time}</div>
      </div>
    </div>
  `).join('');

  // Render HTML structure
  container.innerHTML = `
    <!-- KPI STAT CARDS Grid -->
    <div class="stat-grid">
      <div class="stat-card green">
        <div class="sicon"><i data-lucide="graduation-cap" style="width:24px; height:24px;"></i></div>
        <div class="slabel">Total Students</div>
        <div class="sval">${totalStudents}</div>
        <div class="ssub"><span class="up">↑ 12</span> this term</div>
      </div>
      
      <div class="stat-card teal">
        <div class="sicon"><i data-lucide="check-square" style="width:24px; height:24px;"></i></div>
        <div class="slabel">Attendance</div>
        <div class="sval">${attRate}<span style="font-size: 16px; font-weight: 600;">%</span></div>
        <div class="ssub">${presentCount}/${totalStudents} present today</div>
      </div>

      <div class="stat-card amber">
        <div class="sicon"><i data-lucide="wallet" style="width:24px; height:24px;"></i></div>
        <div class="slabel">Fees Collected</div>
        <div class="sval">${formatCompactNaira(totalCollected)}</div>
        <div class="ssub"><span class="up">↑ 18%</span> vs last term</div>
      </div>

      <div class="stat-card coral">
        <div class="sicon"><i data-lucide="alert-circle" style="width:24px; height:24px;"></i></div>
        <div class="slabel">Outstanding</div>
        <div class="sval">${formatCompactNaira(totalOutstanding)}</div>
        <div class="ssub"><span class="dn">${state.students.filter(s => s.due > s.paid).length}</span> accounts pending</div>
      </div>
    </div>

    <!-- CHARTS GRID -->
    <div class="g3">
      <div class="card">
        <div class="ctitle">Monthly Fee Collection</div>
        <div id="monthly-fee-chart" style="min-height: 200px;"></div>
      </div>
      
      <div class="card">
        <div class="ctitle">Student Demographics</div>
        <div id="demographics-donut-chart" style="min-height: 200px; display: flex; align-items: center; justify-content: center;"></div>
      </div>
    </div>

    <!-- RECENT ENROLLMENTS & ACTIVITIES -->
    <div class="g2">
      <div class="card">
        <div class="shd">
          <span class="stitle">Recent Enrollments</span>
          <a onclick="navigateTo('students')">View all <i data-lucide="arrow-right" style="width: 14px; height: 14px; stroke-width: 2.5; vertical-align: middle;"></i></a>
        </div>
        <div class="tw">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Class</th>
                <th>Payment</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${recentStudentsHtml || '<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">No recent students</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="ctitle">Recent Activity</div>
        <div style="max-height: 250px; overflow-y: auto; padding-right: 4px;">
          ${activityHtml || '<div style="text-align:center; color:var(--text-muted); padding: 20px 0;">No activities logged</div>'}
        </div>
      </div>
    </div>

    <!-- CALENDAR & TODAY'S SCHEDULE -->
    <div class="g2">
      <div class="card">
        <div class="ctitle">School Calendar &mdash; May 2026</div>
        <div id="dashboard-cal"></div>
      </div>
      
      <div class="card">
        <div class="ctitle">Today's Schedule &mdash; JSS 1A</div>
        <div id="dashboard-sched"></div>
      </div>
    </div>
  `;

  // 2. Render Calendar Days
  renderMiniCalendar();

  // 3. Render Today's Schedule
  renderDashboardSchedule();

  // 4. Initialize Interactive Charts (using ApexCharts)
  setTimeout(() => {
    initFeeChart();
    initDemographicsChart();
  }, 50);
}

// Render Calendar
function renderMiniCalendar() {
  const calContainer = document.getElementById('dashboard-cal');
  if (!calContainer) return;

  const eventDays = [1, 10, 18, 25]; // Workers day, PTA, Sports day
  let html = '<div class="cgrid">';
  ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].forEach(day => {
    html += `<div class="cdh">${day}</div>`;
  });
  
  // Padding for May 2026 starting on Friday (4 blank days)
  for (let i = 0; i < 4; i++) {
    html += '<div class="cd"></div>';
  }
  
  // Days of May 1 to 31
  for (let day = 1; day <= 31; day++) {
    let cl = '';
    if (day === 19) cl = 'today'; // Assume today is 19th May 2026
    else if (eventDays.includes(day)) cl = 'ev';
    
    html += `<div class="cd ${cl}">${day}</div>`;
  }
  html += '</div>';
  calContainer.innerHTML = html;
}

// Render today's schedule
function renderDashboardSchedule() {
  const schedContainer = document.getElementById('dashboard-sched');
  if (!schedContainer) return;

  // Filter Monday's periods
  const todayPeriods = state.schedule.filter(p => p.d === 'Mon');
  const html = todayPeriods.map(p => `
    <div class="sci">
      <div class="sct">${p.t}</div>
      <div class="scb" style="background: ${p.c || '#2c6e49'}"></div>
      <div>
        <div class="scn">${p.s}</div>
        <div class="scs">
          <span><i data-lucide="user" style="width: 12px; height: 12px; vertical-align: middle;"></i> ${p.te}</span>
          <span>&middot;</span>
          <span><i data-lucide="map-pin" style="width: 12px; height: 12px; vertical-align: middle;"></i> ${p.r}</span>
        </div>
      </div>
    </div>
  `).join('');

  schedContainer.innerHTML = html || '<div style="color:var(--text-muted); text-align:center; padding: 20px 0;">No schedule for today</div>';
}

// APEX CHARTS INITIALIZERS
function initFeeChart() {
  const chartEl = document.getElementById('monthly-fee-chart');
  if (!chartEl) return;

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  
  const options = {
    series: [{
      name: 'Fees Collected',
      data: [3.1, 3.8, 2.9, 1.5, 4.2, 3.7, 4.5, 4.7]
    }],
    chart: {
      type: 'bar',
      height: 220,
      toolbar: { show: false },
      background: 'transparent'
    },
    colors: [isDark ? '#4ce2a2' : '#2c6e49'],
    plotOptions: {
      bar: {
        borderRadius: 4,
        columnWidth: '55%',
        distributed: false
      }
    },
    dataLabels: { enabled: false },
    stroke: { show: true, width: 2, colors: ['transparent'] },
    xaxis: {
      categories: ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'],
      labels: {
        style: { colors: isDark ? '#6f7a73' : '#828c86' }
      },
      axisBorder: { show: false },
      axisTicks: { show: false }
    },
    yaxis: {
      labels: {
        formatter: (val) => '₦' + val + 'M',
        style: { colors: isDark ? '#6f7a73' : '#828c86' }
      }
    },
    fill: {
      opacity: 0.9,
      type: 'gradient',
      gradient: {
        shade: isDark ? 'dark' : 'light',
        type: "vertical",
        shadeIntensity: 0.5,
        gradientToColors: [isDark ? '#2ec479' : '#45b07a'],
        inverseColors: true,
        opacityFrom: 0.9,
        opacityTo: 0.7,
        stops: [0, 100]
      }
    },
    tooltip: {
      theme: isDark ? 'dark' : 'light',
      y: {
        formatter: (val) => '₦' + val + ' Million'
      }
    },
    grid: {
      borderColor: isDark ? '#1d2521' : '#e2e7e3',
      strokeDashArray: 4
    }
  };

  chartEl.innerHTML = '';
  const chart = new ApexCharts(chartEl, options);
  chart.render();
}

function initDemographicsChart() {
  const chartEl = document.getElementById('demographics-donut-chart');
  if (!chartEl) return;

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  
  // Calculate counts dynamically
  const primaryCount = state.students.filter(s => s.cls.startsWith('Primary')).length;
  const jssCount = state.students.filter(s => s.cls.startsWith('JSS')).length;
  const sssCount = state.students.filter(s => s.cls.startsWith('SSS')).length;

  const options = {
    series: [primaryCount, jssCount, sssCount],
    labels: ['Primary', 'Junior Secondary (JSS)', 'Senior Secondary (SSS)'],
    chart: {
      type: 'donut',
      width: '100%',
      height: 220,
      background: 'transparent'
    },
    colors: ['#2ec479', '#3498db', '#f5b041'],
    legend: {
      position: 'bottom',
      labels: { colors: isDark ? '#b0bbb5' : '#4a544f' }
    },
    dataLabels: { enabled: false },
    stroke: { width: 1, colors: [isDark ? '#101613' : '#ffffff'] },
    tooltip: {
      theme: isDark ? 'dark' : 'light'
    },
    plotOptions: {
      pie: {
        donut: {
          size: '65%',
          labels: {
            show: true,
            name: {
              show: true,
              style: { color: isDark ? '#b0bbb5' : '#4a544f', fontSize: '11px', fontFamily: 'inherit' }
            },
            value: {
              show: true,
              style: { color: isDark ? '#f0f4f1' : '#151c18', fontSize: '20px', fontFamily: 'Syne, sans-serif', fontWeight: '800' },
              formatter: (val) => val
            },
            total: {
              show: true,
              label: 'Students',
              color: isDark ? '#6f7a73' : '#828c86',
              formatter: () => state.students.length
            }
          }
        }
      }
    }
  };

  chartEl.innerHTML = '';
  const chart = new ApexCharts(chartEl, options);
  chart.render();
}

// Listen to theme change and window resize events to redraw charts
window.addEventListener('click', (e) => {
  const themeToggle = e.target.closest('#theme-toggle');
  if (themeToggle) {
    setTimeout(() => {
      initFeeChart();
      initDemographicsChart();
    }, 50);
  }
});
window.addEventListener('window:resize', () => {
  initFeeChart();
  initDemographicsChart();
});
