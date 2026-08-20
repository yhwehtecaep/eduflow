// CLASSES VIEW MODULE

import { state } from '../store.js';
import { openSlideOver, closeSlideOver } from '../app.js';

export function renderClasses() {
  const container = document.getElementById('page-classes');
  if (!container) return;

  // Gather unique classes from current students database
  const uniqueClassNames = [...new Set(state.students.map(s => s.cls))].sort();

  // Advisor mappings for realistic details
  const advisors = {
    'JSS 1A': 'Mr. Chidi Obi',
    'JSS 2A': 'Mrs. Ngozi Eze',
    'JSS 3A': 'Mr. Babatunde Lawal',
    'Primary 3': 'Mrs. Funmi Adeyemi',
    'Primary 5': 'Mrs. Toyin Bello',
    'Primary 6': 'Mr. Kunle Balogun',
    'SSS 1B': 'Dr. Yusuf Ibrahim',
    'SSS 2A': 'Mrs. Cynthia Okafor'
  };

  const classCardsHtml = uniqueClassNames.map(clsName => {
    const classStudents = state.students.filter(s => s.cls === clsName);
    const studentCount = classStudents.length;

    // Calculate class fees metrics
    const billed = classStudents.reduce((sum, s) => sum + s.due, 0);
    const paid = classStudents.reduce((sum, s) => sum + s.paid, 0);
    const feeRate = billed > 0 ? Math.round((paid / billed) * 100) : 0;

    // Determine category styling
    let category = 'Primary';
    let pillClass = 'pg';
    if (clsName.startsWith('JSS')) {
      category = 'Junior Sec';
      pillClass = 'pb';
    } else if (clsName.startsWith('SSS')) {
      category = 'Senior Sec';
      pillClass = 'pa';
    }

    const advisor = advisors[clsName] || 'Mr. John Doe';

    return `
      <div class="card class-directory-card" style="cursor: pointer;" data-class="${clsName}">
        <div style="display: flex; justify-content: space-between; margin-bottom: 12px; align-items: center;">
          <span class="pill ${pillClass}">${category}</span>
          <span style="font-size: 11px; color: var(--text-muted); font-weight: 600;">${studentCount} students</span>
        </div>
        <div style="font-family: 'Syne', sans-serif; font-size: 18px; font-weight: 800; margin-bottom: 4px; color: var(--text-primary);">${clsName}</div>
        <div style="font-size: 12.5px; color: var(--text-secondary); margin-bottom: 16px; font-weight: 500;">
          <i data-lucide="user" style="width: 12px; height: 12px; vertical-align: middle; margin-right: 4px;"></i> ${advisor}
        </div>
        <div class="pbar" style="margin-bottom: 6px;"><div class="pfill" style="width: ${feeRate}%"></div></div>
        <div style="display: flex; justify-content: space-between; font-size: 11px; color: var(--text-muted); font-weight: 500;">
          <span>Collection Rate</span>
          <span style="font-weight: 700; color: var(--accent);">${feeRate}%</span>
        </div>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;">
      <p style="color: var(--text-secondary); font-size: 13.5px;">Click any class card to view its student roster, billing statistics, and periods.</p>
    </div>
    <div class="g2" id="classes-grid-container">
      ${classCardsHtml || '<div style="grid-column: 1/-1; padding: 40px; text-align:center; color:var(--text-muted);">No classes registered yet. Add students to get started.</div>'}
    </div>
  `;

  // Bind click handlers to cards
  container.querySelectorAll('.class-directory-card').forEach(card => {
    card.addEventListener('click', () => {
      const clsName = card.getAttribute('data-class');
      openClassDetails(clsName);
    });
  });

  lucide.createIcons();
}

function openClassDetails(className) {
  const classStudents = state.students.filter(s => s.cls === className);
  const totalBilled = classStudents.reduce((sum, s) => sum + s.due, 0);
  const totalPaid = classStudents.reduce((sum, s) => sum + s.paid, 0);
  const collectionRate = totalBilled > 0 ? Math.round((totalPaid / totalBilled) * 100) : 0;

  // Formulate student roster markup
  const rosterRowsHtml = classStudents.map((s, index) => {
    const isUnpaid = s.due - s.paid > 0;
    const colors = ['#2ec479', '#3498db', '#f5b041', '#e74c3c', '#9b59b6'];
    const avColor = colors[index % colors.length];

    return `
      <tr>
        <td style="padding: 10px 12px; font-size: 12.5px;">
          <div class="tdn">
            <div class="avxs" style="background: ${avColor}; width:24px; height:24px; font-size:9.5px;">${s.f[0]}${s.l[0]}</div>
            ${s.f} ${s.l}
          </div>
        </td>
        <td style="padding: 10px 12px; font-size: 12.5px; font-family: monospace;">${s.id}</td>
        <td style="padding: 10px 12px; font-size: 12.5px;">
          <span class="pill ${isUnpaid ? 'pa' : 'pg'}" style="padding: 1px 6px; font-size:10px;">
            ${isUnpaid ? 'Pending' : 'Cleared'}
          </span>
        </td>
      </tr>
    `;
  }).join('');

  // Class specific periods
  const classPeriods = state.schedule.filter(p => {
    // If the subject matches or general schedule, we display Monday periods as a sample
    return p.d === 'Mon';
  });

  const timetableHtml = classPeriods.map(p => `
    <div style="display:flex; gap:12px; align-items:center; padding:8px 0; border-bottom:1px dashed var(--border);">
      <span style="font-size:11px; font-weight:700; color:var(--text-muted); min-width:60px;">${p.t}</span>
      <div style="width:3px; height:20px; border-radius:2px; background:${p.c || 'var(--accent)'};"></div>
      <span style="font-size:12.5px; font-weight:600; flex:1;">${p.s}</span>
      <span style="font-size:11px; color:var(--text-muted); text-align:right;">${p.r}</span>
    </div>
  `).join('');

  const drawerHtml = `
    <div class="so-header">
      <h3 style="font-family: 'Syne', sans-serif; font-size: 16px; font-weight:700;">Class Details &mdash; ${className}</h3>
      <button class="mclose" onclick="closeSlideOver()">&times;</button>
    </div>
    <div class="so-body">
      <!-- INFO METRICS -->
      <div class="info-group">
        <div class="info-label">Class Overview</div>
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px; margin-bottom:8px;">
          <div><label style="font-size:10px; color:var(--text-muted); font-weight:600;">ENROLLED STUDENTS</label><div class="info-value" style="font-size:16px; font-weight:700;">${classStudents.length}</div></div>
          <div><label style="font-size:10px; color:var(--text-muted); font-weight:600;">COLLECTION RATE</label><div class="info-value" style="font-size:16px; font-weight:700; color:var(--accent);">${collectionRate}%</div></div>
        </div>
        <div class="frow" style="margin-bottom:0;">
          <div class="fg" style="margin-bottom:0;"><label>Tuition Billed</label><div class="info-value">₦${totalBilled.toLocaleString()}</div></div>
          <div class="fg" style="margin-bottom:0;"><label>Tuition Collected</label><div class="info-value">₦${totalPaid.toLocaleString()}</div></div>
        </div>
      </div>

      <!-- STUDENT ROSTER -->
      <div class="info-group" style="padding-bottom:20px;">
        <div class="info-label" style="margin-bottom:10px;">Student Roster</div>
        <div class="tw" style="max-height: 250px; overflow-y:auto; border-radius: 6px;">
          <table style="min-width: 100%;">
            <thead>
              <tr>
                <th style="padding: 8px 12px; font-size: 9.5px;">Student</th>
                <th style="padding: 8px 12px; font-size: 9.5px;">ID</th>
                <th style="padding: 8px 12px; font-size: 9.5px;">Fees</th>
              </tr>
            </thead>
            <tbody>
              ${rosterRowsHtml || '<tr><td colspan="3" style="text-align:center; color:var(--text-muted);">No students in class</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>

      <!-- DAILY TIMETABLE SCHEDULE -->
      <div class="info-group" style="border:none; padding-bottom:0;">
        <div class="info-label">Timetable Layout (Mon)</div>
        <div style="margin-top: 8px;">
          ${timetableHtml || '<div style="font-size:12.5px; color:var(--text-muted); text-align:center;">No periods scheduled for Monday.</div>'}
        </div>
      </div>
    </div>
  `;

  openSlideOver(drawerHtml);
}

// Action Trigger Placeholder
window.addEventListener('action:openAddClass', () => {
  alert("Classes are dynamically generated based on student records! Simply enroll a student and specify their class, and the class dashboard will auto-create and compile the collection rates.");
});
