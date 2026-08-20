// ATTENDANCE VIEW MODULE

import { state, saveAttendance } from '../store.js';
import { showToast } from '../app.js';

// Local temporary list to hold the state before saving
let currentAttendanceList = [];
const activeClass = 'JSS Classes';

export function renderAttendance() {
  const container = document.getElementById('page-attendance');
  if (!container) return;

  // Filter students in Junior Secondary (JSS) classes for the attendance sheet
  const jssStudents = state.students.filter(s => s.cls.startsWith('JSS'));

  // Initialize current attendance list if empty
  const todayStr = new Date().toISOString().split('T')[0];
  const storedToday = state.attendance[todayStr] && state.attendance[todayStr][activeClass];

  if (storedToday && storedToday.length > 0) {
    currentAttendanceList = [...storedToday];
    // Sync with any student list changes (in case a student was removed/added)
    jssStudents.forEach(s => {
      if (!currentAttendanceList.find(c => c.id === s.id)) {
        currentAttendanceList.push({ id: s.id, name: `${s.f} ${s.l}`, cls: s.cls, present: true, note: '' });
      }
    });
    currentAttendanceList = currentAttendanceList.filter(c => jssStudents.find(s => s.id === c.id));
  } else {
    // Default to everyone present
    currentAttendanceList = jssStudents.map(s => ({
      id: s.id,
      name: `${s.f} ${s.l}`,
      cls: s.cls,
      present: true,
      note: ''
    }));
  }

  const dateLongStr = new Date().toLocaleDateString('en-NG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  // Render Page Skeleton
  container.innerHTML = `
    <!-- ATTENDANCE SUMMARY STATS -->
    <div class="att-sum" style="display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 16px; margin-bottom: 24px;">
      <div class="card att-date-c" style="padding: 16px 20px; display: flex; align-items: center; gap: 14px; margin-bottom: 0;">
        <span style="color: var(--text-muted); display: inline-flex;"><i data-lucide="calendar" style="width: 22px; height: 22px;"></i></span>
        <div>
          <div style="font-size: 11px; color: var(--text-muted); font-weight: 600; text-transform: uppercase;">Tracking Date</div>
          <div style="font-weight: 700; font-size: 14px;" id="att-date-display">${dateLongStr}</div>
        </div>
      </div>
      
      <div class="card" style="padding: 16px; text-align: center; margin-bottom: 0;">
        <div style="font-size: 11px; color: var(--text-muted); font-weight: 600; text-transform: uppercase; margin-bottom: 4px;">Present</div>
        <div style="font-family: 'Syne', sans-serif; font-size: 24px; font-weight: 800; color: var(--success);" id="att-p-count">0</div>
      </div>
      
      <div class="card" style="padding: 16px; text-align: center; margin-bottom: 0;">
        <div style="font-size: 11px; color: var(--text-muted); font-weight: 600; text-transform: uppercase; margin-bottom: 4px;">Absent</div>
        <div style="font-family: 'Syne', sans-serif; font-size: 24px; font-weight: 800; color: var(--danger);" id="att-a-count">0</div>
      </div>
      
      <div class="card" style="padding: 16px; text-align: center; margin-bottom: 0;">
        <div style="font-size: 11px; color: var(--text-muted); font-weight: 600; text-transform: uppercase; margin-bottom: 4px;">Rate</div>
        <div style="font-family: 'Syne', sans-serif; font-size: 24px; font-weight: 800; color: var(--info);" id="att-rate-display">0%</div>
      </div>
    </div>

    <!-- ATTENDANCE Roster SHEET -->
    <div class="card">
      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-bottom: 20px;">
        <h3 class="stitle" style="font-family:'Syne',sans-serif; font-size: 15px; font-weight: 700;">JSS (Junior Secondary) &mdash; Roll Call</h3>
        <div style="display: flex; gap: 8px;">
          <button class="btn sm" id="att-mark-all-present">Mark All Present</button>
          <button class="btn sm" id="att-mark-all-absent">Mark All Absent</button>
        </div>
      </div>
      
      <div class="tw">
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Class</th>
              <th style="width: 260px;">Status</th>
              <th>Note / Excuse</th>
            </tr>
          </thead>
          <tbody id="att-tbl"></tbody>
        </table>
      </div>
    </div>
  `;

  // Bind all-present/all-absent helpers
  document.getElementById('att-mark-all-present').addEventListener('click', () => toggleAllAttendance(true));
  document.getElementById('att-mark-all-absent').addEventListener('click', () => toggleAllAttendance(false));

  // Render checklist rows
  renderChecklistRows();
  updateLiveTallies();
}

function renderChecklistRows() {
  const tbody = document.getElementById('att-tbl');
  if (!tbody) return;

  if (currentAttendanceList.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" style="text-align:center; padding:30px; color:var(--text-muted);">
          No Junior Secondary students found to mark.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = currentAttendanceList.map((row, index) => {
    const presentActive = row.present;
    const colors = ['#2ec479', '#3498db', '#f5b041', '#e74c3c', '#9b59b6'];
    const avColor = colors[index % colors.length];

    return `
      <tr data-id="${row.id}">
        <td>
          <div class="tdn">
            <div class="avxs" style="background: ${avColor}">${row.name[0]}</div>
            ${row.name}
          </div>
        </td>
        <td>${row.cls}</td>
        <td>
          <div style="display: flex; gap: 8px;">
            <button class="btn sm att-status-present" style="${presentActive ? 'border-color:var(--success); color:var(--success); background:var(--success-light);' : ''}" data-id="${row.id}">
              <i data-lucide="check" style="width:12px; height:12px; display:${presentActive ? 'inline-block' : 'none'};"></i> Present
            </button>
            <button class="btn sm att-status-absent" style="${!presentActive ? 'border-color:var(--danger); color:var(--danger); background:var(--danger-light);' : ''}" data-id="${row.id}">
              <i data-lucide="x" style="width:12px; height:12px; display:${!presentActive ? 'inline-block' : 'none'};"></i> Absent
            </button>
          </div>
        </td>
        <td>
          <input type="text" class="att-note-input" value="${row.note || ''}" style="border: 1px solid var(--border); border-radius: 6px; padding: 6px 10px; font-size: 12.5px; width: 100%; outline: none;" placeholder="Note (e.g. medical list)" data-id="${row.id}" />
        </td>
      </tr>
    `;
  }).join('');

  // Attach togglers
  tbody.querySelectorAll('.att-status-present').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      setStudentAttendance(id, true);
    });
  });

  tbody.querySelectorAll('.att-status-absent').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      setStudentAttendance(id, false);
    });
  });

  // Attach note inputs
  tbody.querySelectorAll('.att-note-input').forEach(input => {
    input.addEventListener('change', (e) => {
      const id = input.getAttribute('data-id');
      const record = currentAttendanceList.find(r => r.id === id);
      if (record) {
        record.note = e.target.value;
      }
    });
  });

  lucide.createIcons();
}

function setStudentAttendance(studentId, isPresent) {
  const record = currentAttendanceList.find(r => r.id === studentId);
  if (record) {
    record.present = isPresent;
    
    // Update only the row buttons to prevent full table re-render jump
    const row = document.querySelector(`#att-tbl tr[data-id="${studentId}"]`);
    if (row) {
      const presBtn = row.querySelector('.att-status-present');
      const absBtn = row.querySelector('.att-status-absent');
      
      if (isPresent) {
        presBtn.style = 'border-color:var(--success); color:var(--success); background:var(--success-light);';
        presBtn.innerHTML = '<i data-lucide="check" style="width:12px; height:12px; display:inline-block;"></i> Present';
        
        absBtn.style = '';
        absBtn.innerHTML = 'Absent';
      } else {
        absBtn.style = 'border-color:var(--danger); color:var(--danger); background:var(--danger-light);';
        absBtn.innerHTML = '<i data-lucide="x" style="width:12px; height:12px; display:inline-block;"></i> Absent';
        
        presBtn.style = '';
        presBtn.innerHTML = 'Present';
      }
      lucide.createIcons();
    }
    
    updateLiveTallies();
  }
}

function toggleAllAttendance(isPresent) {
  currentAttendanceList.forEach(r => r.present = isPresent);
  renderChecklistRows();
  updateLiveTallies();
  showToast(isPresent ? 'All students marked present' : 'All students marked absent');
}

function updateLiveTallies() {
  const presentCount = currentAttendanceList.filter(r => r.present).length;
  const total = currentAttendanceList.length;
  const absentCount = total - presentCount;
  const rate = total > 0 ? Math.round((presentCount / total) * 100) : 0;

  const presVal = document.getElementById('att-p-count');
  const absVal = document.getElementById('att-a-count');
  const rateVal = document.getElementById('att-rate-display');

  if (presVal) presVal.textContent = presentCount;
  if (absVal) absVal.textContent = absentCount;
  if (rateVal) rateVal.textContent = rate + '%';
}

// Save Attendance callback from Topbar Action Button
window.addEventListener('action:saveAttendance', () => {
  const todayStr = new Date().toISOString().split('T')[0];
  saveAttendance(todayStr, activeClass, currentAttendanceList);
  showToast('✓ Attendance saved successfully for today!');
  renderAttendance();
});
